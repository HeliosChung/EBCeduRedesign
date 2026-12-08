#!/usr/bin/env python3
"""
Bulk-seed 1,160 cleaned instructors from client/src/data/instructors_cleaned.json
into Supabase PostgreSQL after running legacy_backup/docs/schema.sql.

Usage:
  1. Ensure `.env` or `.env.local` (or shell env) defines:
       VITE_SUPABASE_URL=https://<project-ref>.supabase.co
       SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
  2. Dry-run verification:
       python scripts/seed_supabase.py --dry-run
  3. Execute full upsert (idempotent):
       python scripts/seed_supabase.py
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import time
from pathlib import Path
from typing import Any

import requests

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

DEFAULT_JSON_PATH = Path("client/src/data/instructors_cleaned.json")


def load_dotenv_files() -> None:
    for candidate in (Path(".env.local"), Path(".env")):
        if not candidate.exists():
            continue
        for raw_line in candidate.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            k = k.strip()
            v = v.strip().strip('"').strip("'")
            if k and k not in os.environ:
                os.environ[k] = v


def chunked(items: list[dict[str, Any]], size: int):
    for i in range(0, len(items), size):
        yield items[i : i + size]


def postgrest_upsert(
    session: requests.Session,
    base_url: str,
    table: str,
    rows: list[dict[str, Any]],
    on_conflict: str,
) -> None:
    url = f"{base_url}/rest/v1/{table}?on_conflict={on_conflict}"
    resp = session.post(
        url,
        json=rows,
        headers={"Prefer": "resolution=merge-duplicates,return=minimal"},
        timeout=30,
    )
    if resp.status_code >= 400:
        raise RuntimeError(
            f"Upsert failed on `{table}` (HTTP {resp.status_code}): {resp.text[:500]}"
        )


def main() -> None:
    parser = argparse.ArgumentParser(description="Seed 1,160 cleaned instructors into Supabase.")
    parser.add_argument("--json", default=str(DEFAULT_JSON_PATH), help="Path to instructors_cleaned.json")
    parser.add_argument("--batch-size", type=int, default=100, help="Rows per batch (default: 100)")
    parser.add_argument("--dry-run", action="store_true", help="Validate payload without calling Supabase")
    args = parser.parse_args()

    load_dotenv_files()

    json_path = Path(args.json)
    if not json_path.exists():
        raise FileNotFoundError(f"Input JSON not found: {json_path}")

    instructors: list[dict[str, Any]] = json.loads(json_path.read_text(encoding="utf-8"))
    print(f"[INFO] Loaded {len(instructors)} instructors from {json_path}")

    # Build normalized rows for `instructors`
    instructor_rows: list[dict[str, Any]] = []
    for item in instructors:
        idx = int(item["id"])
        instructor_rows.append(
            {
                "id": idx,
                "legacy_idx": int(item.get("legacyIdx", idx)),
                "slug": f"instructor-{idx}",
                "name": item["name"],
                "affiliation": item.get("affiliation"),
                "photo_url": item.get("photoUrl") or "/images/instructors/placeholder.webp",
                "has_original_photo": bool(item.get("hasOriginalPhoto", False)),
                "tier": "tier1_verified" if item.get("isFeatured") else "tier2_network",
                "ebc_verified": bool(item.get("isFeatured")),
                "is_featured": bool(item.get("isFeatured", False)),
                "is_new": bool(item.get("isNew", False)),
                "is_published": True,
                "lecture_topics": item.get("lectureTopics") or [],
                "education": item.get("education") or [],
                "career": item.get("career") or [],
                "external_activities": item.get("externalActivities") or [],
                "publications": item.get("publications") or [],
                "etc": item.get("etc"),
                "legacy_specialties": item.get("legacySpecialties") or [],
                "source_url": item.get("sourceUrl"),
            }
        )

    if args.dry_run:
        cat_links = sum(len(x.get("primaryCategories") or []) for x in instructors)
        sub_links = sum(len(x.get("subCategories") or []) for x in instructors)
        print(
            f"[DRY-RUN] Ready to upsert:\n"
            f"  - instructors:              {len(instructor_rows)}\n"
            f"  - instructor_categories:    {cat_links}\n"
            f"  - instructor_subcategories: {sub_links}\n"
            f"  Sample row keys: {list(instructor_rows[0].keys())}"
        )
        return

    supabase_url = (os.environ.get("VITE_SUPABASE_URL") or os.environ.get("SUPABASE_URL") or "").rstrip("/")
    service_key = (os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or "").strip()

    if not supabase_url or not service_key or "your-project-ref" in supabase_url:
        print(
            "[ERROR] Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.\n"
            "        Copy .env.example to .env.local and fill in your Supabase project credentials.",
            file=sys.stderr,
        )
        sys.exit(1)

    session = requests.Session()
    session.headers.update(
        {
            "apikey": service_key,
            "Authorization": f"Bearer {service_key}",
            "Content-Type": "application/json",
        }
    )

    t0 = time.time()

    # 1. Fetch seeded categories & subcategories ID lookup tables from Supabase
    r_cat = session.get(f"{supabase_url}/rest/v1/categories?select=id,slug", timeout=15)
    r_sub = session.get(f"{supabase_url}/rest/v1/subcategories?select=id,slug", timeout=15)
    if r_cat.status_code != 200 or r_sub.status_code != 200:
        raise RuntimeError(
            "Failed to read `categories`/`subcategories`. Did you run `legacy_backup/docs/schema.sql` first?"
        )

    cat_slug_to_id = {row["slug"]: row["id"] for row in r_cat.json()}
    sub_slug_to_id = {row["slug"]: row["id"] for row in r_sub.json()}
    print(f"[INFO] Found {len(cat_slug_to_id)} categories and {len(sub_slug_to_id)} subcategories in Supabase.")

    # 2. Upsert instructors in batches
    done = 0
    for batch in chunked(instructor_rows, args.batch_size):
        postgrest_upsert(session, supabase_url, "instructors", batch, on_conflict="id")
        done += len(batch)
        print(f"[SEED] instructors: {done}/{len(instructor_rows)}")

    # 3. Build & upsert junction rows
    cat_junction_rows: list[dict[str, Any]] = []
    sub_junction_rows: list[dict[str, Any]] = []

    for item in instructors:
        inst_id = int(item["id"])
        for pos, p_slug in enumerate(item.get("primaryCategories") or []):
            cid = cat_slug_to_id.get(p_slug)
            if cid is not None:
                cat_junction_rows.append(
                    {"instructor_id": inst_id, "category_id": cid, "is_primary": pos == 0}
                )
        for s_slug in item.get("subCategories") or []:
            sid = sub_slug_to_id.get(s_slug)
            if sid is not None:
                sub_junction_rows.append({"instructor_id": inst_id, "subcategory_id": sid})

    for batch in chunked(cat_junction_rows, args.batch_size * 2):
        postgrest_upsert(
            session,
            supabase_url,
            "instructor_categories",
            batch,
            on_conflict="instructor_id,category_id",
        )
    print(f"[SEED] instructor_categories: {len(cat_junction_rows)} rows upserted.")

    for batch in chunked(sub_junction_rows, args.batch_size * 2):
        postgrest_upsert(
            session,
            supabase_url,
            "instructor_subcategories",
            batch,
            on_conflict="instructor_id,subcategory_id",
        )
    print(f"[SEED] instructor_subcategories: {len(sub_junction_rows)} rows upserted.")

    elapsed = round(time.time() - t0, 2)
    print(
        f"\n=== SUPABASE SEED COMPLETE ({elapsed}s) ===\n"
        f"  instructors:              {len(instructor_rows)}\n"
        f"  instructor_categories:    {len(cat_junction_rows)}\n"
        f"  instructor_subcategories: {len(sub_junction_rows)}"
    )


if __name__ == "__main__":
    main()
