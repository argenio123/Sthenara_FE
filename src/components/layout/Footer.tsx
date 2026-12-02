import Link from "next/link";
import { site } from "@/content/site";
import { FactText } from "@/components/ui/ToConfirm";

export function Footer() {
  const c = site.contact;
  return (
    <footer className="bg-basalt text-shell">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-serif text-2xl">Sthenara</p>
          <p className="mt-2 text-shell/85">Sthenara offers stays in cabins in the Philippines.</p>
        </div>
        <div>
          <p className="label-caps text-mango">Contact</p>
          <ul className="mt-3 space-y-2">
            <li>
              Phone: <FactText fact={c.phone} />
            </li>
            <li>
              Messenger: <FactText fact={c.messengerPage} />
            </li>
            <li>
              Viber: <FactText fact={c.viberNumber} />
            </li>
            <li>
              Email: <FactText fact={c.email} />
            </li>
          </ul>
        </div>
        <div>
          <p className="label-caps text-mango">Plan your stay</p>
          <ul className="mt-3 space-y-2">
            <li>
              <Link href="/before-you-go" className="inline-flex min-h-11 items-center underline underline-offset-4">
                Before you go: policies and arrival
              </Link>
            </li>
            <li>
              <Link href="/groups" className="inline-flex min-h-11 items-center underline underline-offset-4">
                Groups
              </Link>
            </li>
            <li>
              <Link href="/about" className="inline-flex min-h-11 items-center underline underline-offset-4">
                About Sthenara
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
