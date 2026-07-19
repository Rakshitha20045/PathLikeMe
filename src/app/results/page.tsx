import { Suspense } from "react";
import ResultsContent from "./ResultsContent";

export const dynamic = 'force-dynamic';

export default function ResultsPage() {
  return (
    <Suspense fallback={
      <main className="shell" style={{ textAlign: "center", paddingTop: "100px" }}>
        <div style={{ fontSize: "48px", marginBottom: "20px" }}>🔍</div>
        <h2>Loading...</h2>
      </main>
    }>
      <ResultsContent />
    </Suspense>
  );
}