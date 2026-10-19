"""Verify the generated report package, its text and its print settings."""
import importlib.util
import tempfile
import unittest
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]


class WordExportTests(unittest.TestCase):
    def test_report_retains_text_and_uses_olda_styles(self):
        spec = importlib.util.spec_from_file_location('review', ROOT / 'skills/合同审查助手/scripts/export_review.py')
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        report = {'title': '合同审查报告', 'summary': '格式验证示例，不构成实际审查',
                  'risks': [{'clause': '第3条', 'level': '高', 'issue': '待核验 <原文>',
                             'recommendation': '明确约定', 'before': '原内容', 'after': '建议内容',
                             'basis': '待核验', 'priority': '必须修改'}],
                  'conclusion': '示例结论', 'actions': ['补充资料']}
        with tempfile.TemporaryDirectory() as work:
            output = Path(work) / 'review.docx'
            module.export_report(report, output)
            with zipfile.ZipFile(output) as archive:
                for name in archive.namelist():
                    if name.endswith(('.xml', '.rels')):
                        ET.fromstring(archive.read(name))
                text = archive.read('word/document.xml').decode()
                self.assertIn('待核验 &lt;原文&gt;', text)
                self.assertIn('w:tblHeader', text)
                self.assertIn('w:pgSz', text)
                self.assertIn('AD4640', text)
                self.assertIn('B65B3B', archive.read('word/styles.xml').decode())
            with self.assertRaises(FileExistsError):
                module.export_report(report, output)
            with self.assertRaises(ValueError):
                module.export_report({'title': '缺数据'}, Path(work) / 'bad.docx')


if __name__ == '__main__':
    unittest.main()
