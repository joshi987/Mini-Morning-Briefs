from dataclasses import dataclass
from datetime import date
from decimal import Decimal, InvalidOperation
from typing import Dict, Optional, Tuple


@dataclass(frozen=True)
class ValidPriceRow:
    trade_date: date
    symbol: str
    name: str
    sector: str
    open: Decimal
    high: Decimal
    low: Decimal
    close: Decimal
    volume: int


def _parse_positive_decimal(raw: str, field: str) -> Tuple[Optional[Decimal], Optional[str]]:
    value = (raw or "").strip()
    if not value:
        return None, f"missing {field}"
    try:
        dec = Decimal(value).quantize(Decimal("0.01"))
    except InvalidOperation:
        return None, f"invalid {field}={value!r}"
    if dec <= 0:
        return None, f"non-positive {field}={dec}"
    return dec, None


def validate_row(raw: Dict[str, str]) -> Tuple[Optional[ValidPriceRow], Optional[str]]:
    """Validate a single CSV row. Returns (ValidPriceRow, None) or (None, reason)."""
    raw_date = (raw.get("date") or "").strip()
    if not raw_date:
        return None, "missing date"
    try:
        trade_date = date.fromisoformat(raw_date)
    except ValueError:
        return None, f"invalid calendar date={raw_date!r}"

    symbol = (raw.get("symbol") or "").strip().upper()
    name = (raw.get("name") or "").strip()
    sector = (raw.get("sector") or "").strip()
    if not symbol:
        return None, "missing symbol"
    if not name:
        return None, "missing name"
    if not sector:
        return None, "missing sector"

    prices = {}
    for field in ("open", "high", "low", "close"):
        parsed, err = _parse_positive_decimal(raw.get(field, ""), field)
        if err:
            return None, err
        prices[field] = parsed

    if prices["high"] < prices["low"]:
        return None, f"high ({prices['high']}) < low ({prices['low']})"
    if prices["open"] > prices["high"] or prices["open"] < prices["low"]:
        return None, f"open ({prices['open']}) outside [low={prices['low']}, high={prices['high']}]"
    if prices["close"] > prices["high"] or prices["close"] < prices["low"]:
        return None, f"close ({prices['close']}) outside [low={prices['low']}, high={prices['high']}]"

    raw_volume = (raw.get("volume") or "").strip()
    if not raw_volume:
        return None, "missing volume"
    try:
        vol_dec = Decimal(raw_volume)
        if vol_dec != int(vol_dec):
            return None, f"non-integer volume={raw_volume!r}"
        volume = int(vol_dec)
    except (InvalidOperation, ValueError):
        return None, f"invalid volume={raw_volume!r}"
    if volume < 0:
        return None, f"negative volume={volume}"

    return (
        ValidPriceRow(
            trade_date=trade_date,
            symbol=symbol,
            name=name,
            sector=sector,
            open=prices["open"],
            high=prices["high"],
            low=prices["low"],
            close=prices["close"],
            volume=volume,
        ),
        None,
    )
