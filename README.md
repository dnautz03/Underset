# Underset

Type a DJ's name. Underset finds their sets on 1001Tracklists and gives you
every track they played, without IDs, unreleased tracks or duplicates. You can save the list
as a `.txt` file, and each track has Spotify / SoundCloud shortcuts so you can listen to it.

Free desktop app for **Windows** and **macOS**.

![Underset: type a DJ, get every track](images/demo.gif)

---

## Download

Go to **[Releases](../../releases/latest)** and download the file for your computer:

| Computer | File | Needs |
|---|---|---|
| Windows | **[Underset-Setup.exe](../../releases/latest/download/Underset-Setup.exe)** | Windows 10 (1809 or newer) or Windows 11 |
| Mac | **[Underset-macOS.dmg](../../releases/latest/download/Underset-macOS.dmg)** | macOS 14 Sonoma or newer, Apple Silicon (M1–M4) or Intel |

The release page lists the **SHA-256** fingerprint of each file, so you can check that your
download was not changed.

---

## Windows

1. Double-click **Underset-Setup.exe**.
2. The first time, Windows may show **"Windows protected your PC"**.
   Click **More info** → **Run anyway**. *(Why: see below.)*
3. Read and accept the terms, then click **Next** → **Install**. Underset opens when it's done.

The installer puts Underset only in your own user folder: it needs **no administrator
password**, adds nothing that runs in the background and installs nothing else.
To remove it: **Settings → Apps → Underset → Uninstall** (this also deletes its downloaded pages).

### Is it safe? Why does Windows warn me?

"Windows protected your PC" means **Windows doesn't know this program yet**. It does not mean a
virus was found. Windows shows it for every new program that is not signed with a paid
certificate and that few people have downloaded so far. When Microsoft Defender finds
malware, it shows a different warning, removes the file and offers no "Run anyway" button.

Want to check for yourself? Compare the file's SHA-256 with the one on the release page,
scan it with your antivirus, or upload it to [virustotal.com](https://www.virustotal.com)
before you run it.

---

## Mac

1. Double-click **Underset-macOS.dmg**. A window opens with Underset and your Applications folder.
2. Drag **Underset** onto **Applications**.
3. Open **Applications** and double-click Underset.

### "Apple could not verify Underset is free of malware"

**This message is expected.** macOS shows it for every app that isn't registered with Apple
(registration costs $99/year, and Underset is a free app). It does not mean the app
is harmful. To open it, do this **once**:

1. In the warning, click **Done** (not "Move to Trash").
2. Open **System Settings** → **Privacy & Security**.
3. Scroll down. Next to *"Underset" was blocked…*, click **Open Anyway**.
4. Confirm with **Open Anyway** and your Mac password (or Touch ID).

From then on Underset opens normally with a double click.

<details>
<summary>It says the app "is damaged and can't be opened"</summary>

Open the **Terminal** app, paste this line, press Enter, then open Underset again:

```
xattr -dr com.apple.quarantine /Applications/Underset.app
```
</details>

### First start on Mac

Underset tells you it needs to download its components (Python and the window
libraries): about **0.5 GB** to download, **1.5 GB** on disk. It asks before doing anything.
Click **Install** and wait a few minutes; the app then opens by itself. This happens only once,
needs no administrator password and changes nothing else on your Mac.

---

## How to use it

1. Type the artist's name. **Simple** mode (the default) looks at the last 12 months and
   keeps released tracks only.
2. Click **Find tracks**.
3. Sometimes 1001Tracklists asks you to prove you are human. A small window opens:
   answer the check there and Underset carries on by itself.
4. Look through the sets, listen with the Spotify / SoundCloud icons, then click
   **Save list** to get a `.txt` with one *Artist – Title* per line. Listening to the set
   recording? Turn on **Timestamps** to see when each track plays in the set.

Want another period, only the latest set, or IDs and unreleased tracks too? Switch to
**Advanced**: pick a period (quick buttons, **Latest** for the most recent set, or **Custom**
for exact dates) and turn on **Include IDs and unreleased**. Underset remembers your choice.

| 1. Type the artist | 2. Underset reads the sets | 3. Every track, ready to save |
|---|---|---|
| ![Search](images/1-search.png) | ![Reading](images/2-reading.png) | ![Results](images/3-results.png) |

---

## Good to know

- Underset reads the public pages of 1001Tracklists slowly (one page every 8 seconds,
  as the site asks), so a long period can take a few minutes. Pages are cached, so running
  the same search again is fast.
- "ID" / "unreleased" are filtered using the markings in the tracklists. This does **not**
  check whether a track has officially been released.
- The Spotify / SoundCloud icons appear only when the tracklist links the track there.
  They open a search on that platform.
- Underset is not affiliated with 1001Tracklists, Spotify or SoundCloud.

---

## License

Free to download and use. The app and its code are not open source: see [LICENSE](LICENSE).
