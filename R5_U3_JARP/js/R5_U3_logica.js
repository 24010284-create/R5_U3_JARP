const areaNoticias = document.getElementById("areaNoticias");
const btnActualizar = document.getElementById("btnActualizar");
const estadoActualizacion = document.getElementById("estadoActualizacion");

//se esta utilizando  Hacker News Search API: es gratuita y no requiere una API key.

//This API is built on top of Algolia Search's API. It enables developers to access 
//HN data programmatically using a REST API. This documentation describes 
//how to request data from the API and how to interpret the response.
//To search Hacker News, go back to the home page.
const API_URL =
  "https://hn.algolia.com/api/v1/search?tags=story&hitsPerPage=12";


function mostrarMensaje(mensaje, esError = false) {
  areaNoticias.replaceChildren();

  const parrafo = document.createElement("p");
  parrafo.className = esError ? "mensaje error" : "mensaje";
  parrafo.textContent = mensaje;

  areaNoticias.appendChild(parrafo);
}

function crearTarjeta(noticia) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "tarjeta-noticia";

  const titulo = document.createElement("h3");
  const enlace = document.createElement("a");

  enlace.textContent = noticia.title || "Noticia sin título";
  enlace.href = noticia.url || `https://news.ycombinator.com/item?id=${noticia.objectID}`;
  enlace.target = "_blank";
  enlace.rel = "noopener noreferrer";
  enlace.title = "Abrir la noticia completa en su sitio original";

  titulo.appendChild(enlace);

  const detalles = document.createElement("p");
  detalles.className = "detalles";

  const autor = noticia.author || "Autor desconocido";
  const fecha = noticia.created_at
    ? new Date(noticia.created_at).toLocaleDateString("es-MX")
    : "Fecha no disponible";

  detalles.textContent = `Publicado por ${autor} · ${fecha}`;

  tarjeta.append(titulo, detalles);
  return tarjeta;
}

async function cargarNoticias() {
  btnActualizar.disabled = true;
  btnActualizar.textContent = "Cargando…";
  estadoActualizacion.textContent = "Consultando la API…";
  mostrarMensaje("Cargando noticias…");

  try {
    const respuesta = await fetch(API_URL);

    if (!respuesta.ok) {
      throw new Error(`Error del servidor: ${respuesta.status}`);
    }

    const datos = await respuesta.json();
    const noticias = Array.isArray(datos.hits)
      ? datos.hits.filter((noticia) => noticia.title)
      : [];

    if (noticias.length === 0) {
      mostrarMensaje("No hay noticias disponibles en este momento.");
      estadoActualizacion.textContent = "Sin resultados";
      return;
    }

    areaNoticias.replaceChildren();

    noticias.forEach((noticia) => {
      areaNoticias.appendChild(crearTarjeta(noticia));
    });

    estadoActualizacion.textContent =
      `Se muestran ${noticias.length} noticias · Actualizado a las ${new Date().toLocaleTimeString("es-MX")}`;
  } catch (error) {
    console.error("No fue posible cargar las noticias:", error);
    mostrarMensaje(
      "No se pudieron cargar las noticias. Comprueba tu conexión e inténtalo nuevamente.",
      true
    );
    estadoActualizacion.textContent = "Error al actualizar";
  } finally {
    btnActualizar.disabled = false;
    btnActualizar.innerHTML = "<span aria-hidden=\"true\">↻</span> Actualizar noticias";
  }
}

btnActualizar.addEventListener("click", cargarNoticias);

// Carga las noticias automáticamente al abrir la página.
cargarNoticias();
