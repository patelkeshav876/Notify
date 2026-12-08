import { NextResponse } from "next/server";
import { getOrCreateVapidKeys, getPushDiagnostics } from "@/lib/pushServer";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  const keys = getOrCreateVapidKeys();
  const diag = await getPushDiagnostics();

  if (!keys) {
    return NextResponse.json(
      {
        publicKey: null,
        ...diag,
        error: "web-push not installed yet. Run npm install.",
      },
      { status: 200, headers: CORS_HEADERS }
    );
  }

  return NextResponse.json(
    {
      publicKey: keys.publicKey,
      ...diag,
    },
    { headers: CORS_HEADERS }
  );
}
