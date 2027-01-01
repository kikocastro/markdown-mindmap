import { it, expect } from "vitest";
import { replaceMapBlock } from "../src/graph";
it("preserves surrounding edits and Windows newlines", () => {
  const note = "Intro\r\n```mindmap\r\ntitle: Plan\r\n```\r\nEnd";
  expect(
    replaceMapBlock(note, 1, "title: Plan\n", "title: Launch\nlevels: []")
  ).toBe(note.replace("Plan", "Launch\r\nlevels: []"));
});
it("refuses stale, missing and incomplete blocks", () => {
  for (const note of [
    "changed",
    "```mindmap\nother\n```",
    "```mindmap\noriginal",
  ])
    expect(() => replaceMapBlock(note, 0, "original", "updated")).toThrow(
      /changed/
    );
});
it("updates just the second map in a note", () => {
  const first = "```mindmap\ntitle: First\n```\n";
  const note = first + "```mindmap\ntitle: Second\n```";
  expect(replaceMapBlock(note, 3, "title: Second", "title: Last")).toBe(
    note.replace("Second", "Last")
  );
});
