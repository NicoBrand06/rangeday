"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";

/** The row of days. The selected day is dark navy and is always scrolled into view. */
export default function DayStrip({ days }: { days: { date: string; href: string; top: string; num: number; on: boolean }[] }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const on = ref.current?.querySelector<HTMLElement>("a.on");
    const strip = ref.current;
    // Scroll only the strip sideways (not the page) so the chosen day sits in view.
    if (on && strip) strip.scrollLeft = on.offsetLeft - strip.clientWidth / 2 + on.clientWidth / 2;
  }, [days]);
  return (
    <nav className="days" aria-label="Day" ref={ref}>
      {days.map((d) => (
        <Link key={d.date} href={d.href} className={d.on ? "on" : ""} aria-current={d.on ? "date" : undefined} scroll={false}>
          {d.top}
          <b>{d.num}</b>
        </Link>
      ))}
    </nav>
  );
}
