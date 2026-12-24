import argparse
import csv
import logging
import os
import sys
from pathlib import Path
from typing import List

try:
    from dotenv import load_dotenv
except ImportError:  # pragma: no cover - optional when env vars are already set
    def load_dotenv(*_args, **_kwargs):
        return False
from validator import ValidPriceRow, validate_row

logging.basicConfig(
    level=logging.INFO,
    format="%(levelname)s: %(message)s",
)
logger = logging.getLogger("importer")

DEFAULT_CSV = Path(__file__).resolve().parent.parent / "Data" / "mini_morning_brief_sample_data.csv"


def load_and_validate(csv_path: Path) -> tuple[List[ValidPriceRow], int]:
    valid_rows: List[ValidPriceRow] = []
    invalid_count = 0

    with csv_path.open("r", encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        for line_num, raw in enumerate(reader, start=2):
            parsed, error = validate_row(raw)
            if error:
                invalid_count += 1
                logger.warning(
                    "Skipping row %d (%s %s): %s",
                    line_num,
                    raw.get("date", ""),
                    raw.get("symbol", ""),
                    error,
                )
            else:
                valid_rows.append(parsed)

    return valid_rows, invalid_count


def main() -> int:
    load_dotenv(Path(__file__).resolve().parent.parent / ".env")

    parser = argparse.ArgumentParser(description="Import Mini Morning Brief CSV into PostgreSQL.")
    parser.add_argument("--csv", type=Path, default=DEFAULT_CSV, help="Path to sample CSV file")
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Validate CSV rows and log skipped rows without writing to PostgreSQL",
    )
    args = parser.parse_args()

    if not args.csv.exists():
        logger.error("CSV file not found: %s", args.csv)
        return 1

    valid_rows, invalid_count = load_and_validate(args.csv)
    total_rows = len(valid_rows) + invalid_count

    if args.dry_run:
        seen_keys = set()
        dup_count = 0
        for row in valid_rows:
            key = (row.symbol, row.trade_date)
            if key in seen_keys:
                dup_count += 1
                logger.warning("Duplicate row detected (dry-run): %s %s", row.trade_date, row.symbol)
            seen_keys.add(key)
        logger.info(
            "Dry run complete — total: %d, unique valid: %d, invalid skipped: %d, duplicates: %d",
            total_rows,
            len(seen_keys),
            invalid_count,
            dup_count,
        )
        return 0

    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        logger.error("DATABASE_URL is not set. Copy .env.example to .env and configure it.")
        return 1

    from db import import_rows

    inserted, duplicates = import_rows(database_url, valid_rows)
    logger.info(
        "Import complete — total: %d, inserted: %d, invalid skipped: %d, duplicates skipped: %d",
        total_rows,
        inserted,
        invalid_count,
        duplicates,
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
