"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

interface PostalVista {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  fecha: string;
}

interface CartaRecienteItem {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string;
}

const MAX_CARTA = 500;

const SUGERENCIAS_RAPIDAS = [
  {
    etiqueta: "Paz entre la niebla",
    texto:
      "Querido Santa Pyramid Head, este año solo pido paz, serenidad y una luz cálida que guíe a mi familia incluso en los días más nublados.",
  },
  {
    etiqueta: "Recuerdo cálido",
    texto:
      "Hola Santa Pyramid Head, gracias por cuidar de quienes recuerdo con cariño. Deseo una Nochebuena tranquila junto al fuego y buena compañía.",
  },
  {
    etiqueta: "Desde el Lago Toluca",
    texto:
      "Querido Santa, mientras cae la nieve sobre el lago te pido salud, esperanza y un pequeño detalle navideño bajo el árbol.",
  },
  {
    etiqueta: "Gracias por este año",
    texto:
      "Santa Pyramid Head, quiero agradecerte por todo lo aprendido este año y desearles a los Mannequins y a Rodolfo un feliz viaje en trineo.",
  },
];

type TabBuzon = "postal" | "recientes";

function formatearFecha(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function HomePage() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [tabActiva, setTabActiva] = useState<TabBuzon>("postal");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [postalActual, setPostalActual] = useState<PostalVista | null>(null);

  const [cartasRecientes, setCartasRecientes] = useState<CartaRecienteItem[]>(
    []
  );
  const [cargandoRecientes, setCargandoRecientes] = useState(true);

  const cargarRecientes = useCallback(async () => {
    try {
      const res = await fetch("/api/cartas", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { cartas?: CartaRecienteItem[] };
      if (Array.isArray(data.cartas)) {
        setCartasRecientes(data.cartas);
      }
    } catch {
      // Silencioso en carga inicial; se reintenta al enviar
    } finally {
      setCargandoRecientes(false);
    }
  }, []);

  useEffect(() => {
    let activo = true;

    fetch("/api/cartas", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { cartas?: CartaRecienteItem[] } | null) => {
        if (activo && data && Array.isArray(data.cartas)) {
          setCartasRecientes(data.cartas);
        }
      })
      .catch(() => {
        // Silencioso en carga inicial; se reintenta al enviar
      })
      .finally(() => {
        if (activo) {
          setCargandoRecientes(false);
        }
      });

    return () => {
      activo = false;
    };
  }, []);

  async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setError(
        "Completa tu nombre, tu ciudad y tu carta antes de depositarla en el buzón."
      );
      return;
    }

    if (cartaLimpia.length > MAX_CARTA) {
      setError(`Tu carta no puede superar los ${MAX_CARTA} caracteres.`);
      return;
    }

    setEnviando(true);
    setTabActiva("postal");

    try {
      const [res] = await Promise.all([
        fetch("/api/carta", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nombre: nombreLimpio,
            ciudad: ciudadLimpia,
            carta: cartaLimpia,
          }),
        }),
        // Pausa breve para apreciar la entrega de los Mannequins
        new Promise((resolve) => setTimeout(resolve, 900)),
      ]);

      const data = (await res.json()) as {
        error?: string;
        respuesta?: string;
        carta?: {
          id?: string;
          nombre?: string;
          ciudad?: string;
          respuesta?: string;
          fecha?: string;
        };
      };

      const respuestaTexto = data.respuesta ?? data.carta?.respuesta;
      if (!res.ok || !respuestaTexto) {
        setError(data.error ?? "No se pudo entregar tu carta entre la niebla.");
        return;
      }

      setPostalActual({
        id: data.carta?.id ?? crypto.randomUUID(),
        nombre: data.carta?.nombre ?? nombreLimpio,
        ciudad: data.carta?.ciudad ?? ciudadLimpia,
        respuesta: respuestaTexto,
        fecha: data.carta?.fecha ?? new Date().toISOString(),
      });
      setCarta("");
      await cargarRecientes();
    } catch {
      setError(
        "La radio perdió señal con el Polo Norte. Intenta enviar tu carta de nuevo."
      );
    } finally {
      setEnviando(false);
    }
  }

  function aplicarSugerencia(texto: string) {
    setError(null);
    setCarta(texto.slice(0, MAX_CARTA));
  }

  function verPostalDeLista(registro: CartaRecienteItem) {
    setPostalActual({
      id: registro.id,
      nombre: registro.nombre,
      ciudad: registro.ciudad,
      respuesta: registro.respuesta,
      fecha: registro.createdAt,
    });
    setTabActiva("postal");
  }

  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden bg-[#0a0c0e] text-[#f2ece1]">
      {/* Capas atmosféricas: niebla, ceniza/nieve y viñeta */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 sh-fog-layer-1"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 sh-fog-layer-2"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 sh-ash-snow opacity-90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 sh-ash-snow-dense opacity-80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_center,transparent_45%,rgba(4,5,6,0.85)_100%)]"
      />

      {/* Encabezado estilo letrero de Silent Hill + rojo cobrizo oxidado */}
      <header className="relative z-10 border-b border-[#6e3429] bg-gradient-to-r from-[#2c1210]/95 via-[#3d1915]/95 to-[#26110f]/95 shadow-[0_8px_30px_rgba(0,0,0,0.6)] backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-[#e5b887]">
                <span className="inline-block h-2 w-2 rounded-full bg-[#e05248] sh-lamp-flicker" />
                <span>Silent Hill • Distrito Lago Toluca</span>
              </div>
              <h1 className="mt-1 font-[family-name:var(--font-cinzel)] text-2xl font-bold tracking-wide text-[#f7efe4] sm:text-3xl">
                La Correspondencia de Santa
              </h1>
              <p className="mt-1 text-sm text-[#e0cec0]">
                Oficina postal navideña entre la niebla — cartas dirigidas a{" "}
                <span className="font-semibold text-[#f0cca0]">
                  Santa Pyramid Head
                </span>
                .
              </p>
            </div>

            <div className="inline-flex w-fit items-center gap-2.5 rounded-md border border-[#6e3429] bg-[#1e0d0b]/90 px-3 py-2 text-xs font-mono text-[#ebd9ca]">
              <span className="rounded bg-[#1e3a2f] px-2 py-0.5 text-[#a7dec4]">
                25 DIC
              </span>
              <span>Niebla Densa • Trineo en Ruta</span>
            </div>
          </div>
        </div>
      </header>

      {/* Contenido principal en dos paneles */}
      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          {/* PANEL IZQUIERDO: Formulario */}
          <section
            aria-labelledby="titulo-formulario"
            className="lg:col-span-5 sh-rusted-panel rounded-xl p-5 sm:p-6"
          >
            {/* Remaches metálicos oxidados */}
            <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 h-2 w-2 rounded-full border border-[#7c4536] bg-[#2a1714]" />
            <span aria-hidden="true" className="pointer-events-none absolute top-2.5 right-2.5 h-2 w-2 rounded-full border border-[#7c4536] bg-[#2a1714]" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 h-2 w-2 rounded-full border border-[#7c4536] bg-[#2a1714]" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 h-2 w-2 rounded-full border border-[#7c4536] bg-[#2a1714]" />

            <div className="mb-5 flex items-start justify-between gap-3 border-b border-[#4d2821] pb-4">
              <div>
                <h2
                  id="titulo-formulario"
                  className="font-[family-name:var(--font-cinzel)] text-xl font-bold text-[#f4ede0]"
                >
                  Escribe tu carta
                </h2>
                <p className="mt-1 text-sm text-[#b9b2a6]">
                  Deposita tus deseos en el buzón oxidado de Brookhaven.
                </p>
              </div>
              <span
                aria-hidden="true"
                className="rounded border border-[#4a2324] bg-[#261314] px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-[#e8a3a4]"
              >
                Correo Aéreo
              </span>
            </div>

            <form onSubmit={manejarEnvio} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="nombre"
                  className="mb-1.5 block text-sm font-medium text-[#eae3d5]"
                >
                  Tu nombre
                </label>
                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  autoComplete="name"
                  maxLength={80}
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. Heather Mason"
                  className="min-h-[44px] w-full rounded-lg border border-[#394148] bg-[#0c0f12] px-3.5 py-2.5 text-base text-[#f4ede0] placeholder-[#787f85] transition focus:border-[#d4b475] focus:outline-none focus:ring-2 focus:ring-[#d4b475]/40"
                />
              </div>

              <div>
                <label
                  htmlFor="ciudad"
                  className="mb-1.5 block text-sm font-medium text-[#eae3d5]"
                >
                  Tu ciudad
                </label>
                <input
                  id="ciudad"
                  name="ciudad"
                  type="text"
                  autoComplete="address-level2"
                  maxLength={80}
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                  placeholder="Ej. Silent Hill"
                  className="min-h-[44px] w-full rounded-lg border border-[#394148] bg-[#0c0f12] px-3.5 py-2.5 text-base text-[#f4ede0] placeholder-[#787f85] transition focus:border-[#d4b475] focus:outline-none focus:ring-2 focus:ring-[#d4b475]/40"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="carta"
                    className="block text-sm font-medium text-[#eae3d5]"
                  >
                    Tu carta para Santa Pyramid Head
                  </label>
                  <span
                    className={`font-mono text-xs ${carta.length > MAX_CARTA - 40
                      ? "text-[#e5989b]"
                      : "text-[#9ca3af]"
                      }`}
                  >
                    {carta.length}/{MAX_CARTA}
                  </span>
                </div>
                <textarea
                  id="carta"
                  name="carta"
                  rows={5}
                  maxLength={MAX_CARTA}
                  value={carta}
                  onChange={(e) => setCarta(e.target.value)}
                  placeholder="Cuéntale a Santa Pyramid Head qué deseas esta Navidad entre la niebla..."
                  className="w-full resize-y rounded-lg border border-[#394148] bg-[#0c0f12] px-3.5 py-2.5 text-base leading-relaxed text-[#f4ede0] placeholder-[#787f85] transition focus:border-[#d4b475] focus:outline-none focus:ring-2 focus:ring-[#d4b475]/40"
                />
              </div>

              {/* Chips de sugerencias rápidas */}
              <div>
                <p className="mb-2 text-xs font-mono uppercase tracking-wider text-[#b5aea2]">
                  Sugerencias rápidas
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGERENCIAS_RAPIDAS.map((item) => (
                    <button
                      key={item.etiqueta}
                      type="button"
                      onClick={() => aplicarSugerencia(item.texto)}
                      className="min-h-[36px] rounded-full border border-[#384047] bg-[#1a2026] px-3 py-1.5 text-xs font-medium text-[#e5decb] transition hover:border-[#d4b475] hover:bg-[#232a31] hover:text-[#f8e7bf] focus:outline-none focus:ring-2 focus:ring-[#d4b475]/50"
                    >
                      + {item.etiqueta}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#7f2325] bg-[#2a1213] px-3.5 py-2.5 text-sm text-[#f7c6c7]"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="min-h-[48px] w-full rounded-lg border border-[#b94446] bg-[#8f2426] px-4 py-3 text-base font-semibold text-[#fdf8f0] shadow-md transition hover:bg-[#a62c2e] focus:outline-none focus:ring-2 focus:ring-[#d4b475] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {enviando
                  ? "Enviando entre la niebla..."
                  : "Enviar carta a Santa Pyramid Head"}
              </button>
            </form>
          </section>

          {/* PANEL DERECHO: Buzón misterioso de Pyramid Head */}
          <section
            aria-labelledby="titulo-buzon"
            className="lg:col-span-7 sh-rusted-panel flex flex-col rounded-xl p-5 sm:p-6"
          >
            {/* Remaches metálicos oxidados */}
            <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 h-2 w-2 rounded-full border border-[#7c4536] bg-[#2a1714]" />
            <span aria-hidden="true" className="pointer-events-none absolute top-2.5 right-2.5 h-2 w-2 rounded-full border border-[#7c4536] bg-[#2a1714]" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 h-2 w-2 rounded-full border border-[#7c4536] bg-[#2a1714]" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 h-2 w-2 rounded-full border border-[#7c4536] bg-[#2a1714]" />

            <div className="mb-5 flex flex-col gap-3 border-b border-[#4d2821] pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2
                  id="titulo-buzon"
                  className="font-[family-name:var(--font-cinzel)] text-xl font-bold text-[#f4ede0]"
                >
                  Buzón misterioso de Pyramid Head
                </h2>
                <p className="mt-1 text-sm text-[#cbb8ad]">
                  Correspondencia oficial del fondo de tus pesadillas
                </p>
              </div>

              {/* Pestañas */}
              <div
                role="tablist"
                aria-label="Secciones del buzón"
                className="inline-flex rounded-lg border border-[#2f353b] bg-[#0c0f12] p-1"
              >
                <button
                  role="tab"
                  type="button"
                  aria-selected={tabActiva === "postal"}
                  onClick={() => setTabActiva("postal")}
                  className={`min-h-[40px] rounded-md px-3.5 py-1.5 text-sm font-medium transition ${tabActiva === "postal"
                    ? "bg-[#8f2426] text-[#fdf8f0] shadow"
                    : "text-[#c4bdb0] hover:text-[#f4ede0]"
                    }`}
                >
                  Postal de Santa Pyramid Head
                </button>
                <button
                  role="tab"
                  type="button"
                  aria-selected={tabActiva === "recientes"}
                  onClick={() => setTabActiva("recientes")}
                  className={`min-h-[40px] flex items-center gap-2 rounded-md px-3.5 py-1.5 text-sm font-medium transition ${tabActiva === "recientes"
                    ? "bg-[#1e3a2f] text-[#e6f7ef] shadow"
                    : "text-[#c4bdb0] hover:text-[#f4ede0]"
                    }`}
                >
                  <span>Cartas o pesadillas recientes</span>
                  <span className="rounded-full bg-[#242a30] px-2 py-0.5 font-mono text-xs text-[#e6c88a]">
                    {cartasRecientes.length}
                  </span>
                </button>
              </div>
            </div>

            {/* Contenido de pestaña: Postal de Santa */}
            {tabActiva === "postal" && (
              <div className="flex flex-1 flex-col justify-center">
                {enviando ? (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#49525a] bg-[#0e1215] px-6 py-14 text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#8f2426] bg-[#241213]">
                      <span className="h-4 w-4 animate-ping rounded-full bg-[#d4b475]" />
                    </div>
                    <p className="font-[family-name:var(--font-cinzel)] text-lg font-semibold text-[#f4ede0]">
                      Los Mannequins están entregando tu carta...
                    </p>
                    <p className="mt-2 max-w-md text-sm text-[#b9b2a6]">
                      Cruzando la niebla de Toluca hacia el taller de Santa
                      Pyramid Head.
                    </p>
                  </div>
                ) : postalActual ? (
                  <article className="overflow-hidden rounded-xl border border-[#8b7a5e] bg-[#ede3d2] text-[#1f1a16] shadow-[0_16px_40px_rgba(0,0,0,0.55)]">
                    {/* Borde superior estilo correo aéreo */}
                    <div className="h-2.5 w-full airmail-border" />

                    <div className="p-5 sm:p-7">
                      {/* Cabecera de la postal */}
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#c9bba3] pb-4">
                        <div>
                          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#7a1e20]">
                            Postal Oficial • Polo Norte / Silent Hill
                          </p>
                          <p className="mt-1 font-mono text-sm text-[#4a3f35]">
                            Para:{" "}
                            <span className="font-bold text-[#1f1a16]">
                              {postalActual.nombre}
                            </span>{" "}
                            ({postalActual.ciudad})
                          </p>
                        </div>

                        {/* Sello + Matasellos */}
                        <div className="flex items-center gap-3">
                          <div className="hidden sm:flex h-14 w-14 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#7a1e20]/70 text-center font-mono text-[9px] font-bold uppercase leading-tight text-[#7a1e20] -rotate-12">
                            <span>TOLUCA</span>
                            <span>25 DIC</span>
                            <span>NIEBLA</span>
                          </div>
                          <div
                            aria-hidden="true"
                            className="flex h-16 w-14 flex-col items-center justify-center rounded border-2 border-[#7a1e20] bg-[#dfd1ba] p-1 text-center shadow-inner"
                          >
                            <svg
                              viewBox="0 0 36 36"
                              className="h-9 w-9 text-[#7a1e20]"
                              fill="currentColor"
                            >
                              {/* Silueta estilizada de gorro/pirámide navideña */}
                              <path d="M18 4L6 28h24L18 4zm0 5.5L25.5 25h-15L18 9.5z" />
                              <circle cx="18" cy="4" r="2.2" />
                            </svg>
                            <span className="font-mono text-[8px] font-bold tracking-wider text-[#1e3a2f]">
                              SANTA PH
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Cuerpo de la respuesta */}
                      <div className="mt-5 whitespace-pre-line font-[family-name:var(--font-courier)] text-[15px] leading-relaxed text-[#1f1a16] sm:text-base">
                        {postalActual.respuesta}
                      </div>

                      {/* Pie de postal */}
                      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#c9bba3] pt-3 font-mono text-xs text-[#594d41]">
                        <span>
                          Enviado el {formatearFecha(postalActual.fecha)}
                        </span>
                        <span className="font-semibold text-[#1e3a2f]">
                          Entregado por Mannequins Express
                        </span>
                      </div>
                    </div>

                    <div className="h-2.5 w-full airmail-border" />
                  </article>
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#384047] bg-[#0e1215]/90 px-6 py-14 text-center">
                    <div className="mb-3 rounded-full border border-[#3a4249] bg-[#161b20] px-3.5 py-1 font-mono text-xs uppercase tracking-widest text-[#d4b475]">
                      Buzón en espera
                    </div>
                    <h3 className="font-[family-name:var(--font-cinzel)] text-lg font-semibold text-[#f4ede0]">
                      Aún no hay una postal abierta
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-[#b9b2a6]">
                      Completa el formulario de la izquierda y envíalo al Polo
                      Norte. Los Mannequins llevarán tu carta hasta Santa
                      Pyramid Head y recibirás su respuesta aquí mismo.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Contenido de pestaña: Cartas recientes */}
            {tabActiva === "recientes" && (
              <div className="flex-1">
                {cargandoRecientes ? (
                  <p className="py-10 text-center font-mono text-sm text-[#b9b2a6]">
                    Revisando el registro postal entre la niebla...
                  </p>
                ) : cartasRecientes.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#384047] bg-[#0e1215]/90 px-6 py-12 text-center">
                    <p className="font-[family-name:var(--font-cinzel)] text-base font-semibold text-[#f4ede0]">
                      El buzón de Toluca está vacío
                    </p>
                    <p className="mt-2 text-sm text-[#b9b2a6]">
                      Sé la primera persona en enviar una carta a Santa Pyramid
                      Head.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                    {cartasRecientes.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-lg border border-[#2f363d] bg-[#0e1216] p-4 transition hover:border-[#d4b475]/60"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-semibold text-[#f4ede0]">
                              {item.nombre}
                            </span>
                            <span className="mx-2 text-[#6e767d]">•</span>
                            <span className="text-sm text-[#d4b475]">
                              {item.ciudad}
                            </span>
                          </div>
                          <span className="font-mono text-xs text-[#9ca3af]">
                            {formatearFecha(item.createdAt)}
                          </span>
                        </div>
                        <p className="mt-2 line-clamp-2 text-sm text-[#c8c1b6]">
                          “{item.respuesta}”
                        </p>
                        <div className="mt-3 flex justify-end">
                          <button
                            type="button"
                            onClick={() => verPostalDeLista(item)}
                            className="rounded border border-[#3a4249] bg-[#181e24] px-3 py-1.5 text-xs font-medium text-[#e8dfd0] transition hover:border-[#d4b475] hover:text-[#f8e7bf]"
                          >
                            Ver postal de Santa
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
