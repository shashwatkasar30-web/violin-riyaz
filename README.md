# Violin Riyaz

A 24-week violin practice dashboard: Hindustani, Carnatic and Western lessons, a guided tuner, staff and sargam reading,
and an evaluator that scores your recorded takes for pitch, rhythm and stability.

**Open it: https://shashwatkasar30-web.github.io/violin-riyaz/** (allow the microphone for the tuner and recorder)

Recordings and progress stay in your browser; nothing is uploaded. Built with React, TypeScript, Vite and Tailwind.

The raga lessons follow *Tantu Lipi* by Kirti Vyas. The book's scanned pages are not in this repository.

## Run

    npm install
    npm run dev        # open http://localhost:5173

`npm test` runs the pitch, scoring, tuning and transcription checks. `npm run build` rebuilds the curriculum, type-checks and builds.

## Where things are

- `scripts/data/tantu.ts`: transcription of Tantu Lipi, with PDF page numbers.
- `scripts/data/repertoire.ts`: Carnatic, Western, song studies, reading modules.
- `scripts/build-curriculum.ts`: the 24 weeks. Produces `src/data/curriculum.json`.
- `public/tantu/`: the scanned pages. Re-create with `python scripts/render_pages.py <book.pdf>`.

## What is and is not in the data

- All 31 ragas have aroha, avroha and pakad typed in. Sargam or gat compositions are typed for 21 ragas.
- Pages after each raga's first sargam (further gats, alaps, taans) are mostly not typed or proofread; use the scans.
- Taans are typed for Yaman, Bhupali and Bhairav; alap for Bihag. Other taans and alaps are read from the scans.
- Hamir, Kedar, Bageshri and Kamod compositions are corrected or overwritten in the notebook, so they are not typed.
- The transcription was read from handwriting by an AI. Tests confirm beat counts and that each note belongs to its raga,
  which cannot catch a wrong note that is also in the raga. Check each gat against its page the first time you learn it.
- Suzuki piece names and order were typed from memory; compare with your books.
- The repeat counts pencilled beside the Bhupali sargam are not encoded.
- Copyrighted songs (Tujhe Dekha To, Kal Ho Naa Ho, Lag Ja Gale, Tum Hi Ho, Perfect, Hallelujah, My Heart Will Go On)
  contain a mechanical scale or bowing study, not the melody. Paste notation you own on the lesson page.
- Suzuki Books 1-4 are a checklist apart from a few public-domain pieces. Wohlfahrt and Kayser etudes are not typed in.
- Gamak and etude drills marked "Original study" were written for this app.

## Scoring

Efficiency = 50% pitch + 30% rhythm + 20% completeness and stability. Pitch: full marks within 10 cents, zero at 60.
Rhythm is measured after removing the constant delay of your microphone, so it judges evenness rather than absolute latency.
Slides and gamaks are judged on where they settle, not on the shape of the ornament. Headphones give the cleanest takes.

## Phone and tablet (private, from anywhere) with Tailscale

1. On the laptop: `winget install --id Tailscale.Tailscale`, then sign in from the Tailscale tray icon.
2. Install the Tailscale app on the phone or tablet and sign in to the same account.
3. On the laptop: `npm run dev` (leave it running).
4. In a second terminal (Administrator if it asks): `tailscale serve --bg 5173`.
   The first time, it may print a link to enable HTTPS for your account; open it and approve, then repeat the command.
5. Open the `https://<laptop-name>.<your-tailnet>.ts.net` address it prints on the phone or tablet and allow the microphone.
   Use "Add to Home Screen" for an icon.

The laptop must be awake. Only devices on your Tailscale account (and anyone you invite to it) can reach the address.
Do not use `tailscale funnel`, which publishes it to the whole internet. Stop sharing with `tailscale serve --bg 5173 off`.
Each device keeps its own progress and recordings.

## Publishing to GitHub Pages

`npm run build:pages` writes `dist-pages/`, the app without the scanned book. Its contents are the `gh-pages` branch.
Never commit `public/tantu/` or `dist/`, which contain the scans; `.gitignore` excludes both.
