#!/usr/bin/env python3
"""Format-only XLSX export using the user's exact OOXML template.

Input is finalized, already sorted rows; no tagging, splitting or root algorithm.
Python standard library only. Styles and worksheet settings are copied unchanged.
"""
from __future__ import annotations
import argparse
import json
import sys
import math
from pathlib import Path
import re
from tempfile import NamedTemporaryFile
import xml.etree.ElementTree as ET
from xml.sax.saxutils import escape
import zipfile

NAMES = ['打标主表','摘要','肯定词库','否定词库','词根词频_肯定','词根词频_否定','否定词根建议']
MASTER = ['Keyword','词性','流量层级','相关度','优先级','建议位置','Search Volume / ABA Rank','Notes','Source']
NEGATIVE = ['Keyword','词性','流量层级','相关度','Notes','Source']
ROOTS = ['类型','词根','频次','示例关键词']
HEADERS = [MASTER, ['维度','分类','数量'], MASTER, NEGATIVE, ROOTS, ROOTS,
           ['词根/短语','类型','否定频次','肯定频次','否定强度','支持度','示例','优先级','建议操作']]
EXACT_HEADER = ['关键词','词性','流量层级','相关度','Notes','Source']
TEMPLATE = Path(__file__).resolve().parents[1] / 'assets/keyword-library-template.xlsx'
NS = {'s':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
ILLEGAL = re.compile('[\x00-\x08\x0b\x0c\x0e-\x1f]')

def grid_valid(name: str, rows: list, header: list) -> None:
    if not isinstance(rows,list) or not rows or rows[0]!=header:
        raise ValueError(f'{name}: header must exactly equal {header}')
    for i,row in enumerate(rows,1):
        if not isinstance(row,list) or len(row)>len(header):
            raise ValueError(f'{name} row {i}: unexpected columns')
        for value in row:
            if value is not None and not isinstance(value,(str,int,float,bool)):
                raise ValueError(f'{name} row {i}: cell must be scalar, not tuple/list/object')
            if isinstance(value,float) and not math.isfinite(value):
                raise ValueError(f'{name} row {i}: non-finite value')
            if isinstance(value,str) and (ILLEGAL.search(value) or len(value)>32767):
                raise ValueError(f'{name} row {i}: unsupported Excel cell text; no silent truncation')

def validate_blocks(sheets: dict, simple: bool) -> None:
    required = NAMES[:2] if simple else NAMES
    if list(sheets)!=required:
        raise ValueError('Sheet names/order must be exactly '+repr(required))
    for i,name in enumerate(required): grid_valid(name,sheets[name],HEADERS[i])
    summary = sheets['摘要']
    markers=['分类','标题种子词 (P1+高相关)','后台搜索词候选','置信度说明']
    locations=[]
    for marker in markers:
        indexes=[i for i,r in enumerate(summary) if r and r[0]==marker]
        if len(indexes)!=1: raise ValueError('Summary section missing/duplicated: '+marker)
        locations.append(indexes[0])
    if locations!=sorted(locations): raise ValueError('Summary section order changed')
    if not simple:
        main = sheets['打标主表'][1:]
        positive = sheets['肯定词库'][1:]
        negative = sheets['否定词库'][1:]
        # Consistency only: never choose or fix a positive/negative assignment.
        keywords=[r[0] for r in main if r]
        branches=[r[0] for r in positive+negative if r]
        if sorted(keywords)!=sorted(branches):
            raise ValueError('Positive/negative rows must partition the master rows')
        for name in NAMES[4:6]:
            body=sheets[name][1:]
            kinds=[r[0] for r in body if r and any(x is not None for x in r)]
            if any(k not in ('1-gram','2-gram') for k in kinds): raise ValueError(name+': unexpected root type')
            if '2-gram' in kinds and '1-gram' in kinds[kinds.index('2-gram'):]:
                raise ValueError(name+': 1-gram block must precede 2-gram block')
        negative_rows=sheets[NAMES[6]]
        labels=[i for i,r in enumerate(negative_rows) if r and r[0]=='精确否定全词列表']
        if len(labels)!=1 or labels[0]+1>=len(negative_rows):
            raise ValueError('Exact negative section is required')
        at=labels[0]
        if [x for x in negative_rows[at+1] if x is not None]!=EXACT_HEADER:
            raise ValueError('Exact negative section header changed')
        if at<2 or any(any(x is not None for x in r) for r in negative_rows[at-2:at]):
            raise ValueError('Keep two blank rows before exact negative section')

def col(n: int) -> str:
    out=''
    while n:
        n,r=divmod(n-1,26);out=chr(65+r)+out
    return out

def row_xml(values: list, index: int, header: bool=False) -> str:
    cells=[]
    for j,value in enumerate(values,1):
        if value is None: continue
        attrs=f'r="{col(j)}{index}"'+(' s="1"' if header else '')
        if isinstance(value,bool):
            cell=f'<c {attrs} t="b"><v>{int(value)}</v></c>'
        elif isinstance(value,(int,float)):
            cell=f'<c {attrs} t="n"><v>{value}</v></c>'
        else:
            # Every string, including those starting '=', is literal cell text.
            cell=f'<c {attrs} t="inlineStr"><is><t xml:space="preserve">{escape(value)}</t></is></c>'
        cells.append(cell)
    return f'<row r="{index}">'+''.join(cells)+'</row>'

def replace_rows(xml: str, rows: list, width: int) -> str:
    xml,n=re.subn(r'<sheetData(?:\s[^>]*)?>[\s\S]*?</sheetData>|<sheetData\s*/>',
                  lambda _: '<sheetData>'+''.join(row_xml(r,i,i==1) for i,r in enumerate(rows,1))+'</sheetData>',xml,count=1)
    if n!=1: raise ValueError('Invalid template: sheetData')
    xml,n=re.subn(r'<dimension\s+ref="[^"]*"\s*/>',f'<dimension ref="A1:{col(width)}{max(1,len(rows))}"/>',xml,count=1)
    if n!=1: raise ValueError('Invalid template: dimension')
    return xml

def export(sheets: dict, output: Path, simple: bool=False, template: Path=TEMPLATE) -> None:
    validate_blocks(sheets,simple)
    output=Path(output)
    if output.resolve()==template.resolve():raise ValueError('Output cannot overwrite the template')
    output.parent.mkdir(parents=True,exist_ok=True)
    with zipfile.ZipFile(template) as z:
        parts={item.filename:(item,z.read(item.filename)) for item in z.infolist()}
    # No workbook open/save library: keep original styles/settings byte for byte.
    for i,name in enumerate(sheets,1):
        path=f'xl/worksheets/sheet{i}.xml'
        info,data=parts[path]
        parts[path]=(info,replace_rows(data.decode('utf-8'),sheets[name],len(HEADERS[i-1])).encode('utf-8'))
    if simple:
        for i in range(3,8): parts.pop(f'xl/worksheets/sheet{i}.xml')
        info,data=parts['xl/workbook.xml']
        xml=data.decode('utf-8')
        sheet_tags=list(re.finditer(r'<sheet\s[^>]*/>',xml))
        if len(sheet_tags)!=7:raise ValueError('Unexpected template workbook layout')
        for match in reversed(sheet_tags[2:]):xml=xml[:match.start()]+xml[match.end():]
        parts['xl/workbook.xml']=(info,xml.encode('utf-8'))
        info,data=parts['xl/_rels/workbook.xml.rels']
        xml=re.sub(r'<Relationship\b[^>]*Target="/?(?:xl/)?worksheets/sheet[3-7]\.xml"[^>]*/>','',data.decode('utf-8'))
        parts['xl/_rels/workbook.xml.rels']=(info,xml.encode('utf-8'))
        info,data=parts['[Content_Types].xml']
        xml=re.sub(r'<Override\b[^>]*PartName="/xl/worksheets/sheet[3-7]\.xml"[^>]*/>','',data.decode('utf-8'))
        parts['[Content_Types].xml']=(info,xml.encode('utf-8'))
    with NamedTemporaryFile(dir=output.parent,suffix='.xlsx',delete=False) as tmp:
        temp=Path(tmp.name)
    try:
        with zipfile.ZipFile(temp,'w',compression=zipfile.ZIP_DEFLATED) as z:
            for info,data in parts.values():z.writestr(info,data)
        temp.replace(output)
    finally:
        if temp.exists():temp.unlink()

def main() -> None:
    if hasattr(sys.stdout,"reconfigure"): sys.stdout.reconfigure(encoding="utf-8")
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input',required=True,help='JSON object with ordered sheets mapping; includes header rows')
    parser.add_argument('--output',required=True)
    parser.add_argument('--simple',action='store_true')
    args=parser.parse_args()
    data=json.loads(Path(args.input).read_text(encoding='utf-8-sig'))
    sheets=data['sheets']
    if args.simple and list(sheets)==NAMES:sheets={n:sheets[n] for n in NAMES[:2]}
    export(sheets,Path(args.output),args.simple)
    print(json.dumps({'path':str(Path(args.output).resolve()),'sheets':list(sheets)},ensure_ascii=False))

if __name__=='__main__': main()
