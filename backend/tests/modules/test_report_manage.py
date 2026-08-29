"""reportManage模块的实体、版本和导出接入测试。"""

from modules.reportManage import create_export, create_report, duplicate_report, freeze_report, get_export, get_report_version, list_reports


def test_report_manage_lifecycle(tmp_path, monkeypatch) -> None:
    """验证创建、列表、冻结、复制和导出任务完整链路。"""

    monkeypatch.setenv("QODER_REPORT_DB", str(tmp_path / "reports.sqlite3"))
    report = create_report({"title": "模块报告", "author": "测试", "template": "blank"})
    assert report["status"] == "draft"
    assert list_reports()[0]["report_id"] == report["report_id"]

    version = freeze_report(report["report_id"], "测试")
    assert version["version"] == 1
    assert get_report_version(report["report_id"])["content_hash"] == version["content_hash"]

    copied = duplicate_report(report["report_id"], "复制人")
    assert copied["report_id"] != report["report_id"]
    assert copied["title"].endswith("副本")

    export = create_export(report["report_id"], 1, "html", "portable")
    assert get_export(export["export_id"])["status"] == "queued"
