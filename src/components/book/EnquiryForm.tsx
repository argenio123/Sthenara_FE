"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { flushSync } from "react-dom";
import { site } from "@/content/site";
import { Field, inputClass } from "@/components/ui/Field";
import { buildEnquiryMessage, validateEnquiry, type EnquiryErrors } from "@/lib/enquiry";
import {
  addDays,
  datesLabel,
  emptyValues,
  fieldId,
  firstInvalid,
  pickSite,
  siteLabel,
  toEnquiry,
  type FieldKey,
  type FormValues,
} from "./bookForm";
import { Handoff } from "./Handoff";
import { Summary, primaryClass } from "./Summary";

type Step = "form" | "summary" | "send";

const steps: { key: Step; title: string }[] = [
  { key: "form", title: "Your stay" },
  { key: "summary", title: "Check your details" },
  { key: "send", title: "Send your message" },
];

const slugs = site.locations.map((l) => l.slug);

/** Reads ?site= and pre-selects it. The page wraps this in <Suspense>. */
export function EnquiryFormFromUrl() {
  const param = useSearchParams().get("site");
  return <EnquiryForm initialSite={pickSite(param, slugs)} />;
}

/** The Book flow: form, then summary, then hand-off. Nothing leaves the page until the guest sends it. */
export function EnquiryForm({ initialSite = pickSite(null, slugs) }: { initialSite?: string }) {
  const [step, setStep] = useState<Step>("form");
  const [values, setValues] = useState<FormValues>(() => emptyValues(initialSite));
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (moved.current) {
      headingRef.current?.focus();
      moved.current = false;
    }
  }, [step]);

  function go(next: Step) {
    moved.current = true;
    setStep(next);
  }

  function update(key: FieldKey) {
    return (ev: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const v = ev.target.value;
      setValues((prev) => ({ ...prev, [key]: v }));
      if (key in errors) {
        setErrors((prev) => {
          const rest = { ...prev };
          delete rest[key as keyof EnquiryErrors];
          return rest;
        });
      }
    };
  }

  function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const found = validateEnquiry(toEnquiry(values));
    // Apply aria-invalid and aria-describedby before focus lands, so the field is read out with its error.
    flushSync(() => setErrors(found));
    const first = firstInvalid(found);
    if (first) {
      document.getElementById(fieldId(first))?.focus();
      return;
    }
    go("summary");
  }

  const enquiry = toEnquiry(values);
  const location = site.locations.find((l) => l.slug === values.site);
  const siteName = location ? siteLabel(location) : values.site;
  const current = steps.findIndex((s) => s.key === step);

  return (
    <div className="min-w-0">
      <ol className="mb-6 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate" aria-label="Steps">
        {steps.map((s, i) => (
          <li
            key={s.key}
            aria-current={i === current ? "step" : undefined}
            className={i === current ? "font-semibold text-basalt" : undefined}
          >
            {i + 1}. {s.title}
          </li>
        ))}
      </ol>

      <h2 ref={headingRef} tabIndex={-1} className="text-3xl">
        <span className="sr-only">
          Step {current + 1} of {steps.length}:{" "}
        </span>
        {steps[current].title}
      </h2>

      <div className="mt-6">
        {step === "form" && (
          <form noValidate onSubmit={submit} className="flex flex-col gap-6">
            <Field id={fieldId("site")} label="Site" error={errors.site}>
              <select value={values.site} onChange={update("site")} className={inputClass}>
                {site.locations.length !== 1 && <option value="">Choose a site</option>}
                {site.locations.map((l) => (
                  <option key={l.slug} value={l.slug}>
                    {siteLabel(l)}
                  </option>
                ))}
              </select>
            </Field>

            <fieldset className="min-w-0">
              <legend className="label-caps mb-3 text-basalt">{datesLabel(values.checkIn, values.checkOut)}</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id={fieldId("checkIn")} label="Check-in" error={errors.checkIn}>
                  <input type="date" value={values.checkIn} onChange={update("checkIn")} className={inputClass} />
                </Field>
                <Field id={fieldId("checkOut")} label="Check-out" error={errors.checkOut}>
                  <input
                    type="date"
                    value={values.checkOut}
                    min={addDays(values.checkIn, 1) || undefined}
                    onChange={update("checkOut")}
                    className={inputClass}
                  />
                </Field>
              </div>
            </fieldset>

            <Field id={fieldId("guests")} label="Guests" error={errors.guests}>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                value={values.guests}
                onChange={update("guests")}
                className={`${inputClass} sm:max-w-40`}
              />
            </Field>

            <Field id={fieldId("name")} label="Your name" error={errors.name}>
              <input type="text" autoComplete="name" value={values.name} onChange={update("name")} className={inputClass} />
            </Field>

            <Field
              id={fieldId("contact")}
              label="Mobile or email"
              hint="So we can reply."
              error={errors.contact}
            >
              <input
                type="text"
                autoComplete="on"
                placeholder="e.g. +63 917 000 0000"
                value={values.contact}
                onChange={update("contact")}
                className={inputClass}
              />
            </Field>

            <Field id={fieldId("message")} label="Message (optional)">
              <textarea
                rows={4}
                placeholder="e.g. We'll arrive after dark."
                value={values.message}
                onChange={update("message")}
                className={inputClass}
              />
            </Field>

            <div>
              <button type="submit" className={`${primaryClass} w-full sm:w-auto`}>
                Continue
              </button>
            </div>
          </form>
        )}

        {step === "summary" && (
          <Summary enquiry={enquiry} siteName={siteName} onEdit={() => go("form")} onContinue={() => go("send")} />
        )}

        {step === "send" && (
          <Handoff message={buildEnquiryMessage(enquiry, siteName)} onEdit={() => go("form")} />
        )}
      </div>
    </div>
  );
}
