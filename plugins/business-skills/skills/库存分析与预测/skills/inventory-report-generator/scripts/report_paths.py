"""Local-only report output paths; no service credentials or network access."""

from __future__ import annotations

import os
from datetime import datetime
from pathlib import Path


def resolve_report_path(title: str, ts: float, extension: str) -> str:
    """Save each invocation in outputs/date/run/reports (or a configured root)."""
    root = Path(os.environ.get("INVENTORY_OUTPUT_DIR") or Path.cwd() / "outputs")
    date = datetime.fromtimestamp(ts).strftime("%Y-%m-%d")
    run = datetime.fromtimestamp(ts).strftime("%H%M%S-%f") + f"-{os.getpid()}"
    target_dir = root.expanduser().resolve() / date / run / "reports"
    target_dir.mkdir(parents=True, exist_ok=True)
    return str(target_dir / f"{title or 'inventory-report'}-{int(ts * 1_000_000)}.{extension}")
