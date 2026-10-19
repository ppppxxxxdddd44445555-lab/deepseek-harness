"""Offline checks only. Fixtures are synthetic; no provider queries or API keys."""
from pathlib import Path
import copy
import hashlib
import importlib.util
import json
import os
import re
import socket
import tempfile
import unittest
from unittest.mock import patch
import xml.etree.ElementTree as ET
import zipfile

ROOT=Path(__file__).resolve().parents[1]
NS={'s':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}

def load(name,path):
    spec=importlib.util.spec_from_file_location(name,path)
    module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
    return module

adapter=load('adapter',ROOT/'scripts/mcp_adapter.py')
exporter=load('exporter',ROOT/'skills/amazon-keyword-library-builder/scripts/export_library.py')
report=load('report',ROOT/'skills/linkfox-report-generator/scripts/inject_report.py')

def input_doc(kind,rows):
    return {'kind':kind,'provider':'SIF' if kind=='sif' else 'SellerSprite',
        'tool':'synthetic-host-prefix/verified-tool','asin':'SYNTHETIC1','marketplace':'US',
        'period':{'type':'week','value':'20260919'},'status':'success','rows':rows,
        'checks':{k:{'verified':True,'evidence':'synthetic offline test fixture'} for k in adapter.GATES[kind]}}

def xlsx_rows(path):
    with zipfile.ZipFile(path) as z:
        sheets=ET.fromstring(z.read('xl/workbook.xml')).findall('s:sheets/s:sheet',NS)
        output={}
        for index,sheet in enumerate(sheets,1):
            rows=[]
            tree=ET.fromstring(z.read(f'xl/worksheets/sheet{index}.xml'))
            for row in tree.findall('s:sheetData/s:row',NS):
                values=[None]*len(exporter.HEADERS[index-1])
                for cell in row:
                    letters=re.match(r'[A-Z]+',cell.get('r')).group()
                    col=0
                    for ch in letters:col=col*26+ord(ch)-64
                    if cell.get('t')=='inlineStr':
                        inner=cell.find('s:is',NS)
                        v=None if inner is None else ''.join(inner.itertext())
                    else:
                        v=cell.findtext('s:v',namespaces=NS)
                        if v is not None:v=float(v) if any(c in v for c in '.eE') else int(v)
                    values[col-1]=v
                while len(rows)<int(row.get('r'))-1:rows.append([None]*len(values))
                rows.append(values)
            output[sheet.get('name')]=rows
        return output

def minimum_sheets():
    sheets={n:[copy.deepcopy(h)] for n,h in zip(exporter.NAMES,exporter.HEADERS)}
    row=['=literal keyword','核心产品词','未知流量','高相关','P3','后台',None,'缺失，不填零','Synthetic test']
    sheets['打标主表'].append(row)
    sheets['肯定词库'].append(copy.deepcopy(row))
    sheets['摘要'] += [['词性','核心产品词',1],[],['分类','数量'],['肯定词库总数',1],['否定词库总数',0],['总关键词数',1],[],['标题种子词 (P1+高相关)'],[],['后台搜索词候选'],['=literal keyword','后台'],[],['置信度说明'],['仅离线结构测试']]
    sheets['否定词根建议'] += [[],[],['精确否定全词列表'],exporter.EXACT_HEADER]
    return sheets

class MappingTests(unittest.TestCase):
    def test_parent_child_sales_are_distinct_and_threshold_strict(self):
        doc=input_doc('sales',[{'asin':'A','units':9000,'amzUnit':500},{'asin':'B','units':9000,'amzUnit':501}])
        rows=adapter.normalize(doc)['rows']
        self.assertEqual(rows[0]['monthlySalesUnits'],9000)
        self.assertEqual(rows[0]['variant30DayUnits'],500)
        chosen=adapter.select_variants(rows,True,2)
        self.assertEqual([r['asin'] for r in chosen['selected']],['B'])
        self.assertFalse(chosen['parent_fallback'])

    def test_missing_sales_and_incomplete_page_never_trigger_fallback(self):
        rows=[{'asin':'A','variant30DayUnits':None}]
        with self.assertRaises(adapter.CapabilityError):adapter.select_variants(rows,True,1)
        with self.assertRaises(adapter.CapabilityError):adapter.select_variants([],False,1)
        with self.assertRaises(adapter.CapabilityError):adapter.number('500+', 'sales')

    def test_ten_variants_require_user_scope_and_original_limit_retained(self):
        rows=[{'asin':str(i),'variant30DayUnits':501+i} for i in range(120)]
        out=adapter.select_variants(rows,True,120)
        self.assertTrue(out['requires_user_scope'])
        self.assertEqual(len(out['selected']),100)
        self.assertEqual(out['selected'][-1]['variant30DayUnits'],521)

    def test_review_sampling_cannot_pass_without_evidence(self):
        doc=input_doc('reviews',[{'content':'offline text','star':5,'dateLong':0,'likes':0}])
        del doc['checks']['sampling_order']
        with self.assertRaises(adapter.CapabilityError):adapter.normalize(doc)
        doc['checks']['sampling_order']={'verified':True,'evidence':'synthetic test'}
        row=adapter.normalize(doc)['rows'][0]
        self.assertEqual(row['date'],'1970-01-01T00:00:00+00:00')
        self.assertEqual(row['numberOfHelpful'],0)
        self.assertIsNone(row['verified'])

    def test_detail_does_not_invent_absence_of_variants(self):
        doc=input_doc('detail',[{'asin':'SYNTHETIC1','features':['one'],'ratings':100,'reviews':80}])
        row=adapter.normalize(doc)['rows'][0]
        self.assertIsNone(row['variants'])
        self.assertEqual((row['ratings'],row['reviews']),(100,80))

    def test_traffic_metrics_not_conflated(self):
        doc=input_doc('traffic',[{'keyword':'example','searches':123,'searchesRank':456,
            'calculatedWeeklySearches':789,'purchaseRate':0.12,'conversionKeywordType':None,
            'rankPosition':{'position':2,'updatedTime':123}}])
        row=adapter.normalize(doc)['rows'][0]
        self.assertEqual(row['monthlySearchVolume'],123)
        self.assertEqual(row['abaWeeklyRank'],456)
        self.assertEqual(row['estimatedAsinWeeklyImpressions'],789)
        self.assertIsNone(row['weeklySearchVolume'])
        self.assertIsNone(row['targetAsinConversionShare'])
        self.assertIsNone(row['conversionKeywordType'])

    def sif_doc(self):
        doc=input_doc('sif',[{'term':'example','volume':10,'share_pct':5,
            'purchase':True,'quality':None,'stable':False,'loss':True,'invalid':False,
            'main':True,'precise':False,'above':False,'tail':False}])
        doc['period']={'type':'lately','value':'7'}
        doc['binding']={'evidence':'synthetic schema; no claim about real SIF fields',
            'fields':{'keyword':'term','searchVolume':'volume','trafficShare':'share_pct'},
            'units':{'trafficShare':'percent'},'search_volume_period':'week',
            'conversion_flags':dict(zip(adapter.CONVERSION_FLAGS,['purchase','quality','stable','loss','invalid'])),
            'traffic_flags':dict(zip(adapter.TRAFFIC_FLAGS,['main','precise','above','tail']))}
        return doc

    def test_sif_purchase_loss_coexist_null_and_units_preserved(self):
        row=adapter.normalize(self.sif_doc())['rows'][0]
        self.assertEqual(row['conversionPerformanceMarkers'],['isPurchaseKw','isLossKw'])
        self.assertIsNone(row['isQualityKw'])
        self.assertFalse(row['isInvalidKw'])
        self.assertEqual(row['trafficShare'],0.05)
        self.assertEqual(row['weeklySearchVolume'],10)

    def test_sif_wrong_source_local_top300_and_unknown_fields_block(self):
        doc=self.sif_doc();doc['provider']='SellerSprite'
        with self.assertRaises(adapter.CapabilityError):adapter.normalize(doc)
        doc=self.sif_doc();doc['checks']['sif_global_volume_selection']['verified']=False
        with self.assertRaises(adapter.CapabilityError):adapter.normalize(doc)
        doc=self.sif_doc();del doc['binding']['conversion_flags']['isPurchaseKw']
        with self.assertRaises(adapter.CapabilityError):adapter.normalize(doc)
        doc=self.sif_doc();doc['rows'][0]['purchase']='false'
        with self.assertRaises(adapter.CapabilityError):adapter.normalize(doc)

    def test_sif_month_never_becomes_week(self):
        doc=self.sif_doc();doc['period']={'type':'lately','value':'30'}
        doc['binding']['search_volume_period']='month'
        row=adapter.normalize(doc)['rows'][0]
        self.assertEqual(row['monthlySearchVolume'],10)
        self.assertIsNone(row['weeklySearchVolume'])

    def test_aba_uses_target_element_not_outer_asin_or_top3(self):
        raw={'asin':None,'keyword':'example','searchRank':123,'conversionType':'U','sumClickRate':0.8,
             'monopolyAsinDtos':[{'asin':'OTHER','clickRate':0.6,'conversionShareRate':0.5},
              {'asin':'SYNTHETIC1','clickRate':0.0568,'conversionShareRate':0.0623}]}
        row=adapter.normalize(input_doc('aba',[raw]))['rows'][0]
        self.assertEqual(row['clickShare'],0.0568)
        self.assertEqual(row['conversionShare'],0.0623)
        self.assertEqual(row['reportStartDate'],'2026-09-13')
        self.assertEqual(row['conversionType'],'U')
        raw['monopolyAsinDtos']=raw['monopolyAsinDtos'][:1]
        row=adapter.normalize(input_doc('aba',[raw]))['rows'][0]
        self.assertIsNone(row['conversionShare'])
        self.assertFalse(row['targetPresent'])

    def test_26_week_plans_and_full_page_validation(self):
        plans=adapter.aba_requests('SYNTHETIC1','amazon.com','20260919')
        self.assertEqual(len(plans),26)
        self.assertEqual(plans[0]['arguments']['request']['variation'],'Y')
        self.assertNotIn('conversionType',plans[0]['arguments']['request'])
        page={'page':1,'total':1,'status':'success','truncated':False,'rows':[{
            'keyword':'example','monopolyAsinDtos':[{'asin':'SYNTHETIC1','clickRate':0.1,'conversionShareRate':0.2}]}]}
        weeks={p['arguments']['request']['date']:[copy.deepcopy(page)] for p in plans}
        self.assertTrue(adapter.verify_aba_window(weeks,'20260919','SYNTHETIC1')['complete'])
        del weeks['20260919']
        with self.assertRaises(adapter.CapabilityError):adapter.verify_aba_window(weeks,'20260919','SYNTHETIC1')
        p=copy.deepcopy(page);p['total']=2
        with self.assertRaises(adapter.CapabilityError):adapter.verify_pages([p],('keyword',))
        p2=copy.deepcopy(p);p2['page']=2
        with self.assertRaises(adapter.CapabilityError):adapter.verify_pages([p,p2],('keyword',))

    def test_platform_prefix_independent_and_no_network(self):
        doc=input_doc('traffic',[{'keyword':'example'}])
        with patch.object(socket,'socket',side_effect=AssertionError('No network allowed')):
            first=adapter.normalize(doc)
            doc['tool']='different-platform.tool'
            second=adapter.normalize(doc)
        self.assertEqual(first['rows'][0]['_raw'],second['rows'][0]['_raw'])
        with self.assertRaises(adapter.CapabilityError):adapter.marketplace('amazon.nl')

class OutputTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory(prefix='keyword-mcp-test-')
        self.dir=Path(self.tmp.name).resolve()
        if Path(tempfile.gettempdir()).resolve() not in self.dir.parents:raise ValueError('Unexpected temporary path')
    def tearDown(self): self.tmp.cleanup()

    def test_full_and_simple_export_keep_format_and_literal_strings(self):
        sheets=minimum_sheets()
        for simple in (False,True):
            selected={n:sheets[n] for n in exporter.NAMES[:2]} if simple else sheets
            target=self.dir/('simple.xlsx' if simple else 'full.xlsx')
            exporter.export(selected,target,simple)
            read=xlsx_rows(target)
            self.assertEqual(list(read),list(selected))
            self.assertEqual(read['打标主表'][1][0],'=literal keyword')
            self.assertIsNone(read['打标主表'][1][6])
            with zipfile.ZipFile(target) as z,zipfile.ZipFile(exporter.TEMPLATE) as t:
                self.assertEqual(z.read('xl/styles.xml'),t.read('xl/styles.xml'))
                for i in range(1,len(selected)+1):
                    a=ET.fromstring(z.read(f'xl/worksheets/sheet{i}.xml'))
                    b=ET.fromstring(t.read(f'xl/worksheets/sheet{i}.xml'))
                    for part in ('cols','sheetViews','sheetFormatPr','pageMargins'):
                        self.assertEqual(ET.tostring(a.find('s:'+part,NS)),ET.tostring(b.find('s:'+part,NS)))
                    self.assertEqual(a.findall('.//s:f',NS),[])
                if simple:
                    self.assertNotIn(b'sheet3.xml',z.read('xl/_rels/workbook.xml.rels'))

    def test_wrong_columns_or_partition_are_rejected(self):
        sheets=minimum_sheets();sheets['否定词库'][0].append('Priority')
        with self.assertRaises(ValueError):exporter.export(sheets,self.dir/'bad.xlsx')
        sheets=minimum_sheets();sheets['肯定词库']=sheets['肯定词库'][:1]
        with self.assertRaises(ValueError):exporter.export(sheets,self.dir/'bad.xlsx')

    def test_html_embeds_original_library_and_local_paths(self):
        fragment='<div class="report-header"><div class="report-meta">离线测试</div></div><section class="content-section"><h2>示例</h2><p>仅验证模板。</p></section><div class="report-footer">测试</div>'
        with patch.dict(os.environ,{'SKILL_OUTPUT_DIR':str(self.dir),'SESSION_ID':'portable-session'}),patch.object(socket,'socket',side_effect=AssertionError('No network allowed')):
            html=report._inject(report._load_template(),fragment,'test-report','zh')
            path=Path(report._resolve_out_path('test-report',1234567890))
        self.assertIn(self.dir,path.parents)
        self.assertNotIn('agent-files.linkfox.com',html)
        self.assertNotIn('linkfox:cite',html)
        self.assertIn('5.4.3',html)
        self.assertIn('window.reportCite',html)
        self.assertIn(fragment.split('<section')[0].split('<div class="report-meta">')[0],html)

    @unittest.skipUnless(os.environ.get('SKILL_SAMPLE_WORKBOOK'),'Optional full user workbook regression')
    def test_every_user_sample_cell_roundtrips_unchanged(self):
        source=Path(os.environ['SKILL_SAMPLE_WORKBOOK'])
        sheets=xlsx_rows(source)
        target=self.dir/'sample-roundtrip.xlsx'
        exporter.export(sheets,target)
        self.assertEqual(xlsx_rows(target),sheets)
        with zipfile.ZipFile(source) as old,zipfile.ZipFile(target) as new:
            self.assertEqual(old.read('xl/styles.xml'),new.read('xl/styles.xml'))

class RemovalTests(unittest.TestCase):
    def test_old_services_and_fixed_host_paths_removed(self):
        forbidden=['tool-gateway.linkfox.com','skill-api.linkfox.com','agent-files.linkfox.com',
            'LINKFOX_AGENT_API_KEY','LINKFOXAGENT_API_KEY','LINKFOX_TOOL_GATEWAY','ACPX_WORKSPACES',
            'getStsVoucherByAPI','linkfox-task-scheduler','linkfox-file-upload','/root/.linkfox',
            'GEM_3_FLASH','GEM_3_1_PRO','linkfox:cite']
        for p in ROOT.rglob('*'):
            if p.suffix not in ('.md','.py','.html','.yaml') or p==Path(__file__).resolve():continue
            content=p.read_text(encoding='utf-8')
            for needle in forbidden:self.assertNotIn(needle,content,str(p.relative_to(ROOT)))
        self.assertEqual(list(ROOT.rglob('onboarding.py')),[])

if __name__=='__main__': unittest.main()
