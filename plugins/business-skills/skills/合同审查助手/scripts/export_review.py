"""Export reviewed contract findings to an OLDA-styled DOCX using Python 3.10+."""
import argparse
import json
from pathlib import Path
from xml.sax.saxutils import escape
from zipfile import ZipFile, ZIP_DEFLATED

W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
BRAND = 'B65B3B'


def paragraph(text, style='Normal'):
    """Serialize text as a styled paragraph with explicit line breaks."""
    runs = '<w:r><w:t xml:space="preserve">' + '</w:t><w:br/><w:t xml:space="preserve">'.join(
        escape(line) for line in str(text).split('\n')) + '</w:t></w:r>'
    return f'<w:p><w:pPr><w:pStyle w:val="{style}"/></w:pPr>{runs}</w:p>'


def heading(text):
    return paragraph(text, 'Heading1')


def table(rows):
    """Serialize a repeating header and rows that remain together across pages."""
    result = ['<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders>']
    for edge in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
        result.append(f'<w:{edge} w:val="single" w:sz="4" w:color="DFD6C9"/>')
    result.append('</w:tblBorders><w:tblCellMar><w:top w:w="100" w:type="dxa"/>'
                  '<w:left w:w="100" w:type="dxa"/><w:bottom w:w="100" w:type="dxa"/>'
                  '<w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr>')
    for i, row in enumerate(rows):
        result.append('<w:tr><w:trPr><w:cantSplit/>' + ('<w:tblHeader/>' if i == 0 else '') + '</w:trPr>')
        for value in row:
            fill = 'F6E5D9' if i == 0 else ('FDF8F3' if i % 2 == 0 else 'FFFFFF')
            cell = paragraph(value, 'TableHeader' if i == 0 else 'TableText')
            risk_color = {'高风险': 'AD4640', '中风险': '9D6B24', '低风险': '487159'}.get(value)
            if risk_color:
                cell = cell.replace('<w:r>', f'<w:r><w:rPr><w:color w:val="{risk_color}"/></w:rPr>', 1)
            result.append(f'<w:tc><w:tcPr><w:shd w:fill="{fill}"/></w:tcPr>'
                          + cell + '</w:tc>')
        result.append('</w:tr>')
    return ''.join(result) + '</w:tbl>'


def validate(data):
    """Reject incomplete exported findings instead of creating an empty report."""
    if not isinstance(data, dict):
        raise ValueError('Report input must be a JSON object')
    for name in ('title', 'summary', 'conclusion'):
        if not isinstance(data.get(name), str) or not data[name].strip():
            raise ValueError(f'Required report text: {name}')
    if not isinstance(data.get('risks'), list) or not isinstance(data.get('actions'), list):
        raise ValueError('risks and actions must be arrays')
    for risk in data['risks']:
        if not isinstance(risk, dict) or risk.get('level') not in ('高', '中', '低'):
            raise ValueError('Risk level must be 高, 中 or 低')
        for name in ('clause', 'issue', 'recommendation', 'before', 'after', 'basis', 'priority'):
            if not isinstance(risk.get(name), str) or not risk[name].strip():
                raise ValueError(f'Required risk text: {name}; state 未提供 when unavailable')
    if not all(isinstance(item, str) and item.strip() for item in data['actions']):
        raise ValueError('Actions must contain nonempty text')


def export_report(data, output, overwrite=False):
    """Write an A4 report; preserve existing files unless overwrite is explicit."""
    validate(data)
    output = Path(output)
    if output.exists() and not overwrite:
        raise FileExistsError(output)
    body = paragraph(data['title'], 'Title')
    details = [data[key] for key in ('contract_type', 'perspective', 'jurisdiction') if data.get(key)]
    if details:
        body += paragraph(' · '.join(details), 'Subtitle')
    body += heading('审查摘要') + paragraph(data['summary'])
    counts = [f'{level}风险 {sum(r["level"] == level for r in data["risks"])} 项' for level in ('高', '中', '低')]
    body += paragraph('　'.join(counts)) + heading('风险汇总与处理建议')
    if data['risks']:
        body += table([['条款位置', '风险等级', '问题说明', '修改建议']] + [
            [r['clause'], r['level'] + '风险', r['issue'], r['recommendation']] for r in data['risks']])
    else:
        body += paragraph('本次审查未列出风险条款，审查范围与局限见摘要。')
    body += heading('核心条款修改对照')
    for risk in data['risks']:
        body += paragraph(f'{risk["clause"]}　{risk["priority"]}', 'Heading2')
        body += table([['原条款', '建议表述'], [risk['before'], risk['after']]])
        body += paragraph('依据与待核验事项：' + risk['basis'], 'Source')
    body += heading('整体评价与签署建议') + paragraph(data['conclusion']) + heading('后续行动')
    for item in data['actions']:
        body += paragraph('• ' + item)
    body += paragraph('本报告用于辅助审查，不替代专业律师意见。', 'Source')
    body += '<w:sectPr><w:headerReference w:type="default" r:id="header"/>' \
            '<w:footerReference w:type="default" r:id="footer"/>' \
            '<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" ' \
            'w:bottom="1440" w:left="1440" w:header="600" w:footer="600"/></w:sectPr>'
    styles = f'''<w:styles xmlns:w="{W}"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft YaHei"/><w:sz w:val="21"/><w:color w:val="30332F"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="300" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'''
    for name, size, color in [('Normal', 21, '30332F'), ('Title', 40, '202520'),
                               ('Subtitle', 20, '7C7065'), ('Heading1', 28, BRAND),
                               ('Heading2', 24, BRAND), ('TableText', 19, '30332F'),
                               ('TableHeader', 19, '94462F'), ('Source', 17, '7C7065')]:
        keep = '<w:keepNext/>' if name in ('Title', 'Heading1', 'Heading2') else ''
        styles += f'<w:style w:type="paragraph" w:styleId="{name}"><w:name w:val="{name}"/>' \
                  f'<w:pPr>{keep}<w:spacing w:before="120" w:after="100"/></w:pPr>' \
                  f'<w:rPr><w:sz w:val="{size}"/><w:color w:val="{color}"/></w:rPr></w:style>'
    styles += '</w:styles>'
    parts = {
        '[Content_Types].xml': '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' + ''.join(
            f'<Override PartName="/word/{part}.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.{kind}+xml"/>'
            for part, kind in [('document', 'document.main'), ('styles', 'styles'), ('header1', 'header'), ('footer1', 'footer')]) + '</Types>',
        '_rels/.rels': f'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="document" Type="{R}/officeDocument" Target="word/document.xml"/></Relationships>',
        'word/_rels/document.xml.rels': '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + ''.join(
            f'<Relationship Id="{key}" Type="{R}/{kind}" Target="{target}.xml"/>'
            for key, kind, target in [('styles', 'styles', 'styles'), ('header', 'header', 'header1'), ('footer', 'footer', 'footer1')]) + '</Relationships>',
        'word/document.xml': f'<w:document xmlns:w="{W}" xmlns:r="{R}"><w:body>{body}</w:body></w:document>',
        'word/styles.xml': styles,
        'word/header1.xml': f'<w:hdr xmlns:w="{W}">' + paragraph('OLDA AI　合同审查助手', 'Source') + '</w:hdr>',
        'word/footer1.xml': f'<w:ftr xmlns:w="{W}"><w:p><w:pPr><w:jc w:val="right"/></w:pPr><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText>PAGE</w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>',
    }
    output.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(output, 'w' if overwrite else 'x', ZIP_DEFLATED) as archive:
        for name, xml in parts.items():
            archive.writestr(name, '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' + xml)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input', required=True)
    parser.add_argument('--output', required=True)
    parser.add_argument('--overwrite', action='store_true')
    args = parser.parse_args()
    export_report(json.loads(Path(args.input).read_text(encoding='utf-8-sig')), args.output, args.overwrite)
    print(json.dumps({'path': str(Path(args.output).resolve())}, ensure_ascii=False))


if __name__ == '__main__':
    main()
