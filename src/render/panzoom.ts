// Shared pan / zoom / fit for the map stage. One copy for both adapters; the
// host passes viewport + inset callbacks (Obsidian's sidebar overlays the left
// of the stage). Pointer capture keeps dragging local to the rendered diagram.

export interface PanZoomOptions {
  stage: HTMLElement; // drag/wheel surface; gets dragClass while dragging
  rootG: SVGElement; // transformed group
  getViewport(): { w: number; h: number };
  getContent(): { right: number; bottom: number }; // fit target (re-read every fit)
  getInsetLeft?(): number; // px kept clear on the left (Obsidian toolbar rail)
  dragClass?: string;
}

export interface PanZoom {
  view: { x: number; y: number; k: number };
  apply(): void;
  fit(): void;
}

export function attachPanZoom(o: PanZoomOptions): PanZoom {
  const dragClass = o.dragClass ?? "mm-drag";
  const view = { x: 20, y: 8, k: 1 };
  const apply = () =>
    o.rootG.setAttribute(
      "transform",
      `translate(${view.x},${view.y}) scale(${view.k})`
    );
  function fit() {
    const { w, h } = o.getViewport();
    const barW = o.getInsetLeft?.() ?? 0;
    const { right, bottom } = o.getContent();
    view.k = Math.min((w - barW) / (right + 40), h / (bottom + 40), 1.4) || 1;
    view.x = barW + 20;
    view.y = 8;
    apply();
  }

  let drag: {
    id: number;
    x: number;
    y: number;
    startX: number;
    startY: number;
  } | null = null;
  let moved = false;
  o.stage.addEventListener("pointerdown", (e) => {
    if (drag || e.button !== 0) return;
    // Capture on the original SVG element so a stationary click still reaches
    // the card or collapse button. Captured events bubble back to the stage.
    (e.target as Element).setPointerCapture(e.pointerId);
    moved = false;
    drag = {
      id: e.pointerId,
      x: view.x,
      y: view.y,
      startX: e.clientX,
      startY: e.clientY,
    };
  });
  o.stage.addEventListener("pointermove", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.startX,
      dy = e.clientY - drag.startY;
    if (!moved && Math.hypot(dx, dy) < 4) return;
    moved = true;
    o.stage.classList.add(dragClass);
    view.x = drag.x + dx;
    view.y = drag.y + dy;
    apply();
  });
  const endDrag = (e: PointerEvent) => {
    if (drag?.id !== e.pointerId) return;
    drag = null;
    o.stage.classList.remove(dragClass);
  };
  o.stage.addEventListener("pointerup", endDrag);
  o.stage.addEventListener("pointercancel", endDrag);
  o.stage.addEventListener("lostpointercapture", endDrag);
  o.stage.addEventListener(
    "click",
    (e) => {
      if (moved && e.detail > 0) {
        moved = false;
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true
  );
  o.stage.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const step = Math.min(0.06, Math.abs(e.deltaY) * 0.0009),
        f = e.deltaY < 0 ? 1 + step : 1 / (1 + step);
      const nk = Math.max(0.2, Math.min(3, view.k * f)),
        r = nk / view.k;
      const rect = o.stage.getBoundingClientRect(),
        px = e.clientX - rect.left,
        py = e.clientY - rect.top;
      view.x = px - (px - view.x) * r;
      view.y = py - (py - view.y) * r;
      view.k = nk;
      apply();
    },
    { passive: false }
  );

  return { view, apply, fit };
}
