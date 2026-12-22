// Loads the shared board and saves changes. Each save re-applies this device's
// changes on top of the latest copy, so a parent and a kid don't overwrite each other.
import { useCallback, useEffect, useRef, useState } from "react";
import { loadState, saveState } from "@store";
import { defaultState } from "./logic.js";

const usable = (data) => (data?.kids ? data : defaultState());

export function useBoard() {
  const [state, setState] = useState(null);
  const [status, setStatus] = useState("loading");
  const queue = useRef([]);
  const busy = useRef(false);
  const timer = useRef(null);

  const sync = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    const ops = queue.current.slice();
    try {
      if (ops.length) setStatus("saving");
      // Never save unless the latest copy loaded: a failed load must not overwrite data.
      let next = usable(await loadState());
      for (const op of ops) next = op(next);
      if (ops.length) await saveState(next);
      queue.current = queue.current.slice(ops.length);
      setState(queue.current.reduce((s, op) => op(s), next));
      setStatus(queue.current.length ? "saving" : "synced");
    } catch {
      setStatus("error");
    } finally {
      busy.current = false;
      if (queue.current.length) {
        clearTimeout(timer.current);
        timer.current = setTimeout(sync, 3000);
      }
    }
  }, []);

  useEffect(() => {
    sync();
    const poll = setInterval(sync, 10000);
    return () => {
      clearInterval(poll);
      clearTimeout(timer.current);
    };
  }, [sync]);

  const apply = useCallback(
    (op) => {
      queue.current.push(op);
      setState((s) => op(s));
      setStatus("saving");
      clearTimeout(timer.current);
      timer.current = setTimeout(sync, 600);
    },
    [sync],
  );

  return { state, status, apply, retry: sync };
}
