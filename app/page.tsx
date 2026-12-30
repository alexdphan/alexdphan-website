import Image from "next/image";

import InteractiveBio from "@/components/InteractiveBio";

export default function Home() {
  return (
    <div className="home-shell flex w-full flex-col gap-8">
      <header className="flex items-center gap-3">
        <Image
          src="/alex.jpg"
          alt=""
          width={40}
          height={40}
          className="profile-image size-10 shrink-0 object-cover"
          priority
        />
        <h1 className="text-heading" style={{ color: "var(--text-primary)" }}>
          Alex Phan
          <span className="sr-only">, angel investor and growth advisor</span>
        </h1>
      </header>

      <InteractiveBio />
    </div>
  );
}
