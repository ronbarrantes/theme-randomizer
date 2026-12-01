# Theme Randomizer 🎰

A kid-friendly slot machine that picks a random theme. Pull the lever (drag it down or tap it) or press **SPIN!**, and the three reels land on one of 100 themes, with sounds and confetti.

Designed for iPhone and iPad mini in portrait mode.

## Features

- **Working lever:** drag the knob down with a finger and let go past about 60%, or pull it all the way. Tapping it works too. It springs back like a real one.
- **Reels** stop one at a time, left to right, with motion blur, ticking and a bounce.
- **Big result card** with the emoji and name. Tap it to hear the theme read aloud, which helps kids who can't read yet. When sound is on, it's also read out automatically.
- **🔊 / 🔇** sound toggle, remembered between visits.
- **Grown-ups panel:** hold the ⚙️ button for about a second to add or remove themes, or reset to the original 100. Changes are saved in the browser.
- Never picks the same theme twice in a row.

## Develop

```bash
npm install
npm run dev
```

To try it on a phone or iPad on the same Wi-Fi:

```bash
npm run dev -- --host
```

Then open the "Network" URL it prints.

## Build

```bash
npm run build
```

The static site ends up in `dist/` and can be hosted anywhere (Netlify, Vercel, GitHub Pages…). On the iPad or iPhone, use Safari's **Share → Add to Home Screen** for a full-screen, app-like experience.

> Note: on iPhone, the ring/silent switch mutes web sounds. Flip it off if you hear nothing.

## Where things live

- `src/themes.js`: the 100 built-in themes
- `src/App.jsx`: spin logic and layout
- `src/Lever.jsx`: the draggable lever
- `src/Reel.jsx`: a single reel
- `src/sounds.js`: synthesized sound effects and read-aloud
- `src/index.css`: all styling (scales with the screen using container query units)
- `public/icon.svg`: the app icon source; `apple-touch-icon.png`, `icon-192.png` and `icon-512.png` are rendered from it
