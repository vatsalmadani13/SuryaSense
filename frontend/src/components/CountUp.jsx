import { useEffect, useRef, useState } from 'react';

// Counts from the old number to the new one in 0.5 seconds.
export default function CountUp({ value, format }) {
  const [shown, setShown] = useState(value);
  const last = useRef(value);

  useEffect(() => {
    const from = last.current;
    last.current = value;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setShown(value);

    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const part = Math.min(1, Math.max(0, (now - start) / 500));
      setShown(from + (value - from) * part);
      if (part < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return format(shown);
}
