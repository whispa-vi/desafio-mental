import { useEffect, useRef, useState } from "react";

// countdown in seconds
// - running: false pauses it (while showing feedback or the Exit modal)
// - onExpire: called once when it hits 0
// to restart it for the next question, remount the parent with a new `key`
export function useTimer(seconds, { running, onExpire }) {
  const [left, setLeft] = useState(seconds);
  const leftRef = useRef(seconds);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  });

  useEffect(() => {
    if (!running || leftRef.current === 0) return;
    // calc from the end time so the timer doesn't drift
    const endsAt = Date.now() + leftRef.current * 1000;
    const id = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      leftRef.current = remaining;
      setLeft(remaining);
      if (remaining === 0) {
        clearInterval(id);
        onExpireRef.current();
      }
    }, 250);
    return () => clearInterval(id);
  }, [running]);

  return left;
}
