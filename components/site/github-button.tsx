"use client";

// Adapted from Winkfold's nav (https://github.com/AdityaKodez/winkfold), MIT; see NOTICE.
import { useEffect, useRef, useState } from "react";
import { REPO_URL } from "@/lib/site";
import "./github-button.css";

export const STAR_NUDGE_EVENT = "persona:star-nudge";
const CACHE_KEY = "persona:github-stars";
const STAR = "M8 1.75c.3 0 .57.17.7.44l1.55 3.14 3.47.5c.63.09.88.87.43 1.31l-2.51 2.45.59 3.45c.11.63-.55 1.11-1.12.81L8 12.22l-3.11 1.63c-.57.3-1.23-.18-1.12-.81l.59-3.45L1.85 7.14c-.45-.44-.2-1.22.43-1.31l3.47-.5L7.3 2.19c.13-.27.4-.44.7-.44Z";

function useStars() {
  const [stars, setStars] = useState<number | null>(null);
  useEffect(() => {
    const repo = REPO_URL.match(/github\.com\/([^/]+\/[^/#?]+)/)?.[1]?.replace(/\.git$/, "");
    if (!repo) return;
    const abort = new AbortController();
    const load = async () => {
      const cached = Number(sessionStorage.getItem(CACHE_KEY) ?? NaN);
      if (Number.isFinite(cached)) return setStars(cached);
      const res = await fetch(`https://api.github.com/repos/${repo}`, { signal: abort.signal });
      const count = res.ok ? (await res.json())?.stargazers_count : null;
      if (typeof count !== "number") return;
      sessionStorage.setItem(CACHE_KEY, String(count));
      setStars(count);
    };
    load().catch(() => {});
    return () => abort.abort();
  }, []);
  return stars;
}

export default function GitHubButton() {
  const stars = useStars();
  const [hint, setHint] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  // Copying the install command earns a gentle "leave a star".
  useEffect(() => {
    const nudge = () => {
      window.clearTimeout(timer.current);
      setHint(true);
      timer.current = window.setTimeout(() => setHint(false), 4800);
    };
    addEventListener(STAR_NUDGE_EVENT, nudge);
    return () => {
      removeEventListener(STAR_NUDGE_EVENT, nudge);
      window.clearTimeout(timer.current);
    };
  }, []);

  const value = stars === null ? "Star" : new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(stars).toLowerCase();
  const label = stars === null ? "Star Persona on GitHub" : `Star Persona on GitHub (${stars} ${stars === 1 ? "star" : "stars"})`;

  return (
    <div className="gh-wrap">
      <a className="gh" href={REPO_URL} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} data-nudge={hint ? "" : undefined} onClick={() => setHint(false)}>
        <svg className="gh-mark" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
        </svg>
        <span className="gh-sep" aria-hidden="true" />
        <span className="gh-star-wrap" aria-hidden="true">
          <svg className="gh-sparks" viewBox="0 0 22 22" fill="none">
            <path d="M11 1.1V3.3M19.2 6.8 17.3 7.9M2.8 6.8 4.7 7.9M16.8 18.4l-1.3-1.8M5.2 18.4l1.3-1.8" />
          </svg>
          <svg className="gh-star" viewBox="0 0 16 16" fill="none">
            <path className="gh-star-fill" d={STAR} />
            <path className="gh-star-outline" d={STAR} />
          </svg>
        </span>
        <span className="gh-value">{value}</span>
      </a>
      {hint && (
        <span className="gh-hint" aria-hidden="true">
          <span>Like it? Leave a star</span>
          <svg viewBox="0 0 50 40" fill="none">
            <path d="M3 28c17 1.500 33.500-6 35.500-22.500" pathLength={1} />
            <path d="M38.500 5.500q-3 3.300-6 6.300M38.500 5.500q2.700 3.500 5.300 6.700" pathLength={1} />
          </svg>
        </span>
      )}
    </div>
  );
}
