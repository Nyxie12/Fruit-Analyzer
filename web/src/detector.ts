import { analyze, detect } from "./api.js";
import { captureHighRes, captureLowRes } from "./camera.js";
import { renderResult, setStatus } from "./ui.js";

const POLL_INTERVAL_MS = 1500;
const ANALYSIS_COOLDOWN_MS = 5000;

export interface DetectorHandles {
  video: HTMLVideoElement;
  statusEl: HTMLElement;
  resultEl: HTMLElement;
}

export class Detector {
  private timer: number | null = null;
  private analyzing = false;
  private lastAnalysisAt = 0;

  constructor(private handles: DetectorHandles) {}

  start(): void {
    if (this.timer !== null) return;
    setStatus(this.handles.statusEl, "looking", "Looking for fruit…");
    this.timer = window.setInterval(() => {
      void this.tick();
    }, POLL_INTERVAL_MS);
  }

  stop(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    setStatus(this.handles.statusEl, "idle", "Camera off");
  }

  async analyzeNow(): Promise<void> {
    if (this.analyzing) return;
    await this.runAnalysis();
  }

  private async tick(): Promise<void> {
    if (this.analyzing) return;
    if (Date.now() - this.lastAnalysisAt < ANALYSIS_COOLDOWN_MS) return;

    const frame = captureLowRes(this.handles.video);
    if (!frame) return;

    try {
      const present = await detect(frame);
      if (present && !this.analyzing) {
        await this.runAnalysis();
      }
    } catch (err) {
      console.error(err);
      setStatus(this.handles.statusEl, "error", "Connection error");
    }
  }

  private async runAnalysis(): Promise<void> {
    this.analyzing = true;
    setStatus(this.handles.statusEl, "analyzing", "Analyzing…");
    const frame = captureHighRes(this.handles.video);
    if (!frame) {
      this.analyzing = false;
      return;
    }
    try {
      const result = await analyze(frame);
      renderResult(this.handles.resultEl, result);
      setStatus(this.handles.statusEl, "ready", "Ready");
      this.lastAnalysisAt = Date.now();
    } catch (err) {
      console.error(err);
      setStatus(this.handles.statusEl, "error", "Analyze failed");
    } finally {
      this.analyzing = false;
    }
  }
}
