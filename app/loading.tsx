import { PersonaMark } from "@persona/avatars/mark";

export default function Loading() {
  return (
    <main className="status-page" role="status">
      <PersonaMark size={88} state="loading" embedStyles={false} />
      <span className="sr-only">Loading</span>
    </main>
  );
}
