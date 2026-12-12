"use client";

import { ThemeToggle } from "@/components/motion/theme-toggle";
import { X_URL } from "@/lib/site";
import GitHubButton from "./github-button";

export default function NavActions() {
  return (
    <div className="nav-end">
      <GitHubButton />
      <a className="nav-icon" href={X_URL} target="_blank" rel="noopener noreferrer" aria-label="@geetmore__ on X" title="@geetmore__ on X">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.240H16.170l-5.214-6.817L4.990 21.750H1.680l7.730-8.835L1.254 2.250H8.080l4.713 6.231zm-1.161 17.520h1.833L7.084 4.126H5.117z" />
        </svg>
      </a>
      <ThemeToggle variant="circle-blur" start="top-right" className="theme-toggle" iconClassName="theme-icon" />
    </div>
  );
}
