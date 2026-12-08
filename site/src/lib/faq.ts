/** Shared by the FAQ section and the FAQPage structured data. Facts from the README and Underset 0.6.0. */
export const FAQ: { q: string; a: string }[] = [
  {
    q: 'Is Underset free?',
    a: 'Yes. Underset is free to download and use for personal use. No account, no subscription.',
  },
  {
    q: 'Does it work on Windows and Mac?',
    a: 'Yes. It runs on Windows 10 (version 1809 or newer) and Windows 11, and on macOS 14 Sonoma or newer, on both Apple Silicon and Intel Macs.',
  },
  {
    q: 'Where do the tracks come from?',
    a: 'Underset reads the public tracklists on 1001Tracklists for the DJ and period you choose, then merges them into one list. Underset is not affiliated with 1001Tracklists.',
  },
  {
    q: 'Which DJs can I search?',
    a: 'Any artist whose sets have tracklists published on 1001Tracklists. Type their name, pick a period, and Underset does the digging.',
  },
  {
    q: 'What happens to IDs and repeated tracks?',
    a: 'By default they are left out, so you get each track once. If you want them, turn on "Include IDs and unreleased" before you search.',
  },
  {
    q: 'Can I listen to the tracks and keep them?',
    a: 'Underset does not play audio itself: each identified track opens on Spotify, SoundCloud or Apple Music. Like tracks, sort them into your own crates, and export a list or a crate as TXT, CSV, TSV, JSON or HTML.',
  },
  {
    q: 'What are Hidden Gems?',
    a: 'Every track you find gets a Gem Score from 0 to 100, worked out from your own history: how rarely it shows up in the sets you have read, how many DJs play it, and whether a DJ you follow does. Hidden Gems lists your rarest tracks first, each with the reason it scored. Rare means rare in your history, not in the whole world.',
  },
  {
    q: 'How does Release Radar work?',
    a: 'Add IDs and unreleased tracks to the radar. While Underset is open it re-reads their tracklists, to see if an ID got a name, and looks identified tracks up on Apple Music. A match is shown as a possible release, and you confirm it. It does not check while the app is closed.',
  },
  {
    q: 'Do I need an account? Where is my data?',
    a: 'No account. Your library, likes, crates, notes, search history and feed are stored on your computer. Underset reads public tracklists on 1001Tracklists and, unless you turn it off, sends artist and title to Apple\'s public search for artwork and release dates.',
  },
  {
    q: 'Can I use it on my phone?',
    a: 'Underset is a desktop app for Windows and macOS. On your phone you can try the live preview: type a DJ’s name to see every set they played in the last 12 months and how many tracks are identified. For the track names, send yourself the link and download Underset on your computer.',
  },
]
