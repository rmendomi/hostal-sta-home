// Google Analytics 4 del sitio público. Solo mide en el dominio real (no en local,
// pruebas ni demo) y nunca en el panel de administración.
// Consentimiento: hasta que el visitante acepta, GA recibe avisos sin cookies
// (modo de consentimiento avanzado); al aceptar, se miden visitas completas.

const ID = 'G-4681S6PD6G';
const CONSENT_KEY = 'se-consent';
const STAFF_KEY = 'se-staff'; // equipo del hostal: sus visitas no se miden

const ls = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } },
};

const PROD = /(^|\.)hostalsantaelena\.cl$/.test(location.hostname) && !globalThis.SE_DEMO;
let on = false;

function gtag() { window.dataLayer.push(arguments); } // eslint-disable-line prefer-rest-params

export function initAnalytics() {
  if (!PROD || ls.get(STAFF_KEY) === '1') return;
  on = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = gtag;
  const choice = ls.get(CONSENT_KEY);
  gtag('consent', 'default', {
    analytics_storage: choice === 'granted' ? 'granted' : 'denied',
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
    wait_for_update: 500,
  });
  gtag('js', new Date());
  // La primera vista y las siguientes las manda pageview(): la página cambia por #/ruta.
  gtag('config', ID, { send_page_view: false, currency: 'CLP' });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
  document.head.appendChild(s);
  if (!choice) consentBanner();
  document.addEventListener('click', trackOutbound, true);
}

// Quien entra al panel queda marcado en ese navegador y deja de contarse como visita.
export function markStaff() {
  ls.set(STAFF_KEY, '1');
  if (on) { window[`ga-disable-${ID}`] = true; on = false; document.querySelector('.consent')?.remove(); }
}

export function track(name, params = {}) {
  if (on) gtag('event', name, params);
}

// Ruta sin códigos ni enlaces privados: /reserva/SE-XXXX/token/autorizado → /reserva/autorizado.
const TITLES = { inicio: 'Portada', buscar: 'Habitaciones disponibles', reservar: 'Confirmar reserva', reserva: 'Mi reserva (detalle)', 'mi-reserva': 'Buscar mi reserva', 'error-pago': 'Error de pago', 'pago-simulado': 'Pago simulado' };
export function pageview(route) {
  if (!on) return;
  const [head = 'inicio', ...rest] = (route || 'inicio').split('/');
  const view = head || 'inicio';
  const tail = view === 'reserva' && rest[2] ? `/${rest[2]}` : '';
  const path = view === 'inicio' ? '/' : `/${view}${tail}`;
  gtag('event', 'page_view', {
    page_location: `${location.origin}${path}${location.search}`,
    page_path: path,
    page_title: TITLES[view] || 'Página no encontrada',
    page_referrer: document.referrer,
  });
}

// Formato de ítems de comercio electrónico de GA4: una habitación por ítem.
export function roomItem(room, { price, quantity = 1, index } = {}) {
  return { item_id: room.id, item_name: room.name, item_category: /caba/i.test(room.name) ? 'cabaña' : 'habitación', price: price ?? room.baseRate, quantity, ...(index != null ? { index } : {}) };
}

function trackOutbound(e) {
  const a = e.target.closest?.('a[href]');
  if (!a) return;
  const href = a.getAttribute('href');
  const where = a.closest('footer') ? 'pie' : a.classList.contains('wa-float') ? 'boton_flotante' : document.body.dataset.view || '';
  const label = (a.textContent || a.getAttribute('aria-label') || '').trim().slice(0, 60);
  if (/^https:\/\/wa\.me\//.test(href)) return track('generate_lead', { method: 'whatsapp', link_text: label, zone: where });
  if (href.startsWith('tel:')) return track('generate_lead', { method: 'telefono', link_text: label, zone: where });
  if (href.startsWith('mailto:')) return track('generate_lead', { method: 'correo', link_text: label, zone: where });
  if (/google\.[a-z.]+\/maps|maps\.app\.goo\.gl|waze\.com/.test(href)) return track('get_directions', { link_url: href, zone: where });
  if (/instagram\.com|facebook\.com|tiktok\.com/.test(href)) return track('social_click', { network: new URL(href).hostname.replace(/^www\./, ''), zone: where });
  if (/booking\.com|airbnb\.|tripadvisor\.|google\.[a-z.]+\/travel/.test(href)) return track('review_site_click', { link_url: href, zone: where });
}

function consentBanner() {
  const box = document.createElement('div');
  box.className = 'consent';
  box.setAttribute('role', 'region');
  box.setAttribute('aria-label', 'Aviso de cookies');
  box.innerHTML = '<p>Usamos cookies de Google Analytics para saber cómo se usa el sitio y mejorarlo. No las usamos para publicidad.</p><div class="consent-btns"><button type="button" class="btn btn-ghost btn-sm" data-c="denied">Rechazar</button><button type="button" class="btn btn-primary btn-sm" data-c="granted">Aceptar</button></div>';
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-c]');
    if (!b) return;
    const v = b.dataset.c;
    ls.set(CONSENT_KEY, v);
    gtag('consent', 'update', { analytics_storage: v });
    track('consent_choice', { choice: v === 'granted' ? 'aceptado' : 'rechazado' });
    box.remove();
  });
  const add = () => document.body.appendChild(box);
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
}
