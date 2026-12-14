export const EXPERIMENT_API =
  process.env.NEXT_PUBLIC_EXPERIMENT_API ?? "http://127.0.0.1:8090";

export const TRY_EXTENSIONS = ["xphasor", "xphasorh", "xsatlink", "xcrcind"] as const;

export type TryExtension = (typeof TRY_EXTENSIONS)[number];

export interface ExperimentView {
  id: string;
  kind: string;
  queue: string;
  extension: string;
  mode: "public" | "private";
  owner: string;
  status: string;
  sha256: string | null;
  hash_note: string;
  wall_seconds: number | null;
  tool_versions: Record<string, string | number>;
  link: string;
  result: Record<string, unknown> | null;
  error: string | null;
  source?: string;
}
