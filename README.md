<p align="center">
  <img src="docs/timeora.png" width="100%" alt="Timeora — Zone Converter &amp; World Clock. Your Time, Your World.">
</p>

<p align="center">
  <strong>Android 8+ &nbsp; · &nbsp; iPhone with iOS 16+ &nbsp; · &nbsp; 16 languages &nbsp; · &nbsp; Offline search</strong>
</p>

<p align="center">
  <a href="#compare-cities">Compare cities</a> &nbsp; · &nbsp;
  <a href="#platforms">Platforms</a> &nbsp; · &nbsp;
  <a href="docs/guide.md">User guide</a> &nbsp; · &nbsp;
  <a href="#build-and-test">Build and test</a> &nbsp; · &nbsp;
  <a href="#data-and-privacy">Data and privacy</a>
</p>

# Timeora

Timeora is an offline world clock and time zone converter for Android and iPhone. Compare local times across more than five million places, find overlapping work hours, and share a meeting time everyone can read in their own time zone.

## Compare cities

**When can London, Dubai, and Tokyo meet?** Add the three cities, choose a date, and drag the daylight bar. Every clock moves together, including the date when a city crosses midnight.

<p align="center"><strong>January 15, 2026</strong><br>
London &nbsp; <strong>08:00</strong> &nbsp; · &nbsp; Dubai &nbsp; <strong>12:00</strong> &nbsp; · &nbsp; Tokyo &nbsp; <strong>17:00</strong></p>

- **Plan a call.** Search the next 48 hours in 15-minute steps using the same local work window for every city.
- **Handle clock changes.** Choose between repeated hours when daylight saving ends. Timeora flags times skipped when clocks move forward.
- **Organize your world.** Group places by team, family, or trip. Collapse a group without excluding its cities from meeting suggestions.
- **Share the result.** Send a local-time summary, open a calendar draft, or share a comparison link with another Timeora user.

## Platforms

**[Android](android/)** · Android 8 or later with an updated System WebView. The native app includes Focus and World home screen widgets.

**[iPhone](ios/)** · Targets iOS 16 or later. The device build requires signing before installation. Physical-device testing is pending. Home screen widgets are currently available only on Android.

Both platforms share the same clock interface, city catalog, and backup format. The [user guide](docs/guide.md) covers location options, custom places, sorting, and moving to another phone.

## Build and test

Run the checks from the repository root with Node.js and Python 3. No package installation is required for these checks.

```sh
node tests/test.cjs
node tests/interface.test.cjs
node tests/backup.test.cjs
python -B tests/check_catalog.py
```

<details>
<summary><strong>Build Android on Windows</strong></summary>

Use JDK 17, Android SDK Build Tools 35.0.0, and platform 35 or 36. Set `DEV_CACHE` to the toolchain directory if it is outside the default sibling folder.

```powershell
python -B android/build.py
```

The build verifies the package signature. Keep your signing files private and backed up. A new key cannot update an installation signed with a different key.

</details>

<details>
<summary><strong>Package an iPhone build</strong></summary>

In GitHub Actions, open [Timeora iPhone](.github/workflows/iphone.yml) and select **Run workflow**. The macOS job compiles a device binary and packages the shared assets. Download the artifact within one day. Sign the package for your device before installing it. Check your account’s included usage before running the job.

</details>

### Repository map

- [Core](core/assets/) — clocks, conversion rules, multilingual interface, and offline search.
- [Android](android/) — Java bridge, manifest, resources, widgets, and build script.
- [iPhone](ios/) — Swift host, WebKit bridge, icons, and app metadata.
- [Tests](tests/) — time calculations, interface behavior, backup validation, and catalog integrity.
- [Tools](tools/) — city data preparation and Android artwork generation.

## Data and privacy

Timeora stores preferences and saved places on the device. Location is optional. You can select a city manually or use the phone’s time zone. Exported backups are unencrypted, and comparison links include city labels and coordinates. Share them only with people you trust.

The offline catalog contains **5,173,601 places across 248 country and territory codes**. Timeora filters, rounds, indexes, and compresses [GeoNames](https://www.geonames.org/) data under [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). The data license applies to the geographic data. See the [catalog notes](docs/guide.md#data-and-attribution) for coverage and limitations.
