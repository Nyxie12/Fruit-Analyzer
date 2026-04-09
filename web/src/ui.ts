import type { AnalyzeResponse } from "./api.js";

type StatusKind = "idle" | "looking" | "analyzing" | "ready" | "error";
type Ripeness = "unripe" | "ripe" | "overripe" | "rotten" | "unknown";

const RIPENESS_ORDER: Ripeness[] = ["unripe", "ripe", "overripe", "rotten"];

export function setStatus(el: HTMLElement, kind: StatusKind, text: string): void {
  el.className = `status ${kind}`;
  el.innerHTML = `<span class="dot"></span><span>${escape(text)}</span>`;
  const wrap = el.closest(".camera-wrap");
  if (wrap) wrap.setAttribute("data-state", kind);
}

export function renderResult(el: HTMLElement, result: AnalyzeResponse): void {
  el.className = "result";
  if ("error" in result) {
    el.classList.add("error");
    el.setAttribute("data-ripeness", "unknown");
    el.innerHTML = `<h2>Could not analyze</h2><p class="rec">${escape(result.error)}</p>`;
    reanimate(el);
    return;
  }

  const ripeness: Ripeness = result.ripeness;
  el.setAttribute("data-ripeness", ripeness);

  const confPct = Math.round(result.confidence * 100);
  const speciesSuffix =
    result.species && result.species !== "Unknown" ? ` — ${escape(result.species)}` : "";

  el.innerHTML = `
    <h2>${escape(result.commonName)}</h2>
    <p class="sci">${escape(result.scientificName)}${speciesSuffix}</p>
    ${renderRipenessScale(ripeness)}
    <div class="confidence">
      <div class="conf-header">
        <span class="conf-label">Confidence</span>
        <span class="conf-value">${confPct}%</span>
      </div>
      <div class="conf-track"><div class="conf-fill" data-fill="${confPct}"></div></div>
    </div>
    <p class="rec">${escape(result.recommendation)}</p>
    <p class="reasoning">${escape(result.reasoning)}</p>
  `;

  // Kick off the bar fill after the card's entrance animation starts,
  // so the fill itself animates in.
  requestAnimationFrame(() => {
    const fillEl = el.querySelector<HTMLElement>(".conf-fill");
    if (fillEl) fillEl.style.width = `${confPct}%`;
  });

  reanimate(el);
}

function renderRipenessScale(current: Ripeness): string {
  if (current === "unknown") return "";
  const currentIdx = RIPENESS_ORDER.indexOf(current);
  const fillPct = (currentIdx / (RIPENESS_ORDER.length - 1)) * 75; // 75% = track width

  const nodes = RIPENESS_ORDER.map((state, i) => {
    const cls = i < currentIdx ? "past" : i === currentIdx ? "current" : "future";
    return `
      <div class="rs-node ${cls}">
        <span class="rs-dot"></span>
        <span class="rs-label">${state}</span>
      </div>`;
  }).join("");

  return `
    <div class="ripeness-scale">
      <div class="rs-track"></div>
      <div class="rs-fill" style="width: ${fillPct}%"></div>
      ${nodes}
    </div>
  `;
}

// Force the CSS entrance animation to restart when the card is re-rendered
// while already visible (e.g. two analyses in a row).
function reanimate(el: HTMLElement): void {
  el.style.animation = "none";
  // Force reflow.
  void el.offsetWidth;
  el.style.animation = "";
}

export function hideResult(el: HTMLElement): void {
  el.className = "result hidden";
  el.removeAttribute("data-ripeness");
  el.innerHTML = "";
}

function escape(s: string): string {
  return s.replace(/[&<>"']/g, (c) => {
    switch (c) {
      case "&": return "&amp;";
      case "<": return "&lt;";
      case ">": return "&gt;";
      case '"': return "&quot;";
      default: return "&#39;";
    }
  });
}
