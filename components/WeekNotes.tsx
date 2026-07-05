"use client";

import { useEffect, useRef, useState } from "react";

export function WeekNotes({ weekStart, initialContent }: { weekStart: string; initialContent: string }) {
  const [content, setContent] = useState(initialContent);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  function onChange(value: string) {
    setContent(value);
    setStatus("idle");
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => save(value), 800);
  }

  async function save(value: string) {
    setStatus("saving");
    await fetch("/api/notes", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ week: weekStart, content: value }),
    });
    setStatus("saved");
  }

  return (
    <div>
      <textarea
        value={content}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Reflections, notes, anything worth remembering about this week…"
        rows={4}
        className="w-full resize-none rounded-xl border border-neutral-200 bg-transparent p-3 text-sm outline-none focus:border-neutral-400 dark:border-neutral-800 dark:focus:border-neutral-600"
      />
      <p className="mt-1 text-right text-[11px] text-neutral-400">
        {status === "saving" ? "Saving…" : status === "saved" ? "Saved" : " "}
      </p>
    </div>
  );
}
