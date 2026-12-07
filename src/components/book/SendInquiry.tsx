"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { FactText } from "@/components/ui/ToConfirm";
import { sendInquiry, type InquiryPayload } from "@/lib/enquiry";

type State = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; reference: string } | { kind: "error"; error: string };

type Props = {
  payload: InquiryPayload;
  /** Button styling: the Book page may use the primary colour, other pages may not. */
  buttonClass: string;
  /** Heading level inside the confirmation, to fit the page outline. */
  headingAs?: "h3" | "h4";
  onSent?: (reference: string) => void;
};

/** "Send inquiry": posts to /api/inquiries, then shows the reference and when we reply. */
export function SendInquiry({ payload, buttonClass, headingAs: H = "h3", onSent }: Props) {
  const [state, setState] = useState<State>({ kind: "idle" });
  const doneRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (state.kind === "sent") doneRef.current?.focus();
  }, [state.kind]);

  async function send() {
    if (state.kind === "sending") return;
    setState({ kind: "sending" });
    const r = await sendInquiry(payload);
    if (r.ok) {
      setState({ kind: "sent", reference: r.reference });
      onSent?.(r.reference);
    } else {
      setState({ kind: "error", error: r.error });
    }
  }

  if (state.kind === "sent") {
    return (
      <div className="rounded-xl border border-lagoon bg-tide p-5">
        <H ref={doneRef} tabIndex={-1} className="text-2xl">
          Inquiry sent
        </H>
        <p className="mt-2">
          Your reference is{" "}
          <strong data-allow-copy className="font-mono tracking-wide">
            {state.reference}
          </strong>
          . Keep it in case you
          message us.
        </p>
        <p className="mt-2">
          <FactText fact={site.contact.replyTime} />
        </p>
        <p className="mt-2 text-slate">Sending this does not book or hold your dates. We confirm by message.</p>
      </div>
    );
  }

  const sending = state.kind === "sending";
  return (
    <div>
      <button
        type="button"
        onClick={send}
        aria-disabled={sending || undefined}
        className={`${buttonClass} w-full sm:w-auto ${sending ? "cursor-wait opacity-80" : ""}`}
      >
        {sending ? "Sending…" : "Send inquiry"}
      </button>
      <p role="status" aria-live="polite" className="sr-only">
        {sending ? "Sending your inquiry" : ""}
      </p>
      {state.kind === "error" && (
        <p role="alert" className="mt-3 font-medium text-red-800">
          {state.error}
        </p>
      )}
    </div>
  );
}
