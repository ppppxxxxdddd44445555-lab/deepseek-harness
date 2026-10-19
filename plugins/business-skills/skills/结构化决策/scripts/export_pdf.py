"""Print local HTML with an isolated Chromium profile. No remote renderer or SDK."""
import argparse
import os
from pathlib import Path
import shutil
import subprocess
import tempfile


class PDFExportError(RuntimeError):
    pass


def find_browser(explicit=None):
    if explicit:
        path = Path(explicit).expanduser().resolve()
        if path.is_file():
            return path
        raise PDFExportError(f"指定浏览器不存在: {path}")
    candidates = [shutil.which(name) for name in (
        "chromium", "chromium-browser", "google-chrome", "google-chrome-stable", "msedge")]
    for base in (os.environ.get("PROGRAMFILES"), os.environ.get("PROGRAMFILES(X86)"),
                 os.environ.get("LOCALAPPDATA")):
        if base:
            candidates += [str(Path(base) / "Google/Chrome/Application/chrome.exe"),
                           str(Path(base) / "Microsoft/Edge/Application/msedge.exe")]
    candidates += [
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
        "/Applications/Chromium.app/Contents/MacOS/Chromium",
    ]
    for candidate in candidates:
        if candidate and Path(candidate).is_file():
            return Path(candidate).resolve()
    raise PDFExportError("未找到 Chromium、Chrome 或 Edge。请安装浏览器或用 --browser-path 指定；HTML 和 JSON 不受影响。")


def export_pdf(html_path, pdf_path, browser_path=None, timeout=55):
    html_path = Path(html_path).resolve()
    pdf_path = Path(pdf_path).resolve()
    if not html_path.is_file():
        raise PDFExportError(f"HTML 文件不存在: {html_path}")
    browser = find_browser(browser_path)
    pdf_path.parent.mkdir(parents=True, exist_ok=True)
    # Isolated temporary profile prevents attaching to or changing a user's browser session.
    with tempfile.TemporaryDirectory(prefix="decision-pdf-", dir=pdf_path.parent) as temporary:
        temporary = Path(temporary)
        staged = temporary / "report.pdf"
        command = [str(browser), "--headless=new", "--disable-gpu", "--no-first-run",
                   "--no-default-browser-check", "--disable-extensions", "--disable-sync",
                   "--disable-background-networking", "--disable-component-update",
                   "--disable-features=Translate,OptimizationHints", "--metrics-recording-only",
                   "--host-resolver-rules=MAP * ~NOTFOUND", "--no-pdf-header-footer",
                   "--virtual-time-budget=2000", "--timeout=15000",
                   f"--user-data-dir={temporary / 'profile'}",
                   f"--print-to-pdf={staged}", html_path.as_uri()]
        try:
            result = subprocess.run(command, capture_output=True, text=True,
                                    encoding="utf-8", errors="replace", timeout=timeout,
                                    creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
        except subprocess.TimeoutExpired as exc:
            raise PDFExportError(f"浏览器导出超时（{timeout}秒），HTML 和 JSON 已保留。") from exc
        except OSError as exc:
            raise PDFExportError(f"无法启动浏览器: {exc}") from exc
        if not staged.is_file():
            tail = result.stderr[-1600:].strip()
            raise PDFExportError(f"浏览器未生成 PDF（退出码 {result.returncode}）: {tail}")
        content = staged.read_bytes()
        if not content.startswith(b"%PDF-") or b"%%EOF" not in content[-1024:]:
            raise PDFExportError("浏览器输出不是完整 PDF，保留 HTML 和 JSON。")
        # Re-create through Python so Chromium's restrictive Windows file ACL is not
        # carried out of its temporary profile into the user's deliverable folder.
        pdf_path.write_bytes(content)
    return {"path": str(pdf_path), "bytes": pdf_path.stat().st_size, "browser": browser.name,
            "network": "DNS blocked; report CSP blocks external resources"}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--html", required=True)
    parser.add_argument("--pdf", required=True)
    parser.add_argument("--browser-path")
    args = parser.parse_args()
    try:
        result = export_pdf(args.html, args.pdf, args.browser_path)
    except PDFExportError as exc:
        parser.exit(3, str(exc) + "\n")
    import json
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
