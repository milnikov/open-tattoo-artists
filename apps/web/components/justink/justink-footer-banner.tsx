"use client";

import { Shield } from "lucide-react";
import { cn } from "@/lib/cn";
import { JustinkNoiseBg } from "./justink-noise-bg";
import { JustinkBannerBubble } from "./justink-banner-bubble";
import { computeInlineBannerLogotypeLayout } from "./bubble-logotype";

const JUSTINK_APP_STORE_URL =
  "https://apps.apple.com/app/justink-tattoo-artist-admin/id6780905469";
const JUSTINK_SEE_HOW_URL = "https://justink.app/#inbox";

const AUDIENCE_LINE = "FOR INDEPENDENT TATTOO ARTISTS";
const HERO_SUBTITLE = {
  lead: "Your assistant for client messages, booking chaos, strange requests, pricing, and Instagram content — in",
  toneLabel: "Your Tone",
  middle: "with",
  rulesLabel: "Your Rules",
};

const DESKTOP_LOGO_LAYOUT = computeInlineBannerLogotypeLayout();
const MOBILE_LOGO_LAYOUT = computeInlineBannerLogotypeLayout(
  Math.round(DESKTOP_LOGO_LAYOUT.containerPx * 1.3),
);

const audienceLineClass =
  "text-[10px] font-medium uppercase tracking-[0.12em] text-white/45";

const outlineCtaClass =
  "inline-flex h-8 items-center justify-center rounded-full border-[1.5px] border-white px-4 text-xs font-medium leading-relaxed text-white transition-colors hover:bg-white hover:text-black";
const getAppCtaClass =
  "inline-flex h-8 items-center gap-1 rounded-full border border-[#f7f7f7] bg-[#f7f7f7] pl-2.5 pr-4 text-xs font-medium leading-relaxed text-black transition-colors hover:border-white hover:bg-white";

function AppleIcon({ className }: { className?: string }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <path
        d="M16.5284 12.5724C16.5375 11.8824 16.7252 11.206 17.074 10.6059C17.4229 10.0058 17.9215 9.50164 18.5236 9.14028C18.1411 8.60699 17.6366 8.16811 17.05 7.85851C16.4634 7.54891 15.8109 7.3771 15.1444 7.35674C13.7227 7.21104 12.3443 8.18734 11.6198 8.18734C10.8813 8.18734 9.76582 7.37121 8.56462 7.39534C7.78766 7.41984 7.03044 7.64042 6.36676 8.03559C5.70308 8.43075 5.15556 8.98702 4.77755 9.65019C3.14014 12.418 4.3615 16.4857 5.93004 18.723C6.71481 19.8185 7.63198 21.0423 8.8321 20.9989C10.0065 20.9513 10.4451 20.2678 11.8626 20.2678C13.2671 20.2678 13.6786 20.9989 14.903 20.9713C16.1632 20.9513 16.9571 19.8709 17.7144 18.765C18.2783 17.9844 18.7122 17.1216 19 16.2087C18.2679 15.9064 17.6431 15.4004 17.2036 14.7537C16.7641 14.1071 16.5292 13.3484 16.5284 12.5724Z"
        fill="currentColor"
      />
      <path
        d="M14.2156 5.88535C14.9027 5.08007 15.2412 4.04502 15.1592 3C14.1095 3.10764 13.1399 3.59745 12.4435 4.37183C12.103 4.75013 11.8422 5.19025 11.6761 5.667C11.5099 6.14376 11.4417 6.64782 11.4752 7.15035C12.0002 7.15563 12.5196 7.04452 12.9943 6.8254C13.469 6.60628 13.8866 6.28486 14.2156 5.88535Z"
        fill="currentColor"
      />
    </svg>
  );
}

function JustinkTrustLines({ className }: { className?: string }) {
  return (
    <ul
      className={cn("flex flex-wrap items-center gap-x-6 gap-y-1", className)}
      aria-label="JustInk platform trust"
    >
      <li className="flex items-center gap-1 text-[11px] leading-snug text-white/50">
        <Shield className="size-3 shrink-0" aria-hidden />
        Connected via official Instagram and Google
      </li>
      <li className="flex items-center gap-1 text-[11px] leading-snug text-white/50">
        <Shield className="size-3 shrink-0" aria-hidden />
        Secured deposits via Stripe
      </li>
    </ul>
  );
}

export function JustinkFooterBanner() {
  return (
    <div className="p-2">
      <section
        className="relative overflow-hidden rounded-lg text-white"
        aria-label="JustInk — tattoo admin for independent artists"
      >
        <JustinkNoiseBg variant="dark" />
        <div className="relative z-[1] flex flex-col gap-4 px-6 py-6 md:flex-row md:items-center md:gap-8 md:px-8 md:py-5">
          <p className={`${audienceLineClass} md:hidden`}>
            {AUDIENCE_LINE}
          </p>
          <JustinkBannerBubble
            layout={MOBILE_LOGO_LAYOUT}
            className="mx-auto shrink-0 md:hidden"
          />
          <JustinkBannerBubble
            layout={DESKTOP_LOGO_LAYOUT}
            className="mx-0 hidden shrink-0 self-start md:block"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-3 text-left text-xs md:flex-row md:items-center md:justify-between md:gap-8">
            <div className="min-w-0 flex-1">
              <p className={`${audienceLineClass} hidden md:block`}>
                {AUDIENCE_LINE}
              </p>
              <p className="mt-0 max-w-xl leading-relaxed text-white/85 md:mt-2">
                {HERO_SUBTITLE.lead}
                {"\u00A0"}
                <span className="font-semibold italic">{HERO_SUBTITLE.toneLabel}</span>,{" "}
                {HERO_SUBTITLE.middle}{" "}
                <span className="font-semibold italic">{HERO_SUBTITLE.rulesLabel}</span>.
              </p>
              <JustinkTrustLines className="mt-2 hidden md:flex" />
            </div>
            <div className="flex shrink-0 flex-wrap gap-2 md:justify-end">
              <a
                href={JUSTINK_SEE_HOW_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={outlineCtaClass}
              >
                justink.app
              </a>
              <a
                href={JUSTINK_APP_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={getAppCtaClass}
              >
                <AppleIcon className="size-4 shrink-0" />
                Get the App
              </a>
            </div>
            <JustinkTrustLines className="md:hidden" />
          </div>
        </div>
      </section>
    </div>
  );
}