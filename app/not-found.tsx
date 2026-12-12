import type { Metadata } from "next";
import Link from "next/link";
import { PersonaMark } from "@persona/avatars/mark";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="status-page">
      <PersonaMark size={168} state="confused" embedStyles={false} />
      <h1>This page isn&apos;t on the team.</h1>
      <Link className="link" href="/">Back home</Link>
    </main>
  );
}
