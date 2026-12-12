import { PersonaMark } from "@persona/avatars/mark";
import { REPO_URL, SITE_NAME, X_URL } from "@/lib/site";

export default function SiteFooter() {
  return (
    <footer className="footer">
      <PersonaMark size={30} motion="hover" embedStyles={false} />
      <span>{SITE_NAME.toLowerCase()}</span>
      <span>MIT</span>
      <a className="link" href={REPO_URL} target="_blank" rel="noopener noreferrer">GitHub</a>
      <a className="link" href={X_URL} target="_blank" rel="noopener noreferrer">X</a>
    </footer>
  );
}
