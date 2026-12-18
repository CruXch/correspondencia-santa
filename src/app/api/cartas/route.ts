import { NextResponse } from "next/server";
import { obtenerCartasFirestore } from "@/lib/firestore";

export const dynamic = "force-dynamic";

export async function GET() {
  const cartas = await obtenerCartasFirestore(20);
  return NextResponse.json({ cartas }, { status: 200 });
}
