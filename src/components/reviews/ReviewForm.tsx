"use client";

import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { Field, inputClass } from "@/components/ui/Field";
import { secondaryClass } from "@/components/book/Summary";
import { PrivacyNote } from "@/components/ui/PrivacyNote";
import { Star } from "./Stars";
import {
  RATING_WORDS,
  REVIEW_LIMITS,
  formatMonth,
  sendReview,
  stayMonths,
  validateReview,
  type ReviewErrors,
  type ReviewPayload,
} from "@/lib/review";

export type ReviewOption = { slug: string; name: string };
export type CabinOption = ReviewOption & { sites: string[] };

type Props = {
  /** Open sites the review can be about (one on a location page). */
  sites: ReviewOption[];
  /** Cabin types the review can be about (one on a cabin page). */
  cabins: CabinOption[];
};

type Key = keyof ReviewPayload;
const ORDER: Key[] = ["site", "cabin", "stayed", "rating", "text", "name", "proof", "consent"];

type State = { kind: "closed" } | { kind: "open"; sending: boolean; error?: string } | { kind: "sent"; reference: string };

/**
 * "Write a review" (4 Dec 2026). Opens a short form; "Send review" posts to /api/reviews, where it is saved as
 * pending. It appears on the site only after we check it against a booking (site.policies.reviews).
 */
export function ReviewForm({ sites, cabins }: Props) {
  const uid = useId();
  const id = (k: Key) => `${uid}-review-${k}`;
  const [state, setState] = useState<State>({ kind: "closed" });
  const [months, setMonths] = useState<string[]>([]);
  const [values, setValues] = useState<ReviewPayload>({
    site: sites.length === 1 ? sites[0].slug : "",
    cabin: cabins.length === 1 ? cabins[0].slug : "",
    stayed: "",
    rating: 0,
    text: "",
    name: "",
    proof: "",
    consent: false,
  });
  const [errors, setErrors] = useState<ReviewErrors>({});
  const doneRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.kind === "sent") doneRef.current?.focus();
  }, [state.kind]);

  const cabinChoices = values.site ? cabins.filter((c) => c.sites.includes(values.site)) : cabins;

  function open() {
    // Months are worked out on the visitor's device when the form opens, so a page built earlier never shows stale ones.
    setMonths(stayMonths());
    setState({ kind: "open", sending: false });
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>("select, input, textarea")?.focus());
  }

  function set<K extends Key>(key: K, v: ReviewPayload[K]) {
    setValues((prev) => {
      const next = { ...prev, [key]: v };
      // A new site can rule out the chosen cabin.
      if (key === "site" && next.cabin && !cabins.find((c) => c.slug === next.cabin)?.sites.includes(v as string)) {
        next.cabin = cabins.length === 1 ? next.cabin : "";
      }
      return next;
    });
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  const onText = (key: "text" | "name" | "proof") => (ev: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    set(key, ev.target.value);

  async function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (state.kind !== "open" || state.sending) return;
    const found = validateReview(values);
    flushSync(() => setErrors(found));
    const first = ORDER.find((k) => found[k]);
    if (first) {
      document.getElementById(id(first))?.focus();
      return;
    }
    setState({ kind: "open", sending: true });
    const r = await sendReview({ ...values, text: values.text.trim(), name: values.name.trim(), proof: values.proof.trim() });
    setState(r.ok ? { kind: "sent", reference: r.reference } : { kind: "open", sending: false, error: r.error });
  }

  if (state.kind === "closed") {
    return (
      <button type="button" onClick={open} aria-expanded={false} className={secondaryClass}>
        Write a review
      </button>
    );
  }

  if (state.kind === "sent") {
    return (
      <div className="rounded-xl border border-lagoon bg-white p-5">
        <h3 ref={doneRef} tabIndex={-1} className="text-2xl outline-none">
          Thank you, your review is sent
        </h3>
        <p className="mt-2">
          Your reference is{" "}
          <strong data-allow-copy className="font-mono tracking-wide">
            {state.reference}
          </strong>
          .
        </p>
        <p className="mt-2 text-slate">
          We check it against your booking, then it appears here. If we cannot match it to a stay, we do not show it.
        </p>
      </div>
    );
  }

  const site = sites.find((s) => s.slug === values.site);
  const cabin = cabins.find((c) => c.slug === values.cabin);
  const left = REVIEW_LIMITS.textMax - values.text.length;

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={submit}
      aria-label="Write a review"
      className="flex max-w-2xl flex-col gap-5 rounded-xl border border-slate/30 bg-white p-5 sm:p-6"
    >
      <h3 className="text-2xl">Write a review</h3>

      <div className="grid gap-5 sm:grid-cols-2">
        {sites.length === 1 ? (
          <p>
            <span className="label-caps block text-terrace">Site</span>
            <span className="mt-1 block font-semibold">{site?.name}</span>
          </p>
        ) : (
          <Field id={id("site")} label="Where you stayed" error={errors.site}>
            <select value={values.site} onChange={(e) => set("site", e.target.value)} className={inputClass}>
              <option value="">Choose a site</option>
              {sites.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </select>
          </Field>
        )}
        {cabins.length === 1 ? (
          <p>
            <span className="label-caps block text-terrace">Cabin</span>
            <span className="mt-1 block font-semibold">The {cabin?.name}</span>
          </p>
        ) : (
          <Field id={id("cabin")} label="Cabin" error={errors.cabin}>
            <select value={values.cabin} onChange={(e) => set("cabin", e.target.value)} className={inputClass}>
              <option value="">Choose a cabin</option>
              {cabinChoices.map((c) => (
                <option key={c.slug} value={c.slug}>
                  The {c.name}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field id={id("stayed")} label="When you stayed" error={errors.stayed}>
          <select value={values.stayed} onChange={(e) => set("stayed", e.target.value)} className={inputClass}>
            <option value="">Choose a month</option>
            {months.map((m) => (
              <option key={m} value={m}>
                {formatMonth(m)}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <fieldset className="min-w-0">
        <legend id={id("rating")} tabIndex={-1} className="label-caps mb-2 text-basalt outline-none">
          Your rating
        </legend>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-1 text-terrace">
            {[1, 2, 3, 4, 5].map((n) => (
              <label
                key={n}
                className="cursor-pointer rounded p-1 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-lagoon"
              >
                <input
                  type="radio"
                  name={id("rating")}
                  value={n}
                  checked={values.rating === n}
                  onChange={() => set("rating", n)}
                  aria-describedby={errors.rating ? `${id("rating")}-error` : undefined}
                  className="sr-only"
                />
                <Star on={n <= values.rating} className="h-8 w-8" />
                <span className="sr-only">
                  {n} {n === 1 ? "star" : "stars"}, {RATING_WORDS[n - 1]}
                </span>
              </label>
            ))}
          </div>
          {values.rating > 0 && <span className="font-semibold">{RATING_WORDS[values.rating - 1]}</span>}
        </div>
        {errors.rating && (
          <p id={`${id("rating")}-error`} role="alert" className="mt-2 text-sm font-medium text-red-800">
            {errors.rating}
          </p>
        )}
      </fieldset>

      <Field
        id={id("text")}
        label="Your review"
        hint={`What was the stay like? At least ${REVIEW_LIMITS.textMin} characters. ${left.toLocaleString("en-PH")} left.`}
        error={errors.text}
      >
        <textarea rows={5} maxLength={REVIEW_LIMITS.textMax} value={values.text} onChange={onText("text")} className={inputClass} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={id("name")} label="Name to show" hint="For example, Maria S." error={errors.name}>
          <input maxLength={REVIEW_LIMITS.name} value={values.name} onChange={onText("name")} className={inputClass} autoComplete="given-name" />
        </Field>
        <Field
          id={id("proof")}
          label="Booking reference, or the mobile or email you booked with"
          hint="Only to check your stay. Never shown."
          error={errors.proof}
        >
          <input maxLength={REVIEW_LIMITS.proof} value={values.proof} onChange={onText("proof")} className={inputClass} />
        </Field>
      </div>

      <div>
        <label className="flex items-start gap-3">
          <input
            id={id("consent")}
            type="checkbox"
            checked={values.consent}
            onChange={(e) => set("consent", e.target.checked)}
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? `${id("consent")}-error` : undefined}
            className="mt-1 h-5 w-5 shrink-0 accent-lagoon"
          />
          <span>I stayed in this cabin, and Sthenara may show my review and the name above on this website.</span>
        </label>
        {errors.consent && (
          <p id={`${id("consent")}-error`} role="alert" className="mt-2 text-sm font-medium text-red-800">
            {errors.consent}
          </p>
        )}
      </div>

      <div>
        <button
          type="submit"
          aria-disabled={state.sending || undefined}
          className={`${secondaryClass} ${state.sending ? "cursor-wait opacity-80" : ""}`}
        >
          {state.sending ? "Sending…" : "Send review"}
        </button>
        <p role="status" aria-live="polite" className="sr-only">
          {state.sending ? "Sending your review" : ""}
        </p>
        {state.error && (
          <p role="alert" className="mt-3 font-medium text-red-800">
            {state.error}
          </p>
        )}
        <PrivacyNote mode="review" />
      </div>
    </form>
  );
}
