import type { Metadata } from "next";
import SiteFooter from "@/components/site/footer";
import Library from "@/components/site/library";
import "./library.css";

export const metadata: Metadata = { title: "Library", description: "Browse, copy and download Persona portraits." };

export default function LibraryPage() {
  return (
    <>
      <Library />
      <SiteFooter />
    </>
  );
}
