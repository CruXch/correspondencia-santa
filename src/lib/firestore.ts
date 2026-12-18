import { FieldValue, Firestore, Timestamp } from "@google-cloud/firestore";

const COLECCION_CARTAS = "cartas";
const DEFAULT_GCP_PROJECT = "gdp-event-4jcuid";

export interface CartaFirestoreInput {
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
}

export interface CartaRecienteItem {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string;
}

const globalForFirestore = globalThis as typeof globalThis & {
  __firestoreSanta?: Firestore;
};

function obtenerFirestore(): Firestore {
  if (!globalForFirestore.__firestoreSanta) {
    const projectId =
      process.env.GOOGLE_CLOUD_PROJECT?.trim() || DEFAULT_GCP_PROJECT;

    // Autentica con Application Default Credentials (ADC), sin API keys ni JSON.
    globalForFirestore.__firestoreSanta = new Firestore({ projectId });
  }

  return globalForFirestore.__firestoreSanta;
}

function normalizarFecha(valor: unknown): string {
  if (valor instanceof Timestamp) {
    return valor.toDate().toISOString();
  }
  if (valor instanceof Date) {
    return valor.toISOString();
  }
  if (typeof valor === "string" && valor.trim()) {
    return valor;
  }
  return new Date().toISOString();
}

export async function guardarCartaFirestore(
  input: CartaFirestoreInput
): Promise<string | null> {
  try {
    const db = obtenerFirestore();
    const docRef = await db.collection(COLECCION_CARTAS).add({
      nombre: input.nombre,
      ciudad: input.ciudad,
      carta: input.carta,
      respuesta: input.respuesta,
      createdAt: FieldValue.serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error al guardar la carta en Firestore:", error);
    return null;
  }
}

export async function obtenerCartasFirestore(
  limite = 20
): Promise<CartaRecienteItem[]> {
  try {
    const db = obtenerFirestore();
    const snapshot = await db
      .collection(COLECCION_CARTAS)
      .orderBy("createdAt", "desc")
      .limit(limite)
      .get();

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        nombre: typeof data.nombre === "string" ? data.nombre : "Anónimo",
        ciudad: typeof data.ciudad === "string" ? data.ciudad : "",
        respuesta: typeof data.respuesta === "string" ? data.respuesta : "",
        createdAt: normalizarFecha(data.createdAt),
      };
    });
  } catch (error) {
    console.error("Error al consultar cartas recientes en Firestore:", error);
    return [];
  }
}
