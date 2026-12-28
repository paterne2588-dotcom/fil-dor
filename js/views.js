import { ICONS } from './icons.js';
import {
  ORDER_STEPS,
  PAYMENT_METHODS,
  MEASUREMENT_FIELDS,
  formatFCFA,
  formatDateShort,
  urgencyBadge,
  getPaidForOrder,
  getClientById,
  initials,
  methodBadgeClass,
  audienceBadgeClass,
  offsetISO,
  daysUntil
} from './store.js';

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderSilhouetteSVG(audience) {
  if (audience === 'Homme') {
    return `<svg width="74" height="118" viewBox="0 0 74 120" fill="none" aria-label="Schéma silhouette Homme">
      <circle cx="37" cy="14" r="9.5" fill="#EDE5DA" stroke="#7A6E63" stroke-width="1.5"/>
      <path d="M16 32 C16 26 26 25 37 25 C48 25 58 26 58 32 L61 62 L52 62 L50 44 L48 70 L50 112 L39 112 L37 78 L35 112 L24 112 L26 70 L24 44 L22 62 L13 62 Z" fill="#F6F0E8" stroke="#7A6E63" stroke-width="1.5"/>
      <line x1="16" y1="30" x2="58" y2="30" stroke="#B95032" stroke-width="1.6" stroke-dasharray="3 2"/>
      <circle cx="37" cy="30" r="3" fill="#B95032"/>
      <line x1="22" y1="43" x2="52" y2="43" stroke="#1B5644" stroke-width="1.6" stroke-dasharray="3 2"/>
      <circle cx="37" cy="43" r="3" fill="#1B5644"/>
      <line x1="26" y1="58" x2="48" y2="58" stroke="#B98B2E" stroke-width="1.6" stroke-dasharray="3 2"/>
      <circle cx="37" cy="58" r="3" fill="#B98B2E"/>
    </svg>`;
  }
  if (audience === 'Enfant') {
    return `<svg width="68" height="110" viewBox="0 0 70 110" fill="none" aria-label="Schéma silhouette Enfant">
      <circle cx="35" cy="18" r="10.5" fill="#EDE5DA" stroke="#7A6E63" stroke-width="1.5"/>
      <path d="M21 37 C21 32 28 31 35 31 C42 31 49 32 49 37 L53 56 L46 57 L43 46 L48 80 L40 80 L40 102 L30 102 L30 80 L22 80 L27 46 L24 57 L17 56 Z" fill="#F6F0E8" stroke="#7A6E63" stroke-width="1.5"/>
      <line x1="21" y1="38" x2="49" y2="38" stroke="#B95032" stroke-width="1.6" stroke-dasharray="3 2"/>
      <circle cx="35" cy="38" r="2.8" fill="#B95032"/>
      <line x1="25" y1="52" x2="45" y2="52" stroke="#1B5644" stroke-width="1.6" stroke-dasharray="3 2"/>
      <circle cx="35" cy="52" r="2.8" fill="#1B5644"/>
      <line x1="24" y1="68" x2="46" y2="68" stroke="#B98B2E" stroke-width="1.6" stroke-dasharray="3 2"/>
      <circle cx="35" cy="68" r="2.8" fill="#B98B2E"/>
    </svg>`;
  }
  return `<svg width="72" height="118" viewBox="0 0 72 120" fill="none" aria-label="Schéma silhouette Femme">
    <circle cx="36" cy="14" r="9" fill="#EDE5DA" stroke="#7A6E63" stroke-width="1.5"/>
    <path d="M20 32 C20 26 28 24 36 24 C44 24 52 26 52 32 L55 58 L47 58 L44 43 L42 54 L49 108 L23 108 L30 54 L28 43 L25 58 L17 58 Z" fill="#F6F0E8" stroke="#7A6E63" stroke-width="1.5"/>
    <line x1="20" y1="36" x2="52" y2="36" stroke="#B95032" stroke-width="1.6" stroke-dasharray="3 2"/>
    <circle cx="36" cy="36" r="3" fill="#B95032"/>
    <line x1="27" y1="49" x2="45" y2="49" stroke="#1B5644" stroke-width="1.6" stroke-dasharray="3 2"/>
    <circle cx="36" cy="49" r="3" fill="#1B5644"/>
    <line x1="25" y1="66" x2="47" y2="66" stroke="#B98B2E" stroke-width="1.6" stroke-dasharray="3 2"/>
    <circle cx="36" cy="66" r="3" fill="#B98B2E"/>
  </svg>`;
}

export function renderHomeView(state, ui) {
  const activeOrders = state.orders.filter((o) => o.status !== 'Livrée');
  const totalBilled = state.orders.reduce((s, o) => s + o.totalAmount, 0);
  const totalCollected = state.payments.reduce((s, p) => s + p.amount, 0);
  const totalPending = Math.max(0, totalBilled - totalCollected);
  const readyCount = state.orders.filter((o) => o.status === 'Prête').length;
  const upcomingApts = state.appointments
    .filter((a) => daysUntil(a.date) >= 0)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    .slice(0, 4);
  const pendingBookings = state.appointments.filter((a) => a.status === 'À valider').length;

  const urgentOrders = [...activeOrders]
    .sort((a, b) => daysUntil(a.dueDate) - daysUntil(b.dueDate))
    .slice(0, 4);

  const countAudience = (aud) => state.catalog.filter((c) => c.kind === 'model' && c.audience === aud).length;
  const clientAudience = (aud) => state.clients.filter((c) => c.audience === aud).length;

  return `
    <!-- Editorial Full-Bleed Hero -->
    <section class="hero-banner" aria-label="Présentation Atelier FIL D'OR">
      <img src="./images/hero.jpg" alt="Atelier de couture FIL D'OR baigné de lumière naturelle" class="hero-bg" />
      <div class="hero-overlay"></div>
      <div class="hero-inner">
        <div>
          <div class="hero-eyebrow">${esc(state.atelier.name)} · ${esc(state.atelier.city)}</div>
          <h1 class="hero-title">L’art du sur-mesure,<br /><em>parfaitement orchestré.</em></h1>
          <p class="hero-lead">Pilotez vos créations <strong>Homme, Femme &amp; Enfant</strong> depuis votre téléphone ou ordinateur : mesures versionnées, suivi des commandes, caisse FCFA et rappels WhatsApp en un instant.</p>
          <div class="hero-actions">
            <button class="btn hero-btn-light" type="button" data-action="open-new-order">
              ${ICONS.plus} Nouvelle commande
            </button>
            <button class="btn hero-btn-outline" type="button" data-nav="clients">
              ${ICONS.ruler} Prendre des mesures
            </button>
            <button class="btn hero-btn-outline" type="button" data-nav="portal">
              ${ICONS.userPortal} Espace cliente
            </button>
          </div>
        </div>
        <div class="hero-meta-strip">
          <div class="hero-meta-item">
            <strong>${activeOrders.length}</strong>
            commandes en cours
          </div>
          <div class="hero-meta-item">
            <strong>${state.clients.length}</strong>
            fiches clients
          </div>
          <div class="hero-meta-item">
            <strong>${readyCount}</strong>
            tenue${readyCount > 1 ? 's' : ''} prête${readyCount > 1 ? 's' : ''}
          </div>
          ${pendingBookings > 0 ? `<div class="hero-meta-item"><strong>${pendingBookings}</strong>demande${pendingBookings > 1 ? 's' : ''} RDV</div>` : ''}
        </div>
      </div>
    </section>

    <!-- Clickable KPI Strip -->
    <section class="kpi-strip" aria-label="Indicateurs clés de l'atelier">
      <button class="kpi-card dark" type="button" data-nav="payments">
        <div class="kpi-top">
          <span>Reste à encaisser</span>
          <span>${ICONS.wallet.replace('<svg', '<svg width="17" height="17"')}</span>
        </div>
        <div class="kpi-value">${formatFCFA(totalPending, ui.privacy)}</div>
        <div class="kpi-foot">Voir la caisse FCFA →</div>
      </button>

      <button class="kpi-card" type="button" data-nav="payments">
        <div class="kpi-top">
          <span>Déjà encaissé</span>
          <span class="text-emerald">${ICONS.check.replace('<svg', '<svg width="17" height="17"')}</span>
        </div>
        <div class="kpi-value text-emerald">${formatFCFA(totalCollected, ui.privacy)}</div>
        <div class="kpi-foot">${state.payments.length} paiement${state.payments.length > 1 ? 's' : ''} enregistré${state.payments.length > 1 ? 's' : ''}</div>
      </button>

      <button class="kpi-card" type="button" data-nav="orders">
        <div class="kpi-top">
          <span>Commandes actives</span>
          <span class="text-terra">${ICONS.scissors.replace('<svg', '<svg width="17" height="17"')}</span>
        </div>
        <div class="kpi-value">${activeOrders.length}</div>
        <div class="kpi-foot">${readyCount} prête${readyCount > 1 ? 's' : ''} à livrer</div>
      </button>

      <button class="kpi-card" type="button" data-nav="agenda">
        <div class="kpi-top">
          <span>Rendez-vous à venir</span>
          <span>${ICONS.calendar.replace('<svg', '<svg width="17" height="17"')}</span>
        </div>
        <div class="kpi-value">${upcomingApts.length}</div>
        <div class="kpi-foot">${pendingBookings > 0 ? `${pendingBookings} demande à valider` : 'Ouvrir l’agenda →'}</div>
      </button>
    </section>

    <!-- Univers Couture: Femme / Homme / Enfant -->
    <div class="section-header">
      <h2 class="section-title">Nos trois univers sur-mesure</h2>
      <button class="section-link" type="button" data-nav="catalog">Tout le catalogue ${ICONS.arrowRight.replace('<svg', '<svg width="15" height="15"')}</button>
    </div>
    <section class="universe-grid" aria-label="Catégories Femme, Homme, Enfant">
      <button class="universe-card" type="button" data-action="filter-catalog-audience" data-audience="Femme">
        <img src="./images/femme-wax.jpg" alt="Collection Femme FIL D'OR — Robe soirée wax" />
        <div class="universe-shade">
          <div class="universe-tag">${countAudience('Femme')} modèle${countAudience('Femme') > 1 ? 's' : ''} · ${clientAudience('Femme')} cliente${clientAudience('Femme') > 1 ? 's' : ''}</div>
          <div class="universe-title">Femme</div>
          <div class="universe-sub">Robes wax, dentelles, mariages &amp; tailleurs</div>
        </div>
      </button>

      <button class="universe-card" type="button" data-action="filter-catalog-audience" data-audience="Homme">
        <img src="./images/homme-bazin.jpg" alt="Collection Homme FIL D'OR — Ensemble Bazin brodé" />
        <div class="universe-shade">
          <div class="universe-tag">${countAudience('Homme')} modèle${countAudience('Homme') > 1 ? 's' : ''} · ${clientAudience('Homme')} client${clientAudience('Homme') > 1 ? 's' : ''}</div>
          <div class="universe-title">Homme</div>
          <div class="universe-sub">Bazin brodé, costumes, tuniques &amp; chemises</div>
        </div>
      </button>

      <button class="universe-card" type="button" data-action="filter-catalog-audience" data-audience="Enfant">
        <img src="./images/enfant-ceremonie.jpg" alt="Collection Enfant FIL D'OR — Tenues de cérémonie" />
        <div class="universe-shade">
          <div class="universe-tag">${countAudience('Enfant')} modèle${countAudience('Enfant') > 1 ? 's' : ''} · ${clientAudience('Enfant')} enfant${clientAudience('Enfant') > 1 ? 's' : ''}</div>
          <div class="universe-title">Enfant</div>
          <div class="universe-sub">Cérémonies, baptêmes &amp; marges de croissance</div>
        </div>
      </button>
    </section>

    <!-- Urgent Orders & Agenda Split -->
    <div class="home-split">
      <section class="surface mt-20">
        <div class="row-between mb-12">
          <div>
            <h2 class="section-title" style="font-size:24px;">Livraisons prioritaires</h2>
            <p class="small muted" style="margin:2px 0 0;">Cliquez sur une tenue pour mettre à jour son étape ou notifier le client.</p>
          </div>
          <button class="section-link" type="button" data-nav="orders">Voir tout</button>
        </div>
        <div class="list-stack">
          ${urgentOrders.length ? urgentOrders.map((o) => {
            const client = getClientById(state, o.clientId);
            const paid = getPaidForOrder(state, o.id);
            const left = Math.max(0, o.totalAmount - paid);
            const u = urgencyBadge(o);
            return `
              <div class="row-card" data-action="open-order-detail" data-id="${o.id}" role="button" tabindex="0">
                <img src="${esc(o.image)}" alt="${esc(o.title)}" class="row-thumb" />
                <div style="flex:1;min-width:0;">
                  <div class="row-between">
                    <span class="fw-800" style="font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(client?.name || 'Client')}</span>
                    <span class="badge ${u.cls}">${u.label}</span>
                  </div>
                  <div class="small muted">${esc(o.title)} · ${esc(o.audience)}</div>
                  <div class="row-between mt-8">
                    <span class="badge badge-neutral" style="padding:2px 8px;font-size:10.5px;">${esc(o.status)}</span>
                    <span class="small fw-800 ${left > 0 ? 'text-terra' : 'text-emerald'}">
                      ${left > 0 ? `Reste ${formatFCFA(left, ui.privacy)}` : 'Soldée'}
                    </span>
                  </div>
                </div>
              </div>
            `;
          }).join('') : `<div class="muted small">Aucune commande urgente pour le moment.</div>`}
        </div>
      </section>

      <section class="surface mt-20">
        <div class="row-between mb-12">
          <div>
            <h2 class="section-title" style="font-size:24px;">Agenda &amp; WhatsApp</h2>
            <p class="small muted" style="margin:2px 0 0;">Prochains essayages, livraisons et demandes en ligne.</p>
          </div>
          <button class="section-link" type="button" data-nav="agenda">Ouvrir</button>
        </div>
        <div class="list-stack">
          ${upcomingApts.length ? upcomingApts.map((a) => `
            <div class="row-card" data-nav="agenda" role="button" tabindex="0">
              <div style="min-width:56px;text-align:center;padding:7px 4px;border-radius:10px;background:${a.type === 'Essayage' ? 'var(--terracotta-tint)' : a.type === 'Livraison' ? 'var(--emerald-tint)' : 'var(--gold-tint)'};color:${a.type === 'Essayage' ? 'var(--terracotta-dark)' : a.type === 'Livraison' ? 'var(--emerald)' : '#825E12'};">
                <div class="tiny fw-800">${formatDateShort(a.date)}</div>
                <div class="small fw-800">${esc(a.time)}</div>
              </div>
              <div style="flex:1;min-width:0;">
                <div class="row-between">
                  <span class="fw-800 small">${esc(a.clientName)}</span>
                  <span class="badge ${a.status === 'À valider' ? 'badge-terra' : a.status === 'Confirmé' ? 'badge-emerald' : 'badge-gold'}" style="font-size:10px;">${esc(a.status)}</span>
                </div>
                <div class="tiny muted">${esc(a.type)} · ${esc(a.note)}</div>
              </div>
            </div>
          `).join('') : `<div class="muted small">Aucun rendez-vous planifié.</div>`}
        </div>
        <div class="divider"></div>
        <button class="btn btn-wa btn-block btn-sm" type="button" data-nav="agenda">
          ${ICONS.wa} Envoyer un rappel WhatsApp
        </button>
      </section>
    </div>
  `;
}

export function renderClientsView(state, ui) {
  const q = (ui.clientSearch || '').toLowerCase().trim();
  const f = ui.clientFilter || 'Tous';
  const filtered = state.clients.filter((c) => {
    const matchAud = f === 'Tous' || (f === 'VIP' ? c.tag === 'VIP' : c.audience === f);
    const matchQ = !q || c.name.toLowerCase().includes(q) || (c.phone || '').includes(q) || (c.district || '').toLowerCase().includes(q);
    return matchAud && matchQ;
  });

  const selected = state.clients.find((c) => c.id === ui.selectedClientId) || filtered[0] || state.clients[0];
  const fields = selected ? (MEASUREMENT_FIELDS[selected.audience] || MEASUREMENT_FIELDS.Femme) : [];
  const clientOrders = selected ? state.orders.filter((o) => o.clientId === selected.id) : [];

  return `
    <div class="page-head">
      <div>
        <div class="page-eyebrow">Répertoire &amp; mensurations</div>
        <h1 class="page-title">Clients &amp; Mesures</h1>
        <p class="page-desc">Fiches dédiées <strong>Femme, Homme &amp; Enfant</strong> avec schéma visuel et historique versionné.</p>
      </div>
      <button class="btn btn-primary" type="button" data-action="open-new-client">${ICONS.plus} Nouvelle fiche</button>
    </div>

    <div class="toolbar">
      <div class="search-box">
        ${ICONS.search}
        <input class="search-input" id="client-search-input" type="search" placeholder="Rechercher nom, téléphone, quartier..." value="${esc(ui.clientSearch || '')}" />
      </div>
      <div class="pills-row">
        ${['Tous', 'Femme', 'Homme', 'Enfant', 'VIP'].map((cat) => `
          <button class="pill ${f === cat ? 'active' : ''}" type="button" data-action="set-client-filter" data-value="${cat}">${cat}</button>
        `).join('')}
      </div>
    </div>

    ${filtered.length === 0 ? `
      <div class="empty-state">
        <h3>Aucune fiche trouvée</h3>
        <p>Modifiez votre recherche ou créez une nouvelle fiche client.</p>
      </div>
    ` : `
      <div class="clients-layout">
        <div class="list-stack">
          ${filtered.map((c) => {
            const ordCount = state.orders.filter((o) => o.clientId === c.id).length;
            return `
              <button class="client-item ${selected && selected.id === c.id ? 'active' : ''}" type="button" data-action="select-client" data-id="${c.id}">
                <div class="avatar ${c.audience.toLowerCase()}">${initials(c.name)}</div>
                <div style="flex:1;min-width:0;">
                  <div class="row-between">
                    <strong style="font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(c.name)}</strong>
                    <span class="badge ${audienceBadgeClass(c.audience)}" style="font-size:10px;padding:2px 7px;">${esc(c.audience)}</span>
                  </div>
                  <div class="tiny muted">${esc(c.district || 'Abidjan')} · ${ordCount} cmd${c.tag === 'VIP' ? ' · VIP' : ''}</div>
                </div>
              </button>
            `;
          }).join('')}
        </div>

        ${selected ? `
          <div class="surface">
            <div class="row-between" style="flex-wrap:wrap;gap:12px;">
              <div style="display:flex;align-items:center;gap:14px;">
                <div class="avatar ${selected.audience.toLowerCase()}" style="width:54px;height:54px;font-size:18px;">${initials(selected.name)}</div>
                <div>
                  <div class="flex-wrap">
                    <h2 style="font-family:var(--font-serif);font-size:28px;margin:0;line-height:1;">${esc(selected.name)}</h2>
                    <span class="badge ${audienceBadgeClass(selected.audience)}">${esc(selected.audience)}</span>
                    ${selected.tag === 'VIP' ? `<span class="badge badge-dark">VIP</span>` : ''}
                  </div>
                  <div class="small muted mt-8">${esc(selected.phone)} · ${esc(selected.district || 'Abidjan')}</div>
                </div>
              </div>
              <div class="flex-wrap">
                <button class="btn btn-wa btn-sm" type="button" data-action="wa-client" data-id="${selected.id}">${ICONS.wa} WhatsApp</button>
                <a class="btn btn-secondary btn-sm" href="tel:${esc(selected.phone.replace(/\s+/g, ''))}">${ICONS.phone} Appeler</a>
                <button class="btn btn-primary btn-sm" type="button" data-action="open-new-order" data-client-id="${selected.id}">${ICONS.plus} Commande</button>
              </div>
            </div>

            ${selected.notes ? `<p class="small muted mt-12" style="background:var(--bg-cream);padding:10px 12px;border-radius:10px;border:1px solid var(--border);margin-bottom:0;"><strong>Notes :</strong> ${esc(selected.notes)}</p>` : ''}

            <div class="divider"></div>

            <div class="row-between mb-12" style="flex-wrap:wrap;gap:8px;">
              <div>
                <h3 style="margin:0;font-size:16px;font-weight:800;">Mesures actuelles (${esc(selected.audience)}, en cm)</h3>
                <div class="tiny muted">${selected.history?.length ? `Dernière mise à jour : ${formatDateShort(selected.history[0].date)}` : 'Prête à enregistrer'}</div>
              </div>
              <button class="btn btn-secondary btn-sm" type="button" data-action="open-edit-measurements" data-id="${selected.id}">${ICONS.edit} Modifier les mesures</button>
            </div>

            <div class="measure-hero">
              ${renderSilhouetteSVG(selected.audience)}
              <div style="flex:1;min-width:190px;">
                <div class="small" style="display:grid;gap:6px;">
                  <div><strong style="color:var(--terracotta);">● ${selected.audience === 'Homme' ? 'Carrure / Épaules' : 'Tour de poitrine'} :</strong> ${esc(selected.measurements[selected.audience === 'Homme' ? 'epaules' : 'poitrine'] || '—')} cm</div>
                  <div><strong style="color:var(--emerald);">● ${selected.audience === 'Homme' ? 'Tour poitrine' : 'Tour de taille'} :</strong> ${esc(selected.measurements[selected.audience === 'Homme' ? 'poitrine' : 'taille'] || '—')} cm</div>
                  <div><strong style="color:var(--gold);">● ${selected.audience === 'Homme' ? 'Tour taille' : 'Tour de hanches'} :</strong> ${esc(selected.measurements[selected.audience === 'Homme' ? 'taille' : 'hanches'] || '—')} cm</div>
                </div>
                <div class="tiny muted mt-8">Les commandes déjà lancées conservent une copie figée des mesures.</div>
              </div>
            </div>

            <div class="measure-grid">
              ${fields.map((fld) => `
                <div class="measure-cell">
                  <span class="measure-label">${esc(fld.label)}</span>
                  <span class="measure-value">${esc(selected.measurements[fld.key] || '—')}<small>cm</small></span>
                </div>
              `).join('')}
            </div>

            ${selected.history?.length ? `
              <div class="divider"></div>
              <h3 style="margin:0 0 10px;font-size:14px;font-weight:800;">Historique des mesures (${selected.history.length})</h3>
              <div class="list-stack">
                ${selected.history.slice(0, 4).map((h) => `
                  <div class="surface-tight" style="background:var(--bg-cream);border:1px solid var(--border);border-radius:12px;">
                    <div class="row-between">
                      <strong class="small">${esc(h.note || 'Mise à jour')}</strong>
                      <span class="tiny muted fw-700">${formatDateShort(h.date)}</span>
                    </div>
                    <div class="tiny muted mt-8">
                      ${Object.entries(h.values || {}).slice(0, 5).map(([k, v]) => `${k}: <strong>${esc(v)}</strong>`).join(' · ')}
                    </div>
                  </div>
                `).join('')}
              </div>
            ` : ''}

            ${clientOrders.length ? `
              <div class="divider"></div>
              <h3 style="margin:0 0 10px;font-size:14px;font-weight:800;">Commandes liées (${clientOrders.length})</h3>
              <div class="list-stack">
                ${clientOrders.map((o) => `
                  <div class="row-card" data-action="open-order-detail" data-id="${o.id}">
                    <img src="${esc(o.image)}" class="row-thumb" alt="${esc(o.title)}" />
                    <div style="flex:1;">
                      <div class="row-between">
                        <strong class="small">${esc(o.code)} · ${esc(o.title)}</strong>
                        <span class="badge ${urgencyBadge(o).cls}">${esc(o.status)}</span>
                      </div>
                      <div class="tiny muted">${formatFCFA(o.totalAmount, ui.privacy)} · Livraison ${formatDateShort(o.dueDate)}</div>
                    </div>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
        ` : ''}
      </div>
    `}
  `;
}

export function renderOrdersView(state, ui) {
  const statusF = ui.orderStatus || 'Toutes';
  const audF = ui.orderAudience || 'Tous';
  const list = state.orders
    .filter((o) => (statusF === 'Toutes' || o.status === statusF) && (audF === 'Tous' || o.audience === audF))
    .sort((a, b) => daysUntil(a.dueDate) - daysUntil(b.dueDate));

  return `
    <div class="page-head">
      <div>
        <div class="page-eyebrow">Atelier de fabrication</div>
        <h1 class="page-title">Commandes &amp; Statuts</h1>
        <p class="page-desc">Cliquez directement sur une étape (Reçue → Coupe → Couture → Essayage → Prête) pour faire avancer la tenue.</p>
      </div>
      <button class="btn btn-primary" type="button" data-action="open-new-order">${ICONS.plus} Nouvelle commande</button>
    </div>

    <div class="toolbar">
      <div class="pills-row">
        ${['Toutes', ...ORDER_STEPS, 'Livrée'].map((st) => `
          <button class="pill ${statusF === st ? 'active' : ''}" type="button" data-action="set-order-status" data-value="${st}">${st}</button>
        `).join('')}
      </div>
      <div class="seg-tabs">
        ${['Tous', 'Femme', 'Homme', 'Enfant'].map((aud) => `
          <button class="seg-tab ${audF === aud ? 'active' : ''}" type="button" data-action="set-order-audience" data-value="${aud}">${aud}</button>
        `).join('')}
      </div>
    </div>

    ${list.length === 0 ? `
      <div class="empty-state">
        <h3>Aucune commande dans cette sélection</h3>
        <p>Changez de filtre ou créez une nouvelle commande sur-mesure.</p>
        <button class="btn btn-primary mt-12" type="button" data-action="open-new-order">${ICONS.plus} Créer une commande</button>
      </div>
    ` : `
      <div class="orders-grid">
        ${list.map((o) => {
          const client = getClientById(state, o.clientId);
          const paid = getPaidForOrder(state, o.id);
          const left = Math.max(0, o.totalAmount - paid);
          const pct = o.totalAmount > 0 ? Math.min(100, Math.round((paid / o.totalAmount) * 100)) : 100;
          const u = urgencyBadge(o);
          const currIdx = o.status === 'Livrée' ? 5 : ORDER_STEPS.indexOf(o.status);

          return `
            <article class="order-card">
              <div class="order-head">
                <img src="${esc(o.image)}" alt="${esc(o.title)}" class="order-thumb" data-action="open-order-detail" data-id="${o.id}" />
                <div class="order-meta">
                  <div class="flex-wrap" style="gap:6px;">
                    <span class="tiny fw-800 muted">#${esc(o.code)}</span>
                    <span class="badge ${audienceBadgeClass(o.audience)}" style="font-size:10px;padding:2px 8px;">${esc(o.audience)}</span>
                    <span class="badge ${u.cls}" style="font-size:10px;padding:2px 8px;">${u.label}</span>
                  </div>
                  <h3 class="order-title">${esc(o.title)}</h3>
                  <div class="order-sub"><strong>${esc(client?.name || 'Client')}</strong> · ${esc(o.fabric || 'Tissu')}</div>
                  <div class="tiny muted mt-8">Essayage : ${formatDateShort(o.fittingDate)} · Livraison : <strong>${formatDateShort(o.dueDate)}</strong></div>
                </div>
              </div>

              <div class="stepper" role="group" aria-label="Progression ${esc(o.code)}">
                ${ORDER_STEPS.map((st, idx) => {
                  const cls = idx < currIdx ? 'done' : (idx === currIdx ? 'curr' : '');
                  return `
                    <button class="step-btn ${cls}" type="button" data-action="set-step" data-id="${o.id}" data-step="${st}" title="Passer à : ${st}">
                      <span class="step-node">${idx < currIdx ? ICONS.check.replace('<svg', '<svg width="10" height="10"') : ''}</span>
                      <span class="step-lbl">${st}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              <div>
                <div class="row-between small fw-700" style="margin-bottom:5px;">
                  <span class="text-emerald">Payé : ${formatFCFA(paid, ui.privacy)} (${pct}%)</span>
                  <span class="${left > 0 ? 'text-terra' : 'text-emerald'}">${left > 0 ? `Reste : ${formatFCFA(left, ui.privacy)}` : 'Soldée'}</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill ${pct >= 100 ? '' : 'terra'}" style="width:${pct}%;"></div>
                </div>
              </div>

              <div class="order-actions">
                <button class="btn btn-wa btn-sm" type="button" data-action="wa-order" data-id="${o.id}">${ICONS.wa} Notifier</button>
                <button class="btn btn-secondary btn-sm" type="button" data-action="open-add-payment" data-order-id="${o.id}">${ICONS.wallet} Acompte</button>
                <button class="btn btn-secondary btn-sm" type="button" data-action="open-portal-order" data-id="${o.id}">${ICONS.link} Suivi</button>
                ${o.status !== 'Livrée'
                  ? `<button class="btn btn-dark btn-sm" type="button" data-action="deliver-order" data-id="${o.id}">Livrer</button>`
                  : `<button class="btn btn-secondary btn-sm" type="button" data-action="print-order" data-id="${o.id}">${ICONS.printer} Reçu</button>`}
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `}
  `;
}

export function renderPaymentsView(state, ui) {
  const totalBilled = state.orders.reduce((s, o) => s + o.totalAmount, 0);
  const totalCollected = state.payments.reduce((s, p) => s + p.amount, 0);
  const totalPending = Math.max(0, totalBilled - totalCollected);
  const pct = totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 0;
  const tab = ui.paymentTab || 'mouvements';

  const byMethod = PAYMENT_METHODS.map((m) => ({
    method: m,
    total: state.payments.filter((p) => p.method === m).reduce((s, p) => s + p.amount, 0)
  }));

  const unpaidOrders = state.orders
    .map((o) => ({ order: o, paid: getPaidForOrder(state, o.id) }))
    .filter(({ order, paid }) => order.totalAmount - paid > 0);

  return `
    <div class="page-head">
      <div>
        <div class="page-eyebrow">Trésorerie &amp; Mobile Money</div>
        <h1 class="page-title">Caisse &amp; Acomptes</h1>
        <p class="page-desc">Suivez chaque règlement en FCFA par <strong>Wave, Orange Money, MTN MoMo, Moov Money</strong> ou espèces.</p>
      </div>
      <button class="btn btn-primary" type="button" data-action="open-add-payment">${ICONS.plus} Enregistrer un paiement</button>
    </div>

    <section class="surface mb-16" style="background:linear-gradient(145deg,#27221E 0%,#161311 100%);color:#FAF6F0;border-color:#302A25;">
      <div class="row-between" style="flex-wrap:wrap;gap:14px;">
        <div>
          <div class="small" style="color:rgba(250,246,240,0.72);font-weight:600;">Total encaissé</div>
          <div style="font-size:clamp(30px,4vw,42px);font-weight:800;letter-spacing:-0.02em;line-height:1.1;margin-top:4px;">${formatFCFA(totalCollected, ui.privacy)}</div>
        </div>
        <div style="display:flex;gap:24px;flex-wrap:wrap;">
          <div>
            <div class="tiny" style="color:rgba(250,246,240,0.7);">Reste à encaisser</div>
            <div style="font-size:20px;font-weight:800;color:var(--gold-light);">${formatFCFA(totalPending, ui.privacy)}</div>
          </div>
          <div>
            <div class="tiny" style="color:rgba(250,246,240,0.7);">Taux de recouvrement</div>
            <div style="font-size:20px;font-weight:800;">${pct} %</div>
          </div>
        </div>
      </div>
      <div class="progress-track mt-16" style="background:rgba(255,255,255,0.14);">
        <div class="progress-fill gold" style="width:${pct}%;"></div>
      </div>
    </section>

    <section class="methods-grid" aria-label="Répartition par moyen de paiement">
      ${byMethod.map((item) => `
        <div class="method-card">
          <span class="badge ${methodBadgeClass(item.method)}">${esc(item.method)}</span>
          <div class="method-amount">${formatFCFA(item.total, ui.privacy)}</div>
          <div class="tiny muted">${totalCollected > 0 ? Math.round((item.total / totalCollected) * 100) : 0} % des entrées</div>
        </div>
      `).join('')}
    </section>

    <div class="toolbar">
      <div class="seg-tabs">
        <button class="seg-tab ${tab === 'mouvements' ? 'active' : ''}" type="button" data-action="set-payment-tab" data-value="mouvements">Mouvements (${state.payments.length})</button>
        <button class="seg-tab ${tab === 'soldes' ? 'active' : ''}" type="button" data-action="set-payment-tab" data-value="soldes">Soldes dus (${unpaidOrders.length})</button>
      </div>
    </div>

    ${tab === 'mouvements' ? `
      <div class="list-stack">
        ${[...state.payments].reverse().map((p) => {
          const order = state.orders.find((o) => o.id === p.orderId);
          const client = order ? getClientById(state, order.clientId) : null;
          return `
            <div class="surface surface-tight">
              <div class="row-between" style="flex-wrap:wrap;gap:10px;">
                <div>
                  <div class="flex-wrap">
                    <strong style="font-size:14.5px;">${esc(client?.name || 'Client')} · #${esc(order?.code || 'CMD')}</strong>
                    <span class="badge ${methodBadgeClass(p.method)}">${esc(p.method)}</span>
                  </div>
                  <div class="tiny muted mt-8">Reçu #${esc(p.receiptCode)} · ${formatDateShort(p.date)} · Réf : ${esc(p.reference || '—')}</div>
                </div>
                <div style="text-align:right;display:flex;align-items:center;gap:12px;">
                  <strong class="text-emerald" style="font-size:16px;">+${formatFCFA(p.amount, ui.privacy)}</strong>
                  <button class="btn btn-secondary btn-sm" type="button" data-action="print-payment" data-id="${p.id}">${ICONS.printer} Reçu</button>
                  <button class="btn btn-wa btn-sm" type="button" data-action="wa-receipt" data-id="${p.id}">${ICONS.wa}</button>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    ` : `
      <div class="list-stack">
        ${unpaidOrders.length ? unpaidOrders.map(({ order, paid }) => {
          const client = getClientById(state, order.clientId);
          const left = order.totalAmount - paid;
          return `
            <div class="surface surface-tight">
              <div class="row-between" style="flex-wrap:wrap;gap:10px;">
                <div>
                  <strong style="font-size:14.5px;">${esc(client?.name || 'Client')} · #${esc(order.code)}</strong>
                  <div class="tiny muted">${esc(order.title)} · Total ${formatFCFA(order.totalAmount, ui.privacy)} · Payé ${formatFCFA(paid, ui.privacy)}</div>
                </div>
                <div class="flex-wrap">
                  <strong class="text-terra" style="font-size:15.5px;">Dû : ${formatFCFA(left, ui.privacy)}</strong>
                  <button class="btn btn-primary btn-sm" type="button" data-action="open-add-payment" data-order-id="${order.id}">Encaisser</button>
                  <button class="btn btn-wa btn-sm" type="button" data-action="wa-reminder-balance" data-order-id="${order.id}">${ICONS.wa} Relancer</button>
                </div>
              </div>
            </div>
          `;
        }).join('') : `<div class="empty-state"><h3>Tous les soldes sont réglés</h3><p>Aucune créance client en attente.</p></div>`}
      </div>
    `}
  `;
}

export function renderAgendaView(state, ui) {
  const selectedDay = ui.agendaDay || offsetISO(0);
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const iso = offsetISO(i);
    const d = new Date(iso + 'T12:00:00');
    const dow = d.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '');
    const num = d.getDate();
    const apts = state.appointments.filter((a) => a.date === iso);
    return {
      iso, dow, num,
      hasFitting: apts.some((a) => a.type === 'Essayage'),
      hasDelivery: apts.some((a) => a.type === 'Livraison'),
      hasOther: apts.some((a) => a.type === 'Prise de mesures')
    };
  });

  const dayApts = state.appointments
    .filter((a) => a.date === selectedDay)
    .sort((a, b) => a.time.localeCompare(b.time));

  const pendingApts = state.appointments.filter((a) => a.status === 'À valider');
  const waClient = state.clients.find((c) => c.id === ui.waClientId) || state.clients[0];
  const waOrder = state.orders.find((o) => o.clientId === waClient?.id) || state.orders[0];
  const paid = waOrder ? getPaidForOrder(state, waOrder.id) : 0;
  const left = waOrder ? Math.max(0, waOrder.totalAmount - paid) : 0;

  const tplKey = ui.waTemplate || 'essayage';
  const defaultMessages = {
    essayage: `Bonjour ${waClient?.name.split(' ')[0] || ''} 😊 Votre tenue "${waOrder?.title || 'sur-mesure'}" (#${waOrder?.code || 'CMD'}) est prête pour l'essayage à l'${state.atelier.name}. Pouvez-vous passer le ${formatDateShort(waOrder?.fittingDate || offsetISO(1))} ? Merci de confirmer ✨`,
    prete: `Bonne nouvelle ${waClient?.name.split(' ')[0] || ''} 🎉 Votre tenue "${waOrder?.title || 'sur-mesure'}" (#${waOrder?.code || 'CMD'}) est terminée et repassée ! Vous pouvez la récupérer à l'${state.atelier.name}. Solde restant : ${formatFCFA(left)}.`,
    solde: `Bonjour ${waClient?.name.split(' ')[0] || ''}, petit rappel concernant le solde de ${formatFCFA(left)} pour votre commande #${waOrder?.code || 'CMD'}. Vous pouvez régler par Wave, Orange Money, MTN MoMo ou espèces. Merci pour votre confiance !`,
    merci: `Merci infiniment ${waClient?.name.split(' ')[0] || ''} pour votre confiance envers l'${state.atelier.name} 💛 Nous espérons que votre tenue vous plaira ! N'hésitez pas à nous partager une photo.`
  };

  const currentMsg = defaultMessages[tplKey] || defaultMessages.essayage;

  return `
    <div class="page-head">
      <div>
        <div class="page-eyebrow">Planning &amp; relation client</div>
        <h1 class="page-title">Agenda &amp; Rappels WhatsApp</h1>
        <p class="page-desc">Organisez vos essayages, validez les demandes clients et envoyez des messages WhatsApp prêts à l’emploi.</p>
      </div>
      <button class="btn btn-primary" type="button" data-action="open-new-apt">${ICONS.plus} Nouveau RDV</button>
    </div>

    <div class="agenda-layout">
      <div>
        <div class="week-strip">
          ${weekDays.map((w) => `
            <button class="day-pill ${w.iso === selectedDay ? 'active' : ''}" type="button" data-action="set-agenda-day" data-value="${w.iso}">
              <span class="day-dow">${esc(w.dow)}</span>
              <span class="day-num">${w.num}</span>
              <span class="day-dots">
                ${w.hasFitting ? `<span class="day-dot" style="background:var(--terracotta);"></span>` : ''}
                ${w.hasDelivery ? `<span class="day-dot" style="background:var(--emerald);"></span>` : ''}
                ${w.hasOther ? `<span class="day-dot" style="background:var(--gold);"></span>` : ''}
              </span>
            </button>
          `).join('')}
        </div>

        <section class="surface mb-16">
          <div class="row-between mb-12">
            <h2 style="margin:0;font-size:17px;font-weight:800;">Journée du ${formatDateShort(selectedDay)}</h2>
            <span class="badge badge-neutral">${dayApts.length} RDV</span>
          </div>
          ${dayApts.length ? `
            <div class="list-stack">
              ${dayApts.map((a) => `
                <div class="row-card" style="cursor:default;">
                  <div style="min-width:58px;text-align:center;padding:8px 6px;border-radius:10px;background:${a.type === 'Essayage' ? 'var(--terracotta-tint)' : a.type === 'Livraison' ? 'var(--emerald-tint)' : 'var(--gold-tint)'};font-weight:800;font-size:13px;">
                    ${esc(a.time)}
                  </div>
                  <div style="flex:1;min-width:0;">
                    <div class="row-between">
                      <strong class="small">${esc(a.clientName)}</strong>
                      <span class="badge ${a.status === 'Confirmé' ? 'badge-emerald' : 'badge-gold'}">${esc(a.status)}</span>
                    </div>
                    <div class="tiny muted">${esc(a.type)} · ${esc(a.note)}</div>
                  </div>
                  <button class="icon-btn" type="button" data-action="wa-apt" data-id="${a.id}" title="Rappel WhatsApp">${ICONS.wa}</button>
                </div>
              `).join('')}
            </div>
          ` : `<div class="muted small">Aucun rendez-vous prévu ce jour-là. Utilisez le bouton « Nouveau RDV » pour en planifier un.</div>`}
        </section>

        ${pendingApts.length ? `
          <section class="surface">
            <h2 style="margin:0 0 12px;font-size:17px;font-weight:800;">Demandes en ligne à valider (${pendingApts.length})</h2>
            <div class="list-stack">
              ${pendingApts.map((a) => `
                <div class="surface-tight" style="background:var(--bg-cream);border:1px solid var(--border);border-radius:12px;">
                  <div class="row-between" style="flex-wrap:wrap;gap:8px;">
                    <div>
                      <strong class="small">${esc(a.clientName)}</strong> · <span class="tiny muted">${formatDateShort(a.date)} à ${esc(a.time)}</span>
                      <div class="tiny muted">${esc(a.note)}</div>
                    </div>
                    <div class="flex-wrap">
                      <button class="btn btn-emerald btn-sm" type="button" data-action="approve-apt" data-id="${a.id}">${ICONS.check} Valider</button>
                      <button class="btn btn-danger btn-sm" type="button" data-action="delete-apt" data-id="${a.id}">${ICONS.trash}</button>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </section>
        ` : ''}
      </div>

      <!-- WhatsApp Template Studio -->
      <section class="surface">
        <div class="row-between mb-12">
          <div>
            <h2 class="section-title" style="font-size:24px;">Studio WhatsApp</h2>
            <p class="tiny muted" style="margin:2px 0 0;">Préparez et ouvrez un message prérempli en un tap (gratuit).</p>
          </div>
          <span class="badge badge-wa">${ICONS.wa.replace('<svg', '<svg width="13" height="13"')} Prêt</span>
        </div>

        <div class="field mb-12">
          <label for="wa-client-select">Destinataire</label>
          <select class="select" id="wa-client-select">
            ${state.clients.map((c) => `<option value="${c.id}" ${c.id === waClient?.id ? 'selected' : ''}>${esc(c.name)} (${esc(c.audience)}) — ${esc(c.phone)}</option>`).join('')}
          </select>
        </div>

        <div class="pills-row mb-12">
          ${[
            ['essayage', 'Essayage'],
            ['prete', 'Tenue prête'],
            ['solde', 'Rappel solde'],
            ['merci', 'Merci / Fidélité']
          ].map(([k, lbl]) => `
            <button class="pill ${tplKey === k ? 'active' : ''}" type="button" data-action="set-wa-tpl" data-value="${k}">${lbl}</button>
          `).join('')}
        </div>

        <div class="wa-studio">
          <div class="wa-bubble" id="wa-preview-text">${esc(currentMsg)}<div class="wa-stamp">Prêt à envoyer ✓✓</div></div>
        </div>

        <div class="field mt-12">
          <label for="wa-custom-textarea">Personnaliser avant envoi</label>
          <textarea class="textarea" id="wa-custom-textarea">${esc(currentMsg)}</textarea>
        </div>

        <div class="flex-wrap mt-12">
          <button class="btn btn-wa" style="flex:1;" type="button" data-action="send-wa-studio">${ICONS.wa} Ouvrir WhatsApp</button>
          <button class="btn btn-secondary" type="button" data-action="copy-wa-studio">${ICONS.copy} Copier</button>
        </div>
      </section>
    </div>
  `;
}

export function renderCatalogView(state, ui) {
  const kind = ui.catalogKind || 'model';
  const aud = ui.catalogAudience || 'Tous';
  const items = state.catalog.filter((it) => it.kind === kind && (aud === 'Tous' || it.audience === aud));

  return `
    <div class="page-head">
      <div>
        <div class="page-eyebrow">Lookbook &amp; matières</div>
        <h1 class="page-title">Catalogue &amp; Tissus</h1>
        <p class="page-desc">Présentez vos modèles <strong>Femme, Homme &amp; Enfant</strong> et gérez votre stock de tissus.</p>
      </div>
      <button class="btn btn-primary" type="button" data-action="open-new-catalog">${ICONS.plus} Ajouter ${kind === 'model' ? 'un modèle' : 'un tissu'}</button>
    </div>

    <div class="toolbar">
      <div class="seg-tabs">
        <button class="seg-tab ${kind === 'model' ? 'active' : ''}" type="button" data-action="set-catalog-kind" data-value="model">Modèles (${state.catalog.filter((c) => c.kind === 'model').length})</button>
        <button class="seg-tab ${kind === 'fabric' ? 'active' : ''}" type="button" data-action="set-catalog-kind" data-value="fabric">Tissus (${state.catalog.filter((c) => c.kind === 'fabric').length})</button>
      </div>
      <div class="pills-row">
        ${['Tous', 'Femme', 'Homme', 'Enfant'].map((a) => `
          <button class="pill ${aud === a ? 'active' : ''}" type="button" data-action="set-catalog-audience" data-value="${a}">${a}</button>
        `).join('')}
      </div>
    </div>

    ${items.length === 0 ? `
      <div class="empty-state">
        <h3>Aucun élément ici</h3>
        <p>Ajoutez votre premier ${kind === 'model' ? 'modèle' : 'tissu'} pour cette catégorie.</p>
      </div>
    ` : `
      <div class="catalog-grid">
        ${items.map((it) => `
          <article class="cat-card">
            <div class="cat-media ${kind === 'fabric' ? 'fabric' : ''}" data-action="open-catalog-detail" data-id="${it.id}">
              <img src="${esc(it.image)}" alt="${esc(it.title)}" />
              <span class="cat-badge">${esc(it.audience)} · ${esc(it.category)}</span>
            </div>
            <div class="cat-body">
              <div class="cat-title" data-action="open-catalog-detail" data-id="${it.id}">${esc(it.title)}</div>
              <div class="cat-price">${formatFCFA(it.price)}${kind === 'fabric' ? ` / ${esc(it.unit || 'pagne')}` : ''}</div>
              <div class="tiny muted">${kind === 'model' ? `Délai indicatif : ${it.days || 5} jours` : `En stock : ${it.stock ?? 0} ${esc(it.unit || 'unité')}(s)`}</div>
              <div class="cat-foot">
                <button class="btn btn-dark btn-sm" style="flex:1;" type="button" data-action="order-from-catalog" data-id="${it.id}">Commander</button>
                <button class="icon-btn" type="button" data-action="share-catalog" data-id="${it.id}" title="Partager sur WhatsApp">${ICONS.share}</button>
              </div>
            </div>
          </article>
        `).join('')}
      </div>
    `}
  `;
}

export function renderPortalView(state, ui) {
  const mode = ui.portalMode || 'track';
  const order = state.orders.find((o) => o.id === ui.portalOrderId) || state.orders[0];
  const client = order ? getClientById(state, order.clientId) : null;
  const paid = order ? getPaidForOrder(state, order.id) : 0;
  const left = order ? Math.max(0, order.totalAmount - paid) : 0;
  const currIdx = order ? (order.status === 'Livrée' ? 5 : ORDER_STEPS.indexOf(order.status)) : 0;
  const models = state.catalog.filter((c) => c.kind === 'model');
  const chosenSlot = ui.bookingSlot || '15:00';
  const chosenAud = ui.bookingAudience || 'Femme';

  return `
    <div class="page-head">
      <div>
        <div class="page-eyebrow">Vue sans téléchargement (lien WhatsApp)</div>
        <h1 class="page-title">Espace Cliente</h1>
        <p class="page-desc">Prévisualisez exactement ce que voient vos clients lorsqu’ils ouvrent votre lien <strong>FIL D'OR</strong>.</p>
      </div>
      <div class="seg-tabs">
        <button class="seg-tab ${mode === 'track' ? 'active' : ''}" type="button" data-action="set-portal-mode" data-value="track">Suivi commande</button>
        <button class="seg-tab ${mode === 'booking' ? 'active' : ''}" type="button" data-action="set-portal-mode" data-value="booking">Prise de RDV</button>
      </div>
    </div>

    <div class="portal-shell">
      ${mode === 'track' && order ? `
        <div class="field mb-16">
          <label for="portal-order-select">Tester avec la commande :</label>
          <select class="select" id="portal-order-select">
            ${state.orders.map((o) => {
              const cl = getClientById(state, o.clientId);
              return `<option value="${o.id}" ${o.id === order.id ? 'selected' : ''}>#${esc(o.code)} — ${esc(cl?.name || '')} (${esc(o.audience)}) · ${esc(o.status)}</option>`;
            }).join('')}
          </select>
        </div>

        <section class="surface" style="border-radius:var(--radius-xl);padding:26px;">
          <div style="text-align:center;margin-bottom:22px;">
            <div class="page-eyebrow" style="color:var(--emerald);">${esc(state.atelier.name)}</div>
            <h2 style="font-family:var(--font-serif);font-size:34px;margin:2px 0 4px;">Bonjour ${esc((client?.name || 'Cliente').split(' ')[0])} !</h2>
            <div class="small muted">Suivi en direct de votre commande <strong>#${esc(order.code)}</strong></div>
          </div>

          <div class="row-card mb-16" style="cursor:default;background:var(--bg-cream);">
            <img src="${esc(order.image)}" alt="${esc(order.title)}" style="width:82px;height:106px;border-radius:14px;object-fit:cover;object-position:center top;" />
            <div style="flex:1;">
              <span class="badge ${audienceBadgeClass(order.audience)}">${esc(order.audience)} · ${esc(order.status)}</span>
              <h3 style="margin:6px 0 4px;font-size:18px;font-weight:800;">${esc(order.title)}</h3>
              <div class="small muted">Tissu : ${esc(order.fabric || 'Selon atelier')}</div>
              <div class="small mt-8">Prochain essayage : <strong>${formatDateShort(order.fittingDate)}</strong> · Livraison prévue : <strong>${formatDateShort(order.dueDate)}</strong></div>
            </div>
          </div>

          <h3 style="font-size:15px;font-weight:800;margin:0 0 14px;">Avancement de votre tenue</h3>
          <div class="timeline-v mb-16">
            ${ORDER_STEPS.map((st, idx) => {
              const cls = idx < currIdx ? 'done' : (idx === currIdx ? 'curr' : '');
              const descriptions = [
                'Mesures enregistrées et modèle validé à l’atelier.',
                'Patronnage et coupe du tissu réalisés avec soin.',
                'Assemblage, coutures et premières finitions en cours.',
                `Essayage prévu à l'atelier le ${formatDateShort(order.fittingDate)}.`,
                'Votre tenue est repassée et prête à retirer !'
              ];
              return `
                <div class="tl-item ${cls}">
                  <span class="tl-marker">${idx < currIdx ? '✓' : idx + 1}</span>
                  <div>
                    <div class="fw-800 small">${st}</div>
                    <div class="tiny muted">${descriptions[idx]}</div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <div class="divider"></div>

          <div class="row-between small" style="margin-bottom:6px;"><span class="muted">Prix total de la tenue</span><strong>${formatFCFA(order.totalAmount)}</strong></div>
          <div class="row-between small" style="margin-bottom:6px;"><span class="muted">Acompte(s) déjà versé(s)</span><strong class="text-emerald">${formatFCFA(paid)}</strong></div>
          <div class="row-between" style="font-size:16px;padding-top:8px;border-top:1px solid var(--border);margin-bottom:16px;">
            <strong>Reste à régler</strong>
            <strong class="${left > 0 ? 'text-terra' : 'text-emerald'}">${formatFCFA(left)}</strong>
          </div>

          <div class="flex-wrap">
            <button class="btn btn-emerald" style="flex:1;" type="button" data-action="portal-confirm-apt" data-id="${order.id}">${ICONS.check} Confirmer mon essayage</button>
            <button class="btn btn-wa" style="flex:1;" type="button" data-action="wa-atelier" data-id="${order.id}">${ICONS.wa} Écrire à l’atelier</button>
          </div>
        </section>
      ` : `
        <section class="surface" style="border-radius:var(--radius-xl);padding:26px;">
          <div style="text-align:center;margin-bottom:20px;">
            <div class="page-eyebrow" style="color:var(--emerald);">${esc(state.atelier.name)} · ${esc(state.atelier.city)}</div>
            <h2 style="font-family:var(--font-serif);font-size:32px;margin:2px 0 6px;">Prendre rendez-vous en ligne</h2>
            <p class="small muted" style="margin:0;">Choisissez le type de tenue et un créneau : votre demande arrive directement dans l’Agenda de l’atelier.</p>
          </div>

          <form id="portal-booking-form" class="form-grid">
            <div>
              <label class="small fw-700" style="display:block;margin-bottom:6px;">Type de tenue</label>
              <div class="pills-row">
                ${['Femme', 'Homme', 'Enfant'].map((a) => `
                  <button class="pill ${chosenAud === a ? 'active' : ''}" type="button" data-action="set-booking-audience" data-value="${a}">${a}</button>
                `).join('')}
              </div>
            </div>

            <div class="form-grid cols-2">
              <div class="field">
                <label for="bk-model">Modèle souhaité</label>
                <select class="select" id="bk-model" name="model">
                  <option value="Modèle personnalisé (j'apporte une photo)">Modèle personnalisé (photo)</option>
                  ${models.map((m) => `<option value="${esc(m.title)}">${esc(m.title)} (${esc(m.audience)}) — ${formatFCFA(m.price)}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="bk-date">Date souhaitée</label>
                <input class="input" id="bk-date" name="date" type="date" value="${offsetISO(2)}" required />
              </div>
            </div>

            <div>
              <label class="small fw-700" style="display:block;margin-bottom:6px;">Créneau horaire</label>
              <div class="slot-grid">
                ${['09:30', '11:00', '14:00', '15:00', '16:30', '18:00'].map((sl) => `
                  <button class="slot-btn ${chosenSlot === sl ? 'active' : ''}" type="button" data-action="set-booking-slot" data-value="${sl}">${sl}</button>
                `).join('')}
              </div>
            </div>

            <div class="form-grid cols-2">
              <div class="field">
                <label for="bk-name">Nom &amp; prénom *</label>
                <input class="input" id="bk-name" name="name" placeholder="Ex : Mariam Bamba" required />
              </div>
              <div class="field">
                <label for="bk-phone">Numéro WhatsApp *</label>
                <input class="input" id="bk-phone" name="phone" placeholder="+225 07 __ __ __ __" required />
              </div>
            </div>

            <div class="field">
              <label for="bk-note">Précisions (occasion, mesures, tissu...)</label>
              <textarea class="textarea" id="bk-note" name="note" placeholder="Ex : Mariage traditionnel fin du mois, prise de mesures sur place."></textarea>
            </div>

            <button class="btn btn-emerald btn-block" type="submit">${ICONS.check} Envoyer ma demande (${chosenSlot})</button>
          </form>
        </section>
      `}
    </div>
  `;
}

export function renderSettingsView(state, ui) {
  return `
    <div class="page-head">
      <div>
        <div class="page-eyebrow">Configuration &amp; installation</div>
        <h1 class="page-title">Paramètres FIL D'OR</h1>
        <p class="page-desc">Installez FIL D'OR sur votre écran d’accueil, gérez vos sauvegardes locales et personnalisez votre atelier.</p>
      </div>
    </div>

    <div class="settings-grid">
      <section class="surface">
        <h2 style="font-family:var(--font-serif);font-size:26px;margin:0 0 14px;">Profil de l’atelier</h2>
        <form id="settings-form" class="form-grid">
          <div class="form-grid cols-2">
            <div class="field">
              <label for="set-name">Nom de l’atelier</label>
              <input class="input" id="set-name" name="name" value="${esc(state.atelier.name)}" required />
            </div>
            <div class="field">
              <label for="set-owner">Couturière / Gérante</label>
              <input class="input" id="set-owner" name="owner" value="${esc(state.atelier.owner)}" required />
            </div>
          </div>
          <div class="form-grid cols-2">
            <div class="field">
              <label for="set-city">Quartier / Ville</label>
              <input class="input" id="set-city" name="city" value="${esc(state.atelier.city)}" />
            </div>
            <div class="field">
              <label for="set-phone">WhatsApp de l’atelier</label>
              <input class="input" id="set-phone" name="phone" value="${esc(state.atelier.phone)}" />
            </div>
          </div>
          <div class="field">
            <label for="set-deposit">Acompte recommandé par défaut (%)</label>
            <input class="input" id="set-deposit" name="defaultDepositPct" type="number" min="0" max="100" value="${state.atelier.defaultDepositPct ?? 50}" />
          </div>
          <button class="btn btn-primary" type="submit">${ICONS.check} Enregistrer les paramètres</button>
        </form>
      </section>

      <div class="list-stack" style="gap:16px;">
        <section class="surface">
          <h2 style="font-family:var(--font-serif);font-size:26px;margin:0 0 8px;">Installer sur téléphone ou ordinateur</h2>
          <p class="small muted" style="margin:0 0 14px;">FIL D'OR est une <strong>Progressive Web App (PWA)</strong> fonctionnant hors-ligne avec son icône dédiée.</p>
          <button class="btn btn-dark btn-block mb-12" type="button" data-action="install-pwa">${ICONS.download} Installer l’application FIL D'OR</button>
          <div class="tiny muted" style="line-height:1.55;">
            <strong>Android (Chrome) :</strong> Menu ⋮ → <em>Installer l’application</em>.<br />
            <strong>iPhone (Safari) :</strong> Bouton Partager → <em>Sur l’écran d’accueil</em>.<br />
            <strong>Ordinateur (Chrome / Edge) :</strong> Icône d’installation dans la barre d’adresse.
          </div>
        </section>

        <section class="surface">
          <h2 style="font-family:var(--font-serif);font-size:24px;margin:0 0 10px;">Sauvegarde &amp; données</h2>
          <p class="small muted" style="margin:0 0 12px;">Vos données sont sauvegardées localement sur cet appareil (${state.clients.length} fiches · ${state.orders.length} commandes · ${state.payments.length} paiements).</p>
          <div class="flex-wrap">
            <button class="btn btn-secondary btn-sm" type="button" data-action="export-json">${ICONS.download} Exporter JSON</button>
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
              ${ICONS.upload} Importer JSON
              <input type="file" id="import-json-input" accept="application/json" hidden />
            </label>
            <button class="btn btn-danger btn-sm" type="button" data-action="reset-demo">${ICONS.refresh} Réinitialiser démo</button>
          </div>
          <div class="tiny muted mt-12">Statut réseau : <strong>${ui.online ? 'En ligne' : 'Hors-ligne (cache actif)'}</strong></div>
        </section>
      </div>
    </div>
  `;
}
