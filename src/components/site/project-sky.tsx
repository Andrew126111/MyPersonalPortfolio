"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useInView } from "motion/react";
import { useFrameLoop } from "@/components/backgrounds/shared";
import { PROJECTS } from "@/content/projects";
import { cn } from "@/lib/utils";

/*
 * The drifting sky: project photos float among the stars on an endless, wrapping plane.
 *
 *   - It drifts slowly by itself, stops when you point at a photo, and can be dragged and
 *     thrown (or swiped sideways on a trackpad). Phones: swipe sideways, up/down still scrolls.
 *   - `lookAt` glides the sky to a project's cover photo (used by the list underneath).
 *   - Every photo shares one camera, so they can't drift into each other. Depth only pushes
 *     photos slightly in or out from the middle and with the cursor.
 *
 * The photos aren't in the tab order: the list under the sky is the keyboard route.
 */

const COLS = 4;
const ROWS = 3;
/** Each column sits a bit higher or lower (fraction of a cell) so rows don't line up. */
const COLUMN_SHIFT = [0, 0.42, 0.12, 0.55];

/** Which photo hangs where, row by row. `w` = width and `x` = left gap, as fractions of a cell. */
const SPOTS: { id: string; photo: number; w: number; x: number; depth: number }[] = [
  { id: "snow-globe", photo: 0, w: 0.86, x: 0.04, depth: 1.05 },
  { id: "tough-crowd", photo: 0, w: 0.78, x: 0.12, depth: 1 },
  { id: "doable", photo: 0, w: 0.74, x: 0.1, depth: 0.96 },
  { id: "house", photo: 1, w: 0.68, x: 0.16, depth: 0.94 },
  { id: "house", photo: 0, w: 0.84, x: 0.08, depth: 1.04 },
  { id: "doable", photo: 2, w: 0.74, x: 0.09, depth: 0.98 },
  { id: "snow-globe", photo: 2, w: 0.72, x: 0.18, depth: 0.95 },
  { id: "tough-crowd", photo: 1, w: 0.7, x: 0.08, depth: 0.96 },
  { id: "heuristx", photo: 0, w: 0.76, x: 0.12, depth: 1 },
  { id: "snow-globe", photo: 1, w: 0.7, x: 0.16, depth: 0.95 },
  { id: "house", photo: 2, w: 0.7, x: 0.06, depth: 0.94 },
  { id: "doable", photo: 1, w: 0.72, x: 0.16, depth: 0.98 },
];

const TILES = SPOTS.map((s, i) => {
  const project = PROJECTS.findIndex((p) => p.id === s.id);
  return { ...s, project, col: i % COLS, row: Math.floor(i / COLS) };
}).filter((t) => t.project >= 0 && PROJECTS[t.project].photos[t.photo]);

type Geo = { vw: number; vh: number; cw: number; ch: number };
const LABEL = 40; // room under a photo for its name
const tileW = (g: Geo, w: number) => Math.min(g.cw * w, 460);

/** Centre of a tile on the plane. */
function centre(g: Geo, t: (typeof TILES)[number]) {
  const w = tileW(g, t.w);
  return {
    x: t.col * g.cw + t.x * g.cw + w / 2,
    y: (t.row + COLUMN_SHIFT[t.col]) * g.ch + (w * 0.625 + LABEL) / 2,
  };
}

/** Shortest signed distance on a plane that repeats every `size`. */
const wrap = (d: number, size: number) => ((((d + size / 2) % size) + size) % size) - size / 2;

const DRIFT = { x: 0.32, y: 0.1 }; // px per frame

export function ProjectSky({
  lookAt,
  paused,
  onOpen,
}: {
  /** index of the project to glide to, or null to drift */
  lookAt: number | null;
  paused: boolean;
  onOpen: (project: number, photo: number, img: HTMLImageElement | null) => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const tiles = useRef<(HTMLButtonElement | null)[]>([]);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [hover, setHover] = useState<number | null>(null); // tile index
  const seen = useInView(stage, { once: true, amount: 0.25 });

  const cam = useRef({ x: 0, y: 0, vx: DRIFT.x, vy: DRIFT.y, placed: false });
  const mouse = useRef({ x: 0, y: 0, ex: 0, ey: 0 }); // -0.5..0.5 across the stage, and eased
  const drag = useRef<{ id: number; x: number; y: number; moved: number } | null>(null);
  const threw = useRef(false); // a drag just ended: don't treat it as a click

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const vw = el.clientWidth;
      const vh = el.clientHeight;
      // wide enough that a photo is always off screen when it wraps to the other side
      const cw = Math.max(vw < 640 ? 250 : 400, (vw + 460) / COLS);
      const ch = Math.max(Math.min(cw * 0.86, 460) * 0.625 + LABEL + 34, (vh + 330) / ROWS);
      setGeo({ vw, vh, cw, ch });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useFrameLoop(
    stage,
    () => {
      if (!geo || paused) return;
      const c = cam.current;
      const W = COLS * geo.cw;
      const H = ROWS * geo.ch;
      if (!c.placed) {
        // open with the first project just left of the middle (centred on phones)
        const first = centre(geo, TILES[0]);
        c.x = first.x + (geo.vw < 640 ? 0 : geo.cw * 0.55);
        c.y = first.y + geo.ch * 0.16;
        c.placed = true;
      }

      if (lookAt !== null && !drag.current) {
        const cover = TILES.find((t) => t.project === lookAt);
        if (cover) {
          const to = centre(geo, cover);
          c.x += wrap(to.x - c.x, W) * 0.085;
          c.y += wrap(to.y - c.y, H) * 0.085;
          c.vx = c.vy = 0;
        }
      } else if (!drag.current) {
        const still = hover !== null;
        c.vx += ((still ? 0 : DRIFT.x) - c.vx) * 0.045;
        c.vy += ((still ? 0 : DRIFT.y) - c.vy) * 0.045;
        c.x += c.vx;
        c.y += c.vy;
      }

      const m = mouse.current;
      m.ex += (m.x - m.ex) * 0.06;
      m.ey += (m.y - m.ey) * 0.06;

      TILES.forEach((t, i) => {
        const el = tiles.current[i];
        if (!el) return;
        const w = tileW(geo, t.w);
        const at = centre(geo, t);
        const lean = (t.depth - 0.86) * 90;
        const x = geo.vw / 2 + wrap(at.x - c.x, W) * t.depth - m.ex * lean - w / 2;
        const y = geo.vh / 2 + wrap(at.y - c.y, H) * t.depth - m.ey * lean - (w * 0.625 + LABEL) / 2;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
    },
    false,
  );

  // Sideways trackpad swipes move the sky; vertical ones keep scrolling the page.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      cam.current.x += e.deltaX;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // Drag anywhere on the sky, even past its edges.
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      const c = cam.current;
      c.x -= dx;
      c.y -= dy;
      c.vx = Math.max(-40, Math.min(40, c.vx * 0.5 - dx * 0.5));
      c.vy = Math.max(-40, Math.min(40, c.vy * 0.5 - dy * 0.5));
      d.x = e.clientX;
      d.y = e.clientY;
      d.moved += Math.abs(dx) + Math.abs(dy);
    };
    const end = (e: PointerEvent) => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      drag.current = null;
      stage.current?.removeAttribute("data-dragging");
      threw.current = d.moved > 6;
      window.setTimeout(() => (threw.current = false), 0); // after the click, if there is one
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
  }, []);

  const lit = lookAt ?? (hover !== null ? TILES[hover].project : null);

  return (
    <div
      ref={stage}
      role="group"
      aria-label="Project photos drifting in the sky. Drag to look around, or use the list below."
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
        e.currentTarget.setAttribute("data-dragging", "");
      }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mouse.current.x = (e.clientX - r.left) / r.width - 0.5;
        mouse.current.y = (e.clientY - r.top) / r.height - 0.5;
      }}
      className="relative h-[440px] w-full cursor-grab touch-pan-y overflow-clip select-none data-[dragging]:cursor-grabbing sm:h-[clamp(520px,74svh,760px)] [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent),linear-gradient(to_bottom,transparent,black_12%,black_88%,transparent)]"
    >
      {/* the sky picks up the light of the project you're looking at */}
      <div
        aria-hidden="true"
        className="absolute inset-0 transition-[background-color,opacity] duration-700 [mask-image:radial-gradient(closest-side,black,transparent)]"
        style={{ backgroundColor: lit !== null ? PROJECTS[lit].color : "transparent", opacity: lit !== null ? 0.22 : 0 }}
      />

      {TILES.map((t, i) => {
        const p = PROJECTS[t.project];
        const shot = p.photos[t.photo];
        const on = lit === t.project;
        return (
          <button
            key={i}
            ref={(el) => {
              tiles.current[i] = el;
            }}
            type="button"
            tabIndex={-1}
            aria-label={`Open ${p.name}`}
            data-project={p.id}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}
            onPointerLeave={() => setHover((h) => (h === i ? null : h))}
            onClick={(e) => {
              if (threw.current) return;
              onOpen(t.project, t.photo, e.currentTarget.querySelector("img"));
            }}
            className="group absolute top-0 left-0 cursor-[inherit] text-left will-change-transform"
            style={{ width: geo ? tileW(geo, t.w) : 0 }}
          >
            <span
              className={cn(
                "block transition-[opacity,scale] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
                !(seen && geo) ? "scale-90 opacity-0" : lit !== null && !on ? "opacity-45" : "opacity-100",
              )}
              style={{ transitionDelay: seen && lit === null && hover === null ? `${(i % 6) * 60}ms` : "0ms" }}
            >
              <span
                className="relative block aspect-[16/10] overflow-hidden rounded-2xl transition-shadow duration-500"
                style={{ boxShadow: on ? `0 0 70px -8px ${p.color}` : "0 24px 60px -24px rgb(0 0 0 / 0.9)" }}
              >
                <Image
                  src={shot.src}
                  alt=""
                  fill
                  draggable={false}
                  sizes="(max-width: 640px) 230px, 460px"
                  className="object-cover transition-[scale] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                />
              </span>
              <span className="mt-2.5 block truncate font-heading text-sm font-bold text-cream [text-shadow:0_1px_8px_rgb(5_12_24/0.8)] sm:text-lg">
                {p.name}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
