import Image from "next/image";

import InteractiveBio from "@/components/InteractiveBio";

export default function Home() {
  return (
    <div className="flex w-full flex-col gap-6">
      <header className="flex flex-col gap-6">
        <Image
          src="/alex.jpg"
          alt=""
          width={48}
          height={48}
          className="profile-image size-12 shrink-0 object-cover"
          priority
        />
        <div>
          <h1 className="text-heading">
            <span aria-hidden="true">AP</span>
            <span className="sr-only">
              Alex Phan, angel investor and growth advisor
            </span>
          </h1>
          <p
            aria-hidden="true"
            className="text-body text-[var(--text-muted)]"
          >
            Alex Phan
          </p>
        </div>
      </header>

      <InteractiveBio />
    </div>
  );
}
