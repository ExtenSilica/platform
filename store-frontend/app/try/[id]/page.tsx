import type { Metadata } from "next";
import { ResultView } from "./result-view";

export const metadata: Metadata = {
  title: "Experiment",
};

export default function ExperimentPage({
  params,
}: {
  params: { id: string };
}) {
  return (
    <main className="container max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Experiment</h1>
      <div className="mt-8">
        <ResultView id={params.id} />
      </div>
    </main>
  );
}
