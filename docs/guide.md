# Timeora user guide

Timeora works offline on Android and iPhone. Android requires an updated System WebView. The iPhone package requires signing. Location is optional. Select Your City offers phone time zone only, automatic approximate positioning, network location, GPS, or a manual city. GPS requests precise permission only when selected. Sharing and calendar actions open external apps only on request.

## Moving to a new phone

A fresh install has no saved places. Updates preserve existing places. Open Settings → Backup and Restore → Export Settings and Places. Store the JSON document privately. It contains place names, coordinates for saved cities, labels, order and display preferences. Use Import Backup on the destination phone. Review the preview before confirming replacement. The file is unencrypted and limited to 4 MiB. The device permission and current detected position are not transferred.

## Local suggestions

The phone supplies the time zone. With permission, Android location services or Apple Core Location supplies an approximate position. The offline grid uses up to 100 places per country or territory. It rejects positions older than ten minutes (one minute in GPS mode), accuracy worse than 20 km and matches beyond 45 km. This is an estimate. Select Your City lets you override it or resume automatic detection. The time zone alone cannot distinguish Abu Dhabi and Dubai. All other features work without location permission.

## Groups

Open the grid beside + or Settings → Manage Groups. Choose New Group, enter a name and check the places to include. Each place belongs to one group or remains ungrouped. You can also tap a city and select Groups. Tap a group header to collapse or expand it. Collapse All and Expand All include ungrouped places. Use the three dots to rename a group, change membership, move it or delete it while keeping the cities. Turn off Show Groups for a flat list without losing the groups.

The app saves memberships, group order, visibility and individual fold states. Backups include those preferences. Older backups open as a flat list. Folding affects the display only. Hidden places are still included when sharing times or looking for a common meeting time.

## Using the clock

- Tap + to find places by name, country or zone. Type 3pm or 15:00 to set that time in a saved city. Add a custom place with its region and zone when a settlement is missing.
- Tap a time to open the platform time picker. Hold a city row above the slider, then drag to reorder. Dropping in a new position saves the visible order as manual. Slide the daylight bar to compare. Tap the city to change the reference, date, order or label and see the next scheduled offset change. Swipe left to confirm deletion. The first saved place remains the reference even when sorting by name.
- The date button uses the reference city's date. Back to Now resumes live time. A skipped time is rejected. The time picker offers both offsets during a repeated hour. The slider keeps the current offset where possible.
- Share local times, send a timeora://compare link, or open a calendar draft. The deep link requires Timeora and a client that supports custom links. Links contain the shared labels and coordinates. A shared slot uses the same local work hours across cities, in 15-minute steps for the next 48 hours, without holiday or weekday filters.
- On Android, add a Focus or World widget from Settings or your launcher. The widgets show live time for the first one or three saved cities. Version 1.0.3 supports Arabic, Simplified Chinese, English, French, German, Indonesian, Italian, Japanese, Korean, Portuguese, Russian, Spanish, Tajik, Turkish, Ukrainian and Uzbek. Language labels pair English and native names. Choose 12 or 24 hours from Settings → Time Format. Place names depend on available source names.

## Data and attribution

Derived from [GeoNames](https://www.geonames.org/) under [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). The 2026-12-12 build filters populated places with a country code and timezone, excluding historical, abandoned and destroyed settlements. It rounds coordinates, selects a local, ASCII and available Arabic name, joins administrative labels and compresses prefix blocks. There are 5,173,601 records across 248 country and territory codes. Records may overlap or be incomplete. Country results highlight 15 places. Narrow city searches by spelling the name. Very short prefixes return a subset. Time Zones includes named entries with explicit offsets. PST, PDT and PT select the same America/Los_Angeles clock. Its abbreviation and offset change with the selected date. GST uses Asia/Dubai. CST has distinct Chinese and North American entries.

Time conversion uses the installed WebView Intl database. Transition descriptions use Android java.time or Apple Foundation. Keep both updated since different versions can disagree. Zones unknown to the WebView are filtered. The sunrise and sunset gradient is an approximation, using the solar declination and equation of time. Custom places without coordinates have a plain track.

## Build with PowerShell

Use Python 3, JDK 17, Android SDK build tools 35.0.0 and platform 35 or 36. The default tool root is the sibling DevCache folder. Set DEV_CACHE to override it. Expected subdirectories are java-jvm/jdk17/<jdk>/bin and android/sdk. Build intermediates are kept in DevCache.

```powershell
python -B android/build.py
```

The build verifies the signature and writes the versioned APK to your Desktop. Keep **signing/** private and back up both files securely. Losing them prevents in-place updates. The first build in a new clone generates a new identity if none is present. Increase versionCode for distribution updates. The APK and signing credentials are intentionally excluded from Git.

## Refresh the offline catalogue

This is a maintainer update. It replaces generated assets. Start with a clean checkout. The full download and temporary sort database require several gigabytes of free space. Rebuild and distribute a signed app update afterward. Tool and test scripts live outside the repository in DevCache.

```powershell
$env:TIMEORA_PROJECT_ROOT = (Get-Location).Path
$env:DEV_CACHE = Join-Path (Split-Path -Parent $env:TIMEORA_PROJECT_ROOT) "DevCache"
$env:TIMEORA_TOOLS = Join-Path $env:DEV_CACHE "timeora\tools"
$env:TIMEORA_TESTS = Join-Path $env:DEV_CACHE "timeora\tests"
$env:TIMEORA_WORKSPACE = Join-Path $env:DEV_CACHE "timeora\work"
New-Item -ItemType Directory -Force $env:TIMEORA_WORKSPACE | Out-Null
$env:TEMP=$env:TMP=$env:TIMEORA_WORKSPACE
curl.exe -fL https://download.geonames.org/export/dump/allCountries.zip -o $env:TIMEORA_WORKSPACE/world.zip
curl.exe -fL https://download.geonames.org/export/dump/admin1CodesASCII.txt -o $env:TIMEORA_WORKSPACE/admin.txt
python -B "$env:TIMEORA_TOOLS\catalog.py" --world
python -B "$env:TIMEORA_TOOLS\pack.py"
python -B "$env:TIMEORA_TOOLS\nearby.py"
python -B android/build.py
```

Marketing artwork is stored in `assets/marketing/`. Development artwork generators and catalog utilities are kept in the external DevCache folder, not in this repository.

## Design and verification

The supplied Savvy Time screenshots guided the dark palette, action placement, daylight bars, modal sheet and layout. The 1080-pixel frames were compared against a 1080 × 2400 Android 14 emulator at 420 dpi. Craft Anything 0.7.0 android-package-show inspected the provided base package. Its manifest identified separate world and focus widgets. No original executable or bundled city data is distributed here.

Reference implementations reviewed include [Phil’s Time](https://github.com/philnash/time.philna.sh) for the reference city and shareable state, [Timeconverter](https://github.com/MiguVT/Timeconverter) for multilingual search and appearance, and [timezone-converter](https://github.com/mlocati/timezone-converter) for synchronized timestamp views. The app omits advertising, subscriptions, crash analytics and links to the reference publisher. No store listing or support address has been configured.
