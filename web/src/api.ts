export interface FruitAnalysis {
  commonName: string;
  scientificName: string;
  species: string;
  ripeness: "unripe" | "ripe" | "overripe" | "rotten" | "unknown";
  confidence: number;
  recommendation: string;
  reasoning: string;
}

export type AnalyzeResponse = FruitAnalysis | { error: string; raw?: string };

export async function detect(imageBase64: string): Promise<boolean> {
  const res = await fetch("/api/detect", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ imageBase64 }),
  });
  if (!res.ok) throw new Error(`detect failed: ${res.status}`);
  const json = (await res.json()) as { fruitPresent: boolean };
  return json.fruitPresent;
}

export async function analyze(imageBase64: string): Promise<AnalyzeResponse> {
  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ imageBase64 }),
  });
  if (!res.ok) throw new Error(`analyze failed: ${res.status}`);
  return (await res.json()) as AnalyzeResponse;
}
