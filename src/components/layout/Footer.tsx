import Link from "next/link";
import { site } from "@/content/site";
import { isKnown, type Fact } from "@/content/types";
import { FactText } from "@/components/ui/ToConfirm";
import { Logo } from "@/components/brand/Logo";

const linkClass = "inline-flex min-h-11 items-center underline underline-offset-4";

/**
 * One contact line. It becomes a tap-to-call, Messenger, Viber or email link only once
 * the owner confirms the value (decision 6); a sample stays plain text with its tag.
 */
function ContactItem({ label, fact, href }: { label: string; fact: Fact<string>; href: (v: string) => string }) {
  return (
    <li>
      {label}:{" "}
      {isKnown(fact) ? (
        <a href={href(fact.value)} className={linkClass}>
          {fact.value}
        </a>
      ) : (
        <FactText fact={fact} />
      )}
    </li>
  );
}

export function Footer() {
  const c = site.contact;
  return (
    <footer className="bg-basalt text-shell">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3" data-reveal="stagger">
        <div>
          <Logo variant="stacked" tone="light" height={48} />
          <p className="mt-4 text-shell/85">Sthenara offers stays in cabins in the Philippines.</p>
          <p className="mt-4 text-sm text-shell/85">
            Business name that receives your payment:{" "}
            <FactText fact={site.brand.businessName} />
          </p>
        </div>
        <div>
          <p className="label-caps text-mango">Contact</p>
          <ul className="mt-3 space-y-2" data-allow-copy>
            <ContactItem label="Phone" fact={c.phone} href={(v) => `tel:${v.replace(/\s/g, "")}`} />
            <ContactItem label="Messenger" fact={c.messengerPage} href={(v) => `https://m.me/${encodeURIComponent(v)}`} />
            <ContactItem label="Viber" fact={c.viberNumber} href={(v) => `viber://chat?number=${encodeURIComponent(v)}`} />
            <ContactItem label="Email" fact={c.email} href={(v) => `mailto:${v}`} />
          </ul>
        </div>
        <div>
          <p className="label-caps text-mango">Plan your stay</p>
          <ul className="mt-3 space-y-2">
            <li>
              <Link href="/before-you-go" className={linkClass}>
                Before you go: policies, arrival, and packing
              </Link>
            </li>
            <li>
              <Link href="/groups" className={linkClass}>
                Groups
              </Link>
            </li>
            <li>
              <Link href="/about" className={linkClass}>
                About Sthenara
              </Link>
            </li>
            <li>
              <Link href="/host" className={linkClass}>
                Host a cabin
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
