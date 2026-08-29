"""reportDesigner模块的文档校验与草稿乐观锁接入测试。"""

import pytest

from modules.reportDesigner import get_draft, replace_draft
from modules.reportDesigner.domain import scaffold_document, validate_document
from modules.reportManage import create_report


def test_report_designer_draft_revision(tmp_path, monkeypatch) -> None:
    """验证草稿校验、保存和过期修订冲突。"""

    monkeypatch.setenv("QODER_REPORT_DB", str(tmp_path / "designer.sqlite3"))
    report = create_report({"title": "编排测试", "template": "blank"})
    draft = get_draft(report["report_id"])
    document = draft["document"]
    document["metadata"]["title"] = "编排后标题"
    saved = replace_draft(report["report_id"], draft["draft_revision"], document)
    assert saved["draft_revision"] == draft["draft_revision"] + 1
    with pytest.raises(RuntimeError):
        replace_draft(report["report_id"], draft["draft_revision"], document)


def test_report_designer_domain_validation() -> None:
    """验证文档骨架有效且非法空章节会被拒绝。"""

    document = scaffold_document({"title": "校验", "template": "blank"})
    assert validate_document(document) == []
    assert validate_document({"sections": []})[0]["path"] == "/sections"
