"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { site, type Location } from "@/content/site";
import { isKnown, isSample } from "@/content/types";
import { Field, inputClass } from "@/components/ui/Field";
import { FactText, showSampleMarks } from "@/components/ui/ToConfirm";
import {
  FIELD_LIMITS,
  buildEnquiryMessage,
  formatDay,
  handoffs,
  nightsBetween,
  validateEnquiry,
  type Enquiry,
  type EnquiryErrors,
} from "@/lib/enquiry";
import { formatNights } from "@/lib/format";
import { checkOutMin } from "@/components/book/bookForm";
import { SendInquiry } from "@/components/book/SendInquiry";
import { useToday } from "@/components/book/useToday";
import { PrivacyNote } from "@/components/ui/PrivacyNote";

const OPENING = "Hi Sthenara, I'd like to ask about a group stay.";
const ORDER = ["site", "checkIn", "checkOut", "guests", "name", "contact", "message"] as const;
const fieldId = (key: keyof Enquiry) => `group-${key}`;

/** A site's name for the plain-text message; sample and pending names stay marked as such. */
function siteLabel(l: Location): string {
  if (isKnown(l.name)) return l.name.value;
  if (isSample(l.name)) return showSampleMarks ? `${l.name.sample} (sample name)` : l.name.sample;
  return `${l.slug.replace(/-/g, " ")} (name to confirm)`;
}

type Values = { site: string; checkIn: string; checkOut: string; guests: string; name: string; contact: string; message: string };

/** Not the primary colour: only "Book" (and the Book page's own buttons) may use it. */
const mainBtn =
  "inline-flex min-h-11 items-center justify-center rounded-md bg-basalt px-5 py-2 font-semibold text-shell transition-colors hover:bg-lagoon-deep";
const secondaryBtn =
  "inline-flex min-h-11 items-center justify-center rounded-md border border-lagoon px-5 py-2 font-semibold text-lagoon transition-colors hover:bg-tide";

export function GroupEnquiryForm() {
  const locations = site.locations;
  const [values, setValues] = useState<Values>({
    site: locations[0]?.slug ?? "",
    checkIn: "",
    checkOut: "",
    guests: "",
    name: "",
    contact: "",
    message: "",
  });
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [sent, setSent] = useState<string | null>(null);
  const [copied, setCopied] = useState("");
  const [delivered, setDelivered] = useState(false);
  const today = useToday();
  const sendHeading = useRef<HTMLHeadingElement>(null);
  const editing = useRef(false);

  useEffect(() => {
    if (sent) sendHeading.current?.focus();
    else if (editing.current) {
      editing.current = false;
      document.getElementById(fieldId("checkIn"))?.focus();
    }
  }, [sent]);

  const set = (key: keyof Values) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    setErrors((prev) => {
      if (!(key in prev)) return prev;
      const rest = { ...prev };
      delete rest[key as keyof EnquiryErrors];
      return rest;
    });
  };

  const nights = nightsBetween(values.checkIn, values.checkOut);
  const chosen = locations.find((l) => l.slug === values.site);

  function toEnquiry(): Partial<Enquiry> {
    return {
      site: values.site,
      checkIn: values.checkIn,
      checkOut: values.checkOut,
      guests: values.guests ? Number(values.guests) : undefined,
      name: values.name,
      contact: values.contact,
      message: values.message,
    };
  }

  function onSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const e = toEnquiry();
    const err = validateEnquiry(e, { today: today || undefined });
    const max = site.groups.maxGuests;
    if (!err.guests && isKnown(max) && (e.guests ?? 0) > max.value) err.guests = `A site holds up to ${max.value} guests.`;
    flushSync(() => setErrors(err));
    const first = ORDER.find((k) => err[k]);
    if (first) {
      document.getElementById(fieldId(first))?.focus();
      return;
    }
    setCopied("");
    setDelivered(false);
    setSent(buildEnquiryMessage(e as Enquiry, chosen ? siteLabel(chosen) : values.site, OPENING));
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied("Message copied.");
    } catch {
      setCopied("Copy did not work. Select the message and copy it by hand.");
    }
  }

  if (sent) {
    return (
      <div className="flex flex-col gap-5">
        <h3 ref={sendHeading} tabIndex={-1} className="text-2xl">
          Send your inquiry
        </h3>
        <dl className="grid grid-cols-1 gap-3 rounded-lg bg-tide p-5 sm:grid-cols-2">
          <div>
            <dt className="label-caps text-terrace">Site</dt>
            <dd>{chosen ? <FactText fact={chosen.name} /> : values.site}</dd>
          </div>
          <div>
            <dt className="label-caps text-terrace">Dates</dt>
            <dd>
              {formatDay(values.checkIn)} to {formatDay(values.checkOut)} ({formatNights(nights)})
            </dd>
          </div>
          <div>
            <dt className="label-caps text-terrace">Guests</dt>
            <dd>{values.guests}</dd>
          </div>
          <div>
            <dt className="label-caps text-terrace">Booking the whole site</dt>
            <dd>
              <FactText fact={site.groups.buyout} />
            </dd>
          </div>
        </dl>

        {!delivered && (
          <p>
            This sends your details to Sthenara. <FactText fact={site.contact.replyTime} />
          </p>
        )}
        <SendInquiry
          payload={{ ...(toEnquiry() as Enquiry), type: "group" }}
          buttonClass={mainBtn}
          headingAs="h4"
          onSent={() => setDelivered(true)}
        />

        <h4 className="mt-4 text-xl">Or send it yourself</h4>
        <ul className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {handoffs(sent).map((h) => (
            <li key={h.channel}>
              {h.href ? (
                <a href={h.href} className={`${secondaryBtn} w-full sm:w-auto`}>
                  {h.label}
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="flex min-h-11 w-full cursor-not-allowed flex-col items-start rounded-md border border-dashed border-slate/60 bg-white px-5 py-2 text-left text-slate sm:w-auto"
                >
                  <span className="font-semibold">{h.label}</span>
                  <span className="text-sm">Not set up yet</span>
                </button>
              )}
            </li>
          ))}
          <li>
            <button type="button" onClick={() => copy(sent)} className={`${secondaryBtn} w-full sm:w-auto`}>
              Copy message
            </button>
          </li>
        </ul>
        <p aria-live="polite" className="min-h-6 text-sm text-slate">
          {copied}
        </p>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="group-message-out" className="label-caps text-basalt">
            Your message
          </label>
          <textarea id="group-message-out" readOnly rows={8} value={sent} className={`${inputClass} font-mono text-sm`} />
        </div>

        {!delivered && (
          <div>
            <button
              type="button"
              onClick={() => {
                editing.current = true;
                setSent(null);
              }}
              className="min-h-11 font-semibold text-lagoon underline underline-offset-4"
            >
              Edit your details
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
      {locations.length > 1 ? (
        <Field id={fieldId("site")} label="Site" error={errors.site}>
          <select value={values.site} onChange={set("site")} className={inputClass}>
            {locations.map((l) => (
              <option key={l.slug} value={l.slug}>
                {siteLabel(l)}
              </option>
            ))}
          </select>
        </Field>
      ) : (
        chosen && (
          <div className="flex flex-col gap-1.5">
            <p className="label-caps text-basalt">Site</p>
            <p>
              <FactText fact={chosen.name} />
            </p>
          </div>
        )
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={fieldId("checkIn")} label="Check-in" error={errors.checkIn}>
          <input
            type="date"
            value={values.checkIn}
            min={today || undefined}
            onChange={set("checkIn")}
            className={inputClass}
          />
        </Field>
        <Field
          id={fieldId("checkOut")}
          label="Check-out"
          hint={nights > 0 ? formatNights(nights) : undefined}
          error={errors.checkOut}
        >
          <input
            type="date"
            value={values.checkOut}
            min={checkOutMin(values.checkIn, today) || undefined}
            onChange={set("checkOut")}
            className={inputClass}
          />
        </Field>
      </div>

      <Field id={fieldId("guests")} label="Guests in total" hint="Count everyone, kids included." error={errors.guests}>
        <input
          type="number"
          inputMode="numeric"
          min={1}
          max={isKnown(site.groups.maxGuests) ? site.groups.maxGuests.value : undefined}
          value={values.guests}
          onChange={set("guests")}
          className={inputClass}
        />
      </Field>

      <Field id={fieldId("name")} label="Your name" error={errors.name}>
        <input
          type="text"
          autoComplete="name"
          maxLength={FIELD_LIMITS.name}
          value={values.name}
          onChange={set("name")}
          className={inputClass}
        />
      </Field>

      <Field id={fieldId("contact")} label="Mobile or email" hint="So we can reply." error={errors.contact}>
        <input
          type="text"
          autoComplete="tel"
          maxLength={FIELD_LIMITS.contact}
          placeholder="e.g. +63 917 000 0000"
          value={values.contact}
          onChange={set("contact")}
          className={inputClass}
        />
      </Field>

      <Field id={fieldId("message")} label="Anything else (optional)" error={errors.message}>
        <textarea
          rows={3}
          maxLength={FIELD_LIMITS.message}
          placeholder="e.g. A birthday. 4 of us are kids."
          value={values.message}
          onChange={set("message")}
          className={inputClass}
        />
      </Field>

      <div>
        <button type="submit" className={`${mainBtn} w-full sm:w-auto`}>
          Continue
        </button>
        <PrivacyNote />
      </div>
    </form>
  );
}
