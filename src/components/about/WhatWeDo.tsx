import Link from "next/link";
import { site } from "@/content/site";
import { FactText } from "@/components/ui/ToConfirm";

/**
 * Sthenara's own role (04-the-sthenara-system §2): it chooses the sites, places the cabins
 * and looks after the guest. The cabin is bought in; the maker is never named (04 §3).
 */
export function WhatWeDo() {
  return (
    <div className="flex flex-col gap-6">
      <ul className="grid gap-4 sm:grid-cols-3" data-reveal="stagger">
        <li className="lift rounded-lg border border-slate/30 bg-white p-5">
          <h3 className="text-xl">We choose the sites</h3>
          <p className="mt-2">Every site is one we picked ourselves.</p>
          <p className="mt-2 text-sm">
            Whose land the cabins stand on: <FactText fact={site.land} />
          </p>
        </li>
        <li className="lift rounded-lg border border-slate/30 bg-white p-5">
          <h3 className="text-xl">We place the cabins</h3>
          <p className="mt-2">We decide where each cabin stands on a site.</p>
        </li>
        <li className="lift rounded-lg border border-slate/30 bg-white p-5">
          <h3 className="text-xl">We look after you</h3>
          <p className="mt-2">
            Questions before and during your stay come to us. What to expect is on{" "}
            <Link href="/before-you-go" className="font-semibold text-lagoon underline underline-offset-4">
              Before you go
            </Link>
            .
          </p>
        </li>
      </ul>
      <p className="max-w-2xl text-lg">The cabin itself comes from a specialist cabin maker we work with.</p>
    </div>
  );
}
