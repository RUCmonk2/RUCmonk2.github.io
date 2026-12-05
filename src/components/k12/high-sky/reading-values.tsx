"use client";
import { createContext, useContext, useLayoutEffect, useState } from "react";

// A value belongs to a particular visit, so following a prerequisite and
// going Back resumes the same experiment. Standalone papers use local state.
export const ReadingValues = createContext<Map<string, unknown> | null>(null);
export function useReadingValue<T>(name: string, initial: T | (() => T)) {
  const values = useContext(ReadingValues);
  const [value, setValue] = useState<T>(() =>
    values?.has(name)
      ? (values.get(name) as T)
      : typeof initial === "function"
        ? (initial as () => T)()
        : initial,
  );
  useLayoutEffect(() => {
    values?.set(name, value);
  }, [name, value, values]);
  return [value, setValue] as const;
}
