'use client'

import { Suspense, useEffect, useState } from "react"
import Columns from "../components/analyze/Columns"
import Summary from "../components/analyze/Summary"
import Issues from "../components/analyze/Issues"
import Blank from "../components/blank"
import type { AnalysisResult } from "../../types/analysis"

export default function Analyze() {
  const [data, setData] = useState<AnalyzeResult | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("analyze-result");
    if (raw) {
      setData(JSON.parse(raw));
    }
  }, []);

  if (!data) return null

  return (
    <div>
      <Blank />
      <Suspense fallback={<div></div>}>
        <Summary
          row_count={data.summary.row_count}
          column_count={data.summary.column_count}
          duplicate_row_count={data.summary.duplicate_row_count}
          duplicate_row_ratio={data.summary.duplicate_row_ratio}
          issue_count={data.summary.issue_count}
        />
        <Columns data={data.columns} />
        <Issues issues={data.issues} />
      </Suspense>


    </div >
  )
}
