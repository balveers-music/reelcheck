# ReelCheck

Private, browser-native technical quality checks for vertical videos. Version 0.1.0 is a small, dependency-free prototype; it does not require an API key, a server, or a login.

## Run
Open `index.html` in a modern browser (Chrome, Edge, Firefox or Safari, subject to the browser’s supported video codecs). Choose an MP4/MOV, select the length profile, optionally choose an SRT/VTT file, and click **Check my reel**. It reads only the files you select locally; no analytics, networking, uploads, or external services. Save a JSON report or copy the text summary.

## What it actually checks
- Decoded video duration, dimensions, 9:16 tolerance, suggested 1080×1920 resolution.
- MP4/MOV audio track count, using ISO base media metadata (unknown for unsupported containers). This is not an audible-track integrity check.
- Seven sampled decoded stills, advisory near-black and low edge-variation warnings. A warning is not proof of bad content; seven samples cannot inspect the entire reel.
- Optional SRT/VTT timestamps, invalid durations, overlap and timestamps after the video duration.
- Exportable deterministic check results, no file bytes in JSON.

This tool does **not** identify music, certify copyright or monetization eligibility, measure exact karaoke accuracy, detect a mixed duplicate soundtrack, certify native social sound, or guarantee platform acceptance. It does not publish anything.

## Development
No build step or packages. Use `node tests/test.js` to run core logic tests. Run `python3 -m http.server 8000` from this folder for optional local HTTP testing; opening the file directly also works.

## Roadmap
- Codec and frame-rate metadata with container-specific parsing.
- Optional local decoded audio loudness and clipping checks.
- More caption tests and language-specific accessibility.
- User-configurable safe-area overlays and sample intervals.
- CI and browser accessibility checks.

## License
MIT. Keep private creator videos, personal data, credentials and copyrighted example media out of public issues and contributions.

## Verification (v0.1.0)
Node core tests passed. The cloud Chrome preview ran against a locally generated 2-second 360×640 MP4 with one synthetic-tone audio track: reported 2 s, portrait 9:16, 1 audio track, low-resolution warning, seven sampled frames and no caption file; JSON download succeeded. Mobile CSS is responsive, but the actual Android file-selection flow has not yet been device-tested.

Generate a comparable fixture with: `ffmpeg -f lavfi -i testsrc2=size=360x640:rate=12 -f lavfi -i sine=frequency=440:sample_rate=44100 -t 2 -c:v libx264 -pix_fmt yuv420p -c:a aac -movflags +faststart fixture.mp4`.
