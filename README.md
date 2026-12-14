<p align="center">
  <img src="assets/timeora.png" width="100%" alt="Timeora — Zone Converter &amp; World Clock. Your Time, Your World.">
</p>

<p align="center">
  <img src="assets/android.svg" alt="Android 8+">
  <img src="assets/iphone.svg" alt="iPhone iOS 16+">
  <img src="assets/languages.svg" alt="16 languages">
  <img src="assets/search.svg" alt="Offline search">
</p>

<p align="center">
  <a href="#compare-cities">Compare cities</a> &nbsp; · &nbsp;
  <a href="#platforms">Platforms</a> &nbsp; · &nbsp;
  <a href="docs/guide.md">User guide</a> &nbsp; · &nbsp;
  <a href="#build-from-source">Build from source</a> &nbsp; · &nbsp;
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
- **Make it yours.** Adjust clock and city text size and choose a cyan, gold, or violet highlight.
- **Share the result.** Send a local-time summary, open a calendar draft, or share a comparison link with another Timeora user.

## Platforms

**[Android](android/)** · Android 8 or later with an updated System WebView. The native app includes Focus and World home screen widgets.

**[iPhone](ios/)** · Targets iOS 16 or later. The device build requires signing before installation. Physical-device testing is pending. Home screen widgets are currently available only on Android.

Both platforms share the same clock interface, city catalog, and backup format. The [user guide](docs/guide.md) covers location options, custom places, sorting, and moving to another phone.

## Build from source

### Android on Windows

<details>
<summary><strong>Build requirements</strong></summary>

Use Python 3, JDK 17, Android SDK Build Tools 35.0.0, and platform 35 or 36. The default tool root is the sibling DevCache folder. Set `DEV_CACHE` to override it. Expected subdirectories are `java-jvm/jdk17/<jdk>/bin` and `android/sdk`. No Gradle or npm installation is needed.

```powershell
python -B android/build.py
```

The build verifies the package signature and writes the versioned Android package to your Desktop. Keep signing files private and backed up. Never generate a replacement identity for an update.

</details>

<details>
<summary><strong>Package an iPhone build</strong></summary>

The iPhone host is in [ios/](ios/). GitHub Actions builds an unsigned device archive from the tagged source. An Apple development or distribution signature is required before installing it on a physical iPhone.

</details>

### Repository map

- [Core](core/assets/) — clocks, conversion rules, multilingual interface, offline search, and the separate GeoNames data license.
- [Android](android/) — Java bridge, manifest, resources, widgets, and build script.
- [iPhone](ios/) — Swift host, WebKit bridge, icons, and app metadata.
- [Store artwork](assets/marketing/) — current store-ready promotional images.
- [Versioning](versioning/) — current version, changelog, release notes, and packaging helpers.

## Store artwork

The current store artwork uses real screens from the latest app interface, presented in matching phone frames. The set covers city comparison, offline search, sharing, settings, and clock appearance.

<p align="center"><a href="assets/marketing/preview.png"><img src="assets/marketing/preview.png" width="100%" alt="Timeora feature preview: world clock, offline search, time sharing, and appearance controls"></a></p>

<p align="center">
  <a href="assets/marketing/world.png"><img src="assets/marketing/world.png" width="18%" alt="World clock"></a>
  <a href="assets/marketing/search.png"><img src="assets/marketing/search.png" width="18%" alt="Offline place search"></a>
  <a href="assets/marketing/share.png"><img src="assets/marketing/share.png" width="18%" alt="Share a local time"></a>
  <a href="assets/marketing/settings.png"><img src="assets/marketing/settings.png" width="18%" alt="Timeora settings"></a>
  <a href="assets/marketing/appearance.png"><img src="assets/marketing/appearance.png" width="18%" alt="Clock appearance controls"></a>
</p>

## Data and privacy

Timeora stores preferences and saved places on the device. Location is optional. You can select a city manually or use the phone’s time zone. Exported backups are unencrypted, and comparison links include city labels and coordinates. Share them only with people you trust.

The offline catalog contains **5,173,601 places across 248 country and territory codes**. Timeora filters, rounds, indexes, and compresses [GeoNames](https://www.geonames.org/) data under [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). The data license applies to the geographic data. See the [catalog notes](docs/guide.md#data-and-attribution) for coverage and limitations.
