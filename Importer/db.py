from typing import Iterable, Tuple
import psycopg
from validator import ValidPriceRow

UPSERT_INSTRUMENT_SQL = """
INSERT INTO instruments (symbol, name, sector)
VALUES (%s, %s, %s)
ON CONFLICT (symbol) DO UPDATE
SET name = EXCLUDED.name,
    sector = EXCLUDED.sector
"""

INSERT_PRICE_SQL = """
INSERT INTO daily_prices (symbol, date, open, high, low, close, volume)
VALUES (%s, %s, %s, %s, %s, %s, %s)
ON CONFLICT (symbol, date) DO NOTHING
"""


def import_rows(database_url: str, rows: Iterable[ValidPriceRow]) -> Tuple[int, int]:
    """Insert validated rows idempotently. Returns (inserted_count, duplicate_skipped_count)."""
    inserted = 0
    duplicates = 0
    seen_instruments = set()

    with psycopg.connect(database_url) as conn:
        with conn.cursor() as cur:
            for row in rows:
                if row.symbol not in seen_instruments:
                    cur.execute(UPSERT_INSTRUMENT_SQL, (row.symbol, row.name, row.sector))
                    seen_instruments.add(row.symbol)

                cur.execute(
                    INSERT_PRICE_SQL,
                    (
                        row.symbol,
                        row.trade_date,
                        row.open,
                        row.high,
                        row.low,
                        row.close,
                        row.volume,
                    ),
                )
                if cur.rowcount == 1:
                    inserted += 1
                else:
                    duplicates += 1
        conn.commit()

    return inserted, duplicates
