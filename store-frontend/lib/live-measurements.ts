import fs from "fs";
import { withMeasuredTry, type ExtensionOffer } from "@/lib/extension-offer";

const DATA = process.env.XS_DATA ?? "/var/lib/extensilica/experiments";

export function experimentAverages(): Record<string, number> {
  const sums = new Map<string, { count: number; seconds: number }>();
  let text = "";
  try {
    text = fs.readFileSync(`${DATA}/usage.jsonl`, "utf8");
  } catch {
    return {};
  }
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    let row: { extension?: unknown; queue?: unknown; seconds?: unknown };
    try {
      row = JSON.parse(line);
    } catch {
      continue;
    }
    if (row.queue !== "experiment") continue;
    if (typeof row.extension !== "string" || typeof row.seconds !== "number") continue;
    const current = sums.get(row.extension) ?? { count: 0, seconds: 0 };
    current.count += 1;
    current.seconds += row.seconds;
    sums.set(row.extension, current);
  }
  const averages: Record<string, number> = {};
  for (const [extension, current] of sums) {
    if (current.count > 0) averages[extension] = current.seconds / current.count;
  }
  return averages;
}

export function applyTryTimes(
  offers: Record<string, ExtensionOffer>,
): Record<string, ExtensionOffer> {
  const averages = experimentAverages();
  const next: Record<string, ExtensionOffer> = {};
  for (const [slug, offer] of Object.entries(offers)) {
    next[slug] = withMeasuredTry(offer, averages[slug]);
  }
  return next;
}

export function lastRemeasurementLabel(): string | null {
  try {
    const body = JSON.parse(fs.readFileSync(`${DATA}/remeasure.json`, "utf8")) as { at?: unknown };
    if (typeof body.at !== "string") return null;
    const date = new Date(body.at);
    if (Number.isNaN(date.getTime())) return null;
    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  } catch {
    return null;
  }
}
