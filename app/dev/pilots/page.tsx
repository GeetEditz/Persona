import { notFound } from "next/navigation";
import Pilots from "./pilots";

export const metadata = { title: "Pilot avatars (dev)", robots: { index: false } };

export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Pilots />;
}
