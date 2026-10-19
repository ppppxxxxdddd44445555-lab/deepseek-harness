"""Offline validation for the JSON Schema subset used by this package (stdlib only)."""
import json
import math
import re
from datetime import datetime
from pathlib import Path


class ContractError(ValueError):
    pass


def read_json(path):
    def reject_constant(value):
        raise ContractError(f"Non-finite JSON value: {value}")
    with Path(path).open(encoding="utf-8-sig") as stream:
        return json.load(stream, parse_constant=reject_constant)


def validate(value, schema, path="$"):
    """Do not resolve $schema URLs or perform network operations."""
    types = {
        "object": lambda v: isinstance(v, dict),
        "array": lambda v: isinstance(v, list),
        "string": lambda v: isinstance(v, str),
        "number": lambda v: type(v) in (int, float) and math.isfinite(v),
        "integer": lambda v: type(v) is int,
        "boolean": lambda v: type(v) is bool,
        "null": lambda v: v is None,
    }
    kind = schema.get("type")
    if kind and not types[kind](value):
        raise ContractError(f"{path}: expected {kind}")
    if "const" in schema and value != schema["const"]:
        raise ContractError(f"{path}: expected {schema['const']!r}")
    if "enum" in schema and value not in schema["enum"]:
        raise ContractError(f"{path}: value outside allowed enum")
    if type(value) in (int, float):
        if not math.isfinite(value):
            raise ContractError(f"{path}: must be finite")
        if "minimum" in schema and value < schema["minimum"]:
            raise ContractError(f"{path}: below minimum")
        if "maximum" in schema and value > schema["maximum"]:
            raise ContractError(f"{path}: above maximum")
    if isinstance(value, str):
        if len(value) < schema.get("minLength", 0):
            raise ContractError(f"{path}: empty string")
        if "pattern" in schema and not re.search(schema["pattern"], value):
            raise ContractError(f"{path}: pattern mismatch")
        if schema.get("format") == "date-time":
            try:
                stamp = datetime.fromisoformat(value.replace("Z", "+00:00"))
                if stamp.tzinfo is None:
                    raise ValueError("missing timezone")
            except ValueError as exc:
                raise ContractError(f"{path}: expected ISO date-time with timezone") from exc
    if isinstance(value, list):
        if len(value) < schema.get("minItems", 0):
            raise ContractError(f"{path}: too few items")
        for i, item in enumerate(value):
            validate(item, schema.get("items", {}), f"{path}[{i}]")
    if isinstance(value, dict):
        for key in schema.get("required", []):
            if key not in value:
                raise ContractError(f"{path}.{key}: required")
        properties = schema.get("properties", {})
        extra = schema.get("additionalProperties", True)
        for key, item in value.items():
            if key in properties:
                validate(item, properties[key], f"{path}.{key}")
            elif extra is False:
                raise ContractError(f"{path}.{key}: unknown field")
            elif isinstance(extra, dict):
                validate(item, extra, f"{path}.{key}")


def validate_inputs(payload, context, reference_dir):
    reference_dir = Path(reference_dir)
    validate(payload, read_json(reference_dir / "input-schema.json"))
    validate(context, read_json(reference_dir / "report-context-schema.json"), "context")
    summary = payload.get("upstream_summary", {})
    if "data_completeness" in summary:
        validate(summary["data_completeness"], {"type": "number", "minimum": 0, "maximum": 1},
                 "$.upstream_summary.data_completeness")
    sources = context.get("sources", {})
    for group in ("supporting_evidence", "counter_evidence", "actions", "limitations", "charts"):
        for row in context.get(group, []):
            if row.get("source") and row["source"] not in sources:
                raise ContractError(f"context.{group}: unknown source ID {row['source']!r}")
    for refs in context.get("section_sources", {}).values():
        for ref in refs:
            if ref not in sources:
                raise ContractError(f"context.section_sources: unknown source ID {ref!r}")
    rules = payload["business_context"].get("hard_constraints", [])
    for rule in context.get("constraint_bindings", {}):
        if rule not in rules:
            raise ContractError(f"context.constraint_bindings: unknown constraint {rule!r}")
    for chart in context.get("charts", []):
        if chart["kind"] in ("bar", "line"):
            labels = chart.get("labels", [])
            series = chart.get("series", [])
            if not labels or not series or any(len(s["data"]) != len(labels) for s in series):
                raise ContractError("chart labels and series lengths must match")
        elif not chart.get("data"):
            raise ContractError("donut chart requires non-empty data")
