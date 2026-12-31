<div align="center">

<img src="assets/icon.png" width="96" alt="ROB RUN Desk icon" />

# ROB RUN DESK

### The Windows desk for a ROB RUN week.

Server wipe timer, city clock, base timers, loot check, and a 3D map of Looty Bay. Local notes only. The app does not read game memory.

**Game:** ROB RUN · **Category:** Crime sandbox / MMO · **Age rating:** 18+

[**Download**](https://github.com/dekerIT/robrun-desk/releases/latest)
·
[**Landing page**](https://dekerit.github.io/robrun-desk/)

<br>

[![Windows 10 and 11](https://img.shields.io/badge/WINDOWS-10%20%2F%2011-F4F4F5?style=flat-square&labelColor=151517)](#download)
[![Electron](https://img.shields.io/badge/ELECTRON-F4F4F5?style=flat-square&labelColor=151517)](#build-from-source)
[![Latest release](https://img.shields.io/github/v/release/dekerIT/robrun-desk?style=flat-square&labelColor=151517&color=F4F4F5)](https://github.com/dekerIT/robrun-desk/releases/latest)

</div>

---

ROB RUN lasts one week. You leave prison, work Looty Bay, stash cash, and build in the desert before the federal raid. ROB RUN Desk keeps that week on screen: when the server opened, how long you have been in the city, which base jobs are ready, and which collection pieces to keep.

## Screenshots

<p align="center">
  <img src="docs/assets/screens/week.png" width="49%" alt="Week page with the server wipe timer">
  <img src="docs/assets/screens/city.png" width="49%" alt="City clock for a Looty Bay run">
</p>
<p align="center">
  <img src="docs/assets/screens/base.png" width="49%" alt="Base timers and job presets">
  <img src="docs/assets/screens/loot.png" width="49%" alt="Loot bag and collection sets">
</p>
<p align="center">
  <img src="docs/assets/screens/journal.png" width="49%" alt="Journal for notes after a city run">
  <img src="docs/assets/screens/settings.png" width="49%" alt="Settings for the timer strip, opacity, and alerts">
</p>
<p align="center">
  <img src="docs/assets/screens/timer.png" width="49%" alt="Compact timer strip over the game">
  <img src="docs/assets/screens/map.png" width="49%" alt="3D map of Looty Bay">
</p>

## Download

Grab the installer from the [latest release](https://github.com/dekerIT/robrun-desk/releases/latest).

- **`ROBRUNDesk-Setup-vX.Y.Z.exe`** installs for the current Windows user, adds a Start Menu shortcut, offers a desktop shortcut, and uninstalls cleanly.
- The installer includes the 3D map. When ROB RUN Desk starts, the map opens with it.

## What you can do

- **Week.** Set when your server opened. The desk counts the seven-day federal raid and shows Europe `17:00 UTC` and US East `8:00 PM Eastern` windows in your local time.
- **City.** A 40-minute clock from the moment you enter Looty Bay, with a warning in the last 5 minutes. Criminal, police, and civilian each get a short reminder.
- **Base.** Start grow, cargo, crate, safe, contraband, reactor, and freezer timers. Ready jobs sit in a compact timer strip that you can drag, pin, and fade. F8 hides or shows it.
- **Loot.** Search items by picture and English name. Collection pieces stay marked so they are not sold to the fence one by one.
- **Journal.** A short note after a run, if you want one.
- **Settings.** Change the timer strip opacity, pin, and the main window always-on-top option.
- **Map.** The bundled 3D map of Looty Bay starts with the desk and closes with it.

## Get started

1. Install ROB RUN Desk and open it.
2. On **Week**, set when your server opened.
3. Before a city run, check the leave list and start the city clock when you enter.
4. On **Base**, tap a preset when you plant a bush or load cargo. Use **Timer window** or F8 if you want the countdowns on top of the game. Opacity is in **Settings**.

## Build from source

Windows, Node.js, and Inno Setup 6.

```powershell
npm install
npm run dev
```

```powershell
npm run installer
```

The setup file is written to `artifacts/ROBRUNDesk-Setup-v1.1.0.exe`.

`3dmap/3dmap-test.exe` is stored with Git LFS.

## Release

Push a tag such as `v1.1.0`. GitHub Actions builds the Inno Setup installer and attaches it to the release.

## Data and privacy

- Notes, timers, bag, and journal stay on this PC in local storage.
- The desk does not read game memory, inject into the client, or show other players.
- Collection prices and timer lengths are community numbers and can drift after a patch.

## Disclaimer

ROB RUN Desk is an independent fan project. It is not affiliated with Kefir or ROB RUN. Game names and images belong to their owners.
