"use client";

import Link from "next/link";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useDragControls, useReducedMotion } from "motion/react";
import { Window, ClassicWindow } from "./Window";
import { AppIcon, type AppKey } from "./AppIcon";
import { useNow } from "@/lib/useNow";
import { DOORS, type DoorSlug } from "@/lib/doors";
import { EventPool } from "./EventPool";
import { TrackedLink } from "./TrackedLink";
import { BrandStrip } from "./BrandStrip";
import { MagneticText } from "./MagneticText";
import type { PoolEvent } from "@/lib/pool";


type Props = {
  name: string;
  headline: string;
  about: string;
  location: string;
  languages: string;
  now: string;
  events: PoolEvent[];
  brands: { slug: string; name: string; logo: string | null; wordmark?: boolean }[];
  companies: { slug: string; title: string; url: string }[];
};

type WinId = "about" | "featured" | "now" | "clock";

export function HomeDesktop(props: Props) {
  const area = useRef<HTMLDivElement>(null);
  const [order, setOrder] = useState<WinId[]>(["clock", "now", "featured", "about"]);
  const front = (id: WinId) => setOrder((o) => [...o.filter((x) => x !== id), id]);
  const z = (id: WinId) => 10 + order.indexOf(id);

  return (
    <div ref={area} className="absolute inset-0 overflow-hidden" style={{ bottom: "var(--dock-space)" }}>
      <DesktopIcons />

      <Draggable
        id="about"
        area={area}
        z={z("about")}
        onFocus={front}
        delay={0}
        style={{ left: "4vw", top: "6vh", width: "clamp(420px, 38vw, 560px)" }}
        render={(barProps) => (
          <Window title="About Amr" barProps={barProps} headingId="about-title">
            <AboutBody {...props} />
          </Window>
        )}
      />

      <Draggable
        id="featured"
        area={area}
        z={z("featured")}
        onFocus={front}
        delay={0.08}
        style={{
          left: "calc(4vw + clamp(420px, 38vw, 560px) + 28px)",
          top: "4vh",
          width: "clamp(400px, 38vw, 580px)",
        }}
        render={(barProps) => (
          <Window title="Events I've delivered" barProps={barProps} headingId="featured-title">
            <div className="scroll-fade max-h-[min(360px,40vh)] overflow-y-auto" tabIndex={0} aria-label="Events list, scrollable">
              <EventPool events={props.events} />
            </div>
          </Window>
        )}
      />

      <Draggable
        id="now"
        area={area}
        z={z("now")}
        onFocus={front}
        delay={0.16}
        style={{
          left: "calc(4vw + clamp(420px, 38vw, 560px) + 60px)",
          top: "calc(4vh + min(360px, 40vh) + 150px)",
          width: 300,
        }}
        render={(barProps) => (
          <ClassicWindow title="Now" barProps={barProps}>
            <p className="px-3 py-3 text-[13px] leading-snug">{props.now}</p>
          </ClassicWindow>
        )}
      />

      <Draggable
        id="clock"
        className="desk-clock"
        area={area}
        z={z("clock")}
        onFocus={front}
        delay={0.24}
        // Beside the Now window, clear of the About window and the desktop icons
        style={{ left: "calc(4vw + clamp(420px, 38vw, 560px) + 390px)", bottom: 24, width: 220 }}
        render={(barProps) => (
          <ClassicWindow title="Clock 1.0" barProps={barProps}>
            <ClassicClock />
          </ClassicWindow>
        )}
      />
    </div>
  );
}

/* ---------------- Draggable window wrapper ---------------- */

function Draggable({
  id,
  className = "",
  area,
  z,
  onFocus,
  style,
  delay,
  render,
}: {
  id: WinId;
  className?: string;
  area: React.RefObject<HTMLDivElement | null>;
  z: number;
  onFocus: (id: WinId) => void;
  style: CSSProperties;
  delay: number;
  render: (barProps: Record<string, unknown>) => ReactNode;
}) {
  const controls = useDragControls();
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={`absolute ${className}`}
      style={{ ...style, zIndex: z }}
      drag
      dragControls={controls}
      dragListener={false}
      dragMomentum={false}
      dragElastic={0.08}
      dragConstraints={area}
      onPointerDownCapture={() => onFocus(id)}
      // No blur in the start state: the server can't know the visitor's motion setting, and a
      // blurred first frame stayed blurred for reduced-motion visitors.
      initial={{ opacity: 0, scale: 0.97, y: 6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={reduce ? { duration: 0.2 } : { type: "spring", bounce: 0, duration: 0.6, delay }}
    >
      {render({
        "data-draggable": "true",
        onPointerDown: (e: React.PointerEvent) => controls.start(e),
        style: { touchAction: "none" },
      })}
    </motion.div>
  );
}

/* ---------------- Window bodies ---------------- */

function AboutBody({ name, headline, about, location, languages, brands, companies }: Props) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
  return (
    <div className="px-7 pt-7 pb-6">
      <div className="flex items-start gap-5">
        <div
          aria-hidden="true"
          className="grid h-[72px] w-[72px] flex-none place-items-center rounded-full text-[22px] font-bold text-white"
          style={{ background: "var(--wall-ink)", fontFamily: "var(--font-display)" }}
        >
          {initials}
        </div>
        <div className="min-w-0">
          <h1 className="display text-[clamp(40px,4.4vw,60px)]">
            <MagneticText text={name} />
          </h1>
        </div>
      </div>
      <p className="mt-5 text-[19px] leading-[1.35] font-medium tracking-[-0.01em]" style={{ fontFamily: "var(--font-display)" }}>
        {headline}
      </p>
      <p className="muted mt-3 text-[14px]">{about}</p>

      <dl className="mt-5 grid grid-cols-[110px_1fr] gap-y-1.5 text-[13px]">
        <dt className="subtle">Based in</dt>
        <dd>{location}</dd>
        <dt className="subtle">Works across</dt>
        <dd className="flex flex-wrap gap-x-3">
          {(Object.keys(DOORS) as DoorSlug[]).map((d) => (
            <Link key={d} href={`/${d}`} className="underline decoration-[var(--hairline-strong)] underline-offset-[3px] hover:decoration-current">
              {DOORS[d].label}
            </Link>
          ))}
        </dd>
        {companies.length ? (
          <>
            <dt className="subtle">My companies</dt>
            <dd className="flex flex-wrap gap-x-3">
              {companies.map((c) => (
                <TrackedLink
                  event="company_click"
                  props={{ company: c.title, from: "desktop" }}
                  key={c.slug}
                  href={c.url}
                  target="_blank"
                  rel="noopener"
                  className="font-medium underline decoration-[var(--hairline-strong)] underline-offset-[3px] hover:decoration-current"
                >
                  {c.title}
                  <span className="sr-only"> (opens in a new tab)</span>
                </TrackedLink>
              ))}
            </dd>
          </>
        ) : null}
        <dt className="subtle">Languages</dt>
        <dd>{languages}</dd>
      </dl>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/contact" className="btn btn-primary">
          Get in touch
        </Link>
        <Link href="/cv" className="btn">
          Open CV
        </Link>
      </div>
      <div className="-mx-7 mt-6 -mb-6 border-t border-[var(--hairline)]">
        <BrandStrip brands={brands} />
      </div>
    </div>
  );
}

function ClassicClock() {
  const now = useNow(1000);
  const fmt = (o: Intl.DateTimeFormatOptions) => (now ? new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "Asia/Dubai" }).format(now) : "");
  return (
    <div className="px-3 py-3">
      <p className="pixel text-[28px] leading-none tabular-nums" aria-live="off">
        {fmt({ hour: "2-digit", minute: "2-digit", second: "2-digit" }) || "--:--:--"}
      </p>
      <p className="pixel mt-2 text-[10px]">{fmt({ weekday: "long", day: "numeric", month: "short" })}</p>
      <p className="pixel text-[10px]">Abu Dhabi, UAE</p>
    </div>
  );
}

const ICONS: { app: AppKey; label: string; href: string; download?: boolean; external?: boolean }[] = [
  { app: "lab", label: "Lab", href: "/lab" },
  { app: "film", label: "Film", href: "/film" },
  { app: "cv", label: "CV", href: "/cv" },
  { app: "contact", label: "Contact card", href: "/contact/vcard", download: true },
  { app: "eventechs", label: "Eventechs", href: "https://eventechs.vercel.app", external: true },
  { app: "g4b", label: "Games for Brands", href: "https://games-for-brands.vercel.app", external: true },
  { app: "layerwise", label: "Layerwise", href: "https://layerwise-website.vercel.app", external: true },
];

function DesktopIcons() {
  return (
    <nav aria-label="Desktop" className="desk-icons">
      {ICONS.map((i) =>
        i.external ? (
          <TrackedLink key={i.label} event="company_click" props={{ company: i.label, from: "desktop-icon" }} href={i.href} target="_blank" rel="noopener" className="desk-icon">
            <AppIcon app={i.app} size={52} />
            <span className="desk-label"><span>{i.label}</span></span>
          </TrackedLink>
        ) : i.download ? (
          <a key={i.label} href={i.href} className="desk-icon" download>
            <AppIcon app={i.app} size={52} />
            <span className="desk-label"><span>{i.label}</span></span>
          </a>
        ) : (
          <Link key={i.label} href={i.href} className="desk-icon">
            <AppIcon app={i.app} size={52} />
            <span className="desk-label"><span>{i.label}</span></span>
          </Link>
        ),
      )}
    </nav>
  );
}
