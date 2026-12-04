"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { Field, inputClass } from "@/components/ui/Field";
import { Handoff } from "@/components/book/Handoff";
import { secondaryClass } from "@/components/book/Summary";
import { PrivacyNote } from "@/components/ui/PrivacyNote";
import { giftAmounts } from "@/content/gift";
import { formatPeso } from "@/lib/format";
import { radioKeyDown, radioTabIndex } from "@/lib/radioKeys";

type Values = { amount: string; to: string; from: string; contact: string; note: string };
type Key = keyof Values;
type Errors = Partial<Record<Key, string>>;

const REQUIRED: { key: Key; error: string }[] = [
  { key: "amount", error: "Choose an amount." },
  { key: "to", error: "Enter who the gift is for." },
  { key: "from", error: "Enter your name." },
  { key: "contact", error: "Enter a mobile number or email so we can send the gift card." },
];

const fieldId = (key: Key) => `gift-${key}`;

function validate(v: Values): Errors {
  const found: Errors = {};
  for (const r of REQUIRED) if (!v[r.key].trim()) found[r.key] = r.error;
  return found;
}

function buildMessage(v: Values): string {
  const lines = [
    "Hi Sthenara, I'd like to buy a gift card.",
    `Amount: ${formatPeso(Number(v.amount))}`,
    `For: ${v.to.trim()}`,
    `From: ${v.from.trim()}`,
    `My contact: ${v.contact.trim()}`,
  ];
  if (v.note.trim()) lines.push(`Message on the card: ${v.note.trim()}`);
  return lines.join("\n");
}

/**
 * Gift a stay (4 Dec 2026): choose an amount (cards act as one choice), say who it is for and from, then the same
 * send-or-copy step as the Book page. Nothing is saved on the server and nothing is paid on the site: the message goes
 * out through the visitor's own app, and we reply with payment details and the gift card.
 */
export function GiftForm() {
  const [values, setValues] = useState<Values>({ amount: String(giftAmounts[1]?.amount ?? ""), to: "", from: "", contact: "", note: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (moved.current) {
      headingRef.current?.focus();
      moved.current = false;
    }
  }, [message]);

  function update(key: Key) {
    return (ev: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const v = ev.target.value;
      setValues((prev) => ({ ...prev, [key]: v }));
      if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
    };
  }

  function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const found = validate(values);
    flushSync(() => setErrors(found));
    const first = REQUIRED.find((r) => found[r.key]);
    if (first) {
      document.getElementById(fieldId(first.key))?.focus();
      return;
    }
    moved.current = true;
    setMessage(buildMessage(values));
  }

  if (message !== null) {
    return (
      <div>
        <h2 ref={headingRef} tabIndex={-1} className="text-3xl outline-none sm:text-4xl">
          Send your gift request
        </h2>
        <p className="mt-2 text-slate">We reply with how to pay, then send the gift card to you.</p>
        <div className="mt-6">
          <Handoff
            message={message}
            onEdit={() => {
              moved.current = true;
              setMessage(null);
            }}
          />
        </div>
      </div>
    );
  }

  const amountIndex = giftAmounts.findIndex((g) => String(g.amount) === values.amount);

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-6">
      <fieldset className="min-w-0">
        <legend id={fieldId("amount")} tabIndex={-1} className="label-caps mb-3 text-basalt">
          Amount
        </legend>
        <div
          role="radiogroup"
          aria-labelledby={fieldId("amount")}
          onKeyDown={(e) => radioKeyDown(e, amountIndex, giftAmounts.length, (i) => setValues((prev) => ({ ...prev, amount: String(giftAmounts[i].amount) })))}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {giftAmounts.map((g, i) => {
            const on = values.amount === String(g.amount);
            return (
              <button
                key={g.amount}
                type="button"
                role="radio"
                aria-checked={on}
                tabIndex={radioTabIndex(i, amountIndex)}
                onClick={() => setValues((prev) => ({ ...prev, amount: String(g.amount) }))}
                className={`lift flex flex-col items-start gap-2 rounded-xl border-2 p-5 text-left transition-colors ${
                  on ? "border-lagoon bg-tide" : "border-slate/30 bg-white hover:border-lagoon/60"
                }`}
              >
                <span
                  className="text-4xl leading-none tabular-nums text-basalt"
                  style={{ fontFamily: "var(--font-cormorant), Georgia, serif", fontWeight: 600, fontVariantNumeric: "lining-nums tabular-nums" }}
                >
                  {formatPeso(g.amount)}
                </span>
                <span className="text-sm">{g.covers}</span>
                {on && <span className="text-sm font-semibold text-lagoon">Selected</span>}
              </button>
            );
          })}
        </div>
        {errors.amount && (
          <p role="alert" className="mt-2 text-sm font-medium text-red-800">
            {errors.amount}
          </p>
        )}
      </fieldset>

      <div className="grid max-w-2xl gap-5 sm:grid-cols-2">
        <Field id={fieldId("to")} label="Who it is for" error={errors.to}>
          <input value={values.to} onChange={update("to")} className={inputClass} autoComplete="off" />
        </Field>
        <Field id={fieldId("from")} label="From" error={errors.from}>
          <input value={values.from} onChange={update("from")} className={inputClass} autoComplete="name" />
        </Field>
        <Field id={fieldId("contact")} label="Your mobile or email" hint="We send the gift card here." error={errors.contact}>
          <input value={values.contact} onChange={update("contact")} className={inputClass} />
        </Field>
        <Field id={fieldId("note")} label="Message on the card (optional)">
          <textarea rows={2} value={values.note} onChange={update("note")} className={inputClass} />
        </Field>
      </div>

      <div>
        <button type="submit" className={secondaryClass}>
          Continue
        </button>
        <PrivacyNote mode="local" purpose="to arrange your gift card" />
      </div>
    </form>
  );
}
