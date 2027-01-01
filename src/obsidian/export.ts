// Freeze theme styles for a standalone, offline SVG document.
export function standaloneHtml(
  svg: SVGElement,
  rootG: SVGElement,
  wrapEl: HTMLElement,
  title: string
): string {
  const PAD = 24;
  const PROPS = [
    "fill",
    "stroke",
    "stroke-width",
    "stroke-dasharray",
    "opacity",
    "font-family",
    "font-size",
    "font-weight",
    "text-anchor",
    "letter-spacing",
    "filter",
  ];
  const box = (rootG as SVGGraphicsElement).getBBox();
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const live = svg.querySelectorAll<SVGElement>("*");
  const copies = clone.querySelectorAll<SVGElement>("*");
  live.forEach((el, i) => {
    const cs = getComputedStyle(el);
    copies[i].setAttribute(
      "style",
      PROPS.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(";")
    );
  });
  clone.querySelector("g")?.removeAttribute("transform"); // drop pan/zoom
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute(
    "viewBox",
    `${box.x - PAD} ${box.y - PAD} ${box.width + PAD * 2} ${box.height + PAD * 2}`
  );
  clone.setAttribute("width", String(Math.ceil(box.width + PAD * 2)));
  clone.setAttribute("height", String(Math.ceil(box.height + PAD * 2)));

  const bg = getComputedStyle(wrapEl).backgroundColor || "#fff";
  const esc = (s: string) =>
    s.replace(/[<>&]/g, (c) =>
      c === "<" ? "&lt;" : c === ">" ? "&gt;" : "&amp;"
    );
  return (
    `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><title>${esc(title)}</title>` +
    `<body style="margin:0;background:${bg}">${clone.outerHTML}</body>`
  );
}
