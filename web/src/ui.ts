import type { AnalyzeResponse } from "./api.js";

type StatusKind = "idle" | "looking" | "analyzing" | "ready" | "error";

export function setStatus(el: HTMLElement, kind: StatusKind, text: string): void {
  el.className = `status ${kind}`;
  el.textContent = text;
}

export function renderResult(el: HTMLElement, result: AnalyzeResponse): void {
  el.className = "result";
  if ("error" in result) {
    el.classList.add("error");
    el.innerHTML = `<h2>Could not analyze</h2><p class="rec">${escape(result.error)}</p>`;
    return;
  }

  const confPct = Math.round(result.confidence * 100);
  el.innerHTML = `
    <h2>${escape(result.commonName)}</h2>
    <p class="sci">${escape(result.scientificName)}${
      result.species && result.species !== "Unknown" ? ` — ${escape(result.species)}` : ""
    }</p>
    <div class="row">
      <span class="label">Ripeness</span>
      <span class="pill ${result.ripeness}">${result.ripeness}</span>
    </div>
    <div class="row">
      <span class="label">Confidence</span>
      <span>${confPct}%</span>
    </div>
    <p class="rec">${escape(result.recommendation)}</p>
    <p class="reasoning">${escape(result.reasoning)}</p>
  `;
}

export function hideResult(el: HTMLElement): void {
  el.className = "result hidden";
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
