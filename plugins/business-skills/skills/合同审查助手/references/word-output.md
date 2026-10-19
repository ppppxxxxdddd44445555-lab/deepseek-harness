# Word 输入说明

`scripts/export_review.py` 使用 Python 3.10+ 标准库生成 DOCX，不需要安装第三方库。它接受 UTF-8 JSON，不执行输入中的脚本，不生成法律判断。输出目录由当前任务决定；已有文件默认拒绝覆盖，确需替换时显式传入 `--overwrite`。

必填字符串为 `title`、`summary`、`conclusion`。可选说明为 `contract_type`、`perspective`、`jurisdiction`。`actions` 是非空行动文本的数组。`risks` 是风险对象数组；无风险项时可为空，但摘要应说明审查范围。

每个风险对象包含 `clause`（条款位置）、`level`（高、中、低）、`issue`（问题）、`recommendation`（建议）、`before`（原文）、`after`（建议表述）、`basis`（经核验依据或待核验事项）、`priority`（协商优先级）。未知内容明确写“未提供”或“待核验”，不能虚构原文或法律依据。

输出包含摘要、风险表、逐条修改对照、签署建议及行动。表格与橙色章节使用预定义样式，原文中的字符会进行 XML 转义。交付前检查实际内容、页码、长表分页与中文字体。
