import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AlarmClock,
  AlarmClockOff,
  Maximize2,
  Minus,
  Volume2,
  VolumeX,
  ArrowLeft,
} from "lucide-react";
import "@fontsource/jolly-lodger/latin-400.css";
import { recipes, useTimer } from "./timer";
import "./style.css";

function App() {
  const {
    screen,
    time,
    sound,
    start,
    toggle,
    set,
    toggleSound,
    ticking,
    toggleTicking,
    feedback,
  } = useTimer();
  const [mini, minimize] = useState(false);
  const box = useRef<HTMLElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const active = screen === "running" || screen === "paused";
  const ringing = screen === "ringing";
  const collapsed = mini && !ringing;

  useEffect(() => {
    const el = box.current!;
    function center() {
      el.style.left = "";
      el.style.top = "";
    }
    window.addEventListener("resize", center);
    return () => window.removeEventListener("resize", center);
  }, []);

  useEffect(() => {
    if (ringing) minimize(false);
    const el = box.current!;
    if (el.style.top)
      el.style.top =
        Math.max(
          0,
          Math.min(el.offsetTop, innerHeight - el.offsetHeight - 10),
        ) + "px";
  }, [collapsed, ringing, screen]);

  const mute = sound ? "Mute all sounds" : "Enable sounds";
  const tickLabel = ticking ? "Turn off ticking" : "Turn on ticking";
  const size = collapsed ? "Restore timer" : "Minimize timer";
  const snooze = (
    <button title="Snooze for 1 minute" onClick={() => start(60000)}>
      SNOOZE
    </button>
  );
  const controls = (
    <>
      <button onClick={toggle}>
        {screen === "paused" ? "Resume" : "Pause"}
      </button>
      <button
        onClick={() => {
          minimize(false);
          set({ screen: "choose" });
        }}
      >
        Cancel
      </button>
    </>
  );
  return (
    <main
      onClickCapture={feedback}
      ref={box}
      className={collapsed ? "mini" : ""}
      aria-label="Egg Timer"
    >
      <header
        onPointerDown={(e) => {
          if (e.button !== 0 || (e.target as Element).closest("button")) return;
          const rect = box.current!.getBoundingClientRect();
          drag.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId))
            return;
          const el = box.current!;
          el.style.left =
            Math.max(
              0,
              Math.min(
                innerWidth - el.offsetWidth - 8,
                e.clientX - drag.current.x,
              ),
            ) + "px";
          el.style.top =
            Math.max(
              0,
              Math.min(
                innerHeight - el.offsetHeight - 8,
                e.clientY - drag.current.y,
              ),
            ) + "px";
        }}
        onLostPointerCapture={() => (drag.current = null)}
      >
        {screen === "choose" && !collapsed && (
          <button aria-label="Back" onClick={() => set({ screen: "home" })}>
            <ArrowLeft />
          </button>
        )}
        <span>Egg Timer &gt;</span>
        {active && sound && (
          <button
            title={tickLabel}
            aria-label={tickLabel}
            onClick={toggleTicking}
          >
            {ticking ? <AlarmClock /> : <AlarmClockOff />}
          </button>
        )}
        <button data-mute title={mute} aria-label={mute} onClick={toggleSound}>
          {sound ? <Volume2 /> : <VolumeX />}
        </button>
        <button
          title={size}
          aria-label={size}
          onClick={() => minimize(!collapsed)}
        >
          {collapsed ? <Maximize2 /> : <Minus />}
        </button>
      </header>
      {(!collapsed || active) && (
        <section
          className={active || ringing ? "timer" : screen}
          key={active ? "timer" : screen}
        >
          {screen === "home" && (
            <>
              <h1>
                Let’s fix timer
                <br />
                for your egg
              </h1>
              <button
                className="start"
                onClick={() => set({ screen: "choose" })}
              >
                <img src="/welcome.png" alt="" />
                START
              </button>
            </>
          )}
          {screen === "choose" && (
            <>
              <h1>What are you making today?</h1>
              <div className="grid">
                {recipes.map(([id, label, min]) => (
                  <button
                    key={id}
                    title={min + " minutes"}
                    onClick={() => start(min * 60000)}
                  >
                    <img src={"/" + id + ".png"} alt="" />
                    {label}
                  </button>
                ))}
              </div>
              <button className="test-alarm" onClick={() => start(5000)}>
                Test alarm · 5 sec
              </button>
            </>
          )}
          {(active || ringing) && (
            <>
              {!collapsed && (
                <>
                  <h1 role={ringing ? "alert" : undefined}>
                    {ringing
                      ? "Time’s up!"
                      : screen === "paused"
                        ? "Timer paused"
                        : "Your egg is ready in"}
                  </h1>
                  <img className={screen} src="/pot.png" alt="" />
                </>
              )}
              <div role="timer">{time}</div>
              <footer>
                {ringing ? (
                  <>
                    <button onClick={() => set({ screen: "ready" })}>
                      DONE
                    </button>
                    {snooze}
                  </>
                ) : (
                  controls
                )}
              </footer>
            </>
          )}
          {screen === "ready" && (
            <>
              <h1 role="alert">
                Your Eggs are
                <br />
                READY !!
              </h1>
              <img src="/ready.png" alt="" />
              <footer>
                <button onClick={() => set({ screen: "home" })}>CLOSE</button>
                {snooze}
              </footer>
            </>
          )}
        </section>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
