import { useSounds } from "./sound";
import { useEffect, useState } from "react";

export const recipes = [
  ["normal", "Normal Boil", 8],
  ["hard", "Hard Boil", 12],
  ["soft", "Soft Boil", 6],
  ["poached", "Poached Egg", 4],
] as const;

type State =
  | { screen: "home" | "choose" | "ringing" | "ready" }
  | { screen: "running"; end: number }
  | { screen: "paused"; left: number };

const key = "eggys-v1";
function restore(): State {
  try {
    const s = JSON.parse(localStorage.getItem(key) || "null");
    if (s?.screen === "running" && Number.isFinite(s.end)) return s;
    if (s?.screen === "paused" && Number.isFinite(s.left) && s.left > 0)
      return s;
    if (s?.screen === "ready" || s?.screen === "ringing") return s;
  } catch {
    /* Storage may be disabled. */
  }
  return { screen: "home" };
}

export function useTimer() {
  const [state, set] = useState<State>(restore);
  const [now, update] = useState(Date.now);
  const { screen } = state;
  const remaining =
    state.screen === "running"
      ? state.end - now
      : state.screen === "paused"
        ? state.left
        : 0;
  const seconds = Math.max(0, Math.ceil(remaining / 1000));
  const time =
    Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      /* In-memory only */
    }
    if (state.screen !== "running") return;
    function tick() {
      const current = Date.now();
      if (state.screen === "running" && current >= state.end)
        set({ screen: "ringing" });
      else update(current);
    }
    tick();
    const interval = window.setInterval(tick, 200);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [state]);

  useEffect(() => {
    document.title =
      (screen === "ringing"
        ? "Time’s up!"
        : screen === "ready"
          ? "Eggs ready!"
          : seconds
            ? time
            : "Egg Timer") + " · Eggys";
  }, [screen, time, seconds]);

  function start(ms: number) {
    const current = Date.now();
    update(current);
    set({ screen: "running", end: current + ms });
  }

  function toggle() {
    if (state.screen === "paused") start(state.left);
    if (state.screen === "running") {
      const left = state.end - Date.now();
      set(left > 0 ? { screen: "paused", left } : { screen: "ringing" });
    }
  }

  return {
    screen,
    time,
    start,
    toggle,
    set,
    ...useSounds(screen, seconds),
  };
}
