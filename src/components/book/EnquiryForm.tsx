"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { flushSync } from "react-dom";
import { site } from "@/content/site";
import { formatPeso } from "@/lib/format";
import { Field, inputClass } from "@/components/ui/Field";
import { FactText } from "@/components/ui/ToConfirm";
import { FIELD_LIMITS, buildEnquiryMessage, validateEnquiry, type EnquiryErrors } from "@/lib/enquiry";
import type { Area } from "@/content/areas";
import { cabinsAt } from "@/content/cabins";
import {
  checkOutMin,
  chosenCabin,
  datesLabel,
  emptyValues,
  fieldId,
  firstInvalid,
  maxGuestsError,
  maxGuestsFor,
  pickSite,
  plannedAreaFromQuery,
  siteLabel,
  stayFromQuery,
  toEnquiry,
  type FieldKey,
  type FormValues,
} from "./bookForm";
import { Handoff } from "./Handoff";
import { Summary, primaryClass } from "./Summary";
import { useToday } from "./useToday";
import { PrivacyNote } from "@/components/ui/PrivacyNote";

type Step = "form" | "summary" | "send";

const steps: { key: Step; title: string }[] = [
  { key: "form", title: "Your stay" },
  { key: "summary", title: "Check your details" },
  { key: "send", title: "Send your inquiry" },
];

const slugs = site.locations.map((l) => l.slug);

/**
 * Reads ?site= (and, since 9 Dec 2026, ?checkIn=, ?checkOut= and ?guests= from the stay bar on /locations) and fills the
 * form in with them. The page wraps this in <Suspense>.
 */
export function EnquiryFormFromUrl() {
  const params = useSearchParams();
  const get = (key: string) => params.get(key);
  const stay = stayFromQuery(get, slugs);
  const area = plannedAreaFromQuery(get);
  return (
    <EnquiryForm
      initialSite={stay.site}
      initial={area ? { ...stay, message: `I'd like to hear when ${area.name} opens.` } : stay}
      area={area}
    />
  );
}

/** The Book flow: form, then summary, then send. Nothing leaves the page until the guest presses "Send inquiry". */
export function EnquiryForm({
  initialSite = pickSite(null, slugs),
  initial,
  area,
}: {
  initialSite?: string;
  /** Stay details to start from (from the link); the rest starts empty. */
  initial?: Partial<FormValues>;
  /** A planned area the guest asked about from its page (task 47); it goes into the message. */
  area?: Area;
}) {
  const [step, setStep] = useState<Step>("form");
  const [values, setValues] = useState<FormValues>(() => ({ ...emptyValues(initialSite), ...initial }));
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const today = useToday();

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
      setValues((prev) => {
        const next = { ...prev, [key]: v };
        // A cabin that does not stand at the newly chosen site is dropped.
        if (key === "site" && next.cabin && !chosenCabin(next)) next.cabin = "";
        return next;
      });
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
    const found = validateEnquiry(toEnquiry(values), {
      today: today || undefined,
      maxGuests: { n: maxGuestsFor(cabin), error: maxGuestsError(cabin) },
    });
    // Apply aria-invalid and aria-describedby before focus lands, so the field is read out with its error.
    flushSync(() => setErrors(found));
    const first = firstInvalid(found);
    if (first) {
      document.getElementById(fieldId(first))?.focus();
      return;
    }
    go("summary");
  }

  const cabin = chosenCabin(values);
  const cabinsHere = cabinsAt(values.site);
  const enquiry = toEnquiry(values);
  const opening = area
    ? `Hi Sthenara, I'd like to ask about ${area.name} (a planned area), and a stay.`
    : "Hi Sthenara, I'd like to ask about a stay.";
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

      {area && step === "form" && (
        <p className="mt-4 rounded-lg border border-slate/25 bg-white px-4 py-3">
          You are asking about <strong>{area.name}</strong>, {area.province}. It is a planned area and not open yet, so
          your message goes with your question about it. To stay now, pick dates at the open site below.
        </p>
      )}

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

            {cabinsHere.length > 0 && (
              <Field id={fieldId("cabin")} label="Cabin" error={errors.cabin}>
                <select value={values.cabin} onChange={update("cabin")} className={inputClass}>
                  <option value="">Any cabin at this site</option>
                  {cabinsHere.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}, sleeps {c.guests}, from {formatPeso(c.rate)} a night
                    </option>
                  ))}
                </select>
              </Field>
            )}

            <fieldset className="min-w-0">
              <legend className="label-caps mb-3 text-basalt">{datesLabel(values.checkIn, values.checkOut)}</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id={fieldId("checkIn")} label="Check-in" error={errors.checkIn}>
                  <input
                    type="date"
                    value={values.checkIn}
                    min={today || undefined}
                    onChange={update("checkIn")}
                    className={inputClass}
                  />
                </Field>
                <Field id={fieldId("checkOut")} label="Check-out" error={errors.checkOut}>
                  <input
                    type="date"
                    value={values.checkOut}
                    min={checkOutMin(values.checkIn, today) || undefined}
                    onChange={update("checkOut")}
                    className={inputClass}
                  />
                </Field>
              </div>
            </fieldset>

            {/* Built by hand, not with <Field>, because the hint carries a Sample tag. */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor={fieldId("guests")} className="label-caps text-basalt">
                Guests
              </label>
              <input
                id={fieldId("guests")}
                type="number"
                inputMode="numeric"
                min={1}
                max={maxGuestsFor(cabin)}
                step={1}
                value={values.guests}
                onChange={update("guests")}
                aria-describedby={`${fieldId("guests")}-hint${errors.guests ? ` ${fieldId("guests")}-error` : ""}`}
                aria-invalid={errors.guests ? true : undefined}
                className={`${inputClass} sm:max-w-40`}
              />
              <p id={`${fieldId("guests")}-hint`} className="text-sm text-slate">
                {cabin ? (
                  maxGuestsFor(cabin) > 2 ? (
                    <>
                      The {cabin.name} sleeps {cabin.sleeps}. The rate covers 2 guests; each extra guest is{" "}
                      <FactText fact={site.rates.extraGuest} format={formatPeso} /> per night.
                    </>
                  ) : (
                    <>The {cabin.name} sleeps 2 guests.</>
                  )
                ) : (
                  <>
                    The rate covers 2 guests. Some cabins take up to 2 more,{" "}
                    <FactText fact={site.rates.extraGuest} format={formatPeso} /> each per night.
                  </>
                )}
              </p>
              {errors.guests && (
                <p id={`${fieldId("guests")}-error`} role="alert" className="text-sm font-medium text-red-800">
                  {errors.guests}
                </p>
              )}
            </div>

            <Field id={fieldId("name")} label="Your name" error={errors.name}>
              <input
                type="text"
                autoComplete="name"
                maxLength={FIELD_LIMITS.name}
                value={values.name}
                onChange={update("name")}
                className={inputClass}
              />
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
                maxLength={FIELD_LIMITS.contact}
                placeholder="e.g. +63 917 000 0000"
                value={values.contact}
                onChange={update("contact")}
                className={inputClass}
              />
            </Field>

            <Field id={fieldId("message")} label="Message (optional)" error={errors.message}>
              <textarea
                rows={4}
                maxLength={FIELD_LIMITS.message}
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
              <PrivacyNote />
            </div>
          </form>
        )}

        {step === "summary" && (
          <Summary enquiry={enquiry} siteName={siteName} cabin={cabin} onEdit={() => go("form")} onContinue={() => go("send")} />
        )}

        {step === "send" && (
          <Handoff
            payload={{ ...enquiry, type: "stay" }}
            message={buildEnquiryMessage(enquiry, siteName, opening, cabin?.name)}
            onEdit={() => go("form")}
          />
        )}
      </div>
    </div>
  );
}
