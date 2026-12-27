"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";
import { GitHubIcon } from "@/components/icons";
import { PointList, ToolsLine } from "@/components/site/detail-list";
import { PROJECTS } from "@/content/projects";
import { cn } from "@/lib/utils";

/*
 * One project up close, in a native <dialog> (focus trap and Esc for free): a big photo with
 * thumbnails, what it is, the tools and the links. projects.tsx opens it with a view
 * transition, so the photo you clicked grows into the big one (they share `project-shot`).
 */

export type View = {
  project: number;
  photo: number;
  /** the already loaded thumbnail, shown until the large photo arrives */
  preview?: string;
};

export function ProjectView({
  view,
  dialogRef,
  onView,
  onClose,
}: {
  view: View;
  dialogRef: React.RefObject<HTMLDialogElement | null>;
  onView: (v: View) => void;
  onClose: () => void;
}) {
  const p = PROJECTS[view.project];
  const shot = p.photos[view.photo];
  const next = (view.project + 1) % PROJECTS.length;
  const [loaded, setLoaded] = useState("");
  const top = useRef<HTMLDivElement>(null);

  // a new project starts at the top, even if the last one was scrolled
  useEffect(() => {
    top.current?.parentElement?.scrollTo({ top: 0 });
  }, [view.project]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="project-view-title"
      onCancel={(e) => {
        e.preventDefault(); // Esc: close through our own transition
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto max-h-[calc(100dvh-1.5rem)] w-[min(1080px,calc(100vw-1.5rem))] overflow-y-auto overscroll-contain rounded-3xl border border-white/12 bg-[#0b1626] p-0 text-foreground backdrop:bg-[rgb(3_8_16/0.75)] backdrop:backdrop-blur-md"
    >
      <div ref={top}>
        <div
          className="relative aspect-[16/10] max-h-[52dvh] w-full overflow-hidden bg-ink bg-cover bg-center sm:aspect-video"
          style={{
            viewTransitionName: "project-shot",
            backgroundImage: view.preview ? `url("${view.preview}")` : undefined,
          }}
        >
          <Image
            key={shot.src}
            src={shot.src}
            alt={shot.alt}
            fill
            sizes="(max-width: 1104px) 100vw, 1080px"
            onLoad={() => setLoaded(shot.src)}
            className={cn("object-cover transition-opacity duration-300", loaded === shot.src ? "opacity-100" : "opacity-0")}
          />
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 flex size-11 items-center justify-center rounded-full bg-ink/80 text-white backdrop-blur-md transition-colors hover:bg-ink hover:text-glow sm:top-4 sm:right-4"
        >
          <X className="size-5" />
        </button>

        <div className="grid gap-x-12 gap-y-7 p-6 sm:p-9 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <p className="font-mono text-xs text-glow">{p.date}</p>
            <h3 id="project-view-title" className="mt-2 font-heading text-3xl font-bold text-cream sm:text-4xl">
              {p.name}
            </h3>
            <p className="mt-3 text-[17px] leading-relaxed text-foreground/90">{p.tagline}</p>
            <PointList points={p.points} visible={p.points.length} />
          </div>

          <div className="flex flex-col gap-6">
            {p.photos.length > 1 && (
              <div className="grid grid-cols-5 gap-2 lg:grid-cols-3" role="group" aria-label="Photos">
                {p.photos.map((ph, i) => (
                  <button
                    key={ph.src}
                    type="button"
                    aria-label={`Photo ${i + 1} of ${p.photos.length}: ${ph.alt}`}
                    aria-pressed={i === view.photo}
                    onClick={() => onView({ project: view.project, photo: i })}
                    className={cn(
                      "relative aspect-[16/10] overflow-hidden rounded-lg transition-opacity duration-200",
                      i === view.photo ? "outline-2 outline-offset-2 outline-glow" : "opacity-55 hover:opacity-100",
                    )}
                  >
                    <Image src={ph.src} alt="" fill sizes="120px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}

            {(p.links?.demo || p.links?.github) && (
              <div className="flex flex-wrap gap-3">
                {p.links.demo && (
                  <a
                    href={p.links.demo.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-glow px-5 py-2.5 text-sm font-semibold text-ink transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    {p.links.demo.label} <ArrowUpRight className="size-4" />
                  </a>
                )}
                {p.links.github && (
                  <a
                    href={p.links.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm transition-colors duration-200 hover:border-glow hover:text-glow"
                  >
                    <GitHubIcon className="size-4" /> Code
                  </a>
                )}
              </div>
            )}

            <div className="[&>p]:mt-0">
              <ToolsLine tools={p.stack} label="Built with" />
            </div>

            <button
              type="button"
              onClick={() => onView({ project: next, photo: 0 })}
              className="group mt-auto flex items-center gap-2 self-start text-left text-sm text-soft transition-colors hover:text-glow"
            >
              Next: {PROJECTS[next].name}
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
