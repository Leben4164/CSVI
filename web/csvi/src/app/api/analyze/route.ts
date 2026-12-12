import { NextResponse } from "next/server";
import { analyze } from "@/lib/analyze";

// cacheComponents 설정에서 기본 Node.js 런타임을 사용합니다.
export async function POST(request: Request) {
  return analyze(request);
}
