# órbita☾ · by imma

**La jam que pincha la sala entera.**

Cola compartida con votos, platos A/B y un sintetizador dentro de la misma
app, desde el móvil. Cada botón tiene su función. Sin registro para invitados.

## La idea

En cada fiesta pasa lo mismo: una persona pone la música, el resto pide
canciones a gritos y nadie sabe qué suena ahora. Las apps de streaming
comparten la cola, pero no dejan mezclar. Las apps de DJ mezclan, pero son
de una sola persona.

órbita☾ une las dos cosas con una mecánica nueva: **los votos son gravedad**.
Cada canción es un planeta en una órbita; la más votada cae al centro y
suena antes. La anfitriona mezcla en directo con plato A y plato B,
cargando las canciones que pone la sala (nada de ritmos random), y toca el
sintetizador encima de la mezcla.

## Qué funciona de verdad

- **Buscar canciones por nombre** (API pública de iTunes Search) y añadirlas
  a la cola en segundos. Suena el avance legal de 30 segundos, dentro de la
  app, y se puede mezclar.
- **Subir tu MP3** para que suene la canción entera.
- **Cola compartida con votos**: orden por gravedad, empate por orden de
  llegada. Lógica pura con tests.
- **Plato A y plato B**: eliges qué canción de la cola cargar en cada uno.
  Play/pausa, avance, tempo (80–120 %) y punto cue.
- **Crossfader** entre platos y **fundido automático** de 4 segundos.
- **Sintetizador** (Tone.js / WebAudio): 8 pads pentatónicos que siempre
  pegan entre sí, 4 timbres y eco. Suena encima de la mezcla.
- **Sala con código** y enlace para compartir (`?sala=XXXX`), lista de la
  noche copiable, y vista **Presentación** con el pitch para una empresa.
- Diseño minimalista mobile-first: blanco roto, negro, grises y un acento
  violeta. Botones grandes, navegación al pulgar.

## Límites honestos

- **Ninguna plataforma de streaming permite mezclar su audio** desde otra
  app (Spotify incluido). Por eso la búsqueda usa el avance legal de 30 s y
  la canción entera requiere el MP3 de la persona. El catálogo completo
  llegaría con acuerdos de licencia.
- **La sala aún no es tiempo real entre dispositivos**: hoy la cola vive en
  el navegador (`localStorage` por código de sala). La arquitectura está
  preparada para ello: la lógica de cola/votos es pura y testeada, y
  `src/lib/realtime.ts` define el contrato de eventos para conectar un
  backend con WebSockets (Supabase Realtime, PartyKit o servidor propio)
  sin reescribir la app.
- Los MP3 subidos no se persisten al recargar (URLs `blob:` del navegador).

## Cómo ejecutar

Requisitos: Node 20+.

```bash
npm install
npm run dev      # desarrollo, http://localhost:5173
npm test         # tests de la lógica de cola y votos
npm run lint     # ESLint
npm run build    # build de producción en dist/
npm run preview  # servir el build
```

## Arquitectura

```text
src/
  components/   SearchPanel · OrbitQueue · Deck · SynthPads · Presentation
  audio/        synth.ts — sintetizador Tone.js (pads pentatónicos)
  lib/          queue.ts (lógica pura + tests) · itunes.ts · storage.ts
                realtime.ts (contrato de sala en tiempo real) · format.ts
  types/        Song · View · DeckId
  App.tsx       estado de la sala, platos, crossfader y navegación
```

Stack: Vite + React + TypeScript, Tone.js, Vitest, ESLint y Prettier.
Sin secretos ni claves: la búsqueda usa una API pública sin autenticación.

## Modelo de negocio

- **Gratis** para fiestas en casa: crecimiento por invitación.
- **Pro** para bares y eventos: gramola moderna; el público vota y el
  local controla qué suena.
- **Licencia** para marcas y festivales: salas con su identidad.

## Roadmap

1. **Ahora** — prototipo funcional: cola con votos, platos A/B, sintetizador.
2. **Siguiente** — salas en tiempo real con QR, presencia y roles
   (anfitriona / invitados), reacciones en directo.
3. **Después** — catálogo con licencia completa, app nativa iOS/Android
   desde el mismo código (Capacitor o React Native), modo bar.

## Licencia

MIT. Hecho por **imma**.
