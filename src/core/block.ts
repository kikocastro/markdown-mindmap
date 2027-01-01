// Run inside Vault.process so unrelated note edits survive a saved-view update.
export function replaceMapBlock(
  note: string,
  start: number,
  expected: string,
  next: string
): string {
  const lines = note.split(/\r?\n/);
  const end = lines.findIndex((line, i) => i > start && /^```\s*$/.test(line));
  if (
    !/^```mindmap\s*$/.test(lines[start]) ||
    end < 0 ||
    lines
      .slice(start + 1, end)
      .join("\n")
      .trimEnd() !== expected.replace(/\r\n/g, "\n").trimEnd()
  )
    throw new Error("Mindmap source changed. Reopen the note before saving.");
  lines.splice(start + 1, end - start - 1, ...next.split(/\r?\n/));
  return lines.join(note.includes("\r\n") ? "\r\n" : "\n");
}
