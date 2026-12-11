export const MAX_CARTA_LENGTH = 500;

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

function crearExtracto(carta: string): string {
  const limpio = carta.replace(/\s+/g, " ").trim();
  if (limpio.length <= 90) {
    return limpio;
  }
  return `${limpio.slice(0, 87).trimEnd()}...`;
}

/**
 * Genera una respuesta cálida y festiva de Santa Pyramid Head a partir de plantillas.
 *
 * Nota de arquitectura: esta función es síncrona y sin dependencias externas por ahora.
 * Para conectarla con un modelo de IA en el futuro, basta con convertirla en `async`
 * (y esperar su resultado en `guardarCarta` / `POST /api/carta`).
 */
export function generarRespuesta({ nombre, ciudad, carta }: CartaInput): string {
  const extracto = crearExtracto(carta);
  const indice = Math.floor(Math.random() * PLANTILLAS_SANTA.length);
  const plantilla = PLANTILLAS_SANTA[indice];

  return plantilla({ nombre, ciudad, extracto });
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

export function guardarCarta(input: CartaInput): CartaRegistro {
  const almacen = obtenerAlmacen();
  const registro: CartaRegistro = {
    id: crypto.randomUUID(),
    nombre: input.nombre,
    ciudad: input.ciudad,
    carta: input.carta,
    respuesta: generarRespuesta(input),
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
