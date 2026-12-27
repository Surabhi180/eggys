# 🥚 Eggys

[**Open Eggys on Vercel**](https://eggys-eta.vercel.app/)

Eggys is a compact, illustrated egg timer for desktop and mobile browsers. Pick an egg, watch the pot count down, and listen for the kitchen bell. You can drag the timer around the page or shrink it to a small strip while you cook.

**Try it in five seconds.** Select **Start → Test alarm · 5 sec**. When the bell rings, press **Done** to reveal the happy egg.

<p align="center">
  <img src="docs/welcome.png" width="32%" alt="Welcome screen with the Start button">
  <img src="docs/selection.png" width="32%" alt="Four illustrated cooking presets and the five-second alarm test">
  <img src="docs/countdown.png" width="32%" alt="Soft Boil countdown with Pause and Cancel controls">
</p>

## Choose a cooking time

Selecting a preset starts the countdown immediately. These times are starting points. Egg size, starting temperature and cooking method can affect the result.

| Preset | Countdown |
| --- | ---: |
| Normal Boil | 8:00 |
| Hard Boil | 12:00 |
| Soft Boil | 6:00 |
| Poached Egg | 4:00 |

- **Pause** freezes the remaining time. **Resume** continues from there. **Cancel** takes you back to the presets.
- **Mini mode** keeps the countdown and controls visible inside the page. Use the minus button to shrink the timer and the expand button to restore it. The timer expands automatically at zero.
- **Sound** is controlled by the speaker button. With sound enabled, the clock button lets you turn off ticking while keeping the button sounds and bell. Eggys remembers both preferences in your browser.

## When the timer reaches zero

| The bell rings | After you press Done |
| :---: | :---: |
| <img src="docs/alarm.png" width="320" alt="Time’s up at 0:00 with Done and Snooze buttons"> | <img src="docs/ready.png" width="320" alt="The smiling egg on a plate with Close and Snooze buttons"> |
| **Done** silences the repeating bell and reveals the ready screen. | The illustration stays visible until you choose **Close** to return home or **Snooze** to restart. |

**Snooze** starts a fresh one-minute countdown from either screen.

> Keep the tab open and the device awake to hear the alarm. Browsers can delay alerts in background tabs and may require a click to enable audio after a refresh. Use one tab at a time because tabs share the same saved timer.

## Run locally

Use Node.js 24 and npm. Eggys runs entirely in the browser. It needs no account, database, API keys or environment variables.

```sh
git clone https://github.com/Surabhi180/egg_timer.git
cd egg_timer
npm ci
npm run dev
```

Open the local URL printed by Vite. To type-check the project, build it and serve the production files locally, run these commands in the project directory.

```sh
npm run build
npm run preview
```

The production build goes into `dist/`. Vercel builds the connected GitHub repository when changes reach `main`.

## How it works

Eggys uses React, TypeScript and Vite. A running timer stores its finish time and recalculates the remaining seconds from the current clock. This keeps the countdown accurate when a browser delays updates. Pausing saves the remaining duration instead. Local storage lets the app restore the timer after a refresh.

| File | What to change |
| --- | --- |
| [src/timer.ts](src/timer.ts) | Edit the minutes in `recipes`, countdown logic or saved timer state. |
| [src/main.tsx](src/main.tsx) | Adjust screen transitions, buttons, drag behavior and mini mode. |
| [src/sound.ts](src/sound.ts) | Tune the Web Audio effects for button pops, ticking and the two-tap bell. |
| [src/style.css](src/style.css) | Customize the gingham background, timer frame, responsive sizing and reduced-motion styles. |
| [public/](public/) | Find the original watercolor background and egg illustrations exported from the Eggys Figma design. |

The interface uses [Jolly Lodger](https://fontsource.org/fonts/jolly-lodger) from Fontsource and [Lucide](https://lucide.dev/) icons.
