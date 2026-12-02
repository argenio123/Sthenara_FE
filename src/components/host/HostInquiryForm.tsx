"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { Field, inputClass } from "@/components/ui/Field";
import { Handoff } from "@/components/book/Handoff";
import { secondaryClass } from "@/components/book/Summary";

type Values = { name: string; contact: string; where: string; about: string };
type Key = keyof Values;
type Errors = Partial<Record<Key, string>>;

const REQUIRED: { key: Key; error: string }[] = [
  { key: "name", error: "Enter your name." },
  { key: "contact", error: "Enter a phone number or email so we can reply." },
  { key: "where", error: "Enter the town and province where the land is." },
];

const fieldId = (key: Key) => `host-${key}`;

function validate(v: Values): Errors {
  const found: Errors = {};
  for (const r of REQUIRED) if (!v[r.key].trim()) found[r.key] = r.error;
  return found;
}

function buildMessage(v: Values): string {
  const lines = [
    "Hi Sthenara, I have land that might suit a cabin.",
    `Name: ${v.name.trim()}`,
    `Contact: ${v.contact.trim()}`,
    `Where the land is: ${v.where.trim()}`,
  ];
  if (v.about.trim()) lines.push(`About the land: ${v.about.trim()}`);
  return lines.join("\n");
}

/** A short landowner inquiry: four labelled fields, then the same send-or-copy step as the Book page. */
export function HostInquiryForm() {
  const [values, setValues] = useState<Values>({ name: "", contact: "", where: "", about: "" });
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
    // Apply aria-invalid and the error text before focus lands, so the field is read out with its error.
    flushSync(() => setErrors(found));
    const first = REQUIRED.find((r) => found[r.key]);
    if (first) {
      document.getElementById(fieldId(first.key))?.focus();
      return;
    }
    moved.current = true;
    setMessage(buildMessage(values));
  }

  function edit() {
    moved.current = true;
    setMessage(null);
  }

  if (message !== null) {
    return (
      <div>
        <h2 ref={headingRef} tabIndex={-1} className="text-3xl outline-none sm:text-4xl">
          Send your message
        </h2>
        <div className="mt-6">
          <Handoff message={message} onEdit={edit} />
        </div>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="flex max-w-xl flex-col gap-5">
      <h2 ref={headingRef} tabIndex={-1} className="text-3xl outline-none sm:text-4xl">
        Tell us about your land
      </h2>
      <Field id={fieldId("name")} label="Your name" error={errors.name}>
        <input type="text" autoComplete="name" value={values.name} onChange={update("name")} className={inputClass} />
      </Field>
      <Field id={fieldId("contact")} label="Phone or email" error={errors.contact}>
        <input type="text" value={values.contact} onChange={update("contact")} className={inputClass} />
      </Field>
      <Field id={fieldId("where")} label="Where the land is" hint="Town and province" error={errors.where}>
        <input type="text" value={values.where} onChange={update("where")} className={inputClass} />
      </Field>
      <Field id={fieldId("about")} label="About the land (optional)" hint="Rough size, the road in, and the view">
        <textarea rows={4} value={values.about} onChange={update("about")} className={inputClass} />
      </Field>
      <div>
        <button type="submit" className={secondaryClass}>
          Continue
        </button>
        <p className="mt-3 text-sm text-slate">Your details stay on this page until you choose how to send them.</p>
      </div>
    </form>
  );
}
