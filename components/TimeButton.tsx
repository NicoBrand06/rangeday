"use client";
import Link from "next/link";
import { useState } from "react";
import type { Level } from "@/lib/busy";

/**
 * An open time: white with a dark border, the time, and a coloured dot + word for how busy that hour is.
 * Tapping fills it dark navy straight away (while the next screen loads) so it's clear which one was picked.
 */
export default function TimeButton({ href, time, level, word, picked }: { href: string; time: string; level: Level; word: string; picked?: boolean }) {
  const [sel, setSel] = useState(!!picked);
  return (
    <Link href={href} className={`slot open${sel ? " sel" : ""}`} aria-label={`${time}, ${word}`} aria-current={sel ? "true" : undefined} onClick={() => setSel(true)}>
      {time}
      <small>
        <span className={`dot fill-${level}`} aria-hidden /> {word}
      </small>
    </Link>
  );
}
