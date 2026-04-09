export const DETECT_PROMPT = `Look at this image. Is there a fruit (or a piece of fruit) clearly visible and reasonably centered in the frame? Answer with a single word: YES or NO. Do not explain.`;

export const ANALYZE_PROMPT = `You are a fruit identification and ripeness expert. Identify the fruit visible in this image precisely.

Before committing to an answer, carefully rule out common lookalikes. Pay special attention to these distinctions:
- Banana (Musa acuminata) vs Plantain (Musa × paradisiaca): plantains are typically larger, thicker-skinned, more angular/ridged, with tapered pointed ends and often blotchy green/brown/black skin even when ripe; bananas are smaller, smoother, more uniformly curved, and turn clean yellow when ripe.
- Nectarine vs Peach: peaches are fuzzy, nectarines are smooth-skinned.
- Lime vs unripe Lemon: limes are smaller, rounder, and darker green; unripe lemons are more oval with a nipple at the end.
- Clementine vs Mandarin vs Tangerine vs Orange: note size, skin texture (pebbled vs smooth), and peel tightness.
- Sweet cherry vs sour cherry, Bing vs Rainier, etc. — note size, color distribution, and stem attachment.
- Red Delicious vs Gala vs Fuji vs Honeycrisp apples — note shape (tall/lobed vs round), color striping, and lenticels.

Respond with ONLY a JSON object (no prose, no markdown fences) matching exactly this schema:

{
  "commonName": string,          // most specific common name, e.g. "Plantain" (not "Banana" if it's clearly a plantain)
  "scientificName": string,      // genus + species, e.g. "Musa × paradisiaca"
  "species": string,             // cultivar or variety if identifiable, else "Unknown"
  "ripeness": "unripe" | "ripe" | "overripe" | "rotten" | "unknown",
  "confidence": number,          // 0.0 to 1.0 — your confidence in the identification and ripeness call
  "recommendation": string,      // one short sentence on edibility / best use (for plantains, note they are typically cooked)
  "reasoning": string            // one short sentence describing the specific visual cues you used to distinguish this from its common lookalikes
}

If you cannot see a fruit clearly, return the same JSON with commonName "Unknown", ripeness "unknown", confidence 0, and an explanatory recommendation. Respond with JSON only.`;

export interface FruitAnalysis {
  commonName: string;
  scientificName: string;
  species: string;
  ripeness: "unripe" | "ripe" | "overripe" | "rotten" | "unknown";
  confidence: number;
  recommendation: string;
  reasoning: string;
}
