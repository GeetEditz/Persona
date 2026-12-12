"use client";

import { ThemeToggle } from "@/components/motion/theme-toggle";
import GitHubButton from "./github-button";

export default function NavActions() {
  return (
    <div className="nav-end">
      <GitHubButton />
      <ThemeToggle variant="circle-blur" start="top-right" className="theme-toggle" iconClassName="theme-icon" />
    </div>
  );
}
