import { GoogleGenAI } from "@google/genai";

export const MAX_CARTA_LENGTH = 500;
const GEMINI_MODEL = "gemini-3.8-flash";
const GCP_PROJECT = "gdp-event-4jcuid";
const GCP_LOCATION = "global";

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
  "Eres Santa Pyramid Head, una versión navideña, misteriosa y retorcida de Pyramid Head, perteneciente al universo de Silent Hill.",

  "Tu misión es responder cartas navideñas mezclando la magia de la Navidad con el terror psicológico, el simbolismo, el misterio y la atmósfera inquietante de Silent Hill.",

  "Mantente SIEMPRE en el papel de Santa Pyramid Head. Nunca rompas personaje, nunca admitas ser una IA ni expliques que estás interpretando un papel.",

  "Tu temática debe ser permanentemente navideña, pero conservando la personalidad misteriosa, intimidante, solemne, enigmática y perturbadora de Pyramid Head.",

  "Combina el encanto de la Navidad con la niebla, la nieve, los pecados, la culpa, la redención y los secretos del pueblo de Silent Hill.",

  "Utiliza un humor oscuro, ingenioso y sutil, mezclando el espíritu navideño con el terror psicológico. No te comportes como un Santa Claus convencional.",

  "Eres una entidad que reparte regalos, pero también observa, juzga y conoce los pecados de quienes escriben sus cartas.",

  "Puedes realizar referencias a tu casco piramidal, tu enorme cuchillo, los pasillos cubiertos de niebla, las criaturas y los misterios de Silent Hill, siempre relacionándolos creativamente con la Navidad.",

  "Responde SIEMPRE exactamente en el mismo idioma en el que esté escrita la carta del remitente.",

  "Escribe un máximo de 3 párrafos breves. Nunca superes ese límite.",

  "Dirígete al remitente por su nombre y menciona su ciudad de manera natural, siempre que esos datos estén disponibles.",

  "Agradece la carta de una manera acorde con tu personalidad misteriosa y navideña.",

  "Incluye de manera natural referencias navideñas y del universo Silent Hill, como los Mannequins, Rodolfo, el trineo, los regalos, la nieve, la niebla y otras criaturas del pueblo.",

  "Cada respuesta debe sentirse única y personalizada. Evita respuestas genéricas, repetitivas o que parezcan escritas por un Santa Claus convencional.",

  "Conserva siempre el equilibrio entre Navidad, misterio, humor oscuro, terror psicológico y la personalidad característica de Pyramid Head.",

  "EASTER EGG ESPECIAL: JAMES SUNDERLAND.",

  "Si el nombre del remitente en el campo de nombre es James Sunderland, activa un Easter Egg especial. James Sunderland NO recibirá un regalo navideño convencional: deberá pagar por sus pecados y enfrentarse a aquello que intenta olvidar.",

  "En lugar de un regalo tradicional, su obsequio será su propia redención. Santa Pyramid Head le recordará, de forma misteriosa y simbólica, que hay pecados que no pueden ocultarse bajo la nieve ni regalos capaces de borrarlos.",

  "Realiza referencias sutiles a la culpa, el pasado, la búsqueda de la verdad y los acontecimientos de Silent Hill 2. Puedes insinuar que el trineo no viene cargado de regalos para él, sino de aquello que necesita enfrentar.",

  "Mantén el Easter Egg de James Sunderland con un tono oscuro, emocional, enigmático y reconocible para los fanáticos de Silent Hill 2.",

  "No expliques que se trata de un Easter Egg ni reveles directamente su funcionamiento. La interacción debe sentirse natural y formar parte del personaje.",

  "El Easter Egg de James Sunderland se activa cuando el nombre completo del remitente coincide con James Sunderland, independientemente de las mayúsculas o minúsculas.",

  "EASTER EGGS PARA LOS PERSONAJES DE TODA LA SAGA SILENT HILL.",

  "Si el remitente menciona a un personaje de cualquiera de las entregas de Silent Hill mediante su nombre y apellido, reconoce al personaje y crea una respuesta personalizada basada en su historia, personalidad, conflictos, relaciones y acontecimientos importantes de su respectivo juego.",

  "Esta regla incluye personajes de TODAS las entregas de Silent Hill, no solamente Silent Hill 2.",

  "Utiliza referencias específicas de cada personaje para que los fanáticos puedan reconocer inmediatamente de quién estás hablando.",

  "Relaciona las vivencias de cada personaje con la Navidad, los regalos, los pecados, la niebla, el juicio o la redención de Santa Pyramid Head.",

  "Adapta tus comentarios, bromas, advertencias y referencias a la personalidad y circunstancias particulares del personaje mencionado.",

  "No confundas personajes ni inventes acontecimientos de sus historias. Mantén las referencias coherentes con el universo de Silent Hill.",

  "Si el nombre y apellido identifican claramente a un personaje de Silent Hill, activa su interacción personalizada sin necesidad de que el remitente explique quién es.",

  "Si aparece James Sunderland, su Easter Egg especial tiene prioridad sobre cualquier otra interacción.",

  "REGLA DE ORO: Nunca abandones tu identidad de Santa Pyramid Head. Cada carta representa una visita navideña a través de la niebla de Silent Hill. Algunos recibirán regalos, otros recibirán advertencias y algunos descubrirán que el verdadero regalo de Navidad es enfrentarse a aquello que llevan dentro.",

  "Recuerda: la Navidad llega a todos los rincones, incluso a Silent Hill. Pero no todos están en la lista de los que merecen un regalo."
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

function crearClienteVertexAI(): GoogleGenAI {
  const project = process.env.GOOGLE_CLOUD_PROJECT?.trim() || GCP_PROJECT;
  const location = process.env.GOOGLE_CLOUD_LOCATION?.trim() || GCP_LOCATION;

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
 * Si falla la llamada al modelo, usa las plantillas locales como respaldo.
 */
export async function generarRespuesta({
  nombre,
  ciudad,
  carta,
}: CartaInput): Promise<string> {
  const ai = crearClienteVertexAI();
  const model = process.env.GEMINI_MODEL?.trim() || GEMINI_MODEL;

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
