#!/usr/bin/env python3
"""Validate local planning inputs before any forecast; standard library, no network."""
from __future__ import annotations

import argparse
import copy
import csv
from datetime import date, timedelta
import json
import math
from pathlib import Path
import re
import sys

MAX_PLANNING_VALUE = 1e12  # Numeric domain for unchanged calculator products/powers.

ALIASES = {
    "站点": "marketplace", "市场": "marketplace", "库存": "sellable_qty",
    "可售库存": "sellable_qty", "current_inventory": "sellable_qty",
    "在途": "inbound_qty", "在途数量": "inbound_qty", "inbound": "inbound_qty",
    "库存口径": "inventory_scope", "数据日期": "as_of", "库存日期": "as_of",
    "交期": "lead_time_days", "交期天数": "lead_time_days",
    "交期标准差": "std_lead", "std_lead_time": "std_lead",
    "服务水平": "service_level", "target_service_level": "service_level",
    "日均销量": "avg_daily_sales", "销量标准差": "std_daily_sales",
    "销量开始日期": "sales_start", "销量结束日期": "sales_end",
    "日期": "date", "销量": "sales", "销售数量": "sales",
    "销量来源类型": "sales_source", "销量口径": "sales_scope",
    "规划口径": "planning_scope", "需求份额": "market_share",
    "销量asin": "sales_asin", "变体口径": "variation_scope",
    "目标覆盖天数": "target_cover_days", "cubic_feet": "unit_cube",
    "店铺": "store_id", "采购成本": "unit_cost", "装箱倍数": "multiple",
}
MODULE_FIELDS = {
    "basic": (),
    "aged": ("oldest_age_days", "aged_threshold_days", "unit_cost", "net_price", "removal_fee", "residual", "holding_rate", "aged_fee_per_unit"),
    "economics": ("unit_cost", "net_price", "holding_rate", "sell_through", "promo_loss", "removal_loss", "promo_share"),
    "capacity": (),
    "supplier": ("moq", "multiple"),
    "ads": ("ads_spend", "cover_low_days", "cover_high_days"),
    "multiwarehouse": ("fba_cover_target_days",),
    "atp": ("on_hand", "atp_inbound", "inbound_alpha", "committed", "reserves", "quality_hold", "fba_dedicated", "central_buffer"),
}
NUMERIC = set().union(*MODULE_FIELDS.values()) | {
    "sellable_qty", "inbound_qty", "lead_time_days", "std_lead", "service_level",
    "avg_daily_sales", "std_daily_sales", "market_share", "target_cover_days",
    "capacity_headroom", "asin_restock_headroom", "max_qty", "unit_cube",
    "promo_net_price", "promo_lift", "days_to_threshold",
}
RATIOS = {"market_share", "sell_through", "promo_share", "inbound_alpha"}
COMMON = ("marketplace", "asin", "inventory_scope", "as_of", "planning_scope",
          "sales_scope", "sales_source", "sales_asin", "variation_scope")


def absent(value):
    return value is None or isinstance(value, str) and not value.strip()


def canonicalize(record):
    if not isinstance(record, dict):
        raise ValueError("Each record must be an object")
    result = {}
    for key, value in record.items():
        key = ALIASES.get(str(key).strip().lower(), str(key).strip().lower())
        if key in result:
            raise ValueError(f"Duplicate field or alias: {key}")
        result[key] = value.strip() if isinstance(value, str) else value
    return result


def load_json(path):
    def unique_object(pairs):
        result = {}
        for key, value in pairs:
            if key in result:
                raise ValueError(f"Duplicate JSON key: {key}")
            result[key] = value
        return result
    def reject_constant(value):
        raise ValueError(f"Non-finite JSON number: {value}")
    def finite_float(value):
        converted = float(value)
        if not math.isfinite(converted):
            raise ValueError(f"Non-finite JSON number: {value}")
        return converted
    with Path(path).open(encoding="utf-8-sig") as handle:
        return json.load(handle, parse_constant=reject_constant, parse_float=finite_float,
                         object_pairs_hook=unique_object)


def read_input(path):
    """Accept JSON records or summary/daily CSV; never discard malformed rows."""
    if Path(path).suffix.lower() != ".csv":
        data = load_json(path)
        if isinstance(data, list):
            return {"records": data}
        if not isinstance(data, dict):
            raise ValueError("JSON input must be a record, record list, or records envelope")
        return data if "records" in data else {"records": [data]}
    with Path(path).open(encoding="utf-8-sig", newline="") as handle:
        reader = csv.reader(handle)
        headers = next(reader, None)
        if not headers or any(not h.strip() for h in headers):
            raise ValueError("CSV needs non-empty headers")
        keys = list(canonicalize(dict.fromkeys(headers)))
        if len(keys) != len(headers):
            raise ValueError("Duplicate CSV header")
        rows = []
        for line, values in enumerate(reader, 2):
            if len(values) != len(headers):
                raise ValueError(f"CSV row {line}: expected {len(headers)} columns, got {len(values)}")
            rows.append(canonicalize(dict(zip(headers, values))))
    if not ({"date", "sales"} & set(keys)):
        return {"records": rows}
    groups = {}
    for row in rows:
        key = tuple(row.get(k, "") for k in ("marketplace", "asin", "sku", "fnsku", "store_id"))
        daily = {"date": row.pop("date", None), "sales": row.pop("sales", None)}
        if key not in groups:
            groups[key] = {**row, "daily_sales": []}
        target = groups[key]
        for name, value in row.items():
            if absent(value):
                continue
            if not absent(target.get(name)) and target[name] != value:
                target.setdefault("conflicts", []).append(f"Inconsistent CSV rows for {name}")
            else:
                target[name] = value
        target["daily_sales"].append(daily)
    return {"records": list(groups.values())}


def validate(payload, policy=None, today=None):
    """Return readiness plus normalized records. Does not import or run models."""
    today = today or date.today()
    result = {"status": "NEEDS_INPUT", "missing_fields": [], "conflicts": [],
              "errors": [], "normalized_records": [], "modules": ["basic"]}

    def issue(kind, index, field, message):
        item = {"record": index, "field": field, "message": message}
        if item not in result[kind]:
            result[kind].append(item)

    if not isinstance(payload, dict) or not isinstance(payload.get("records"), list):
        issue("errors", None, "records", "Expected a records array")
        result["status"] = "INVALID"
        return result
    for key in set(payload) - {"records", "policy", "conflicts"}:
        issue("errors", None, key, "Unknown envelope field; analysis modules must be supplied in policy.modules")
    if policy is not None and "policy" in payload and payload["policy"] != policy:
        issue("conflicts", None, "policy", "Embedded and file policies differ; resolve explicitly")
    policy = policy if policy is not None else payload.get("policy", {})
    if not isinstance(policy, dict):
        issue("errors", None, "policy", "Policy must be an object")
        policy = {}
    for key in set(policy) - {"confirmed", "parameters", "modules", "max_age_days"}:
        issue("errors", None, "policy." + key, "Unknown policy field; check the documented input format")
    parameters = policy.get("parameters", {})
    if not isinstance(parameters, dict):
        issue("errors", None, "policy.parameters", "Parameters must be an object")
        parameters = {}
    try:
        parameters = canonicalize(parameters)
    except ValueError as exc:
        issue("errors", None, "policy.parameters", str(exc))
        parameters = {}
    if parameters and policy.get("confirmed") is not True:
        issue("missing_fields", None, "policy.confirmed", "Confirm supplied shared parameters before use")
        parameters = {}
    modules = policy.get("modules", ["basic"])
    if not isinstance(modules, list) or not all(isinstance(m, str) and m in MODULE_FIELDS for m in modules):
        issue("errors", None, "policy.modules", "Unknown module; use documented module names")
        modules = ["basic"]
    modules = list(dict.fromkeys(["basic"] + modules))
    result["modules"] = modules
    max_age = policy.get("max_age_days")
    if max_age is not None:
        if policy.get("confirmed") is not True:
            issue("missing_fields", None, "policy.confirmed", "Confirm freshness policy before use")
        if isinstance(max_age, bool) or not isinstance(max_age, int) or max_age < 0:
            issue("errors", None, "policy.max_age_days", "Must be a non-negative integer")
            max_age = None
    if not payload["records"]:
        issue("missing_fields", None, "records", "Provide at least one ASIN and inventory record")
    global_conflicts = payload.get("conflicts", [])
    if global_conflicts:
        issue("conflicts", None, "conflicts", str(global_conflicts))
    seen = set()
    prepared = []

    for index, raw in enumerate(payload["records"]):
        try:
            record = canonicalize(copy.deepcopy(raw))
        except ValueError as exc:
            issue("errors", index, "record", str(exc))
            continue
        for field, value in parameters.items():
            if absent(record.get(field)):
                record[field] = copy.deepcopy(value)
        for field in ("modules", "policy"):
            if field in record:
                issue("errors", index, field, "Analysis configuration belongs in the top-level policy, not an individual record")
        if record.get("conflicts"):
            issue("conflicts", index, "conflicts", str(record["conflicts"]))

        def required(field):
            if absent(record.get(field)):
                issue("missing_fields", index, field, "Required for requested analysis")
                return False
            return True

        def number(field, must=False, low=0, high=None):
            if absent(record.get(field)):
                if must:
                    required(field)
                return None
            try:
                if isinstance(record[field], bool):
                    raise ValueError()
                value = float(record[field])
                if not math.isfinite(value) or abs(value) > MAX_PLANNING_VALUE or value < low or high is not None and value > high:
                    raise ValueError()
                record[field] = value
                return value
            except (TypeError, ValueError, OverflowError):
                issue("errors", index, field, f"Expected finite number in [{max(low, -MAX_PLANNING_VALUE)}, {min(high, MAX_PLANNING_VALUE) if high is not None else MAX_PLANNING_VALUE}]")
                return None

        def enum(field, allowed, must=True):
            if absent(record.get(field)):
                if must:
                    required(field)
            elif not isinstance(record[field], str) or record[field] not in allowed:
                issue("errors", index, field, "Expected one of: " + ", ".join(allowed))

        def calendar(field, must=True):
            if absent(record.get(field)):
                if must:
                    required(field)
                return None
            try:
                value = record[field]
                if not isinstance(value, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
                    raise ValueError()
                value = date.fromisoformat(value)
                if value > today:
                    issue("conflicts", index, field, "Date is in the future")
                return value
            except (TypeError, ValueError):
                issue("errors", index, field, "Use valid YYYY-MM-DD date")
                return None

        for field in COMMON:
            required(field)
        for field in COMMON + ("sku", "fnsku", "store_id"):
            if not absent(record.get(field)) and not isinstance(record[field], str):
                issue("errors", index, field, "Expected text")
        for field in ("asin", "sales_asin"):
            if not absent(record.get(field)):
                record[field] = str(record[field]).upper()
                if not re.fullmatch(r"[A-Z0-9]{10}", record[field]):
                    issue("errors", index, field, "ASIN must contain 10 letters or digits")
        if required("marketplace"):
            record["marketplace"] = str(record["marketplace"]).upper()
            if not re.fullmatch(r"[A-Z]{2}", record["marketplace"]):
                issue("errors", index, "marketplace", "Use two-letter marketplace code such as US or UK")
        enum("inventory_scope", ["fba_sellable"])
        enum("planning_scope", ["own_store", "asin_market"])
        enum("sales_scope", ["own_store", "asin_market"])
        enum("sales_source", ["actual", "estimated"])
        enum("variation_scope", ["exact_asin"])
        if record.get("sales_asin") and record.get("asin") and record["sales_asin"] != record["asin"]:
            issue("conflicts", index, "sales_asin", "Demand ASIN differs from inventory ASIN; do not use parent or sibling totals")
        for field in NUMERIC:
            number(field, low=-math.inf if field == "days_to_threshold" else 0, high=1 if field in RATIOS else None)
        for field in ("sellable_qty", "inbound_qty", "lead_time_days", "std_lead", "service_level"):
            number(field, must=True)
        number("service_level", low=0.90, high=0.99)
        snapshot = calendar("as_of")
        if snapshot is not None and max_age is not None and (today - snapshot).days > max_age:
            issue("missing_fields", index, "as_of", "Inventory snapshot exceeds confirmed max_age_days; refresh data")
        if absent(record.get("planning_mode")):
            record["planning_mode"] = "target_cover" if not absent(record.get("target_cover_days")) else "rop"
        enum("planning_mode", ["rop", "target_cover"])
        if record.get("planning_mode") == "target_cover":
            number("target_cover_days", must=True)
        elif record.get("planning_mode") == "rop" and not absent(record.get("target_cover_days")):
            issue("conflicts", index, "planning_mode", "Explicit ROP mode conflicts with supplied target_cover_days; select the intended planning mode")
        key = tuple(str(record.get(k, "")) for k in ("marketplace", "asin", "sku", "fnsku", "store_id"))
        if key in seen:
            issue("conflicts", index, "record", "Duplicate inventory record; resolve instead of summing")
        seen.add(key)

        factor = 1.0
        if record.get("sales_scope") == "asin_market" and record.get("planning_scope") == "own_store":
            factor = number("market_share", must=True, high=1)
        elif record.get("sales_scope") == "own_store" and record.get("planning_scope") == "asin_market":
            issue("conflicts", index, "sales_scope", "Own-store demand cannot represent total ASIN demand")
        elif not absent(record.get("market_share")):
            issue("conflicts", index, "market_share", "Share is only applied when converting ASIN market demand to own-store demand")
        demand = {"record": index, "demand_multiplier": factor}
        has_series = "daily_sales" in record and record["daily_sales"] is not None
        has_summary = any(not absent(record.get(k)) for k in ("avg_daily_sales", "std_daily_sales"))
        if has_series and has_summary:
            issue("conflicts", index, "demand", "Provide daily series or summary, not both")
        if has_series:
            series = record["daily_sales"]
            if not isinstance(series, list):
                issue("errors", index, "daily_sales", "Expected array of {date, sales} objects")
                series = []
            points = []
            for n, point in enumerate(series):
                try:
                    if not isinstance(point, dict) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", str(point.get("date", ""))):
                        raise ValueError()
                    when = date.fromisoformat(point["date"])
                    if isinstance(point.get("sales"), bool):
                        raise ValueError()
                    value = float(point["sales"])
                    if not math.isfinite(value) or value < 0 or value > MAX_PLANNING_VALUE:
                        raise ValueError()
                    if when > today or snapshot is not None and when > snapshot:
                        issue("conflicts", index, f"daily_sales[{n}].date", "Sales date is after snapshot or today")
                    points.append((when, value))
                except (KeyError, TypeError, ValueError, OverflowError):
                    issue("errors", index, f"daily_sales[{n}]", "Each observation needs valid YYYY-MM-DD and finite non-negative sales")
            points.sort(key=lambda p: p[0])
            for previous, current in zip(points, points[1:]):
                if previous[0] == current[0]:
                    issue("conflicts", index, "daily_sales", f"Duplicate sales date: {current[0]}")
                elif current[0] - previous[0] != timedelta(days=1):
                    issue("missing_fields", index, "daily_sales", f"Missing sales dates between {previous[0]} and {current[0]}; do not fill unknown days with zero")
            if len(points) < 2:
                issue("missing_fields", index, "daily_sales", "At least two dated daily observations are required to establish uncertainty")
            demand.update(kind="daily_series", dates=[p[0].isoformat() for p in points],
                          values=[p[1] * factor for p in points] if factor is not None else [],
                          uncertainty="Use selected original forecast model's returned standard deviation")
        else:
            avg = number("avg_daily_sales", must=True)
            std = number("std_daily_sales", must=True)
            start, end = calendar("sales_start"), calendar("sales_end")
            if start and end and start > end:
                issue("errors", index, "sales_start", "Sales period starts after it ends")
            if end and snapshot and end > snapshot:
                issue("conflicts", index, "sales_end", "Sales period ends after inventory snapshot")
            demand.update(kind="summary", avg_daily_sales=avg * factor if avg is not None and factor is not None else None,
                          std_daily_sales=std * factor if std is not None and factor is not None else None)

        for module in modules:
            for field in MODULE_FIELDS[module]:
                number(field, must=True, high=1 if field in RATIOS else None)
        if "capacity" in modules and all(absent(record.get(f)) for f in ("capacity_headroom", "asin_restock_headroom")):
            issue("missing_fields", index, "capacity_headroom|asin_restock_headroom", "At least one applicable capacity limit is required")
        if "supplier" in modules:
            enum("moq_action", ["defer", "raise"])
            number("multiple", must=True, low=1)
        if "ads" in modules:
            enum("ads_status", ["on", "off"])
            enum("ads_intensity", ["low", "ok", "high"])
            cover_low, cover_high = number("cover_low_days"), number("cover_high_days")
            if cover_low is not None and cover_high is not None and cover_low >= cover_high:
                issue("errors", index, "cover_low_days", "Low cover threshold must be below high threshold")
            start, end = calendar("ads_start"), calendar("ads_end")
            if start and end and start > end:
                issue("errors", index, "ads_start", "Ad period starts after it ends")
        if "aged" in modules:
            age, threshold = number("oldest_age_days"), number("aged_threshold_days")
            if age is not None and threshold is not None:
                derived_days = threshold - age
                supplied_days = number("days_to_threshold", low=-math.inf)
                if supplied_days is not None and not math.isclose(supplied_days, derived_days, abs_tol=1e-8):
                    issue("conflicts", index, "days_to_threshold", "Does not match aged_threshold_days minus oldest_age_days")
                elif absent(record.get("days_to_threshold")):
                    record["days_to_threshold"] = derived_days
            if any(not absent(record.get(k)) for k in ("promo_net_price", "promo_lift")):
                number("promo_net_price", must=True)
                number("promo_lift", must=True)
        if "atp" in modules and "channel_buffers" in record:
            buffers = record["channel_buffers"]
            if not isinstance(buffers, dict) or not buffers:
                issue("errors", index, "channel_buffers", "Provide non-empty channel-to-buffer object when publishing quantities")
            else:
                for channel, buffer in buffers.items():
                    try:
                        if not isinstance(channel, str) or not channel.strip() or isinstance(buffer, bool):
                            raise ValueError()
                        value = float(buffer)
                        if not math.isfinite(value) or not 0 <= value <= 1:
                            raise ValueError()
                        buffers[channel] = value
                    except (TypeError, ValueError, OverflowError):
                        issue("errors", index, "channel_buffers." + str(channel), "Expected named channel with buffer between 0 and 1")
        if "multiwarehouse" in modules:
            enum("allocation_rule", ["A", "B", "C", "D"])
            warehouses = record.get("warehouses")
            if not isinstance(warehouses, list) or not warehouses:
                issue("missing_fields", index, "warehouses", "Provide warehouses array with stock, reservations, and transfer lead times")
            else:
                ids = set()
                for n, warehouse in enumerate(warehouses):
                    prefix = f"warehouses[{n}]"
                    if not isinstance(warehouse, dict):
                        issue("errors", index, prefix, "Warehouse must be an object")
                        continue
                    wid = warehouse.get("warehouse_id")
                    if not isinstance(wid, str) or not wid.strip():
                        issue("missing_fields", index, prefix + ".warehouse_id", "Warehouse ID required")
                    elif wid in ids:
                        issue("conflicts", index, prefix + ".warehouse_id", "Duplicate warehouse")
                    else:
                        ids.add(wid)
                    for field in ("on_hand", "inbound_qty", "committed", "reserves", "quality_hold", "fba_dedicated", "transfer_lead_time_days"):
                        value = warehouse.get(field)
                        if absent(value):
                            issue("missing_fields", index, prefix + "." + field, "Required for warehouse allocation")
                        else:
                            try:
                                if isinstance(value, bool) or not math.isfinite(float(value)) or float(value) < 0 or float(value) > MAX_PLANNING_VALUE:
                                    raise ValueError()
                                warehouse[field] = float(value)
                            except (TypeError, ValueError, OverflowError):
                                issue("errors", index, prefix + "." + field, "Expected finite non-negative number")
        result["normalized_records"].append(record)
        prepared.append(demand)

    if result["errors"]:
        result["status"] = "INVALID"
    elif not result["missing_fields"] and not result["conflicts"]:
        result["status"] = "READY"
        result["forecast_inputs"] = prepared
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", required=True, help="Local JSON or UTF-8 CSV")
    parser.add_argument("--policy", help="Optional explicit planning policy JSON")
    parser.add_argument("--output", help="Write readiness JSON only to this explicit path; otherwise stdout")
    args = parser.parse_args()
    try:
        payload = read_input(args.input)
        result = validate(payload, load_json(args.policy) if args.policy else None)
    except (OSError, UnicodeError, ValueError, TypeError) as exc:
        result = {"status": "INVALID", "missing_fields": [], "conflicts": [],
                  "errors": [{"record": None, "field": "input", "message": str(exc)}], "normalized_records": []}
    text = json.dumps(result, ensure_ascii=False, indent=2, allow_nan=False) + "\n"
    if args.output:
        target = Path(args.output)
        source_paths = [Path(args.input)] + ([Path(args.policy)] if args.policy else [])
        if any(target.resolve() == source.resolve() for source in source_paths):
            print("Output must not overwrite an input or policy file", file=sys.stderr)
            return 1
        try:
            target.write_text(text, encoding="utf-8")
        except OSError as exc:
            print(str(exc), file=sys.stderr)
            return 1
    else:
        if hasattr(sys.stdout, "reconfigure"):
            sys.stdout.reconfigure(encoding="utf-8")
        print(text, end="")
    return {"READY": 0, "NEEDS_INPUT": 2, "INVALID": 1}[result["status"]]


if __name__ == "__main__":
    raise SystemExit(main())
