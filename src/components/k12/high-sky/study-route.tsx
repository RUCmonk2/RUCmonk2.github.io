"use client";
import { ArrowRight, Route, X } from "lucide-react";
import Link from "next/link";

import { observationHref, skyStars } from "@/data/k12/high-sky";
import type { SkyRoute } from "@/data/k12/high-sky-routes";

export function StudyRoute({
  route,
  step,
  select,
  prefix,
}: {
  route: SkyRoute;
  step: string;
  select: (id: string) => void;
  prefix: string;
}) {
  const index = route.nodes.indexOf(step);
  return (
    <nav className="hs-route" aria-label={route.title + "学习路线"}>
      <div className="hs-route-head">
        <strong>
          <Route size={16} />
          {route.title}
        </strong>
        <button aria-label="退出学习路线" onClick={() => select(step)}>
          <X size={16} />
        </button>
      </div>
      <p>{route.question}</p>
      <ol>
        {route.nodes.map((id, i) => (
          <li key={id}>
            <button
              onClick={() => select("via-" + route.id + "/" + id)}
              aria-current={id === step ? "step" : undefined}
            >
              <span>{i + 1}</span>
              {skyStars.get(id)!.label}
            </button>
          </li>
        ))}
      </ol>
      <div className="hs-route-step">
        <span>{route.prompts[index]}</span>
        {index < route.nodes.length - 1 ? (
          <button
            onClick={() =>
              select("via-" + route.id + "/" + route.nodes[index + 1])
            }
          >
            下一站
            <ArrowRight size={14} />
          </button>
        ) : (
          <Link href={prefix + observationHref(route.finish)}>
            用观测题检验
            <ArrowRight size={14} />
          </Link>
        )}
      </div>
    </nav>
  );
}
