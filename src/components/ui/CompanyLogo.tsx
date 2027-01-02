"use client";

import { useState } from "react";
import Image from "next/image";

const LIGHT_MODE_LOGOS = new Set(["AirFi", "Alaan"]);

export default function CompanyLogo({ company, src }: { company: string; src?: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <span
      className={`relative flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-full ${
        LIGHT_MODE_LOGOS.has(company) ? "bg-on-surface" : "bg-surface-container-high"
      }`}
    >
      {src && !failed ? (
        <Image
          // The image can fail before React attaches onError, so check once on mount too.
          ref={(img) => {
            if (img?.complete && img.naturalWidth === 0) setFailed(true);
          }}
          src={src}
          alt=""
          width={24}
          height={24}
          className="object-contain"
          onError={() => setFailed(true)}
          unoptimized
        />
      ) : (
        <span className="font-headline text-sm font-bold text-on-surface" aria-hidden="true">{company[0]}</span>
      )}
    </span>
  );
}
