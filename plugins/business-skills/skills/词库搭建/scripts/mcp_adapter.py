#!/usr/bin/env python3
"""Local MCP field conversion and request planning. No network or credentials.

The host calls MCP and extracts successful business rows from the actual envelope.
Input/output contract: references/mcp-runtime.md. This module never classifies terms.
"""
from __future__ import annotations

import argparse
from datetime import date, datetime, timedelta, timezone
import json
import sys
import math
from pathlib import Path
from typing import Any

SELLER_MARKETS = {'US','JP','UK','DE','FR','IT','ES','CA','IN','MX','BR','AU','AE'}
DOMAIN_MARKETS = dict(zip(
    ['com','co.jp','co.uk','de','fr','it','es','ca','in','com.mx','com.br','com.au','ae'],
    ['US','JP','UK','DE','FR','IT','ES','CA','IN','MX','BR','AU','AE']))
CONVERSION_FLAGS = ('isPurchaseKw','isQualityKw','isStableKw','isLossKw','isInvalidKw')
TRAFFIC_FLAGS = ('isMainKw','isAccurateKw','isAccurateAboveKw','isAccurateTailKw')
GATES = {
    'detail': (),
    'sales': ('child_sales_30d','candidate_scope_complete'),
    'reviews': ('star_filter','pagination','sampling_order','review_variant_scope'),
    'traffic': ('traffic_window',),
    'sif': ('sif_provider','sif_window','sif_global_volume_selection','sif_conversion_semantics','sif_traffic_semantics'),
    'aba': ('aba_week_scope','aba_exact_asin','aba_target_shares'),
}

class CapabilityError(ValueError):
    pass

def marketplace(value: str) -> str:
    value = value.strip()
    if value.startswith('amazon.'):
        value = value[7:]
    market = DOMAIN_MARKETS.get(value, value.upper())
    if market not in SELLER_MARKETS:
        raise CapabilityError(f'Unsupported SellerSprite marketplace: {value}')
    return market

def number(value: Any, field: str) -> int | float | None:
    if value is None:
        return None
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value):
        raise CapabilityError(f'{field}: expected a finite numeric value, got {value!r}')
    return value

def ratio(value: Any, field: str) -> int | float | None:
    value = number(value, field)
    if value is not None and not 0 <= value <= 1:
        raise CapabilityError(f'{field}: expected ratio in [0, 1]')
    return value

def at(obj: Any, path: str | list) -> Any:
    parts = path.split('.') if isinstance(path, str) else path
    for part in parts:
        if isinstance(obj, dict):
            obj = obj.get(str(part))
        elif isinstance(obj, list) and str(part).isdigit():
            n = int(part)
            obj = obj[n] if n < len(obj) else None
        else:
            return None
    return obj

def require_checks(doc: dict, kind: str) -> None:
    checks = doc.get('checks', {})
    missing = [key for key in GATES[kind]
               if not isinstance(checks.get(key), dict)
               or checks[key].get('verified') is not True
               or not isinstance(checks[key].get('evidence'), str)
               or not checks[key]['evidence'].strip()]
    if missing:
        raise CapabilityError('Unverified capabilities: ' + ', '.join(missing))

def source_metadata(doc: dict) -> dict:
    return {key: doc.get(key) for key in ('provider','tool','marketplace','asin','period','retrieved_at','raw_file')}

def mapped_markers(row: dict, binding: dict, prefix: str, allowed: tuple) -> tuple[dict, list | None]:
    flags: dict[str, bool | None] = {}
    flag_paths = binding.get(prefix + '_flags', {})
    array_path = binding.get(prefix + '_markers')
    values = binding.get(prefix + '_values', {})
    array = at(row, array_path) if array_path else None
    if array is not None and not isinstance(array, list):
        raise CapabilityError(prefix + '_markers is not an array')
    if array_path and not set(allowed).issubset(set(values.values())):
        raise CapabilityError(prefix + '_values must describe all original labels')
    for name in allowed:
        if name in flag_paths:
            value = at(row, flag_paths[name])
            if value is not None and not (isinstance(value, bool) or type(value) is int and value in (0,1)):
                raise CapabilityError(f'{name}: ambiguous boolean {value!r}')
            flags[name] = None if value is None else bool(value)
        elif array_path:
            # Only a documented complete label array can make non-members false.
            flags[name] = None if array is None else any(values.get(str(x)) == name for x in array)
        else:
            raise CapabilityError('No verified binding for ' + name)
    return flags, None if all(v is None for v in flags.values()) else [k for k,v in flags.items() if v is True]

def normalize_sif(row: dict, doc: dict) -> dict:
    binding = doc.get('binding')
    if not isinstance(binding, dict) or not binding.get('evidence'):
        raise CapabilityError('SIF requires field paths and schema/response evidence')
    fields = binding.get('fields', {})
    if 'keyword' not in fields:
        raise CapabilityError('SIF keyword field binding is missing')
    output = {name: at(row, path) for name, path in fields.items()}
    conv, conv_names = mapped_markers(row, binding, 'conversion', CONVERSION_FLAGS)
    traffic, traffic_names = mapped_markers(row, binding, 'traffic', TRAFFIC_FLAGS)
    output.update(conv)
    output.update(traffic)
    output['conversionPerformanceMarkers'] = conv_names
    output['trafficCharacteristicMarkers'] = traffic_names
    for name, unit in binding.get('units', {}).items():
        if name not in output:
            raise CapabilityError('Unit declared for unmapped field ' + name)
        if unit == 'percent':
            v = number(output[name], name)
            output[name] = None if v is None else ratio(v / 100, name)
        elif unit == 'ratio':
            output[name] = ratio(output[name], name)
        elif unit == 'number':
            output[name] = number(output[name], name)
        else:
            raise CapabilityError('Unknown unit: ' + unit)
    period = doc['period']
    volume = number(output.pop('searchVolume', None), 'searchVolume')
    volume_period = binding.get('search_volume_period')
    if volume_period not in ('week','month'):
        raise CapabilityError('Verify SIF search volume period: week or month')
    if period.get('type') == 'lately' and period.get('value') in ('7','30'):
        expected = 'week' if period['value'] == '7' else 'month'
        if volume_period != expected:
            raise CapabilityError('SIF rolling-window and search-volume period conflict')
    output['weeklySearchVolume'] = volume if volume_period == 'week' else None
    output['monthlySearchVolume'] = volume if volume_period == 'month' else None
    output['searchVolumePeriod'] = volume_period
    output.setdefault('clickToPurchaseConversionRate', None)
    if not output.get('keyword'):
        raise CapabilityError('SIF row is missing keyword')
    return output

def normalize_row(row: dict, doc: dict) -> dict:
    kind = doc['kind']
    out: dict[str, Any]
    if kind == 'detail':
        out = {k: row.get(k) for k in ('asin','parent','title','brand','rating','ratings','reviews')}
        out['aboutItem'] = row.get('features')
        variants = row.get('variationList')
        if variants is not None and not isinstance(variants, list):
            raise CapabilityError('variationList must be an array or missing')
        out['variants'] = None if variants is None else [{'asin':v.get('asin'),'attribute':v.get('attribute')} for v in variants]
        out['overviews'] = row.get('overviews')
        if isinstance(out['overviews'], str):
            try: out['overviewsParsed'] = json.loads(out['overviews'])
            except json.JSONDecodeError: pass
    elif kind == 'sales':
        out = {k:row.get(k) for k in ('asin','parent','title')}
        for old, new in [('monthlySalesUnits','units'),('monthlySalesRevenue','revenue'),('variant30DayUnits','amzUnit'),('variant30DayRevenue','amzSales')]:
            out[old] = number(row.get(new), new)
        out.update(variant30DayUpdatedAt=row.get('amzUnitDate'), variationNum=row.get('variations'), listingQualityScore=row.get('lqs'))
    elif kind == 'reviews':
        out = {old:row.get(new) for old,new in [('asin','asin'),('title','title'),('text','content'),('rating','star'),('userName','author'),('imageUrlList','images'),('videoUrlList','videos'),('numberOfHelpful','likes'),('verified','verified'),('vine','vine')]}
        stamp = number(row.get('dateLong'), 'dateLong')
        out['date'] = None if stamp is None else datetime.fromtimestamp(stamp/1000, timezone.utc).isoformat()
        out['dateLong'] = stamp
        out['variationId'] = None  # skus are preserved in raw; no invented identity.
    elif kind == 'traffic':
        out = dict(row)
        out['monthlySearchVolume'] = number(row.get('searches'), 'searches')
        out['weeklySearchVolume'] = None
        out['abaWeeklyRank'] = number(row.get('searchesRank'), 'searchesRank')
        out['productNaturalRank'] = at(row, 'rankPosition.position')
        out['productAdRank'] = at(row, 'adPosition.position')
        out['estimatedAsinWeeklyImpressions'] = row.get('calculatedWeeklySearches')
        out['keywordPurchaseRate'] = row.get('purchaseRate')
        out['targetAsinConversionShare'] = None
        out['clickToPurchaseConversionRate'] = None
    elif kind == 'sif':
        out = normalize_sif(row, doc)
    elif kind == 'aba':
        end = datetime.strptime(doc['period']['value'], '%Y%m%d').date()
        if doc['period'].get('type') != 'week' or end.weekday() != 5:
            raise CapabilityError('ABA weekly date must be a Saturday, yyyyMMdd')
        entries = row.get('monopolyAsinDtos')
        if entries is not None and not isinstance(entries, list):
            raise CapabilityError('monopolyAsinDtos must be an array')
        matched = [r for r in entries or [] if r.get('asin') == doc['asin']]
        if len(matched) > 1:
            raise CapabilityError('Duplicate target ASIN in ABA row')
        target = matched[0] if matched else {}
        out = {
            'searchTerm': row.get('keyword'),
            'searchFrequencyRank': number(row.get('searchRank'), 'searchRank'),
            'searchVolume': number(row.get('searches'), 'searches'),
            'reportStartDate': (end-timedelta(days=6)).isoformat(),
            'reportEndDate': end.isoformat(), 'region': doc['marketplace'],
            'clickedAsin': target.get('asin'), 'clickedItemName': target.get('title'),
            'clickShare': ratio(target.get('clickRate'), 'clickRate'),
            'conversionShare': ratio(target.get('conversionShareRate'), 'conversionShareRate'),
            'conversionType': row.get('conversionType'),
            'targetPresent': bool(matched),
        }
        if not matched: out['Notes'] = '目标 ASIN 未出现在该行份额明细中；份额未知，不能替换为 Top3 合计。'
    else:
        raise ValueError('Unknown kind: ' + kind)
    out['_source'] = source_metadata(doc)
    out['_raw'] = row
    return out

def normalize(doc: dict) -> dict:
    kind = doc.get('kind')
    if kind not in GATES: raise ValueError('Unknown kind')
    expected_provider = 'SIF' if kind == 'sif' else 'SellerSprite'
    if doc.get('provider') != expected_provider:
        raise CapabilityError('Wrong provider; sources cannot substitute for one another')
    if doc.get('status') != 'success' or not doc.get('tool') or not doc.get('marketplace') or not doc.get('asin') or not isinstance(doc.get('period'),dict):
        raise CapabilityError('Missing successful response status, tool, market, ASIN or period')
    if not isinstance(doc.get('rows'), list): raise ValueError('rows must contain extracted business objects')
    require_checks(doc,kind)
    rows = [normalize_row(row,doc) for row in doc['rows']]
    return {'status':'normalized','kind':kind,'source':source_metadata(doc),'checks':doc.get('checks',{}),'rows':rows}

def select_variants(rows: list[dict], complete: bool, expected_total: int) -> dict:
    if complete is not True or len(rows) != expected_total:
        raise CapabilityError('Cannot select variants from an incomplete candidate set')
    ids = [r.get('asin') for r in rows]
    if not all(ids) or len(ids) != len(set(ids)):
        raise CapabilityError('Missing or duplicate candidate ASIN')
    for r in rows:
        if number(r.get('variant30DayUnits'), 'variant30DayUnits') is None:
            raise CapabilityError('Unknown child sales cannot trigger parent fallback')
    ranked = sorted(rows, key=lambda r:r['variant30DayUnits'], reverse=True)[:100]
    chosen = [r for r in ranked if r['variant30DayUnits'] > 500]
    return {'selected':chosen,'requires_user_scope':len(chosen)>=10,
            'parent_fallback':not chosen,'original_candidate_limit':100}

def verify_pages(pages: list[dict], identity_fields: tuple[str,...]) -> list[dict]:
    """Validate full result pages after parsing actual provider paging metadata."""
    if not pages: raise CapabilityError('No pages supplied')
    totals = {p.get('total') for p in pages}
    if len(totals)!=1 or any(type(n) is not int or n<0 for n in totals):
        raise CapabilityError('A stable, verified total is required')
    total=totals.pop()
    records=[]
    for expected,p in enumerate(pages,1):
        if p.get('page')!=expected or p.get('status')!='success' or p.get('truncated') is not False or not isinstance(p.get('rows'),list):
            raise CapabilityError('Missing, failed, truncated or out-of-order page')
        records.extend(p['rows'])
    identities=[tuple(at(r,key) for key in identity_fields) for r in records]
    if any(any(x is None for x in key) for key in identities) or len(identities)!=len(set(identities)):
        raise CapabilityError('Missing or duplicate identities across pages')
    if len(records)!=total:
        raise CapabilityError(f'Incomplete pages: {len(records)} of {total}')
    return records

def aba_week_ends(latest_complete_saturday: str) -> list[str]:
    end = datetime.strptime(latest_complete_saturday,'%Y%m%d').date()
    if end.weekday()!=5: raise ValueError('Expected a Saturday')
    return [(end-timedelta(weeks=i)).strftime('%Y%m%d') for i in range(26)]

def aba_requests(asin: str, market: str, latest_complete_saturday: str) -> list[dict]:
    return [{'tool':'keyword_order','arguments':{'request':{
        'asins':[asin],'marketplace':marketplace(market),'reverseType':'W',
        'date':week,'variation':'Y','page':1,'size':50,
        'order':{'field':'searchRank','desc':False}}}} for week in aba_week_ends(latest_complete_saturday)]

def verify_aba_window(weekly_pages: dict[str,list[dict]], latest_complete_saturday: str, target_asin: str) -> dict:
    expected=aba_week_ends(latest_complete_saturday)
    if set(weekly_pages)!=set(expected): raise CapabilityError('ABA must cover exactly all requested 26 weeks')
    records=[]
    for week in expected:
        rows=verify_pages(weekly_pages[week],('keyword',))
        for row in rows:
            matches=[x for x in row.get('monopolyAsinDtos',[]) if x.get('asin')==target_asin]
            if len(matches)!=1 or any(matches[0].get(k) is None for k in ('clickRate','conversionShareRate')):
                raise CapabilityError('ABA target share missing in week '+week)
            records.append({'week':week,'row':row})
    return {'weeks':expected,'records':records,'complete':True}

def main() -> int:
    if hasattr(sys.stdout,"reconfigure"): sys.stdout.reconfigure(encoding="utf-8")
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input',required=True,help='Local UTF-8 JSON; no URLs')
    parser.add_argument('--output',required=True,help='Local UTF-8 JSON output')
    args=parser.parse_args()
    try:
        doc=json.loads(Path(args.input).read_text(encoding='utf-8-sig'))
        result=normalize(doc)
        code=0
    except (ValueError,KeyError,TypeError) as exc:
        result={'status':'needs_capability_or_valid_data','reason':str(exc)}
        code=2
    out=Path(args.output)
    out.parent.mkdir(parents=True,exist_ok=True)
    out.write_text(json.dumps(result,ensure_ascii=False,indent=2,allow_nan=False),encoding='utf-8')
    print(json.dumps({'path':str(out.resolve()),'status':result['status']},ensure_ascii=False))
    return code

if __name__=='__main__':
    raise SystemExit(main())
