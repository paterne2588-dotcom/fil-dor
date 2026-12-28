import { ICONS } from './icons.js';
import {
  ORDER_STEPS,
  PAYMENT_METHODS,
  MEASUREMENT_FIELDS,
  loadState,
  saveState,
  getSeedData,
  uid,
  formatFCFA,
  formatDateShort,
  getPaidForOrder,
  getClientById,
  buildWhatsAppUrl,
  compressImageFile,
  todayISO,
  offsetISO,
  audienceBadgeClass,
  methodBadgeClass
} from './store.js';
import {
  renderHomeView,
  renderClientsView,
  renderOrdersView,
  renderPaymentsView,
  renderAgendaView,
  renderCatalogView,
  renderPortalView,
  renderSettingsView
} from './views.js';

const NAV_ITEMS = [
  { id: 'home', label: 'Accueil', icon: 'home', mobile: true },
  { id: 'clients', label: 'Clients', icon: 'users', mobile: true },
  { id: 'orders', label: 'Commandes', icon: 'scissors', mobile: true },
  { id: 'payments', label: 'Caisse', icon: 'wallet', mobile: true },
  { id: 'agenda', label: 'Agenda', icon: 'calendar', mobile: false },
  { id: 'catalog', label: 'Catalogue', icon: 'grid', mobile: true },
  { id: 'portal', label: 'Espace client', icon: 'userPortal', mobile: false },
  { id: 'settings', label: 'Paramètres', icon: 'settings', mobile: false }
];

const state = loadState();
let deferredInstallPrompt = null;

const ui = {
  route: (location.hash.replace('#', '') || 'home'),
  privacy: false,
  online: navigator.onLine,
  clientSearch: '',
  clientFilter: 'Tous',
  selectedClientId: state.clients[0]?.id || null,
  orderStatus: 'Toutes',
  orderAudience: 'Tous',
  paymentTab: 'mouvements',
  agendaDay: offsetISO(0),
  waClientId: state.clients[0]?.id || null,
  waTemplate: 'essayage',
  catalogKind: 'model',
  catalogAudience: 'Tous',
  portalMode: 'track',
  portalOrderId: state.orders[0]?.id || null,
  bookingSlot: '15:00',
  bookingAudience: 'Femme'
};

if (!NAV_ITEMS.some((n) => n.id === ui.route)) ui.route = 'home';

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function toast(msg, variant = '') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast ${variant}`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = 'all 0.2s ease';
    setTimeout(() => el.remove(), 220);
  }, 2600);
}

function navigate(route) {
  if (!NAV_ITEMS.some((n) => n.id === route)) route = 'home';
  ui.route = route;
  if (location.hash !== `#${route}`) {
    history.replaceState(null, '', `#${route}`);
  }
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderChrome() {
  const activeCount = state.orders.filter((o) => o.status !== 'Livrée').length;
  const pendingApt = state.appointments.filter((a) => a.status === 'À valider').length;

  const sideNav = document.getElementById('sidebar-nav');
  sideNav.innerHTML = NAV_ITEMS.map((item) => {
    let badge = '';
    if (item.id === 'orders' && activeCount > 0) badge = `<span class="nav-count">${activeCount}</span>`;
    if (item.id === 'agenda' && pendingApt > 0) badge = `<span class="nav-count">${pendingApt}</span>`;
    return `
      <button class="side-link ${ui.route === item.id ? 'active' : ''}" type="button" data-nav="${item.id}">
        <span class="side-link-left">${ICONS[item.icon]}<span>${item.label}</span></span>
        ${badge}
      </button>
    `;
  }).join('');

  const bottomNav = document.getElementById('bottom-nav');
  bottomNav.innerHTML = NAV_ITEMS.filter((n) => n.mobile).map((item) => `
    <button class="bnav-btn ${ui.route === item.id ? 'active' : ''}" type="button" data-nav="${item.id}">
      ${ICONS[item.icon]}
      <span>${item.label}</span>
    </button>
  `).join('');

  const currentNav = NAV_ITEMS.find((n) => n.id === ui.route);
  document.getElementById('topbar-page-title').textContent = currentNav?.label || 'Accueil';

  document.getElementById('btn-privacy-toggle').innerHTML = ui.privacy ? ICONS.eyeOff : ICONS.eye;
  document.getElementById('btn-install-topbar').innerHTML = ICONS.download;
  document.getElementById('btn-topbar-settings').innerHTML = ICONS.settings;
  document.getElementById('modal-close').innerHTML = ICONS.close;

  document.querySelectorAll('[data-icon]').forEach((el) => {
    el.innerHTML = ICONS[el.dataset.icon] || '';
  });

  const chip = document.getElementById('status-chip-sidebar');
  chip.classList.toggle('is-offline', !ui.online);
  chip.querySelector('.status-text').textContent = ui.online ? 'En ligne · Hors-ligne prêt' : 'Mode hors-ligne actif';
}

function render() {
  renderChrome();
  const root = document.getElementById('app-main');
  let html = '';
  switch (ui.route) {
    case 'home': html = renderHomeView(state, ui); break;
    case 'clients': html = renderClientsView(state, ui); break;
    case 'orders': html = renderOrdersView(state, ui); break;
    case 'payments': html = renderPaymentsView(state, ui); break;
    case 'agenda': html = renderAgendaView(state, ui); break;
    case 'catalog': html = renderCatalogView(state, ui); break;
    case 'portal': html = renderPortalView(state, ui); break;
    case 'settings': html = renderSettingsView(state, ui); break;
    default: html = renderHomeView(state, ui);
  }
  root.innerHTML = html;
  bindDynamicInputs();
}

function bindDynamicInputs() {
  const clientSearch = document.getElementById('client-search-input');
  if (clientSearch) {
    clientSearch.addEventListener('input', (e) => {
      ui.clientSearch = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const restored = document.getElementById('client-search-input');
      if (restored) {
        restored.focus();
        restored.setSelectionRange(pos, pos);
      }
    });
  }

  const waClientSelect = document.getElementById('wa-client-select');
  if (waClientSelect) {
    waClientSelect.addEventListener('change', (e) => {
      ui.waClientId = e.target.value;
      render();
    });
  }

  const waTextarea = document.getElementById('wa-custom-textarea');
  if (waTextarea) {
    waTextarea.addEventListener('input', (e) => {
      const bubble = document.getElementById('wa-preview-text');
      if (bubble) {
        bubble.innerHTML = `${esc(e.target.value)}<div class="wa-stamp">Prêt à envoyer ✓✓</div>`;
      }
    });
  }

  const portalOrderSelect = document.getElementById('portal-order-select');
  if (portalOrderSelect) {
    portalOrderSelect.addEventListener('change', (e) => {
      ui.portalOrderId = e.target.value;
      render();
    });
  }

  const bookingForm = document.getElementById('portal-booking-form');
  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(bookingForm);
      const apt = {
        id: uid('apt'),
        date: String(fd.get('date') || offsetISO(2)),
        time: ui.bookingSlot || '15:00',
        type: 'Prise de mesures',
        clientName: String(fd.get('name') || '').trim(),
        phone: String(fd.get('phone') || '').trim(),
        note: `${ui.bookingAudience} · ${fd.get('model') || 'Modèle personnalisé'}${fd.get('note') ? ' — ' + fd.get('note') : ''}`,
        status: 'À valider'
      };
      state.appointments.push(apt);
      saveState(state);
      toast('Demande envoyée ! Retrouvez-la dans l’Agenda à valider.', 'success');
      ui.agendaDay = apt.date;
      navigate('agenda');
    });
  }

  const settingsForm = document.getElementById('settings-form');
  if (settingsForm) {
    settingsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(settingsForm);
      state.atelier.name = String(fd.get('name') || 'Atelier FIL D\'OR').trim();
      state.atelier.owner = String(fd.get('owner') || '').trim();
      state.atelier.city = String(fd.get('city') || '').trim();
      state.atelier.phone = String(fd.get('phone') || '').trim();
      state.atelier.defaultDepositPct = Number(fd.get('defaultDepositPct')) || 50;
      saveState(state);
      toast('Paramètres de l’atelier enregistrés.', 'success');
      render();
    });
  }

  const importInput = document.getElementById('import-json-input');
  if (importInput) {
    importInput.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        if (!data.clients || !data.orders) throw new Error('Format invalide');
        Object.keys(state).forEach((k) => delete state[k]);
        Object.assign(state, data);
        saveState(state);
        ui.selectedClientId = state.clients[0]?.id || null;
        toast('Sauvegarde importée avec succès !', 'success');
        render();
      } catch {
        toast('Fichier JSON invalide.', 'warn');
      }
    });
  }
}

/* Modal Helpers */
function openModal(title, bodyHtml, onMount) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = bodyHtml;
  document.getElementById('modal-backdrop').hidden = false;
  document.body.style.overflow = 'hidden';
  if (onMount) onMount(document.getElementById('modal-body'));
}

function closeModal() {
  document.getElementById('modal-backdrop').hidden = true;
  document.body.style.overflow = '';
}

function openNewClientModal() {
  openModal('Nouvelle fiche client', `
    <form id="new-client-form" class="form-grid">
      <div class="form-grid cols-2">
        <div class="field">
          <label for="nc-name">Nom &amp; prénom *</label>
          <input class="input" id="nc-name" name="name" placeholder="Ex : Salimatou Koné" required />
        </div>
        <div class="field">
          <label for="nc-audience">Type de tenue *</label>
          <select class="select" id="nc-audience" name="audience">
            <option value="Femme">Femme</option>
            <option value="Homme">Homme</option>
            <option value="Enfant">Enfant</option>
          </select>
        </div>
      </div>
      <div class="form-grid cols-2">
        <div class="field">
          <label for="nc-phone">Numéro WhatsApp *</label>
          <input class="input" id="nc-phone" name="phone" placeholder="+225 07 __ __ __ __" required />
        </div>
        <div class="field">
          <label for="nc-district">Quartier</label>
          <input class="input" id="nc-district" name="district" placeholder="Ex : Cocody Angré" />
        </div>
      </div>
      <div class="field">
        <label for="nc-tag">Statut</label>
        <select class="select" id="nc-tag" name="tag">
          <option value="Nouvelle">Nouvelle</option>
          <option value="Régulière">Régulière</option>
          <option value="VIP">VIP</option>
        </select>
      </div>
      <div class="field">
        <label for="nc-notes">Notes (style préféré, contact parent...)</label>
        <textarea class="textarea" id="nc-notes" name="notes" placeholder="Ex : Coupe ajustée, doublure légère..."></textarea>
      </div>
      <button class="btn btn-primary btn-block" type="submit">${ICONS.check} Créer la fiche client</button>
    </form>
  `, (root) => {
    root.querySelector('#new-client-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const client = {
        id: uid('cli'),
        name: String(fd.get('name')).trim(),
        audience: String(fd.get('audience')),
        phone: String(fd.get('phone')).trim(),
        district: String(fd.get('district') || '').trim(),
        tag: String(fd.get('tag') || 'Nouvelle'),
        notes: String(fd.get('notes') || '').trim(),
        measurements: {},
        history: []
      };
      state.clients.unshift(client);
      saveState(state);
      ui.selectedClientId = client.id;
      ui.clientFilter = 'Tous';
      closeModal();
      toast(`Fiche de ${client.name} créée !`, 'success');
      navigate('clients');
    });
  });
}

function openEditMeasurementsModal(clientId) {
  const client = getClientById(state, clientId);
  if (!client) return;
  const fields = MEASUREMENT_FIELDS[client.audience] || MEASUREMENT_FIELDS.Femme;

  openModal(`Mesures — ${client.name}`, `
    <form id="edit-m-form" class="form-grid">
      <div class="small muted">Univers : <strong>${esc(client.audience)}</strong> · Les valeurs précédentes seront sauvegardées automatiquement dans l’historique.</div>
      <div class="form-grid cols-2">
        ${fields.map((f) => `
          <div class="field">
            <label for="m-${f.key}">${esc(f.label)} (cm)</label>
            <input class="input" id="m-${f.key}" name="${f.key}" inputmode="decimal" value="${esc(client.measurements[f.key] || '')}" placeholder="Ex : 94" />
          </div>
        `).join('')}
      </div>
      <div class="field">
        <label for="m-note">Note de mise à jour</label>
        <input class="input" id="m-note" name="note" placeholder="Ex : Prise de mesures avant cérémonie" />
      </div>
      <button class="btn btn-primary btn-block" type="submit">${ICONS.check} Enregistrer les mesures</button>
    </form>
  `, (root) => {
    root.querySelector('#edit-m-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const updated = {};
      fields.forEach((f) => {
        const val = String(fd.get(f.key) || '').trim();
        if (val) updated[f.key] = val;
      });
      client.measurements = { ...client.measurements, ...updated };
      client.history = client.history || [];
      client.history.unshift({
        date: todayISO(),
        note: String(fd.get('note') || 'Mise à jour des mesures').trim(),
        values: { ...updated }
      });
      saveState(state);
      closeModal();
      toast('Mesures sauvegardées et historisées.', 'success');
      render();
    });
  });
}

function openNewOrderModal(preset = {}) {
  const preClient = preset.clientId ? getClientById(state, preset.clientId) : state.clients[0];
  const preAud = preset.audience || preClient?.audience || 'Femme';
  const defaultImg = preset.image || (preAud === 'Homme' ? './images/homme-bazin.jpg' : preAud === 'Enfant' ? './images/enfant-ceremonie.jpg' : './images/femme-wax.jpg');

  openModal('Nouvelle commande', `
    <form id="new-order-form" class="form-grid">
      <div class="form-grid cols-2">
        <div class="field">
          <label for="no-client">Client(e) *</label>
          <select class="select" id="no-client" name="clientId" required>
            ${state.clients.map((c) => `<option value="${c.id}" ${c.id === preClient?.id ? 'selected' : ''}>${esc(c.name)} (${esc(c.audience)})</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="no-audience">Type de tenue *</label>
          <select class="select" id="no-audience" name="audience">
            <option value="Femme" ${preAud === 'Femme' ? 'selected' : ''}>Femme</option>
            <option value="Homme" ${preAud === 'Homme' ? 'selected' : ''}>Homme</option>
            <option value="Enfant" ${preAud === 'Enfant' ? 'selected' : ''}>Enfant</option>
          </select>
        </div>
      </div>

      <div class="field">
        <label for="no-title">Modèle / description de la tenue *</label>
        <input class="input" id="no-title" name="title" value="${esc(preset.title || '')}" placeholder="Ex : Robe longue wax, Costume Bazin, Tenue baptême" required />
      </div>

      <div class="form-grid cols-2">
        <div class="field">
          <label for="no-fabric">Tissu</label>
          <input class="input" id="no-fabric" name="fabric" value="${esc(preset.fabric || '')}" placeholder="Ex : Pagne wax fourni" />
        </div>
        <div class="field">
          <label for="no-image">Photo de référence</label>
          <select class="select" id="no-image" name="image">
            <option value="./images/femme-wax.jpg" ${defaultImg === './images/femme-wax.jpg' ? 'selected' : ''}>Femme — Robe wax</option>
            <option value="./images/femme-dentelle.jpg" ${defaultImg === './images/femme-dentelle.jpg' ? 'selected' : ''}>Femme — Dentelle champagne</option>
            <option value="./images/homme-bazin.jpg" ${defaultImg === './images/homme-bazin.jpg' ? 'selected' : ''}>Homme — Bazin émeraude</option>
            <option value="./images/enfant-ceremonie.jpg" ${defaultImg === './images/enfant-ceremonie.jpg' ? 'selected' : ''}>Enfant — Cérémonie wax</option>
            <option value="./images/tissus.jpg" ${defaultImg === './images/tissus.jpg' ? 'selected' : ''}>Assortiment tissus</option>
          </select>
        </div>
      </div>

      <div class="form-grid cols-2">
        <div class="field">
          <label for="no-fitting">Date d’essayage</label>
          <input class="input" id="no-fitting" name="fittingDate" type="date" value="${offsetISO(3)}" />
        </div>
        <div class="field">
          <label for="no-due">Date de livraison *</label>
          <input class="input" id="no-due" name="dueDate" type="date" value="${offsetISO(preset.days || 6)}" required />
        </div>
      </div>

      <div class="form-grid cols-3">
        <div class="field">
          <label for="no-total">Prix total (FCFA) *</label>
          <input class="input" id="no-total" name="totalAmount" type="number" min="0" step="500" value="${preset.price || 45000}" required />
        </div>
        <div class="field">
          <label for="no-deposit">Acompte initial</label>
          <input class="input" id="no-deposit" name="deposit" type="number" min="0" step="500" value="${Math.round((preset.price || 45000) * (state.atelier.defaultDepositPct || 50) / 100)}" />
        </div>
        <div class="field">
          <label for="no-method">Paiement</label>
          <select class="select" id="no-method" name="method">
            ${PAYMENT_METHODS.map((m) => `<option value="${m}">${m}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="field">
        <label for="no-notes">Consignes couture</label>
        <textarea class="textarea" id="no-notes" name="notes" placeholder="Ex : Doublure coton, col officier, fermeture invisible..."></textarea>
      </div>

      <button class="btn btn-primary btn-block" type="submit">${ICONS.check} Créer la commande</button>
    </form>
  `, (root) => {
    root.querySelector('#new-order-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const client = getClientById(state, String(fd.get('clientId')));
      const code = `CMD-${state.nextOrderNum++}`;
      const order = {
        id: uid('ord'),
        code,
        clientId: String(fd.get('clientId')),
        audience: String(fd.get('audience')),
        title: String(fd.get('title')).trim(),
        fabric: String(fd.get('fabric') || 'Tissu atelier').trim(),
        image: String(fd.get('image')),
        status: 'Reçue',
        totalAmount: Number(fd.get('totalAmount')) || 0,
        fittingDate: String(fd.get('fittingDate') || offsetISO(3)),
        dueDate: String(fd.get('dueDate') || offsetISO(6)),
        notes: String(fd.get('notes') || '').trim(),
        snapshot: { ...(client?.measurements || {}) },
        trackingToken: `fld-${code.toLowerCase()}`
      };
      state.orders.unshift(order);

      const deposit = Number(fd.get('deposit')) || 0;
      if (deposit > 0) {
        state.payments.push({
          id: uid('pay'),
          orderId: order.id,
          amount: deposit,
          method: String(fd.get('method') || 'Wave'),
          date: todayISO(),
          reference: `Acompte #${code}`,
          receiptCode: `R-0${state.nextReceiptNum++}`
        });
      }
      saveState(state);
      closeModal();
      toast(`Commande #${code} créée avec copie figée des mesures !`, 'success');
      navigate('orders');
    });
  });
}

function openOrderDetailModal(orderId) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return;
  const client = getClientById(state, order.clientId);
  const paid = getPaidForOrder(state, order.id);
  const left = Math.max(0, order.totalAmount - paid);

  openModal(`Commande #${order.code}`, `
    <div class="order-head mb-16">
      <img src="${esc(order.image)}" alt="${esc(order.title)}" style="width:92px;height:120px;border-radius:14px;object-fit:cover;" />
      <div style="flex:1;">
        <div class="flex-wrap">
          <span class="badge ${audienceBadgeClass(order.audience)}">${esc(order.audience)}</span>
          <span class="badge badge-dark">${esc(order.status)}</span>
        </div>
        <h3 style="margin:6px 0 4px;font-size:19px;">${esc(order.title)}</h3>
        <div class="small muted">Client(e) : <strong>${esc(client?.name || 'Client')}</strong></div>
        <div class="small muted">Tissu : ${esc(order.fabric)}</div>
        <div class="tiny muted mt-8">Essayage : ${formatDateShort(order.fittingDate)} · Livraison : <strong>${formatDateShort(order.dueDate)}</strong></div>
      </div>
    </div>

    ${order.notes ? `<p class="small" style="background:var(--bg-cream);padding:10px 12px;border-radius:10px;border:1px solid var(--border);">${esc(order.notes)}</p>` : ''}

    <div class="divider"></div>
    <div class="row-between small" style="margin-bottom:4px;"><span class="muted">Total</span><strong>${formatFCFA(order.totalAmount)}</strong></div>
    <div class="row-between small" style="margin-bottom:4px;"><span class="muted">Payé</span><strong class="text-emerald">${formatFCFA(paid)}</strong></div>
    <div class="row-between" style="font-size:15px;"><strong>Reste à payer</strong><strong class="${left > 0 ? 'text-terra' : 'text-emerald'}">${formatFCFA(left)}</strong></div>

    ${order.snapshot && Object.keys(order.snapshot).length ? `
      <div class="divider"></div>
      <div class="small fw-800 mb-12">Mesures figées pour cette coupe (cm)</div>
      <div class="measure-grid">
        ${Object.entries(order.snapshot).map(([k, v]) => `
          <div class="measure-cell"><span class="measure-label">${esc(k)}</span><span class="measure-value" style="font-size:15px;">${esc(v)}<small>cm</small></span></div>
        `).join('')}
      </div>
    ` : ''}

    <div class="divider"></div>
    <div class="flex-wrap">
      <button class="btn btn-wa btn-sm" style="flex:1;" type="button" data-action="wa-order" data-id="${order.id}">${ICONS.wa} WhatsApp</button>
      <button class="btn btn-secondary btn-sm" style="flex:1;" type="button" data-action="print-order" data-id="${order.id}">${ICONS.printer} Imprimer reçu</button>
      <button class="btn btn-primary btn-sm" style="flex:1;" type="button" data-action="open-add-payment" data-order-id="${order.id}">${ICONS.wallet} Paiement</button>
    </div>
  `);
}

function openAddPaymentModal(orderId = '') {
  const candidates = state.orders.filter((o) => o.totalAmount - getPaidForOrder(state, o.id) > 0);
  const pool = candidates.length ? candidates : state.orders;
  const chosen = pool.find((o) => o.id === orderId) || pool[0];
  const defaultLeft = chosen ? Math.max(0, chosen.totalAmount - getPaidForOrder(state, chosen.id)) : 0;

  openModal('Enregistrer un paiement', `
    <form id="add-pay-form" class="form-grid">
      <div class="field">
        <label for="ap-order">Commande concernée *</label>
        <select class="select" id="ap-order" name="orderId" required>
          ${state.orders.map((o) => {
            const cl = getClientById(state, o.clientId);
            const left = Math.max(0, o.totalAmount - getPaidForOrder(state, o.id));
            return `<option value="${o.id}" ${o.id === chosen?.id ? 'selected' : ''}>#${esc(o.code)} — ${esc(cl?.name || '')} (Reste : ${formatFCFA(left)})</option>`;
          }).join('')}
        </select>
      </div>
      <div class="form-grid cols-2">
        <div class="field">
          <label for="ap-amount">Montant reçu (FCFA) *</label>
          <input class="input" id="ap-amount" name="amount" type="number" min="500" step="500" value="${defaultLeft || 15000}" required />
        </div>
        <div class="field">
          <label for="ap-method">Moyen de paiement *</label>
          <select class="select" id="ap-method" name="method">
            ${PAYMENT_METHODS.map((m) => `<option value="${m}">${m}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-grid cols-2">
        <div class="field">
          <label for="ap-date">Date</label>
          <input class="input" id="ap-date" name="date" type="date" value="${todayISO()}" />
        </div>
        <div class="field">
          <label for="ap-ref">Référence (optionnel)</label>
          <input class="input" id="ap-ref" name="reference" placeholder="Ex : WV-91204" />
        </div>
      </div>
      <button class="btn btn-emerald btn-block" type="submit">${ICONS.check} Valider le paiement</button>
    </form>
  `, (root) => {
    root.querySelector('#ap-order').addEventListener('change', (e) => {
      const ord = state.orders.find((o) => o.id === e.target.value);
      if (ord) {
        const left = Math.max(0, ord.totalAmount - getPaidForOrder(state, ord.id));
        root.querySelector('#ap-amount').value = left || 10000;
      }
    });
    root.querySelector('#add-pay-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const pay = {
        id: uid('pay'),
        orderId: String(fd.get('orderId')),
        amount: Number(fd.get('amount')) || 0,
        method: String(fd.get('method') || 'Wave'),
        date: String(fd.get('date') || todayISO()),
        reference: String(fd.get('reference') || 'Caisse FIL D\'OR').trim(),
        receiptCode: `R-0${state.nextReceiptNum++}`
      };
      state.payments.push(pay);
      saveState(state);
      closeModal();
      toast(`Paiement de ${formatFCFA(pay.amount)} (${pay.method}) enregistré !`, 'success');
      render();
    });
  });
}

function openNewAptModal() {
  openModal('Nouveau rendez-vous', `
    <form id="new-apt-form" class="form-grid">
      <div class="form-grid cols-2">
        <div class="field">
          <label for="apt-client">Client(e) *</label>
          <input class="input" id="apt-client" name="clientName" list="clients-datalist" placeholder="Choisir ou saisir un nom" required />
          <datalist id="clients-datalist">
            ${state.clients.map((c) => `<option value="${esc(c.name)}"></option>`).join('')}
          </datalist>
        </div>
        <div class="field">
          <label for="apt-phone">Numéro WhatsApp</label>
          <input class="input" id="apt-phone" name="phone" placeholder="+225 07 __ __ __ __" />
        </div>
      </div>
      <div class="form-grid cols-3">
        <div class="field">
          <label for="apt-type">Motif</label>
          <select class="select" id="apt-type" name="type">
            <option value="Essayage">Essayage</option>
            <option value="Livraison">Livraison</option>
            <option value="Prise de mesures">Prise de mesures</option>
          </select>
        </div>
        <div class="field">
          <label for="apt-date">Date *</label>
          <input class="input" id="apt-date" name="date" type="date" value="${ui.agendaDay || todayISO()}" required />
        </div>
        <div class="field">
          <label for="apt-time">Heure *</label>
          <input class="input" id="apt-time" name="time" type="time" value="15:00" required />
        </div>
      </div>
      <div class="field">
        <label for="apt-note">Note / Commande</label>
        <input class="input" id="apt-note" name="note" placeholder="Ex : Essayage tenue Homme Bazin" />
      </div>
      <button class="btn btn-primary btn-block" type="submit">${ICONS.check} Ajouter à l’agenda</button>
    </form>
  `, (root) => {
    root.querySelector('#new-apt-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const name = String(fd.get('clientName')).trim();
      const matched = state.clients.find((c) => c.name.toLowerCase() === name.toLowerCase());
      const apt = {
        id: uid('apt'),
        clientName: name,
        phone: String(fd.get('phone') || matched?.phone || '').trim(),
        type: String(fd.get('type')),
        date: String(fd.get('date')),
        time: String(fd.get('time')),
        note: String(fd.get('note') || '').trim(),
        status: 'Confirmé'
      };
      state.appointments.push(apt);
      saveState(state);
      ui.agendaDay = apt.date;
      closeModal();
      toast('Rendez-vous ajouté à l’agenda !', 'success');
      navigate('agenda');
    });
  });
}

function openNewCatalogModal() {
  const isFabric = ui.catalogKind === 'fabric';
  openModal(isFabric ? 'Ajouter un tissu' : 'Ajouter un modèle', `
    <form id="new-cat-form" class="form-grid">
      <div class="form-grid cols-2">
        <div class="field">
          <label for="cat-title">Titre *</label>
          <input class="input" id="cat-title" name="title" placeholder="${isFabric ? 'Ex : Wax Super Indigo' : 'Ex : Robe cocktail terracotta'}" required />
        </div>
        <div class="field">
          <label for="cat-audience">Univers *</label>
          <select class="select" id="cat-audience" name="audience">
            <option value="Femme">Femme</option>
            <option value="Homme">Homme</option>
            <option value="Enfant">Enfant</option>
          </select>
        </div>
      </div>
      <div class="form-grid cols-3">
        <div class="field">
          <label for="cat-category">Matière / Style</label>
          <input class="input" id="cat-category" name="category" placeholder="Wax, Bazin, Dentelle" value="Wax" />
        </div>
        <div class="field">
          <label for="cat-price">Prix (FCFA) *</label>
          <input class="input" id="cat-price" name="price" type="number" min="0" step="500" value="${isFabric ? 8500 : 45000}" required />
        </div>
        <div class="field">
          <label for="cat-extra">${isFabric ? 'Stock dispo' : 'Délai (jours)'}</label>
          <input class="input" id="cat-extra" name="extra" type="number" min="1" value="${isFabric ? 5 : 5}" />
        </div>
      </div>
      <div class="field">
        <label for="cat-file">Photo (compressée automatiquement &lt; 300 Ko)</label>
        <input class="input" id="cat-file" type="file" accept="image/*" />
      </div>
      <div class="field">
        <label for="cat-desc">Description</label>
        <textarea class="textarea" id="cat-desc" name="description" placeholder="Détails de la coupe, tissu ou finition..."></textarea>
      </div>
      <button class="btn btn-primary btn-block" type="submit">${ICONS.check} Publier dans le catalogue</button>
    </form>
  `, (root) => {
    root.querySelector('#new-cat-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const aud = String(fd.get('audience'));
      let imgSrc = isFabric ? './images/tissus.jpg' : (aud === 'Homme' ? './images/homme-bazin.jpg' : aud === 'Enfant' ? './images/enfant-ceremonie.jpg' : './images/femme-wax.jpg');
      const file = root.querySelector('#cat-file').files?.[0];
      if (file) {
        try {
          imgSrc = await compressImageFile(file);
        } catch {
          toast('Image par défaut utilisée.', 'warn');
        }
      }
      const item = {
        id: uid(isFabric ? 'fab' : 'cat'),
        kind: isFabric ? 'fabric' : 'model',
        audience: aud,
        title: String(fd.get('title')).trim(),
        category: String(fd.get('category') || 'Wax').trim(),
        price: Number(fd.get('price')) || 0,
        days: isFabric ? undefined : (Number(fd.get('extra')) || 5),
        stock: isFabric ? (Number(fd.get('extra')) || 1) : undefined,
        unit: isFabric ? 'pagne' : undefined,
        image: imgSrc,
        description: String(fd.get('description') || '').trim(),
        isPublic: true
      };
      state.catalog.unshift(item);
      saveState(state);
      closeModal();
      toast(`Ajouté au catalogue (${aud}) !`, 'success');
      render();
    });
  });
}

function openCatalogDetailModal(id) {
  const it = state.catalog.find((c) => c.id === id);
  if (!it) return;
  openModal(it.title, `
    <img src="${esc(it.image)}" alt="${esc(it.title)}" style="width:100%;max-height:360px;object-fit:cover;border-radius:14px;margin-bottom:14px;" />
    <div class="flex-wrap mb-12">
      <span class="badge ${audienceBadgeClass(it.audience)}">${esc(it.audience)}</span>
      <span class="badge badge-neutral">${esc(it.category)}</span>
      <strong class="text-terra" style="margin-left:auto;font-size:18px;">${formatFCFA(it.price)}${it.kind === 'fabric' ? ` / ${esc(it.unit)}` : ''}</strong>
    </div>
    <p class="small muted">${esc(it.description || 'Création sur-mesure réalisée dans notre atelier.')}</p>
    <div class="flex-wrap mt-16">
      <button class="btn btn-primary" style="flex:1;" type="button" data-action="order-from-catalog" data-id="${it.id}">Commander ce modèle</button>
      <button class="btn btn-wa" type="button" data-action="share-catalog" data-id="${it.id}">${ICONS.wa} Partager</button>
    </div>
  `);
}

function printReceiptForOrder(order, payment = null) {
  const client = getClientById(state, order.clientId);
  const paid = getPaidForOrder(state, order.id);
  const left = Math.max(0, order.totalAmount - paid);
  const el = document.getElementById('print-receipt');
  el.innerHTML = `
    <div class="receipt-box">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #1E1B18;padding-bottom:12px;margin-bottom:16px;">
        <div>
          <h1 style="margin:0;font-family:Georgia,serif;font-size:28px;">${esc(state.atelier.name)}</h1>
          <div style="font-size:12px;color:#555;">${esc(state.atelier.city)} · ${esc(state.atelier.phone)}</div>
        </div>
        <div style="text-align:right;font-size:12px;">
          <strong>REÇU ${esc(payment?.receiptCode || '#' + order.code)}</strong><br/>
          Date : ${formatDateShort(payment?.date || todayISO())}
        </div>
      </div>
      <p style="font-size:13px;margin:0 0 12px;">
        <strong>Client(e) :</strong> ${esc(client?.name || 'Client')} (${esc(order.audience)})<br/>
        <strong>Commande :</strong> #${esc(order.code)} — ${esc(order.title)}<br/>
        <strong>Tissu :</strong> ${esc(order.fabric)}<br/>
        <strong>Livraison prévue :</strong> ${formatDateShort(order.dueDate)}
      </p>
      <table style="width:100%;border-collapse:collapse;font-size:13px;margin:16px 0;">
        <tr style="border-bottom:1px solid #ddd;"><td style="padding:8px 0;">Prix total convenu</td><td style="text-align:right;font-weight:700;">${formatFCFA(order.totalAmount)}</td></tr>
        ${payment ? `<tr style="border-bottom:1px solid #ddd;"><td style="padding:8px 0;">Paiement reçu (${esc(payment.method)})</td><td style="text-align:right;font-weight:700;">${formatFCFA(payment.amount)}</td></tr>` : ''}
        <tr style="border-bottom:1px solid #ddd;"><td style="padding:8px 0;">Total cumulé payé</td><td style="text-align:right;font-weight:700;">${formatFCFA(paid)}</td></tr>
        <tr><td style="padding:10px 0;font-size:15px;"><strong>Reste à payer</strong></td><td style="text-align:right;font-size:15px;"><strong>${formatFCFA(left)}</strong></td></tr>
      </table>
      <p style="font-size:11px;color:#666;margin-top:20px;text-align:center;">Merci pour votre confiance — ${esc(state.atelier.name)}</p>
    </div>
  `;
  window.print();
}

function handleInstallPWA() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    deferredInstallPrompt.userChoice.then((choice) => {
      if (choice.outcome === 'accepted') toast('FIL D\'OR est en cours d’installation !', 'success');
      deferredInstallPrompt = null;
    });
    return;
  }
  openModal('Installer FIL D\'OR', `
    <div class="list-stack" style="gap:14px;">
      <div class="surface-tight" style="background:var(--bg-cream);border:1px solid var(--border);border-radius:12px;">
        <strong>Sur téléphone Android (Chrome)</strong>
        <p class="small muted" style="margin:4px 0 0;">Ouvrez le menu <strong>⋮</strong> en haut à droite puis appuyez sur <strong>« Installer l’application »</strong> ou <strong>« Ajouter à l’écran d’accueil »</strong>.</p>
      </div>
      <div class="surface-tight" style="background:var(--bg-cream);border:1px solid var(--border);border-radius:12px;">
        <strong>Sur iPhone / iPad (Safari)</strong>
        <p class="small muted" style="margin:4px 0 0;">Touchez l’icône <strong>Partager</strong> en bas puis sélectionnez <strong>« Sur l’écran d’accueil »</strong>.</p>
      </div>
      <div class="surface-tight" style="background:var(--bg-cream);border:1px solid var(--border);border-radius:12px;">
        <strong>Sur ordinateur (Chrome / Edge)</strong>
        <p class="small muted" style="margin:4px 0 0;">Cliquez sur l’icône d’installation située à droite de la barre d’adresse pour lancer FIL D'OR dans sa propre fenêtre.</p>
      </div>
    </div>
  `);
}

/* Global Event Delegation */
document.addEventListener('click', (e) => {
  const navEl = e.target.closest('[data-nav]');
  if (navEl) {
    e.preventDefault();
    closeModal();
    navigate(navEl.dataset.nav);
    return;
  }

  const actEl = e.target.closest('[data-action]');
  if (!actEl) return;
  const action = actEl.dataset.action;

  switch (action) {
    case 'open-new-order':
      openNewOrderModal({ clientId: actEl.dataset.clientId });
      break;
    case 'open-new-client':
      openNewClientModal();
      break;
    case 'open-edit-measurements':
      openEditMeasurementsModal(actEl.dataset.id);
      break;
    case 'open-order-detail':
      openOrderDetailModal(actEl.dataset.id);
      break;
    case 'open-add-payment':
      closeModal();
      openAddPaymentModal(actEl.dataset.orderId);
      break;
    case 'open-new-apt':
      openNewAptModal();
      break;
    case 'open-new-catalog':
      openNewCatalogModal();
      break;
    case 'open-catalog-detail':
      openCatalogDetailModal(actEl.dataset.id);
      break;
    case 'order-from-catalog': {
      const it = state.catalog.find((c) => c.id === actEl.dataset.id);
      closeModal();
      if (it) openNewOrderModal({ audience: it.audience, title: it.title, price: it.kind === 'model' ? it.price : 45000, image: it.image, fabric: it.kind === 'fabric' ? it.title : '', days: it.days });
      break;
    }
    case 'filter-catalog-audience':
      ui.catalogKind = 'model';
      ui.catalogAudience = actEl.dataset.audience;
      navigate('catalog');
      break;
    case 'set-client-filter':
      ui.clientFilter = actEl.dataset.value;
      render();
      break;
    case 'select-client':
      ui.selectedClientId = actEl.dataset.id;
      render();
      break;
    case 'set-order-status':
      ui.orderStatus = actEl.dataset.value;
      render();
      break;
    case 'set-order-audience':
      ui.orderAudience = actEl.dataset.value;
      render();
      break;
    case 'set-step': {
      const ord = state.orders.find((o) => o.id === actEl.dataset.id);
      if (!ord) break;
      ord.status = actEl.dataset.step;
      saveState(state);
      toast(`#${ord.code} passée à : ${ord.status}`, 'success');
      render();
      break;
    }
    case 'deliver-order': {
      const ord = state.orders.find((o) => o.id === actEl.dataset.id);
      if (!ord) break;
      const left = Math.max(0, ord.totalAmount - getPaidForOrder(state, ord.id));
      if (left > 0) {
        openModal('Solde encore dû', `
          <p>Il reste <strong>${formatFCFA(left)}</strong> à encaisser sur la commande <strong>#${esc(ord.code)}</strong>.</p>
          <p class="small muted">Souhaitez-vous enregistrer le paiement maintenant ou marquer la tenue comme livrée à crédit ?</p>
          <div class="flex-wrap mt-16">
            <button class="btn btn-emerald" style="flex:1;" type="button" data-action="open-add-payment" data-order-id="${ord.id}">Encaisser ${formatFCFA(left)}</button>
            <button class="btn btn-dark" style="flex:1;" type="button" data-action="confirm-deliver" data-id="${ord.id}">Livrer à crédit</button>
          </div>
        `);
      } else {
        ord.status = 'Livrée';
        saveState(state);
        toast(`#${ord.code} marquée comme Livrée !`, 'success');
        render();
      }
      break;
    }
    case 'confirm-deliver': {
      const ord = state.orders.find((o) => o.id === actEl.dataset.id);
      if (ord) {
        ord.status = 'Livrée';
        saveState(state);
        closeModal();
        toast(`#${ord.code} livrée (solde suivi dans Caisse).`, 'warn');
        render();
      }
      break;
    }
    case 'set-payment-tab':
      ui.paymentTab = actEl.dataset.value;
      render();
      break;
    case 'set-agenda-day':
      ui.agendaDay = actEl.dataset.value;
      render();
      break;
    case 'approve-apt': {
      const a = state.appointments.find((x) => x.id === actEl.dataset.id);
      if (a) {
        a.status = 'Confirmé';
        saveState(state);
        toast(`Rendez-vous de ${a.clientName} validé !`, 'success');
        render();
      }
      break;
    }
    case 'delete-apt':
      state.appointments = state.appointments.filter((x) => x.id !== actEl.dataset.id);
      saveState(state);
      toast('Demande supprimée.');
      render();
      break;
    case 'set-wa-tpl':
      ui.waTemplate = actEl.dataset.value;
      render();
      break;
    case 'send-wa-studio': {
      const cl = getClientById(state, ui.waClientId) || state.clients[0];
      const msg = document.getElementById('wa-custom-textarea')?.value || '';
      window.open(buildWhatsAppUrl(cl?.phone || state.atelier.phone, msg), '_blank', 'noopener');
      toast('Ouverture de WhatsApp...');
      break;
    }
    case 'copy-wa-studio': {
      const msg = document.getElementById('wa-custom-textarea')?.value || '';
      navigator.clipboard?.writeText(msg).then(() => toast('Message copié !', 'success')).catch(() => toast('Copie manuelle nécessaire.', 'warn'));
      break;
    }
    case 'wa-client': {
      const cl = getClientById(state, actEl.dataset.id);
      if (!cl) break;
      ui.waClientId = cl.id;
      navigate('agenda');
      break;
    }
    case 'wa-order': {
      const ord = state.orders.find((o) => o.id === actEl.dataset.id);
      const cl = ord ? getClientById(state, ord.clientId) : null;
      if (!ord || !cl) break;
      ui.waClientId = cl.id;
      ui.waTemplate = ord.status === 'Prête' ? 'prete' : 'essayage';
      closeModal();
      navigate('agenda');
      break;
    }
    case 'wa-apt': {
      const a = state.appointments.find((x) => x.id === actEl.dataset.id);
      if (!a) break;
      const msg = `Bonjour ${a.clientName}, rappel de votre rendez-vous (${a.type}) le ${formatDateShort(a.date)} à ${a.time} à l'${state.atelier.name}. À très vite !`;
      window.open(buildWhatsAppUrl(a.phone || state.atelier.phone, msg), '_blank', 'noopener');
      break;
    }
    case 'wa-receipt': {
      const p = state.payments.find((x) => x.id === actEl.dataset.id);
      const ord = p ? state.orders.find((o) => o.id === p.orderId) : null;
      const cl = ord ? getClientById(state, ord.clientId) : null;
      if (!p || !ord || !cl) break;
      const left = Math.max(0, ord.totalAmount - getPaidForOrder(state, ord.id));
      const msg = `Reçu ${state.atelier.name} #${p.receiptCode}\nCommande : #${ord.code} — ${ord.title}\nMontant reçu : ${formatFCFA(p.amount)} (${p.method})\nReste à payer : ${formatFCFA(left)}\nMerci pour votre confiance !`;
      window.open(buildWhatsAppUrl(cl.phone, msg), '_blank', 'noopener');
      break;
    }
    case 'wa-reminder-balance': {
      const ord = state.orders.find((o) => o.id === actEl.dataset.orderId);
      const cl = ord ? getClientById(state, ord.clientId) : null;
      if (!ord || !cl) break;
      ui.waClientId = cl.id;
      ui.waTemplate = 'solde';
      navigate('agenda');
      break;
    }
    case 'wa-atelier': {
      const ord = state.orders.find((o) => o.id === actEl.dataset.id);
      const msg = `Bonjour ${state.atelier.name}, j'écris au sujet de ma commande #${ord?.code || ''}.`;
      window.open(buildWhatsAppUrl(state.atelier.phone, msg), '_blank', 'noopener');
      break;
    }
    case 'share-catalog': {
      const it = state.catalog.find((c) => c.id === actEl.dataset.id);
      if (!it) break;
      const msg = `${it.title} (${it.audience}) — ${formatFCFA(it.price)}${it.kind === 'fabric' ? ' / ' + it.unit : ''}\n${it.description || ''}\nDisponible chez ${state.atelier.name} (${state.atelier.city}).`;
      window.open(buildWhatsAppUrl('', msg), '_blank', 'noopener');
      break;
    }
    case 'set-catalog-kind':
      ui.catalogKind = actEl.dataset.value;
      render();
      break;
    case 'set-catalog-audience':
      ui.catalogAudience = actEl.dataset.value;
      render();
      break;
    case 'set-portal-mode':
      ui.portalMode = actEl.dataset.value;
      render();
      break;
    case 'open-portal-order':
      ui.portalMode = 'track';
      ui.portalOrderId = actEl.dataset.id;
      navigate('portal');
      break;
    case 'portal-confirm-apt':
      toast('Présence confirmée pour l’essayage !', 'success');
      break;
    case 'set-booking-audience':
      ui.bookingAudience = actEl.dataset.value;
      render();
      break;
    case 'set-booking-slot':
      ui.bookingSlot = actEl.dataset.value;
      render();
      break;
    case 'print-order': {
      const ord = state.orders.find((o) => o.id === actEl.dataset.id);
      if (ord) printReceiptForOrder(ord);
      break;
    }
    case 'print-payment': {
      const p = state.payments.find((x) => x.id === actEl.dataset.id);
      const ord = p ? state.orders.find((o) => o.id === p.orderId) : null;
      if (ord) printReceiptForOrder(ord, p);
      break;
    }
    case 'install-pwa':
      handleInstallPWA();
      break;
    case 'export-json': {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `fil-dor-sauvegarde-${todayISO()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast('Sauvegarde JSON téléchargée !', 'success');
      break;
    }
    case 'reset-demo': {
      const fresh = getSeedData();
      Object.keys(state).forEach((k) => delete state[k]);
      Object.assign(state, fresh);
      saveState(state);
      ui.selectedClientId = state.clients[0]?.id || null;
      toast('Données de démonstration réinitialisées.', 'success');
      render();
      break;
    }
  }
});

/* Chrome buttons */
document.getElementById('btn-sidebar-new-order').addEventListener('click', () => openNewOrderModal());
document.getElementById('btn-install-sidebar').addEventListener('click', handleInstallPWA);
document.getElementById('btn-install-topbar').addEventListener('click', handleInstallPWA);
document.getElementById('btn-privacy-toggle').addEventListener('click', () => {
  ui.privacy = !ui.privacy;
  render();
  toast(ui.privacy ? 'Montants masqués (mode discret).' : 'Montants visibles.');
});
document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('modal-backdrop').addEventListener('click', (e) => {
  if (e.target.id === 'modal-backdrop') closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

window.addEventListener('hashchange', () => {
  const next = location.hash.replace('#', '') || 'home';
  if (next !== ui.route && NAV_ITEMS.some((n) => n.id === next)) {
    ui.route = next;
    render();
  }
});

window.addEventListener('online', () => { ui.online = true; renderChrome(); toast('Connexion rétablie.', 'success'); });
window.addEventListener('offline', () => { ui.online = false; renderChrome(); toast('Mode hors-ligne actif.', 'warn'); });

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

render();
