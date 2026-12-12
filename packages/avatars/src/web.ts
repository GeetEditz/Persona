/** `<persona-mark size="128" interactive state="thinking" theme="light">` without React. */
import { BRAND } from "./brand.js";
import { buildMarkSvg, renderMarkSvg, type MarkOptions } from "./engine/mark.js";
import { trackPointer } from "./engine/tracker.js";

export { renderMarkSvg };
export const MARK_TAG = "persona-mark";
const POP = `data-${BRAND.prefix}-pop`;
const Base = typeof HTMLElement === "undefined" ? (class {} as typeof HTMLElement) : HTMLElement;

export class PersonaMarkElement extends Base {
  static observedAttributes = ["size", "motion", "interactive", "state", "theme", "amplitude", "label"];
  private stop: (() => void) | undefined;
  private timer: number | undefined;

  connectedCallback() {
    this.render();
  }

  disconnectedCallback() {
    this.stop?.();
    window.clearTimeout(this.timer);
  }

  attributeChangedCallback() {
    if (this.isConnected) this.render();
  }

  private render() {
    const root = this.shadowRoot ?? this.attachShadow({ mode: "open" });
    const amplitude = this.getAttribute("amplitude");
    const options: MarkOptions = {
      size: this.getAttribute("size") ?? 40,
      motion: (this.getAttribute("motion") ?? "auto") as MarkOptions["motion"],
      state: (this.getAttribute("state") ?? "idle") as MarkOptions["state"],
      theme: (this.getAttribute("theme") ?? "dark") as MarkOptions["theme"],
      amplitude: amplitude === null ? undefined : Number(amplitude),
      title: this.getAttribute("label") ?? undefined,
    };
    // A constructed stylesheet needs no inline <style>, so strict CSP pages work.
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(`:host{display:inline-block;line-height:0}${buildMarkSvg(options).css()}`);
    root.adoptedStyleSheets = [sheet];
    root.innerHTML = renderMarkSvg({ ...options, embedStyles: false });

    this.stop?.();
    this.stop = undefined;
    const svg = root.querySelector("svg")!;
    if (!this.hasAttribute("interactive")) return;
    this.stop = trackPointer(svg, options.motion);
    svg.setAttribute("tabindex", "0");
    svg.setAttribute(`data-${BRAND.prefix}-interactive`, "");
    svg.removeAttribute("aria-hidden");
    svg.setAttribute("role", "button");
    svg.setAttribute("aria-label", options.title ?? BRAND.name);
    const pop = () => {
      window.clearTimeout(this.timer);
      svg.removeAttribute(POP);
      void svg.getBoundingClientRect();
      svg.setAttribute(POP, "");
      this.timer = window.setTimeout(() => svg.removeAttribute(POP), 650);
    };
    svg.addEventListener("click", pop);
    svg.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      if (!event.repeat) pop();
    });
  }
}

export function definePersonaMark(tag = MARK_TAG) {
  if (typeof customElements !== "undefined" && !customElements.get(tag)) customElements.define(tag, PersonaMarkElement);
}

definePersonaMark();
