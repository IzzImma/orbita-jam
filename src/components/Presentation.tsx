/** Vista Presentación: el pitch para una empresa, en una pantalla limpia. */
export function Presentation() {
  return (
    <section className="card presentation" aria-label="Presentación">
      <p className="eyebrow">órbita☾ · by imma</p>
      <h2>La jam que pincha la sala entera</h2>

      <h3>El problema</h3>
      <p>
        En cada fiesta pasa lo mismo: una persona pone la música, el resto pide canciones a
        gritos y nadie sabe qué suena ahora. Las apps de streaming comparten la cola, pero no
        dejan mezclar. Las apps de DJ mezclan, pero son de una sola persona.
      </p>

      <h3>La idea</h3>
      <p>
        Una sala compartida donde los votos son gravedad: cada canción es un planeta, la más
        votada cae al centro y suena antes. La anfitriona mezcla en directo con platos A/B y un
        sintetizador dentro de la misma app, desde el móvil.
      </p>

      <h3>Lo nuevo</h3>
      <ul>
        <li>Cola democrática con gravedad, no una lista plana.</li>
        <li>DJ y sala en la misma pantalla: votar, mezclar y tocar encima.</li>
        <li>Sin registro para invitados: entrar, buscar, votar.</li>
        <li>Diseño minimalista pensado para el pulgar, no para un escritorio.</li>
      </ul>

      <h3>Modelo de negocio</h3>
      <ul>
        <li>Gratis para fiestas en casa: crecimiento por invitación.</li>
        <li>Pro para bares y eventos: gramola moderna, el público vota y el local controla.</li>
        <li>Licencia para marcas y festivales: salas con su identidad.</li>
      </ul>

      <h3>Roadmap</h3>
      <ul>
        <li>Ahora: prototipo funcional, cola con votos, platos A/B, sintetizador.</li>
        <li>Siguiente: salas en tiempo real con QR y enlace.</li>
        <li>Después: catálogo con licencia completa y app nativa iOS/Android.</li>
      </ul>

      <h3>Límites honestos</h3>
      <p>
        Ninguna plataforma de streaming permite mezclar su audio desde otra app. Por eso la
        búsqueda usa el avance legal de 30 segundos y la canción entera suena con el MP3 de la
        persona. El catálogo completo llegaría con acuerdos de licencia.
      </p>
    </section>
  );
}
