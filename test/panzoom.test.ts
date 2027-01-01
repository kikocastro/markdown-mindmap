import { expect, it, vi } from "vitest";
import { attachPanZoom } from "../src/render/panzoom";

function diagram() {
  const stage = Object.assign(new EventTarget(), {
    classList: { add: vi.fn(), remove: vi.fn() },
    setPointerCapture: vi.fn(),
  });
  const rootG = { setAttribute: vi.fn() };
  const pan = attachPanZoom({
    stage: stage as unknown as HTMLElement,
    rootG: rootG as unknown as SVGElement,
    getViewport: () => ({ w: 800, h: 600 }),
    getContent: () => ({ right: 800, bottom: 400 }),
  });
  function fire(type: string, x: number, y: number, pointerId = 1) {
    return stage.dispatchEvent(
      Object.assign(new Event(type, { cancelable: true }), {
        clientX: x,
        clientY: y,
        pointerId,
        button: 0,
        detail: 1,
      })
    );
  }
  return { stage, pan, fire };
}

it("pans with the captured pointer and stops on release without opening a card", () => {
  const { stage, pan, fire } = diagram();
  fire("pointerdown", 100, 100);
  expect(stage.setPointerCapture).toHaveBeenCalledWith(1);
  fire("pointermove", 120, 180, 2);
  expect(pan.view).toMatchObject({ x: 20, y: 8 });
  fire("pointermove", 150, 130);
  fire("pointerup", 150, 130);
  fire("pointermove", 200, 200);
  expect(pan.view).toMatchObject({ x: 70, y: 38 });
  expect(fire("click", 150, 130)).toBe(false);
  fire("pointerdown", 100, 100);
  fire("pointerup", 101, 101);
  expect(fire("click", 101, 101)).toBe(true);
});

it.each(["pointercancel", "lostpointercapture"])("ends pan on %s", (event) => {
  const { stage, pan, fire } = diagram();
  fire("pointerdown", 100, 100);
  fire("pointermove", 120, 110);
  fire(event, 120, 110);
  fire("pointermove", 180, 150);
  expect(stage.classList.remove).toHaveBeenCalledWith("mm-drag");
  expect(pan.view).toMatchObject({ x: 40, y: 18 });
});
