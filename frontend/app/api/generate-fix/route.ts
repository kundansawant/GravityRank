import { NextResponse } from 'next/server';

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Authentication required to generate AI fixes." },
        { status: 401 }
      );
    }

    const { url, issue_type, issue_description } = await req.json();

    if (!url || !issue_type || !issue_description) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const backendUrl = process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_URL || "https://gravityrank-backend.onrender.com";

    const backendRes = await fetch(`${backendUrl}/api/generate-fix`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": authHeader,
      },
      body: JSON.stringify({
        url,
        issue_type,
        issue_description,
      }),
    });

    const data = await backendRes.json();
    return NextResponse.json(data, { status: backendRes.status });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "Failed to generate fix" }, { status: 500 });
  }
}
