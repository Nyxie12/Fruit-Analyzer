import { startCamera, stopCamera } from "./camera.js";
import { Detector } from "./detector.js";
import { hideResult, setStatus } from "./ui.js";

const video = document.getElementById("video") as HTMLVideoElement;
const statusEl = document.getElementById("status") as HTMLElement;
const resultEl = document.getElementById("result") as HTMLElement;
const startBtn = document.getElementById("start-btn") as HTMLButtonElement;
const analyzeBtn = document.getElementById("analyze-btn") as HTMLButtonElement;

const detector = new Detector({ video, statusEl, resultEl });
let running = false;

startBtn.addEventListener("click", async () => {
  if (running) {
    detector.stop();
    stopCamera(video);
    running = false;
    startBtn.textContent = "Start camera";
    analyzeBtn.disabled = true;
    hideResult(resultEl);
    return;
  }
  try {
    setStatus(statusEl, "looking", "Starting camera…");
    await startCamera(video);
    detector.start();
    running = true;
    startBtn.textContent = "Stop camera";
    analyzeBtn.disabled = false;
  } catch (err) {
    console.error(err);
    setStatus(statusEl, "error", "Camera blocked");
  }
});

analyzeBtn.addEventListener("click", () => {
  void detector.analyzeNow();
});
