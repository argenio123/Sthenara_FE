import Link from "next/link";

/**
 * The short privacy notice under each form (4 Dec 2026, decision 17: Data Privacy Act of 2012, RA 10173).
 * "sent": the form posts to /api/inquiries (Book, Groups). "local": nothing leaves the page until the visitor
 * sends it through their own app (Host, Gift); `purpose` says what we use them for. "review": the review form posts
 * to /api/reviews and its text and chosen name are shown once checked. The full notice is /privacy.
 */
export function PrivacyNote({
  mode = "sent",
  purpose = "to reply about your land",
}: {
  mode?: "sent" | "local" | "review";
  purpose?: string;
}) {
  return (
    <p className="mt-3 max-w-xl text-sm text-slate">
      {mode === "sent" ? (
        <>
          We use your name and contact only to answer this inquiry and arrange your stay. When you press &ldquo;Send
          inquiry&rdquo;, we save it on our server. We never sell it, and never use it for marketing without asking.{" "}
        </>
      ) : mode === "review" ? (
        <>
          When you press &ldquo;Send review&rdquo;, we save it on our server. After we check it, we show your review and
          the name you chose on this website. We use your booking reference or contact only for that check, and never
          show it.{" "}
        </>
      ) : (
        <>
          Your details stay on this page until you choose how to send them. We use them only {purpose}.{" "}
        </>
      )}
      <Link href="/privacy" className="font-semibold text-lagoon underline underline-offset-4">
        Privacy notice
      </Link>
    </p>
  );
}
