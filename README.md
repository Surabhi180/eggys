# Eggys

<img src="docs/welcome.png" width="24%" alt="Eggys welcome screen"> <img src="docs/selection.png" width="24%" alt="Cooking presets"> <img src="docs/countdown.png" width="24%" alt="Active countdown"> <img src="docs/ready.png" width="24%" alt="Eggs ready">
A compact React and TypeScript egg timer built with the artwork from eggys.fig and the Jolly Lodger font.

Use Node.js 22.12+ or 24. Run `npm ci`, then `npm run dev`. Run `npm run build` to type-check and generate the static site in `dist/`. Use `npm run preview` to serve the build locally.

Select Start, then choose Normal (8 min), Hard (12 min), Soft (6 min) or Poached (4 min). Timings are adjustable in src/timer.ts. Drag the title bar to move the window. The minus button collapses it inside the page. Snooze adds one minute.

Keep the tab open and the device awake for the alarm. The timer restores from local storage, but browser audio policies can require interaction after a reload. Background tabs can delay alerts. Use one tab at a time.

The speaker toggles all sounds. During a countdown, use the clock to switch ticking on or off while keeping the bell and button sounds. Both preferences are saved locally.
Use **Start → Test alarm · 5 sec** to try the countdown. At 0:00, select **Done** to silence the bell and see the illustrated ready screen. **Close** returns home. **Snooze** starts another minute from either screen.
