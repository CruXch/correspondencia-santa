import { NextResponse } from "next/server";
import { guardarCartaFirestore } from "@/lib/firestore";
import {
  generarRespuesta,
  MAX_CARTA_LENGTH,
  obtenerCartasRecientes,
} from "@/lib/santa";

export const dynamic = "force-dynamic";

export async function GET() {
  const cartas = obtenerCartasRecientes();
  return NextResponse.json({ cartas }, { status: 200 });
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El formato de la solicitud no es JSON válido." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Datos inválidos para enviar la carta." },
      { status: 400 }
    );
  }

  const raw = body as Record<string, unknown>;
  const nombre = typeof raw.nombre === "string" ? raw.nombre.trim() : "";
  const ciudad = typeof raw.ciudad === "string" ? raw.ciudad.trim() : "";
  const carta = typeof raw.carta === "string" ? raw.carta.trim() : "";

  if (!nombre || !ciudad || !carta) {
    return NextResponse.json(
      {
        error:
          "Por favor completa los 3 campos: tu nombre, tu ciudad y tu carta para Santa.",
      },
      { status: 400 }
    );
  }

  if (carta.length > MAX_CARTA_LENGTH) {
    return NextResponse.json(
      {
        error: `Tu carta supera el límite de ${MAX_CARTA_LENGTH} caracteres (${carta.length}/${MAX_CARTA_LENGTH}).`,
      },
      { status: 400 }
    );
  }

  const respuesta = await generarRespuesta({ nombre, ciudad, carta });

  // Si Firestore falla, guardarCartaFirestore registra el error en logs y retorna null,
  // permitiendo que la respuesta de Santa llegue igualmente al usuario.
  const firestoreId = await guardarCartaFirestore({
    nombre,
    ciudad,
    carta,
    respuesta,
  });

  const fecha = new Date().toISOString();

  return NextResponse.json(
    {
      respuesta,
      carta: {
        id: firestoreId ?? crypto.randomUUID(),
        nombre,
        ciudad,
        carta,
        respuesta,
        fecha,
      },
    },
    { status: 201 }
  );
}
