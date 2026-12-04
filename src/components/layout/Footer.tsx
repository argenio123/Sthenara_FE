import Link from "next/link";
import { site } from "@/content/site";
import { isKnown, type Fact } from "@/content/types";
import { FactText } from "@/components/ui/ToConfirm";
import { Logo } from "@/components/brand/Logo";

/** Footer links: no permanent underline (owner, 4 Dec: cleaner label layout); underlined on hover and focus. */
const linkClass =
  "inline-flex min-h-11 items-center text-shell/90 underline-offset-4 transition-colors hover:text-shell hover:underline focus-visible:underline";

/**
 * One contact item: its label in small capitals above the value (owner, 4 Dec 2026). The value becomes a
 * tap-to-call, Messenger, Viber or email link only once the owner confirms it (decision 6); a sample stays plain text
 * with its tag.
 */
function ContactItem({ label, fact, href }: { label: string; fact: Fact<string>; href: (v: string) => string }) {
  return (
    <div>
      <dt className="label-caps text-shell/60">{label}</dt>
      <dd className="mt-1 text-lg">
        {isKnown(fact) ? (
          <a href={href(fact.value)} className={linkClass}>
            {fact.value}
          </a>
        ) : (
          <FactText fact={fact} />
        )}
      </dd>
    </div>
  );
}

function LinkColumn({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <nav aria-label={title}>
      <p className="label-caps text-mango">{title}</p>
      <ul className="mt-3">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className={linkClass}>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer() {
  const c = site.contact;
  return (
    <footer className="bg-basalt text-shell">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-8 pt-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1.2fr_1fr_1fr]" data-reveal="stagger">
        <div>
          <Logo variant="stacked" tone="light" height={48} />
          <p className="mt-5 max-w-xs text-shell/85">Stays in cabins on wheels, across the Philippines.</p>
          <p className="mt-4 max-w-xs text-sm text-shell/70">
            Payments go to <FactText fact={site.brand.businessName} />
          </p>
        </div>
        <div>
          <p className="label-caps text-mango">Contact</p>
          <dl className="mt-4 grid gap-4" data-allow-copy>
            <ContactItem label="Phone" fact={c.phone} href={(v) => `tel:${v.replace(/\s/g, "")}`} />
            <ContactItem label="Messenger" fact={c.messengerPage} href={(v) => `https://m.me/${encodeURIComponent(v)}`} />
            <ContactItem label="Viber" fact={c.viberNumber} href={(v) => `viber://chat?number=${encodeURIComponent(v)}`} />
            <ContactItem label="Email" fact={c.email} href={(v) => `mailto:${v}`} />
          </dl>
        </div>
        <LinkColumn
          title="Plan your stay"
          links={[
            { href: "/before-you-go", label: "Before you go" },
            { href: "/groups", label: "Groups" },
            { href: "/gift", label: "Gift a stay" },
          ]}
        />
        <LinkColumn
          title="Sthenara"
          links={[
            { href: "/about", label: "About Sthenara" },
            { href: "/host", label: "Host a cabin" },
            { href: "/privacy", label: "Privacy" },
          ]}
        />
      </div>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="border-t border-shell/15 py-6 text-sm text-shell/60">&copy; 2026 {site.brand.name}. Cabin stays in the Philippines.</p>
      </div>
    </footer>
  );
}
