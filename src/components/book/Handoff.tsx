"use client";

import { useState } from "react";
import { Field } from "@/components/ui/Field";
import { handoffs } from "@/lib/enquiry";
import { primaryClass, secondaryClass } from "./Summary";

const hidePending = process.env.NEXT_PUBLIC_HIDE_PENDING === "1";

/** Step 3: send the message on a channel, or copy it. */
export function Handoff({ message, onEdit }: { message: string; onEdit: () => void }) {
  const [status, setStatus] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setStatus("Copied");
    } catch {
      setStatus("Could not copy. Select the message below and copy it.");
    }
  }

  return (
    <div>
      <p>Send it on one of these, or copy it and paste it into a chat.</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        {handoffs(message).map((h) => (
          <li key={h.channel}>
            {h.href ? (
              <a href={h.href} className={`${primaryClass} w-full`}>
                {h.label}
              </a>
            ) : (
              <button
                type="button"
                aria-disabled="true"
                className="flex min-h-11 w-full cursor-not-allowed flex-col items-center justify-center rounded-md border border-dashed border-slate px-4 py-2 text-center text-slate"
              >
                <span className="font-semibold">{h.label}</span>
                <span className="text-sm">
                  Not set up yet
                  {!hidePending && h.pendingDecision !== null && ` (decision ${h.pendingDecision})`}
                </span>
              </button>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="button" onClick={copy} className={secondaryClass}>
          Copy message
        </button>
        <p aria-live="polite" role="status" className="min-h-6 font-semibold text-terrace">
          {status}
        </p>
      </div>

      <div className="mt-6">
        <Field id="book-message-preview" label="Your message">
          <textarea
            readOnly
            value={message}
            rows={8}
            className="w-full rounded-md border border-slate/60 bg-white px-3 py-2 font-sans text-basalt"
            onFocus={(ev) => ev.currentTarget.select()}
          />
        </Field>
      </div>

      <div className="mt-8">
        <button type="button" onClick={onEdit} className={secondaryClass}>
          Edit
        </button>
      </div>
    </div>
  );
}
