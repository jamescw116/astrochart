import { HALF, WHOLE, keepOf, viewBox } from "./wheel.ts";
import type { View } from "./wheel.ts";

const MOST = 6;
interface Spot { x: number; y: number }

/** Never past the edge: what is seen stays inside the picture. */
export function kept({ zoom, x, y }: View): View {
  const z = Math.min(MOST, zoom);
  if (z < 1.01) return WHOLE;
  const far = HALF * (1 - 1 / z), inside = (v: number) => Math.max(-far, Math.min(far, v));
  return { zoom: z, x: inside(x), y: inside(y) };
}

/** The view in which the point that was under `from` is under `to`, `by` times as large. Both are in the picture's units from its middle, when all of it is seen. */
export function moved(view: View, by: number, from: Spot, to: Spot = from): View {
  const zoom = Math.max(1, Math.min(MOST, view.zoom * by));
  return kept({ zoom, x: view.x + from.x / view.zoom - to.x / zoom, y: view.y + from.y / view.zoom - to.y / zoom });
}

/** From one view to another in a quarter of a second. Gives back what stops it. */
export function glide(from: View, to: View, show: (view: View) => void, done: () => void): () => void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { show(to); done(); return () => {}; }
  const begin = performance.now();
  let frame = requestAnimationFrame(function step(now) {
    const t = Math.min(1, Math.max(0, (now - begin) / 260)), eased = 1 - (1 - t) ** 3;
    if (t === 1) { show(to); done(); return; }
    // By the same factor in the same time, which looks even; the middle follows what is seen
    const zoom = from.zoom * (to.zoom / from.zoom) ** eased, part = Math.abs(to.zoom - from.zoom) < 1e-6 ? eased : (1 / from.zoom - 1 / zoom) / (1 / from.zoom - 1 / to.zoom);
    show({ zoom, x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part });
    frame = requestAnimationFrame(step);
  });
  return () => cancelAnimationFrame(frame);
}

/**
 * Looking closer at the wheel: with the wheel of a mouse, by dragging, and with two fingers. Gives back a function that goes to a view.
 * It listens on `root`, because the picture in it is replaced. `onView` says what is seen now; `onRest` comes when it stops moving, to draw what depends on the size.
 */
export function lookCloser(root: HTMLElement, get: () => View, onView: (view: View) => void, onRest: () => void): (view: View) => void {
  const pictureOf = (target: EventTarget | null) => (target instanceof Element ? target.closest<SVGSVGElement>(".astro-both .astro-wheel") : null);
  const spotIn = (svg: SVGSVGElement, x: number, y: number): Spot => {
    const r = svg.getBoundingClientRect(), unit = (2 * HALF) / Math.max(1, Math.min(r.width, r.height));
    return { x: (x - r.left - r.width / 2) * unit, y: (y - r.top - r.height / 2) * unit };
  };
  const show = (svg: SVGSVGElement, view: View) => {
    onView(view);
    svg.setAttribute("viewBox", viewBox(view));
    svg.style.setProperty("--astro-keep", String(keepOf(view.zoom)));
    svg.toggleAttribute("data-close", view.zoom > 1);
    svg.toggleAttribute("data-exact", view.zoom >= 1.4);
  };
  let timer = 0, stop = () => {};
  // While fingers are on it nothing may be drawn anew: a touch belongs to the element it began on, and is lost with it
  const rest = (after: number) => { clearTimeout(timer); timer = window.setTimeout(onRest, after); };

  root.addEventListener("wheel", (e) => {
    const svg = pictureOf(e.target);
    if (!svg || e.deltaY === 0) return;
    // All of it is seen already: then the page scrolls
    if (e.deltaY > 0 && get().zoom === 1 && !e.ctrlKey) return;
    e.preventDefault();
    stop();
    const pixels = Math.max(-150, Math.min(150, e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1)));
    show(svg, moved(get(), Math.exp(-pixels / (e.ctrlKey ? 150 : 450)), spotIn(svg, e.clientX, e.clientY)));
    rest(140);
  }, { passive: false });

  let fingers: { count: number; at: Spot; wide: number } | null = null;
  const handOf = (svg: SVGSVGElement, touches: TouchList) => {
    const [a, b] = touches;
    if (!a) return null;
    return b ? { count: 2, at: spotIn(svg, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2), wide: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)) } : { count: 1, at: spotIn(svg, a.clientX, a.clientY), wide: 1 };
  };
  const onTouch = (e: TouchEvent) => {
    const svg = pictureOf(e.target);
    if (!svg) return;
    clearTimeout(timer);
    stop();
    fingers = handOf(svg, e.touches);
    if (e.touches.length > 1 && e.cancelable) e.preventDefault();
    if (e.touches.length === 0) rest(60);
  };
  root.addEventListener("touchstart", onTouch, { passive: false });
  root.addEventListener("touchend", onTouch);
  root.addEventListener("touchcancel", onTouch);
  root.addEventListener("touchmove", (e) => {
    const svg = pictureOf(e.target);
    if (!svg) return;
    const next = handOf(svg, e.touches), was = fingers;
    fingers = next;
    // With one finger the page scrolls as long as the whole wheel is seen
    if (!next || !was || next.count !== was.count || (next.count === 1 && get().zoom === 1)) return;
    if (e.cancelable) e.preventDefault();
    show(svg, moved(get(), next.wide / was.wide, was.at, next.at));
  }, { passive: false });

  let drag: { svg: SVGSVGElement; pointer: number; at: Spot; begun: boolean } | null = null, dragged = false;
  root.addEventListener("pointerdown", (e) => {
    dragged = false;
    stop();
    const svg = pictureOf(e.target);
    if (svg && e.pointerType !== "touch" && e.button === 0 && get().zoom > 1) drag = { svg, pointer: e.pointerId, at: spotIn(svg, e.clientX, e.clientY), begun: false };
  });
  root.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.pointer) return;
    const at = spotIn(drag.svg, e.clientX, e.clientY);
    if (!drag.begun) {
      // A press that hardly moves is still for the planet below it
      if (Math.hypot(at.x - drag.at.x, at.y - drag.at.y) < 5) return;
      drag.begun = dragged = true;
      drag.svg.setPointerCapture(e.pointerId);
      drag.svg.toggleAttribute("data-dragging", true);
    }
    show(drag.svg, moved(get(), 1, drag.at, at));
    drag.at = at;
  });
  const drop = () => { drag?.svg.removeAttribute("data-dragging"); drag = null; };
  root.addEventListener("pointerup", drop);
  root.addEventListener("pointercancel", drop);
  // The click that ends a drag chooses nothing
  root.addEventListener("click", (e) => { if (dragged && pictureOf(e.target)) { e.stopImmediatePropagation(); dragged = false; } }, true);
  root.addEventListener("dblclick", (e) => {
    const svg = pictureOf(e.target);
    if (!svg) return;
    go(get().zoom > 1 ? WHOLE : moved(get(), 2.5, spotIn(svg, e.clientX, e.clientY)));
  });

  /** For the buttons. */
  const go = (to: View) => {
    const svg = root.querySelector<SVGSVGElement>(".astro-both .astro-wheel");
    if (!svg) return;
    stop();
    clearTimeout(timer);
    stop = glide(get(), to, (view) => show(svg, view), onRest);
  };
  return go;
}

