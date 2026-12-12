"use client";

import { useEffect, useState } from "react";
import { REPO_URL } from "@/lib/site";
import { setTheme, useTheme } from "@/lib/theme";

function GitHubPill() {
  const [stars, setStars] = useState<number | null>(null);

  useEffect(() => {
    const repo = REPO_URL.match(/github\.com\/([^/]+\/[^/#?]+)/)?.[1]?.replace(/\.git$/, "");
    if (!repo) return;
    const abort = new AbortController();
    fetch(`https://api.github.com/repos/${repo}`, { signal: abort.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => typeof data?.stargazers_count === "number" && setStars(data.stargazers_count))
      .catch(() => {});
    return () => abort.abort();
  }, []);

  const content = (
    <>
      <svg viewBox="0 0 16 16" width="17" height="17" fill="currentColor" aria-hidden="true">
        <path d="M8 0C3.580 0 0 3.580 0 8c0 3.540 2.290 6.530 5.470 7.590.400.070.550-.170.550-.380v-1.330c-2.230.480-2.700-1.070-2.700-1.070-.360-.930-.890-1.170-.890-1.170-.730-.500.050-.490.050-.490.800.060 1.230.830 1.230.830.720 1.230 1.870.870 2.330.660.070-.520.280-.870.500-1.070-1.780-.200-3.640-.890-3.640-3.950 0-.870.310-1.590.820-2.150-.080-.200-.360-1.020.080-2.120 0 0 .670-.210 2.200.820a7.500 7.500 0 0 1 4 0c1.530-1.040 2.200-.820 2.200-.820.440 1.100.160 1.920.080 2.120.510.560.820 1.270.820 2.150 0 3.070-1.870 3.750-3.650 3.950.290.250.540.730.540 1.480v2.200c0 .210.150.460.550.380A8 8 0 0 0 16 8c0-4.420-3.580-8-8-8z" />
      </svg>
      <span className="gh-sep" />
      <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" aria-hidden="true">
        <path d="m8 1.700 1.900 3.900 4.300.6-3.100 3 .700 4.300L8 11.500l-3.800 2 .700-4.300-3.100-3 4.300-.6z" />
      </svg>
      <b>{REPO_URL ? (stars ?? "Star") : "Soon"}</b>
    </>
  );

  return REPO_URL ? (
    <a className="gh" href={REPO_URL} target="_blank" rel="noreferrer" aria-label={`GitHub repository${stars === null ? "" : `, ${stars} stars`}`}>{content}</a>
  ) : (
    <span className="gh" title="The GitHub repository is not published yet">{content}</span>
  );
}

export default function NavActions() {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <div className="nav-end">
      <GitHubPill />
      <button type="button" className="theme-toggle" aria-label={`Switch to ${next} mode`} onClick={() => setTheme(next)}>
        <svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path className="icon-moon" d="M15.500 10.500A6.500 6.500 0 0 1 7.500 2.500a6.500 6.500 0 1 0 8 8z" />
          <g className="icon-sun">
            <circle cx="9" cy="9" r="3.200" />
            <path d="M9 1.500v1.700M9 14.800v1.700M1.500 9h1.700M14.800 9h1.700M3.700 3.700l1.200 1.200M13.100 13.100l1.200 1.200M14.300 3.700l-1.200 1.200M4.900 13.100l-1.200 1.200" />
          </g>
        </svg>
      </button>
    </div>
  );
}
