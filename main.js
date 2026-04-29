/**
 * ============================================================
 * Erasmus+ Feed – IES Aljada
 * Lógica principal: Lectura del RSS XML + Renderizado dinámico
 *
 * Características:
 *  - Carga el feed RSS desde GitHub Pages usando la Fetch API
 *  - Parsea el XML con DOMParser nativo (sin librerías externas)
 *  - Renderiza tarjetas en CSS Grid de forma dinámica
 *  - Filtros por país, ciclo y búsqueda de texto
 *  - Modal de detalle accesible (<dialog>)
 *  - Reintentos automáticos y manejo de errores
 *  - Soporte para el namespace personalizado erasmus:
 * ============================================================
 */

'use strict';

/* ==================== CONFIGURACIÓN ==================== */
const CONFIG = {
  // URL del feed XML. En producción apunta al raw de GitHub.
  // En desarrollo local usa la ruta relativa.
  FEED_URL: '../data/erasmus.xml',

  // Namespace personalizado del proyecto Erasmus+
  ERASMUS_NS: 'http://ies-aljada.edu.es/erasmus/ns/1.0/',

  // Número máximo de reintentos si la carga falla
  MAX_RETRIES: 3,

  // Milisegundos entre reintentos
  RETRY_DELAY_MS: 1500,

  // Mapa de países a emojis de banderas
  FLAGS: {
    'Alemania':       '🇩🇪',
    'Irlanda':        '🇮🇪',
    'Países Bajos':   '🇳🇱',
    'Portugal':       '🇵🇹',
    'Austria':        '🇦🇹',
    'Francia':        '🇫🇷',
    'Italia':         '🇮🇹',
    'Polonia':        '🇵🇱',
    'Suecia':         '🇸🇪',
    'Finlandia':      '🇫🇮',
    'República Checa':'🇨🇿',
    'Grecia':         '🇬🇷',
    'Rumanía':        '🇷🇴',
    'Bélgica':        '🇧🇪',
    'Hungría':        '🇭🇺',
  },
};

/* ==================== ESTADO GLOBAL ==================== */
let allItems = [];      // Todos los ítems del feed parseados
let filteredItems = []; // Ítems después de aplicar filtros

/* ==================== REFERENCIAS AL DOM ==================== */
const dom = {
  loadingState:    document.getElementById('loading-state'),
  errorState:      document.getElementById('error-state'),
  errorDesc:       document.getElementById('error-desc'),
  btnRetry:        document.getElementById('btn-retry'),
  featuredSection: document.getElementById('featured-section'),
  featuredCard:    document.getElementById('featured-card'),
  gridSection:     document.getElementById('grid-section'),
  newsGrid:        document.getElementById('news-grid'),
  emptyState:      document.getElementById('empty-state'),
  filterPais:      document.getElementById('filter-pais'),
  filterCiclo:     document.getElementById('filter-ciclo'),
  filterSearch:    document.getElementById('filter-search'),
  filterMeta:      document.getElementById('filter-meta'),
  footerUpdate:    document.getElementById('footer-update'),
  modal:           document.getElementById('news-modal'),
  modalClose:      document.getElementById('modal-close'),
  modalInner:      document.getElementById('modal-inner'),
};

/* ==================== UTILIDADES ==================== */

/**
 * Devuelve el texto de un elemento XML, buscando primero en el namespace erasmus.
 * @param {Element} el - Elemento padre del XML
 * @param {string} tagName - Nombre del elemento hijo
 * @param {boolean} useNS - Si true, busca en el namespace erasmus
 */
function getXmlText(el, tagName, useNS = false) {
  const found = useNS
    ? el.getElementsByTagNameNS(CONFIG.ERASMUS_NS, tagName)[0]
    : el.getElementsByTagName(tagName)[0];
  return found ? found.textContent.trim() : '';
}

/**
 * Formatea una fecha RSS en formato legible en español.
 * @param {string} dateStr - Fecha en formato RFC 2822
 */
function formatDate(dateStr) {
  if (!dateStr) return '';
  try {
    return new Date(dateStr).toLocaleDateString('es-ES', {
      year:  'numeric',
      month: 'long',
      day:   'numeric',
    });
  } catch {
    return dateStr;
  }
}

/**
 * Genera estrellas (★/☆) a partir de una valoración numérica.
 * @param {number} rating - Valoración del 1 al 5
 */
function renderStars(rating) {
  const n = parseInt(rating, 10) || 0;
  return '★'.repeat(n) + '☆'.repeat(Math.max(0, 5 - n));
}

/**
 * Devuelve el emoji de bandera para un país dado.
 * @param {string} pais - Nombre del país
 */
function getFlag(pais) {
  return CONFIG.FLAGS[pais] || '🌍';
}

/**
 * Escapa caracteres HTML para prevenir XSS.
 * @param {string} str
 */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ==================== PARSEO DEL FEED RSS ==================== */

/**
 * Parsea el documento XML del feed RSS y devuelve un array de objetos de noticia.
 * @param {Document} xmlDoc - Documento XML parseado
 * @returns {Array<Object>} Array de noticias estructuradas
 */
function parseFeed(xmlDoc) {
  const items = Array.from(xmlDoc.getElementsByTagName('item'));

  return items.map((item) => ({
    title:       getXmlText(item, 'title'),
    link:        getXmlText(item, 'link'),
    description: getXmlText(item, 'description'),
    pubDate:     getXmlText(item, 'pubDate'),
    author:      getXmlText(item, 'dc:creator') || getXmlText(item, 'author'),
    categories:  Array.from(item.getElementsByTagName('category'))
                      .map(c => c.textContent.trim()),
    // Metadatos del namespace personalizado erasmus:
    pais:        getXmlText(item, 'pais',       true),
    ciudad:      getXmlText(item, 'ciudad',     true),
    alumno:      getXmlText(item, 'alumno',     true),
    ciclo:       getXmlText(item, 'ciclo',      true),
    semana:      getXmlText(item, 'semana',     true),
    valoracion:  getXmlText(item, 'valoracion', true),
  }));
}

/**
 * Obtiene el metadato lastBuildDate del canal RSS.
 * @param {Document} xmlDoc
 */
function getLastBuildDate(xmlDoc) {
  const channel = xmlDoc.getElementsByTagName('channel')[0];
  return getXmlText(channel, 'lastBuildDate');
}

/* ==================== FETCH CON REINTENTOS ==================== */

/**
 * Carga el feed RSS con reintentos automáticos en caso de error de red.
 * @param {string} url - URL del feed
 * @param {number} retriesLeft - Reintentos restantes
 * @returns {Promise<Document>} Documento XML parseado
 */
async function loadFeed(url, retriesLeft = CONFIG.MAX_RETRIES) {
  try {
    const response = await fetch(url, {
      // Desactivar caché para obtener siempre la versión más reciente
      headers: { 'Cache-Control': 'no-cache' },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const text = await response.text();
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(text, 'application/xml');

    // Comprobar errores de parseo XML
    const parseError = xmlDoc.querySelector('parsererror');
    if (parseError) {
      throw new Error('El archivo XML no es válido: ' + parseError.textContent.slice(0, 100));
    }

    return xmlDoc;

  } catch (error) {
    if (retriesLeft > 0) {
      console.warn(`Error al cargar el feed. Reintentando... (${retriesLeft} intentos restantes)`);
      await new Promise(resolve => setTimeout(resolve, CONFIG.RETRY_DELAY_MS));
      return loadFeed(url, retriesLeft - 1);
    }
    throw error;
  }
}

/* ==================== FILTROS ==================== */

/**
 * Rellena los selectores de filtros con los valores únicos del feed.
 */
function populateFilters() {
  const paises = [...new Set(allItems.map(i => i.pais).filter(Boolean))].sort();
  const ciclos = [...new Set(allItems.map(i => i.ciclo).filter(Boolean))].sort();

  paises.forEach(pais => {
    const option = document.createElement('option');
    option.value = pais;
    option.textContent = `${getFlag(pais)} ${pais}`;
    dom.filterPais.appendChild(option);
  });

  ciclos.forEach(ciclo => {
    const option = document.createElement('option');
    option.value = ciclo;
    option.textContent = ciclo;
    dom.filterCiclo.appendChild(option);
  });
}

/**
 * Aplica los filtros activos y re-renderiza el grid.
 */
function applyFilters() {
  const pais   = dom.filterPais.value.toLowerCase();
  const ciclo  = dom.filterCiclo.value.toLowerCase();
  const search = dom.filterSearch.value.toLowerCase().trim();

  filteredItems = allItems.filter(item => {
    const matchPais   = !pais   || item.pais.toLowerCase() === pais;
    const matchCiclo  = !ciclo  || item.ciclo.toLowerCase() === ciclo;
    const matchSearch = !search
      || item.title.toLowerCase().includes(search)
      || item.description.toLowerCase().includes(search)
      || item.alumno.toLowerCase().includes(search)
      || item.ciudad.toLowerCase().includes(search);

    return matchPais && matchCiclo && matchSearch;
  });

  // Actualizar conteo de resultados
  dom.filterMeta.textContent = `${filteredItems.length} ${filteredItems.length === 1 ? 'noticia' : 'noticias'}`;

  renderGrid(filteredItems);
}

/* ==================== RENDERIZADO ==================== */

/**
 * Construye y devuelve el HTML de una tarjeta de noticia.
 * @param {Object} item - Objeto de noticia
 * @param {number} index - Índice para el delay de animación CSS
 */
function buildCard(item, index) {
  const flag  = getFlag(item.pais);
  const stars = renderStars(item.valoracion);
  const date  = formatDate(item.pubDate);

  const card = document.createElement('article');
  card.className = 'news-card';
  card.setAttribute('role', 'listitem');
  card.setAttribute('tabindex', '0');
  card.style.animationDelay = `${index * 60}ms`;
  card.dataset.index = index;

  card.innerHTML = `
    <div class="card-header">
      <span class="card-country">${escapeHtml(item.pais)}</span>
      <span class="card-flag" aria-label="${escapeHtml(item.pais)}">${flag}</span>
    </div>
    <div class="card-body">
      <div class="card-tags">
        ${item.ciclo ? `<span class="tag tag--ciclo">${escapeHtml(item.ciclo)}</span>` : ''}
        ${item.categories.slice(0, 2).map(c => `<span class="tag">${escapeHtml(c)}</span>`).join('')}
      </div>
      <h2 class="card-title">${escapeHtml(item.title)}</h2>
      <p class="card-desc">${escapeHtml(item.description)}</p>
    </div>
    <div class="card-footer">
      <div class="card-meta">
        <span class="card-author">${escapeHtml(item.alumno || item.author)}</span>
        <span class="card-date">${escapeHtml(date)}</span>
      </div>
      <div class="card-right">
        ${item.semana ? `<span class="card-week-badge">Semana ${escapeHtml(item.semana)}</span>` : ''}
        ${stars ? `<div class="card-rating" aria-label="Valoración: ${item.valoracion} de 5">${stars}</div>` : ''}
      </div>
    </div>
  `;

  // Evento: abrir modal al hacer clic o pulsar Enter/Space
  const openModal = () => openNewsModal(item);
  card.addEventListener('click', openModal);
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openModal();
    }
  });

  return card;
}

/**
 * Renderiza la noticia más reciente como tarjeta destacada.
 * @param {Object} item - La noticia más reciente
 */
function renderFeatured(item) {
  const flag  = getFlag(item.pais);
  const stars = renderStars(item.valoracion);
  const date  = formatDate(item.pubDate);

  dom.featuredCard.innerHTML = `
    <div class="featured-body">
      <div class="featured-tags">
        ${item.ciclo ? `<span class="tag tag--ciclo">${escapeHtml(item.ciclo)}</span>` : ''}
        ${item.categories.slice(0, 2).map(c => `<span class="tag">${escapeHtml(c)}</span>`).join('')}
      </div>
      <h2 class="featured-title">${escapeHtml(item.title)}</h2>
      <p class="featured-desc">${escapeHtml(item.description)}</p>
      <div class="featured-footer">
        <div class="card-meta">
          <span class="card-author">${escapeHtml(item.alumno || item.author)}</span>
          <span class="card-date">${escapeHtml(date)}</span>
        </div>
        ${stars ? `<div class="card-rating">${stars}</div>` : ''}
      </div>
    </div>
    <div class="featured-sidebar" data-emoji="${flag}">
      <span class="sidebar-city">${escapeHtml(item.ciudad)}</span>
      <span class="sidebar-country">${escapeHtml(item.pais)}</span>
      <span class="sidebar-alumno">${escapeHtml(item.alumno)}</span>
      ${stars ? `<span class="sidebar-stars">${stars}</span>` : ''}
    </div>
  `;

  dom.featuredCard.setAttribute('aria-label', `Noticia destacada: ${item.title}`);
  dom.featuredSection.classList.remove('hidden');

  const openModal = () => openNewsModal(item);
  dom.featuredCard.addEventListener('click', openModal);
  dom.featuredCard.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(); }
  });
}

/**
 * Renderiza el grid de tarjetas de noticias.
 * @param {Array<Object>} items - Lista de noticias a mostrar
 */
function renderGrid(items) {
  // Limpiar el grid anterior
  dom.newsGrid.innerHTML = '';

  if (items.length === 0) {
    dom.gridSection.classList.add('hidden');
    dom.emptyState.classList.remove('hidden');
    return;
  }

  dom.emptyState.classList.add('hidden');
  dom.gridSection.classList.remove('hidden');

  const fragment = document.createDocumentFragment();
  items.forEach((item, i) => {
    fragment.appendChild(buildCard(item, i));
  });
  dom.newsGrid.appendChild(fragment);
}

/* ==================== MODAL ==================== */

/**
 * Abre el modal de detalle con la información completa de una noticia.
 * @param {Object} item - Objeto de noticia
 */
function openNewsModal(item) {
  const flag  = getFlag(item.pais);
  const stars = renderStars(item.valoracion);
  const date  = formatDate(item.pubDate);

  dom.modalInner.innerHTML = `
    <div class="modal-hero" data-emoji="${flag}">
      <p class="modal-pretitle">${escapeHtml(item.ciudad)}, ${escapeHtml(item.pais)} ${flag}</p>
      <h2 class="modal-title" id="modal-title">${escapeHtml(item.title)}</h2>
      <div class="modal-tags">
        ${item.ciclo ? `<span class="tag tag--ciclo">${escapeHtml(item.ciclo)}</span>` : ''}
        ${item.categories.map(c => `<span class="tag">${escapeHtml(c)}</span>`).join('')}
      </div>
    </div>
    <div class="modal-body">
      <p class="modal-desc">${escapeHtml(item.description)}</p>
      <div class="modal-info-grid">
        <div class="modal-info-item">
          <span class="modal-info-label">Alumno/a</span>
          <span class="modal-info-value">${escapeHtml(item.alumno)}</span>
        </div>
        <div class="modal-info-item">
          <span class="modal-info-label">Ciclo</span>
          <span class="modal-info-value">${escapeHtml(item.ciclo)}</span>
        </div>
        <div class="modal-info-item">
          <span class="modal-info-label">Destino</span>
          <span class="modal-info-value">${escapeHtml(item.ciudad)}, ${escapeHtml(item.pais)}</span>
        </div>
        <div class="modal-info-item">
          <span class="modal-info-label">Semana de estancia</span>
          <span class="modal-info-value">Semana ${escapeHtml(item.semana)}</span>
        </div>
        <div class="modal-info-item">
          <span class="modal-info-label">Publicado</span>
          <span class="modal-info-value">${escapeHtml(date)}</span>
        </div>
        <div class="modal-info-item">
          <span class="modal-info-label">Valoración</span>
          <span class="modal-info-value" aria-label="${item.valoracion} de 5 estrellas">${stars}</span>
        </div>
      </div>
    </div>
  `;

  dom.modal.showModal();

  // Devolver el foco al cerrar
  dom.modal.addEventListener('close', () => {
    document.activeElement?.blur();
  }, { once: true });
}

/**
 * Cierra el modal de detalle.
 */
function closeModal() {
  dom.modal.close();
}

/* ==================== CONTROL DE UI ==================== */

function showLoading()      { dom.loadingState.classList.remove('hidden'); }
function hideLoading()      { dom.loadingState.classList.add('hidden'); }
function showError(msg)     { dom.errorDesc.textContent = msg; dom.errorState.classList.remove('hidden'); }
function hideError()        { dom.errorState.classList.add('hidden'); }

/* ==================== INICIALIZACIÓN ==================== */

/**
 * Función principal: carga el feed y renderiza la página.
 */
async function init() {
  showLoading();
  hideError();
  dom.featuredSection.classList.add('hidden');

  try {
    const xmlDoc = await loadFeed(CONFIG.FEED_URL);

    // Parsear los ítems del feed
    allItems = parseFeed(xmlDoc);
    filteredItems = [...allItems];

    // Mostrar la fecha de última actualización
    const lastBuild = getLastBuildDate(xmlDoc);
    if (lastBuild) {
      dom.footerUpdate.textContent = `Actualizado: ${formatDate(lastBuild)}`;
    }

    // Rellenar filtros y renderizar contenido
    populateFilters();

    if (allItems.length > 0) {
      // La noticia más reciente va destacada (ya ordenadas por pubDate en el XML)
      renderFeatured(allItems[0]);
      // El resto van al grid (sin la destacada para no duplicar)
      renderGrid(allItems.slice(1));
    } else {
      dom.emptyState.classList.remove('hidden');
    }

    dom.filterMeta.textContent = `${allItems.length} noticias`;

  } catch (error) {
    console.error('Error al cargar el feed Erasmus+:', error);
    showError(error.message || 'Error desconocido al cargar el feed RSS.');
  } finally {
    hideLoading();
  }
}

/* ==================== EVENTOS ==================== */

// Filtros: escuchar cambios y aplicarlos
dom.filterPais.addEventListener('change', applyFilters);
dom.filterCiclo.addEventListener('change', applyFilters);
dom.filterSearch.addEventListener('input', applyFilters);

// Modal: cerrar con el botón
dom.modalClose.addEventListener('click', closeModal);

// Modal: cerrar al hacer clic en el backdrop (fuera del contenido)
dom.modal.addEventListener('click', (e) => {
  if (e.target === dom.modal) closeModal();
});

// Modal: cerrar con Escape (ya lo gestiona <dialog> nativamente)

// Botón de reintento
dom.btnRetry.addEventListener('click', () => {
  hideError();
  init();
});

// Arrancar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', init);
