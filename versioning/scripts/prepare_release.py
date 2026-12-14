"""Collect verified Android and iPhone artifacts for a Timeora GitHub release."""
from __future__ import annotations

import argparse
import hashlib
import pathlib
import re
import subprocess
import zipfile


ROOT = pathlib.Path(__file__).resolve().parents[2]


def digest(path: pathlib.Path) -> str:
    hasher = hashlib.sha256()
    with path.open("rb") as source:
        for block in iter(lambda: source.read(1024 * 1024), b""):
            hasher.update(block)
    return hasher.hexdigest().upper()


def verified_ipa(path: pathlib.Path) -> bool:
    try:
        with zipfile.ZipFile(path) as archive:
            if archive.testzip() is not None:
                return False
            names = set(archive.namelist())
            app = "Payload/Timeora.app/"
            plist = archive.read(app + "Info.plist").decode("utf-8")
            executable = archive.read(app + "Timeora")
            return (
                "<string>app.timeora.clock</string>" in plist
                and "<string>16.0</string>" in plist
                and len(executable) > 100_000
                and app + "assets/catalog.json" in names
                and app + "assets/geo0.bin" in names
            )
    except (OSError, KeyError, UnicodeDecodeError, zipfile.BadZipFile):
        return False


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apk", type=pathlib.Path, required=True)
    parser.add_argument("--ipa", type=pathlib.Path)
    parser.add_argument("--source-archive", type=pathlib.Path, required=True)
    parser.add_argument("--manifest", type=pathlib.Path)
    args = parser.parse_args()

    version = (ROOT / "versioning/VERSION").read_text(encoding="ascii").strip()
    if not re.fullmatch(r"\d+\.\d+\.\d+", version):
        parser.error("versioning/VERSION must contain an X.Y.Z version")
    manifest = (ROOT / "android/AndroidManifest.xml").read_text(encoding="utf-8")
    match = re.search(r'android:versionCode="(\d+)" android:versionName="([^"]+)"', manifest)
    if not match or match.group(2) != version:
        parser.error("AndroidManifest version metadata does not match versioning/VERSION")

    ios_plist = (ROOT / "ios/Info.plist").read_text(encoding="utf-8")
    if f"<string>{version}</string>" not in ios_plist:
        parser.error("iOS version metadata does not match versioning/VERSION")

    artifacts = [(args.apk, "Android APK")]
    if args.ipa is not None:
        if not verified_ipa(args.ipa):
            parser.error("IPA is invalid or does not contain a Timeora iOS 16+ app")
        artifacts.append((args.ipa, "iPhone IPA"))
    artifacts.append((args.source_archive, "Source archive"))
    for path, _ in artifacts:
        if not path.is_file():
            parser.error(f"artifact does not exist: {path}")

    details = [f"# Release assets for Timeora {version}", ""]
    for path, label in artifacts:
        details.extend([f"- {label}: `{path.name}`", f"  - Size: {path.stat().st_size:,} bytes", f"  - SHA-256: `{digest(path)}`"])
    out = args.manifest or (ROOT / "versioning/releases" / f"v{version}-artifacts.md")
    out.write_text("\n".join(details) + "\n", encoding="utf-8")
    print(out)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
