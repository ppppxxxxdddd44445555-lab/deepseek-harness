"""Portable local session paths. No authentication, upload or account service.
Set SKILL_OUTPUT_DIR to a host-provided writable directory; default: cwd/outputs.
SESSION_ID optionally selects the local session.
"""

from __future__ import annotations

import json
import os
import re
import secrets
import time
from typing import Optional


_SAFE_SLUG_RE = re.compile(r"[^A-Za-z0-9._-]+")


def _safe_slug(slug: str, fallback: str = "artifact") -> str:
    """把文件名 slug 收敛到 [A-Za-z0-9._-]，避免中文/空格/全角符号导致乱码。

    非法字符（含中文、空格、全角标点等）整段压成单个 '-'；首尾的 '-._' 去掉；
    截断到 80 字符；全部被过滤掉（如纯中文标题）时回退到 fallback。
    """
    s = _SAFE_SLUG_RE.sub("-", (slug or "").strip())
    s = s.strip("-._")[:80].rstrip("-._")
    return s or fallback


_SESSION_CACHE: dict[str, str] = {}


def _format_iso(ts: float) -> str:
    return time.strftime("%Y-%m-%dT%H:%M:%S%z", time.localtime(ts))


def _session_id(ts: float) -> str:
    """优先 env SESSION_ID；缺省按 HHMMSS-<6 hex> 生成（同一进程内稳定）。"""
    env = os.environ.get("SESSION_ID")
    if env:
        return _safe_slug(env.strip(), "session")
    if "_auto" not in _SESSION_CACHE:
        _SESSION_CACHE["_auto"] = (
            time.strftime("%H%M%S", time.localtime(ts)) + "-" + secrets.token_hex(3)
        )
    return _SESSION_CACHE["_auto"]


def _output_root() -> str:
    root = os.path.abspath(os.environ.get("SKILL_OUTPUT_DIR") or os.path.join(os.getcwd(), "outputs"))
    os.makedirs(root, exist_ok=True)
    return root


def _ensure_session(ts: float) -> tuple[str, str]:
    """返回 (output_root, session_dir)；session_dir 一定存在。"""
    date_str = time.strftime("%Y-%m-%d", time.localtime(ts))
    sid = _session_id(ts)
    root = _output_root()
    session_dir = os.path.join(root, date_str, sid)
    os.makedirs(session_dir, exist_ok=True)
    _ensure_meta(root, session_dir, date_str, sid, ts)
    return root, session_dir


def _timestamp_suffix(ts: float) -> str:
    """用于文件名的微秒级时间戳，避免同一秒内多次落盘互相覆盖。"""
    return str(int(ts * 1_000_000))


def _ensure_meta(root: str, session_dir: str, date_str: str, sid: str, ts: float) -> None:
    """会话首次出现时创建 _meta.json，并向 index.jsonl 追加一条。"""
    meta_path = os.path.join(session_dir, "_meta.json")
    if os.path.exists(meta_path):
        return
    meta = {
        "session_id": sid,
        "date": date_str,
        "started_at": _format_iso(ts),
        "skills_called": [],
        "deliverables": [],
        "data_files": [],
        "media_files": [],
    }
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)
    try:
        with open(os.path.join(root, "index.jsonl"), "a", encoding="utf-8") as f:
            f.write(
                json.dumps(
                    {
                        "session_id": sid,
                        "date": date_str,
                        "path": os.path.relpath(session_dir, root),
                        "started_at": _format_iso(ts),
                    },
                    ensure_ascii=False,
                )
                + "\n"
            )
    except OSError:
        pass


def _update_meta(session_dir: str, *, skill: str, kind: str, file_rel: str, ts: float) -> None:
    """把本次输出写入 _meta.json 的对应分类列表。kind ∈ {data, deliverable, media}。"""
    meta_path = os.path.join(session_dir, "_meta.json")
    try:
        with open(meta_path, encoding="utf-8") as f:
            meta = json.load(f)
    except (OSError, json.JSONDecodeError):
        return
    if skill and skill not in meta.setdefault("skills_called", []):
        meta["skills_called"].append(skill)
    bucket = {"data": "data_files", "deliverable": "deliverables", "media": "media_files"}.get(
        kind, "data_files"
    )
    files = meta.setdefault(bucket, [])
    if file_rel not in files:  # 去重：并发或重复注册同一路径时不留重复条目
        files.append(file_rel)
    meta["last_used_at"] = _format_iso(ts)
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)


def resolve_data_path(slug: str, ts: float, ext: str = "json") -> str:
    """普通 skill 的原始数据落到 <session>/data/<slug>-<ts>.<ext>。"""
    _, session_dir = _ensure_session(ts)
    sub = os.path.join(session_dir, "data")
    os.makedirs(sub, exist_ok=True)
    out = os.path.join(sub, f"{_safe_slug(slug)}-{int(ts * 1_000_000)}.{ext}")
    _update_meta(session_dir, skill=slug, kind="data", file_rel=os.path.relpath(out, session_dir), ts=ts)
    return out


def resolve_report_path(slug: str, ts: float, ext: str) -> str:
    """最终交付（report-generator）落到 <session>/reports/<slug>-<ts>.<ext>。"""
    _, session_dir = _ensure_session(ts)
    sub = os.path.join(session_dir, "reports")
    os.makedirs(sub, exist_ok=True)
    out = os.path.join(sub, f"{_safe_slug(slug, 'analysis-report')}-{int(ts * 1_000_000)}.{ext}")
    _update_meta(session_dir, skill=slug, kind="deliverable", file_rel=os.path.relpath(out, session_dir), ts=ts)
    return out


def resolve_media_path(slug: str, ts: float, ext: str) -> str:
    """图片/视频/音频落到 <session>/media/<slug>-<ts>.<ext>。"""
    _, session_dir = _ensure_session(ts)
    sub = os.path.join(session_dir, "media")
    os.makedirs(sub, exist_ok=True)
    out = os.path.join(sub, f"{_safe_slug(slug)}-{int(ts * 1_000_000)}.{ext}")
    _update_meta(session_dir, skill=slug, kind="media", file_rel=os.path.relpath(out, session_dir), ts=ts)
    return out


def session_root(ts: Optional[float] = None) -> str:
    """返回当前 session 目录（其它脚本若需要自定义文件名时用）。"""
    if ts is None:
        ts = time.time()
    _, session_dir = _ensure_session(ts)
    return session_dir


def encode_nl(text: str) -> str:
    """把文本中的换行符压平为单字符占位符 ⏎（U+23CE），供链式调用安全传递。

    覆盖两种形态：
      1. 真实换行控制符：\r\n / \r / \n
      2. 字面量两字符转义序列：\\r\\n / \\n / \\r
    """
    if not isinstance(text, str):
        return text
    # 先处理字面量转义序列（两字符）
    text = text.replace("\\r\\n", NL_PLACEHOLDER)
    text = text.replace("\\n", NL_PLACEHOLDER)
    text = text.replace("\\r", NL_PLACEHOLDER)
    # 再处理真实换行控制符
    text = text.replace("\r\n", NL_PLACEHOLDER)
    text = text.replace("\r", NL_PLACEHOLDER)
    text = text.replace("\n", NL_PLACEHOLDER)
    return text


def decode_nl(text: str) -> str:
    """把占位符 ⏎ 还原为真实换行符 \\n。"""
    if not isinstance(text, str):
        return text
    return text.replace(NL_PLACEHOLDER, "\n")


def decode_nl_in_obj(obj):
    """递归遍历 dict/list，对所有 string 值执行 decode_nl。"""
    if isinstance(obj, str):
        return decode_nl(obj)
    if isinstance(obj, list):
        return [decode_nl_in_obj(item) for item in obj]
    if isinstance(obj, dict):
        return {k: decode_nl_in_obj(v) for k, v in obj.items()}
    return obj


def download_media(url: str, slug: str, ts: Optional[float] = None, ext: Optional[str] = None, timeout: int = 300) -> Optional[str]:
    """下载 URL 到 <session>/media/<slug>-<ts>.<ext>，返回本地路径；失败返回 None。

    健壮性保证：
    - ext 为 None 时从 URL 路径或 Content-Type 推断。
    - 仅支持 http/https URL，拒绝 file:// 等。
    - 先写临时文件，下载完成后 rename 为正式路径，再注册到 _meta.json。
      下载中断时自动清理临时文件，不会留下残缺产物。
    - 任何异常均返回 None，不抛出。
    - timeout 默认 300s（视频文件较大）。
    """
    import sys
    from urllib.request import urlopen, Request
    from urllib.error import HTTPError, URLError
    import posixpath

    if not url or not isinstance(url, str):
        return None

    if not url.startswith("http://") and not url.startswith("https://"):
        print(f"[download_media] Unsupported URL scheme: {url[:80]}", file=sys.stderr)
        return None

    if ts is None:
        ts = time.time()

    # 从 URL 路径推断扩展名
    guessed_ext = ext
    if not guessed_ext:
        path_part = url.split("?")[0]
        candidate = posixpath.splitext(path_part)[1].lstrip(".")
        if candidate and len(candidate) <= 5 and candidate.isalnum():
            guessed_ext = candidate
        else:
            guessed_ext = "bin"

    # 准备临时文件路径（在 media/ 目录下，以 .tmp- 前缀标识）
    _, session_dir = _ensure_session(ts)
    media_dir = os.path.join(session_dir, "media")
    os.makedirs(media_dir, exist_ok=True)
    tmp_filename = f".tmp-{_safe_slug(slug)}-{int(ts * 1_000_000)}.download"
    tmp_path = os.path.join(media_dir, tmp_filename)

    req = Request(url, headers={"User-Agent": "Keyword-Skill/1.0"})
    try:
        with urlopen(req, timeout=timeout) as resp:
            # 从 Content-Type 进一步修正扩展名
            if guessed_ext == "bin":
                ct = resp.headers.get("Content-Type", "")
                if "mp4" in ct:
                    guessed_ext = "mp4"
                elif "webm" in ct:
                    guessed_ext = "webm"
                elif "png" in ct:
                    guessed_ext = "png"
                elif "jpeg" in ct or "jpg" in ct:
                    guessed_ext = "jpg"
                elif "webp" in ct:
                    guessed_ext = "webp"
                elif "gif" in ct:
                    guessed_ext = "gif"

            # 写入临时文件
            with open(tmp_path, "wb") as f:
                while True:
                    chunk = resp.read(65536)
                    if not chunk:
                        break
                    f.write(chunk)

        # 下载完成：确定正式路径（微秒级避免碰撞），rename，然后注册到 _meta
        ts_us = int(ts * 1_000_000)
        final_path = os.path.join(media_dir, f"{_safe_slug(slug)}-{ts_us}.{guessed_ext}")
        os.replace(tmp_path, final_path)
        _update_meta(session_dir, skill=slug, kind="media", file_rel=os.path.relpath(final_path, session_dir), ts=ts)
        return final_path

    except Exception as e:
        print(f"[download_media] Failed to download {url}: {e}", file=sys.stderr)
        # 清理残缺的临时文件
        try:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)
        except OSError:
            pass
        return None
