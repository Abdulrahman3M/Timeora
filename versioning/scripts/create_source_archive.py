"""Create a reproducible source ZIP from the current Git release tree."""
from __future__ import annotations

import argparse
import pathlib
import subprocess
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[2]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=pathlib.Path, required=True)
    parser.add_argument("--ref", default="HEAD")
    args = parser.parse_args()
    version = (ROOT / "versioning/VERSION").read_text(encoding="ascii").strip()
    prefix = f"timeora-{version}-source/"
    listing = subprocess.run(
        ["git", "-C", str(ROOT), "ls-tree", "-r", "--name-only", args.ref],
        check=True,
        capture_output=True,
        text=True,
        encoding="utf-8",
    ).stdout.splitlines()
    include = [
        name for name in listing
        if not name.startswith("signing/")
        and not name.endswith((".apk", ".aab", ".ipa", ".p12", ".jks", ".keystore", ".secret"))
        and name not in {".env", "local.properties", "maps.properties"}
    ]
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(args.output, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as archive:
        for name in include:
            blob = subprocess.run(
                ["git", "-C", str(ROOT), "show", f"{args.ref}:{name}"],
                check=True,
                capture_output=True,
            ).stdout
            archive.writestr(prefix + name, blob)
    print(args.output)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
