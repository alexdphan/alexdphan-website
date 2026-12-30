import Image from "next/image";
import Link from "next/link";

import alex from "@/app/images/alex.webp";
import { pageJsonLd } from "@/app/metadata";
import InteractiveBio from "@/components/InteractiveBio";
import JsonLd from "@/components/JsonLd";

export default function Home() {
  return (
    <div className="flex w-full flex-col gap-5 sm:gap-6">
      <JsonLd
        data={pageJsonLd({ type: "ProfilePage", path: "/", name: "Alex Phan" })}
      />
      <header className="w-full">
        <Link href="/about" className="flex w-fit items-center gap-3">
          <Image
            src={alex}
            alt="Alex Phan"
            width={48}
            height={48}
            sizes="48px"
            className="profile-image size-12 shrink-0 object-cover"
            quality={100}
            priority
          />
          <div className="flex h-12 min-w-0 flex-col justify-center">
            <h1
              className="text-body font-medium leading-5"
              style={{ color: "var(--text-primary)" }}
            >
              <span aria-hidden="true">AP</span>{" "}
              <span className="sr-only">
                Alex Phan, angel investor and growth advisor
              </span>
            </h1>
            <p
              aria-hidden="true"
              className="text-caption"
              style={{ color: "var(--text-muted)", whiteSpace: "pre" }}
            >
              Alex Phan
            </p>
          </div>
        </Link>
      </header>

      {/* Hydrated on its own by scripts/bio-island.tsx */}
      <div id="bio" className="w-full">
        <InteractiveBio />
      </div>
    </div>
  );
}
