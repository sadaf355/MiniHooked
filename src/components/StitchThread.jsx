import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

function buildWavyPath(height) {
  const maxY = Math.max(height, 400);
  const points = [];
  for (let y = 0; y <= maxY; y += 14) {
    const x = Number((30 + 17 * Math.sin(y / 85) + 6 * Math.sin(y / 23)).toFixed(2));
    points.push(`${y === 0 ? "M" : "L"}${x} ${y}`);
  }
  if (maxY % 14 !== 0) {
    const x = Number((30 + 17 * Math.sin(maxY / 85) + 6 * Math.sin(maxY / 23)).toFixed(2));
    points.push(`L${x} ${maxY}`);
  }
  return points.join(" ");
}

export const StitchThread = () => {
  const location = useLocation();
  const [docHeight, setDocHeight] = useState(1200);
  const [enabled, setEnabled] = useState(false);
  const pathRef = useRef(null);
  const ballRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const mqWidth = window.matchMedia("(min-width: 1280px)");
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateEnabled = () => {
      setEnabled(mqWidth.matches && !mqMotion.matches);
    };

    updateEnabled();
    mqWidth.addEventListener("change", updateEnabled);
    mqMotion.addEventListener("change", updateEnabled);
    return () => {
      mqWidth.removeEventListener("change", updateEnabled);
      mqMotion.removeEventListener("change", updateEnabled);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    const measure = () => {
      const h = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight,
        window.innerHeight,
      );
      setDocHeight((prev) => (Math.abs(prev - h) > 2 ? h : prev));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [enabled, location.pathname]);

  useEffect(() => {
    if (!enabled) return undefined;

    const updateProgress = () => {
      rafRef.current = null;
      const pathEl = pathRef.current;
      const ballEl = ballRef.current;
      if (!pathEl || !ballEl) return;

      const totalLength = pathEl.getTotalLength();
      if (!totalLength) return;

      const totalHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight,
        window.innerHeight,
      );
      const p = Math.min(1, Math.max(0, (window.scrollY + window.innerHeight * 0.55) / totalHeight));

      pathEl.style.strokeDasharray = `${totalLength}`;
      pathEl.style.strokeDashoffset = `${totalLength * (1 - p)}`;

      const pt = pathEl.getPointAtLength(totalLength * p);
      ballEl.setAttribute("transform", `translate(${pt.x}, ${pt.y}) rotate(${p * 900})`);
    };

    const onScroll = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [enabled, docHeight, location.pathname]);

  if (!enabled) return null;

  const d = buildWavyPath(docHeight);

  return (
    <svg
      data-stitch-thread="true"
      aria-hidden="true"
      width="64"
      height={docHeight}
      viewBox={`0 0 64 ${docHeight}`}
      className="pointer-events-none absolute top-0 left-0 z-[45] overflow-visible"
    >
      <path
        ref={pathRef}
        d={d}
        fill="none"
        stroke="var(--color-cherry)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g ref={ballRef} transform="translate(30, 0)">
        <circle cx="0" cy="0" r="15" fill="var(--color-cherry)" />
        <path
          d="M-10.5 -3.5 C-4 -7.5, 4 -7.5, 10 -2.5"
          fill="none"
          stroke="var(--color-ivory)"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M-11.5 2.5 C-4 -1.5, 5 0, 11 4.5"
          fill="none"
          stroke="var(--color-ivory)"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M-5.5 10.5 C-2 3, 2.5 -3, 6.5 -10.5"
          fill="none"
          stroke="var(--color-ivory)"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
};

export default StitchThread;
