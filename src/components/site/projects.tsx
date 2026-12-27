"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { GitHubIcon } from "@/components/icons";
import { ProjectSky } from "@/components/site/project-sky";
import { ProjectView, type View } from "@/components/site/project-view";
import { SectionHeading } from "@/components/site/section-heading";
import { PROJECTS } from "@/content/projects";
import { site } from "@/lib/site";
import { useCalm } from "@/lib/use-calm";

/*
 * Projects: photos drift through the night sky (project-sky.tsx) with a plain list of every
 * project underneath, so nothing depends on finding it in the sky. Pointing at a name glides
 * the sky to it; clicking a name or a photo opens the project (project-view.tsx).
 * Reduced motion: a still grid of cover photos instead of the sky.
 */

const SHOT = "project-shot";

export function Projects() {
  const reduce = useCalm();
  const dialog = useRef<HTMLDialogElement>(null);
  const origin = useRef<HTMLImageElement | null>(null); // the photo that was clicked
  const [view, setView] = useState<View>({ project: 0, photo: 0 });
  const [isOpen, setIsOpen] = useState(false);
  const [lookAt, setLookAt] = useState<number | null>(null);

  useEffect(() => {
    document.documentElement.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [isOpen]);

  /** Run `change` inside a view transition where supported, otherwise straight away. */
  function transition(change: () => void, after?: () => void) {
    if (reduce || !document.startViewTransition) {
      change();
      after?.();
      return;
    }
    document.startViewTransition(change).finished.finally(() => after?.());
  }

  function open(project: number, photo: number, img: HTMLImageElement | null) {
    if (dialog.current?.open) return;
    origin.current = img;
    if (img) img.style.viewTransitionName = SHOT;
    transition(() => {
      if (img) img.style.viewTransitionName = "";
      flushSync(() => {
        setView({ project, photo, preview: img?.currentSrc });
        setIsOpen(true);
      });
      dialog.current?.showModal();
    });
  }

  function close() {
    const img = origin.current;
    transition(
      () => {
        dialog.current?.close();
        flushSync(() => setIsOpen(false));
        if (img) img.style.viewTransitionName = SHOT; // shrink back into the photo
      },
      () => {
        if (img) img.style.viewTransitionName = "";
      },
    );
  }

  // The cover photo in the sky for a project, if it's on screen, so opening from the list
  // still grows out of the photo.
  function coverOf(id: string) {
    const img = document.querySelector<HTMLImageElement>(`#projects [data-project="${id}"] img`);
    const r = img?.getBoundingClientRect();
    return img && r && r.right > 0 && r.left < window.innerWidth && r.bottom > 0 && r.top < window.innerHeight ? img : null;
  }

  return (
    <section id="projects" aria-labelledby="projects-title" className="scroll-mt-16 py-20 sm:py-32">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 [&>div]:mb-0 sm:[&>div]:mb-2">
        <SectionHeading
          id="projects-title"
          eyebrow="03 · Projects"
          title={
            <>
              Things I&apos;ve built.{" "}
              <span className="text-soft/75">{reduce ? "Pick one to look closer." : "Drag the sky to look around."}</span>
            </>
          }
        />
      </div>

      {reduce ? (
        <div className="mx-auto mt-8 grid w-full max-w-[1200px] gap-5 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
          {PROJECTS.map((p, i) => (
            <button
              key={p.id}
              type="button"
              tabIndex={-1}
              aria-label={`Open ${p.name}`}
              onClick={() => open(i, 0, null)}
              className="relative aspect-[16/10] overflow-hidden rounded-2xl"
            >
              <Image src={p.photos[0].src} alt="" fill sizes="(max-width: 640px) 100vw, 400px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : (
        <ProjectSky lookAt={isOpen ? null : lookAt} paused={isOpen} onOpen={open} />
      )}

      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6">
        <ul className="mt-8 grid gap-x-10 gap-y-1 sm:grid-cols-2 lg:grid-cols-3" onPointerLeave={() => setLookAt(null)}>
          {PROJECTS.map((p, i) => (
            <li key={p.id}>
              <button
                type="button"
                onPointerEnter={(e) => e.pointerType === "mouse" && setLookAt(i)}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && setLookAt(i)}
                onBlur={() => setLookAt(null)}
                onClick={() => open(i, 0, coverOf(p.id))}
                className="group w-full py-3 text-left"
              >
                <span className="flex items-center gap-2.5 font-heading text-xl font-bold text-cream transition-colors duration-200 group-hover:text-white">
                  <span
                    aria-hidden="true"
                    className="size-2 shrink-0 rounded-full transition-[scale] duration-300 group-hover:scale-150"
                    style={{ backgroundColor: p.color, boxShadow: `0 0 12px 1px ${p.color}` }}
                  />
                  {p.name}
                </span>
                <span className="mt-1 block pl-[18px] text-[15px] text-soft">{p.short}</span>
              </button>
            </li>
          ))}
        </ul>

        <a
          href={site.links.github}
          target="_blank"
          rel="noreferrer"
          className="mt-10 inline-flex items-center gap-2 text-sm text-soft transition-colors duration-200 hover:text-glow"
        >
          <GitHubIcon className="size-4" /> More on GitHub <ArrowUpRight className="size-3.5" />
        </a>
      </div>

      <ProjectView view={view} dialogRef={dialog} onView={setView} onClose={close} />
    </section>
  );
}
