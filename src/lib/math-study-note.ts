import matter from "gray-matter";

export function readMathStudy(source: string) {
  const { data, content } = matter(source);
  const [core, further] = content.split("<!-- further -->");
  const [main, transfer, solution] = core.split(
    /<!-- (?:transfer|solution) -->/,
  );
  const [extraTitle, ...extraBody] = further?.trim().split("\n") ?? [];
  const section = main.indexOf("## ");
  if (section < 0 || !transfer?.trim() || !solution?.trim())
    throw new Error("Incomplete mathematical study");
  return {
    lead: main.slice(0, section),
    body: main.slice(section),
    transfer,
    solution,
    extensionTitle: extraTitle?.replace(/^## /, "") ?? "",
    extension: extraBody.join("\n"),
    level: String(data.level ?? ""),
    trail: (data.trail ?? []) as string[],
  };
}
export type MathStudyNote = ReturnType<typeof readMathStudy>;
