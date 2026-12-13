/** `<persona-blip avatar="blips/chatty" state="thinking" interactive size="96">` without React. */
import { BRAND } from "./brand.js";
import { blipCssForMotion, renderBlipSvg, type RenderBlipOptions } from "./engine/blips.js";
import { trackPointer } from "./engine/tracker.js";

export const BLIP_TAG = "persona-blip";
const Base = typeof HTMLElement === "undefined" ? (class {} as typeof HTMLElement) : HTMLElement;

export class PersonaBlipElement extends Base {
  static observedAttributes = ["avatar", "agent", "name", "state", "size", "motion", "interactive", "amplitude", "label"];
  private stop: (() => void) | undefined;

  connectedCallback() {
    this.render();
  }

  disconnectedCallback() {
    this.stop?.();
  }

  attributeChangedCallback() {
    if (this.isConnected) this.render();
  }

  private render() {
    const root = this.shadowRoot ?? this.attachShadow({ mode: "open" });
    const get = (name: string) => this.getAttribute(name) ?? undefined;
    const amplitude = get("amplitude");
    const options: RenderBlipOptions = {
      avatar: get("avatar"),
      agent: get("agent") as RenderBlipOptions["agent"],
      name: get("name"),
      state: get("state") as RenderBlipOptions["state"],
      size: get("size"),
      motion: get("motion") as RenderBlipOptions["motion"],
      amplitude: amplitude === undefined ? undefined : Number(amplitude),
      title: get("label"),
      flat: false,
    };
    // A constructed stylesheet needs no inline <style>, so strict CSP pages work.
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(`:host{display:inline-block;line-height:0}${blipCssForMotion(options.motion ?? "auto")}`);
    root.adoptedStyleSheets = [sheet];
    root.innerHTML = renderBlipSvg({ ...options, embedStyles: false });

    this.stop?.();
    this.stop = undefined;
    if (!this.hasAttribute("interactive")) return;
    const svg = root.querySelector("svg")!;
    this.stop = trackPointer(svg, options.motion);
    svg.setAttribute(`data-${BRAND.prefix}-interactive`, "");
  }
}

export function definePersonaBlip(tag = BLIP_TAG) {
  if (typeof customElements !== "undefined" && !customElements.get(tag)) customElements.define(tag, PersonaBlipElement);
}

definePersonaBlip();
