"use client";

import { useId, useState } from "react";
import { motion } from "motion/react";
import { Minus, Plus } from "lucide-react";
import { CountUp } from "@/components/count-up";
import { SectionHeading } from "@/components/site/section-heading";
import { ROLES, type Role } from "@/content/experience";
import { useCalm } from "@/lib/use-calm";
import { cn } from "@/lib/utils";

/*
 * Experience: each role is a paper boarding pass lying on the sky. Click it and the stub tears
 * off along the perforation while a slip with the details slides out from underneath.
 *
 * Who, what, when and the headline number are always printed on the pass; only the finer
 * detail is behind the click. The paper shapes (notches, perforation) are in globals.css.
 */

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <span className="block">
      <span className="block font-mono text-xs text-[#5a6272]">{label}</span>
      <span className="block font-heading text-base leading-snug font-bold sm:text-[17px]">{children}</span>
    </span>
  );
}

const ARC = "M4 28 Q60 -12 116 28";

function Pass({
  role,
  index,
  hint,
  onUse,
}: {
  role: Role;
  index: number;
  /** nobody has opened a pass yet: let the stub peel up a few times to show that it tears */
  hint: boolean;
  onUse: () => void;
}) {
  const calm = useCalm();
  const [open, setOpen] = useState(false);
  const [landed, setLanded] = useState(false);
  const id = useId();
  const [first, ...rest] = role.stats;
  const tilt = index % 2 ? "rotate-[1.1deg]" : "rotate-[-1.4deg]";

  return (
    <motion.article
      aria-labelledby={`${id}-name`}
      initial={{ opacity: 0, x: index % 2 ? 80 : -80, rotate: index % 2 ? 5 : -5 }}
      whileInView={{ opacity: 1, x: 0, rotate: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      onViewportEnter={() => setLanded(true)}
      transition={calm ? { duration: 0 } : { type: "spring", stiffness: 70, damping: 15 }}
      className="relative [text-shadow:none]"
    >
      {/* the same facts as plain text for screen readers; the ticket itself is one button */}
      <div className="sr-only">
        <h3 id={`${id}-name`}>
          {role.company} {role.via}
        </h3>
        <p>
          {role.title}, {role.dates}, {role.location}. {first.prefix}
          {first.value}
          {first.suffix} {first.label}.
        </p>
      </div>

      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-slip`}
        aria-label={`${open ? "Hide" : "Show"} what I did at ${role.company}`}
        onClick={() => {
          setOpen((o) => !o);
          onUse();
        }}
        className={cn(
          "group relative z-10 flex w-full cursor-pointer flex-col text-left text-[#141c2b] drop-shadow-[0_26px_34px_rgb(0_0_0/0.45)] transition-[rotate,translate] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] sm:flex-row",
          open ? "rotate-0" : cn(tilt, "hover:-translate-y-1.5 hover:rotate-0"),
        )}
      >
        <span className="pass-main block min-w-0 flex-1 bg-[#f3eee0]">
          <span
            className="flex items-center justify-between gap-4 px-5 py-2.5 text-[#f3eee0] sm:px-8 sm:py-3"
            style={{ backgroundColor: role.ink }}
          >
            <span className="font-heading text-2xl font-bold tracking-[-0.02em] sm:text-[28px]">
              {role.company}
              {role.via && <span className="ml-2 text-base font-medium tracking-normal">{role.via}</span>}
            </span>
            <span className="hidden font-mono text-xs min-[420px]:block">Boarding pass</span>
          </span>

          <span className="block px-5 pt-5 pb-5 sm:px-8 sm:pt-6 sm:pb-7">
            <span className="flex items-center gap-3 sm:gap-6">
              <span className="font-heading text-[clamp(27px,5.2vw,60px)] leading-none font-bold tracking-[-0.045em]">{role.route.from}</span>
              <svg viewBox="0 0 120 36" className="h-7 min-w-8 flex-1 overflow-visible sm:h-9" aria-hidden="true">
                <path d={ARC} fill="none" stroke="#b3aa93" strokeWidth="2" strokeLinecap="round" strokeDasharray="0.5 6" />
                <g transform={calm ? "translate(60 8)" : undefined}>
                  <path d="M10 0 L-7 -7 L-3 0 L-7 7Z" fill={role.ink} />
                  {!calm && <animateMotion dur="4.5s" repeatCount="indefinite" rotate="auto" path={ARC} />}
                </g>
              </svg>
              <span className="font-heading text-[clamp(27px,5.2vw,60px)] leading-none font-bold tracking-[-0.045em] whitespace-nowrap">{role.route.to}</span>
            </span>

            <span className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:mt-8 sm:flex sm:flex-wrap sm:gap-x-10">
              <Field label="Passenger">Andrew Nguyen</Field>
              <Field label="Date">{role.dates}</Field>
              <span className="col-span-2 sm:order-first">
                <Field label="Seat">{role.title}</Field>
              </span>
              <Field label="Gate">{role.location}</Field>
            </span>
          </span>
        </span>

        <span
          className={cn(
            "pass-stub flex shrink-0 origin-top-left items-end justify-between gap-6 bg-[#f3eee0] px-5 py-5 transition-transform duration-[900ms] ease-[cubic-bezier(0.3,1.5,0.5,1)] sm:w-[250px] sm:flex-col sm:items-stretch sm:px-7 sm:py-6",
            open
              ? "translate-x-1.5 translate-y-3 rotate-[2.2deg] sm:translate-x-7 sm:translate-y-4 sm:rotate-[8deg]"
              : "group-hover:translate-y-1 group-hover:rotate-[1deg] sm:group-hover:translate-x-1.5 sm:group-hover:translate-y-0.5 sm:group-hover:rotate-[3deg]",
            hint && landed && !calm && "pass-hint",
          )}
          style={{ animationDelay: `${1.3 + index * 0.9}s` }}
        >
          <span className="block">
            <span className="block font-mono text-xs text-[#5a6272]">Flight {role.flight}</span>
            <span className="mt-1 block font-heading text-[44px] leading-none font-bold tracking-[-0.04em] whitespace-nowrap sm:text-[54px]" style={{ color: role.ink }}>
              <CountUp to={first.value} prefix={first.prefix} suffix={first.suffix} />
            </span>
            <span className="mt-1 block text-sm text-[#3a4353]">{first.label}</span>
          </span>
          <span className="flex flex-1 flex-col items-end gap-3 sm:flex-none sm:items-stretch">
            <span aria-hidden="true" className="pass-barcode block h-10 w-full max-w-[170px] sm:h-11 sm:max-w-none" />
            <span
              className="flex min-h-11 items-center justify-center gap-1.5 rounded-md bg-[#141c2b] px-4 text-[15px] font-semibold whitespace-nowrap text-[#f3eee0] transition-colors duration-200 group-hover:bg-[#2b3547]"
            >
              {open ? <Minus className="size-4" /> : <Plus className="size-4" />}
              {open ? "Put it back" : "See what I did"}
            </span>
          </span>
        </span>
      </button>

      {/* the slip that slides out from under the pass */}
      <div
        id={`${id}-slip`}
        inert={!open}
        className={cn(
          "mx-3 grid transition-[grid-template-rows] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:mx-10",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="overflow-hidden">
          <div className="mb-3 rounded-b-2xl bg-[#e4dcc7] px-5 pt-9 pb-6 text-[#1b2434] sm:grid sm:grid-cols-[210px_1fr] sm:gap-x-10 sm:px-9 sm:pt-10 sm:pb-8">
            <dl className="flex gap-8 sm:flex-col sm:gap-6">
              {rest.map((s) => (
                <div key={s.label} className="flex flex-1 flex-col-reverse justify-end sm:flex-none">
                  <dt className="mt-1 text-sm leading-snug text-[#3a4353]">{s.label}</dt>
                  <dd className="font-heading text-3xl leading-none font-bold tracking-[-0.03em] sm:text-4xl" style={{ color: role.ink }}>
                    {s.prefix}
                    {s.value}
                    {s.suffix}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 sm:mt-0">
              <p className="text-[17px] leading-relaxed font-semibold">{role.summary}</p>
              <ul className="mt-4 space-y-2.5">
                {role.points.map((p) => (
                  <li key={p} className="flex gap-3 text-[15px] leading-relaxed">
                    <span aria-hidden="true" className="mt-[9px] size-1.5 shrink-0 rounded-full" style={{ backgroundColor: role.ink }} />
                    {p}
                  </li>
                ))}
              </ul>
              <p className="mt-5 font-mono text-xs leading-relaxed text-[#4d5667]">
                <span className="sr-only">Tools used: </span>
                {role.stack.join("  ·  ")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function Experience() {
  const [used, setUsed] = useState(false);
  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className="mx-auto w-full max-w-[1200px] scroll-mt-16 overflow-x-clip px-4 py-20 [text-shadow:0_1px_10px_rgb(5_12_24/0.55)] sm:px-6 sm:py-32"
    >
      <SectionHeading
        id="experience-title"
        eyebrow="02 · Experience"
        title={
          <>
            Where I&apos;ve been. <span className="text-soft/75">
              <span className="pointer-coarse:hidden">Click</span>
              <span className="hidden pointer-coarse:inline">Tap</span> a pass to open it.
            </span>
          </>
        }
      />
      <div className="mx-auto max-w-[1060px] space-y-10 sm:space-y-14">
        {ROLES.map((role, i) => (
          <Pass key={role.company} role={role} index={i} hint={!used} onUse={() => setUsed(true)} />
        ))}
      </div>
    </section>
  );
}
