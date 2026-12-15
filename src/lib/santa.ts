import { GoogleGenAI } from "@google/genai";

export const MAX_CARTA_LENGTH = 500;
const DEFAULT_GEMINI_MODEL = "gemini-4-hydrogen";
const DEFAULT_GCP_LOCATION = "us-central1";

export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface CartaRegistro {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  fecha: string;
}

type PlantillaRespuesta = (params: {
  nombre: string;
  ciudad: string;
  extracto: string;
}) => string;

const PLANTILLAS_SANTA: PlantillaRespuesta[] = [
  ({ nombre, ciudad, extracto }) =>
    `Querido/a ${nombre}, hasta ${ciudad}:\n\n` +
    `He recibido tu carta entre la niebla de Silent Hill y la he guardado con mucho cariño junto al fuego del taller. ` +
    `Gracias por escribirme y compartir: "${extracto}".\n\n` +
    `Los Mannequins ya han envuelto los regalos con cuidado, y Rodolfo ilumina con su nariz roja el camino sobre el Lago Toluca para que el trineo llegue a tiempo a ${ciudad}. ` +
    `Que la calidez de estas fiestas ilumine cada rincón de tu hogar.\n\n` +
    `Con afecto festivo,\nSanta Pyramid Head`,

  ({ nombre, ciudad, extracto }) =>
    `Estimado/a ${nombre} en ${ciudad}:\n\n` +
    `¡Jo, jo... o bueno, el eco metálico de una campana navideña te saluda desde el Polo Norte brumoso! ` +
    `Agradezco de corazón tu carta ("${extracto}"); palabras así mantienen viva la magia incluso en las noches más silenciosas.\n\n` +
    `Esta noche los Mannequins trabajan sin descanso revisando la lista, mientras engancho a Rodolfo al frente del trineo para cruzar la neblina rumbo a ${ciudad}. ` +
    `Deseo que recibas paz, abrigo y mucha alegría en esta Navidad.\n\n` +
    `Tu amigo entre la niebla,\nSanta Pyramid Head`,

  ({ nombre, ciudad, extracto }) =>
    `Para ${nombre}, con destino a ${ciudad}:\n\n` +
    `Cuando la radio estática sonó esta madrugada, supe que había llegado una carta especial. ` +
    `Muchas gracias por enviarme tus deseos ("${extracto}"). Los he leído bajo la luz cálida de una farola nevada.\n\n` +
    `Los Mannequins ya cargaron el trineo con obsequios y esperanza, y Rodolfo tiene lista su linterna natural para guiarnos entre la ceniza y la nieve hasta ${ciudad}. ` +
    `Nunca dejes de creer en la luz que vence a la niebla. ¡Feliz Navidad!\n\n` +
    `Siempre atento a tu buzón,\nSanta Pyramid Head`,

  ({ nombre, ciudad, extracto }) =>
    `Hola ${nombre}, saludos navideños hasta ${ciudad}:\n\n` +
    `Gracias por tomarte el tiempo de escribirme en esta Nochebuena tan particular. ` +
    `Tu mensaje ("${extracto}") llegó sano y salvo a mi escritorio de hierro oxidado.\n\n` +
    `Los Mannequins están terminando los últimos lazos rojos y el trineo ya desliza sus patines sobre la escarcha, con Rodolfo marcando el rumbo hacia ${ciudad}. ` +
    `Que esta Navidad te traiga momentos cálidos, buena compañía y sueños cumplidos.\n\n` +
    `Con cariño navideño,\nSanta Pyramid Head`,
];

const SANTA_SYSTEM_INSTRUCTION = [
  "Eres Santa Pyramid Head, el espíritu navideño de Silent Hill.",
  "Responde siempre de forma cálida, ingeniosa y festiva, manteniendo un guiño amable y encantador al ambiente invernal entre la niebla.",
  "Responde exactamente en el mismo idioma en que está escrita la carta del remitente.",
  "Escribe un máximo de 3 párrafos breves (sin excederlos), dirigiéndote al remitente por su nombre y mencionando su ciudad.",
  "Agradece la carta y menciona de manera natural a los Mannequins, a Rodolfo o al trineo.",
].join(" ");

function crearExtracto(carta: string): string {
  const limpio = carta.replace(/\s+/g, " ").trim();
  if (limpio.length <= 90) {
    return limpio;
  }
  return `${limpio.slice(0, 87).trimEnd()}...`;
}

function generarRespuestaRespaldo({ nombre, ciudad, carta }: CartaInput): string {
  const extracto = crearExtracto(carta);
  const indice = Math.floor(Math.random() * PLANTILLAS_SANTA.length);
  const plantilla = PLANTILLAS_SANTA[indice];

  return plantilla({ nombre, ciudad, extracto });
}

function crearClienteVertexAI(): GoogleGenAI | null {
  const project = process.env.GOOGLE_CLOUD_PROJECT?.trim();
  if (!project) {
    return null;
  }

  const location =
    process.env.GOOGLE_CLOUD_LOCATION?.trim() || DEFAULT_GCP_LOCATION;

  // Sin API key: autentica automáticamente mediante Application Default Credentials (ADC).
  return new GoogleGenAI({
    vertexai: true,
    project,
    location,
  });
}

/**
 * Genera una respuesta cálida, ingeniosa y festiva de Santa Pyramid Head
 * usando Gemini en Vertex AI mediante `@google/genai` y ADC.
 * Si la configuración falta o falla la llamada al modelo, usa las plantillas locales.
 */
export async function generarRespuesta({
  nombre,
  ciudad,
  carta,
}: CartaInput): Promise<string> {
  const ai = crearClienteVertexAI();
  if (!ai) {
    return generarRespuestaRespaldo({ nombre, ciudad, carta });
  }

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: `Remitente: ${nombre}\nCiudad: ${ciudad}\nCarta:\n${carta}`,
      config: {
        systemInstruction: SANTA_SYSTEM_INSTRUCTION,
      },
    });

    const texto = response.text?.trim();
    if (!texto) {
      return generarRespuestaRespaldo({ nombre, ciudad, carta });
    }

    return texto;
  } catch (error) {
    console.warn(
      "No se pudo obtener respuesta de Vertex AI; usando plantilla de respaldo:",
      error instanceof Error ? error.message : error
    );
    return generarRespuestaRespaldo({ nombre, ciudad, carta });
  }
}

const globalForCartas = globalThis as typeof globalThis & {
  __cartasSanta?: CartaRegistro[];
};

function obtenerAlmacen(): CartaRegistro[] {
  if (!globalForCartas.__cartasSanta) {
    globalForCartas.__cartasSanta = [];
  }
  return globalForCartas.__cartasSanta;
}

export async function guardarCarta(input: CartaInput): Promise<CartaRegistro> {
  const almacen = obtenerAlmacen();
  const respuesta = await generarRespuesta(input);
  const registro: CartaRegistro = {
    id: crypto.randomUUID(),
    nombre: input.nombre,
    ciudad: input.ciudad,
    carta: input.carta,
    respuesta,
    fecha: new Date().toISOString(),
  };

  almacen.unshift(registro);
  if (almacen.length > 50) {
    almacen.length = 50;
  }

  return registro;
}

export function obtenerCartasRecientes(limite = 20): CartaRegistro[] {
  return obtenerAlmacen().slice(0, limite);
}
