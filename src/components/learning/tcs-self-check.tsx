import checks from "@/data/tcs-self-checks.json";

export function TcsSelfCheck({ id, en }: { id: string; en: boolean }) {
  const item = checks.find((row) => row.id === id);
  if (!item) return null;
  return (
    <section className="tcs-self-check" lang="zh">
      <h4>{en ? "Try it on paper · 中文" : "纸笔自测"}</h4>
      <p>{item.question}</p>
      <details className="tcs-proof">
        <summary>{en ? "Check your argument · 中文" : "核对推理"}</summary>
        <p>{item.solution}</p>
      </details>
    </section>
  );
}
