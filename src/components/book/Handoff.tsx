"use client";

import { useState } from "react";
import { Field } from "@/components/ui/Field";
import { handoffs, type InquiryPayload } from "@/lib/enquiry";
import { SendInquiry } from "./SendInquiry";
import { primaryClass, secondaryClass } from "./Summary";

type Props = {
  /** With a payload, "Send inquiry" posts it to /api/inquiries; without one, only copy and chat links show. */
  payload?: InquiryPayload;
  message: string;
  onEdit: () => void;
};

/** Step 3: send the inquiry here, or copy the message and send it another way. */
export function Handoff({ payload, message, onEdit }: Props) {
  const [status, setStatus] = useState("");
  const [sent, setSent] = useState(false);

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
      {payload ? (
        <>
          {!sent && (
            <p className="mb-4">This sends your details to Sthenara. We reply to the mobile or email you gave.</p>
          )}
          <SendInquiry payload={payload} buttonClass={primaryClass} onSent={() => setSent(true)} />
          <h3 className="mt-10 text-xl">Or send it yourself</h3>
          <p className="mt-2 text-slate">Copy the message and paste it into a chat with us.</p>
        </>
      ) : (
        <p>Send it on one of these, or copy it and paste it into a chat.</p>
      )}
      <ul className="mt-4 grid gap-3 sm:grid-cols-3">
        {handoffs(message).map((h) => (
          <li key={h.channel}>
            {h.href ? (
              <a href={h.href} className={`${secondaryClass} w-full`}>
                {h.label}
              </a>
            ) : (
              <button
                type="button"
                aria-disabled="true"
                className="flex min-h-11 w-full cursor-not-allowed flex-col items-center justify-center rounded-md border border-dashed border-slate px-4 py-2 text-center text-slate"
              >
                <span className="font-semibold">{h.label}</span>
                <span className="text-sm">Not set up yet</span>
              </button>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-4 flex flex-wrap items-center gap-3">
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
            className="w-full rounded-md border border-slate bg-white px-3 py-2 font-sans text-basalt"
            onFocus={(ev) => ev.currentTarget.select()}
          />
        </Field>
      </div>

      {!sent && (
        <div className="mt-8">
          <button type="button" onClick={onEdit} className={secondaryClass}>
            Edit
          </button>
        </div>
      )}
    </div>
  );
}
