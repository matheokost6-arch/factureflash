// ============================================================
// FactureFlash — Mini-SaaS générateur de factures
// ============================================================

const STORAGE_KEY = 'factureflash_state';
const HISTORY_KEY = 'factureflash_history';
const LICENSE_KEY = 'factureflash_license';
const GUMROAD_URL = 'https://matheokost.gumroad.com/l/byfpax';

// Liste de clés de licence valides. En production, vérifier côté serveur via une Cloud Function gratuite.
// Pour le MVP : tu génères les clés manuellement quand tu reçois une notif de vente Gumroad, et tu les ajoutes ici puis tu repush.
// Format suggéré : FF-XXXX-XXXX-XXXX
const VALID_LICENSES = new Set([
  // 'FF-DEMO-1234-5678', // exemple
]);

const defaultState = {
  fromName: '', fromAddress: '', fromEmail: '', fromSiret: '',
  toName: '', toAddress: '', toEmail: '',
  invoiceNumber: 'F-' + new Date().getFullYear() + '-001',
  invoiceDate: new Date().toISOString().slice(0, 10),
  dueDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
  currency: 'EUR',
  taxRate: 20,
  discount: 0,
  notes: 'Paiement à 30 jours. Pénalités de retard : 3 fois le taux légal.',
  template: 'modern',
  accentColor: '#6366f1',
  logoUrl: '',
  items: [
    { desc: 'Prestation de service', qty: 1, price: 500 }
  ]
};

let state = loadState();
let isPro = checkLicense();

// ----------- Storage -----------
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...defaultState, ...JSON.parse(raw) } : { ...defaultState };
  } catch { return { ...defaultState }; }
}
function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
function checkLicense() {
  const key = localStorage.getItem(LICENSE_KEY);
  return !!key && VALID_LICENSES.has(key);
}

// ----------- Bindings -----------
function bindInputs() {
  document.querySelectorAll('[data-bind]').forEach(el => {
    const key = el.dataset.bind;
    if (state[key] !== undefined) el.value = state[key];
    el.addEventListener('input', () => {
      let value = el.value;
      if (el.type === 'number') value = parseFloat(value) || 0;

      // Garde-fou Pro
      if (el.hasAttribute('data-pro') || el.closest('[data-pro-section]')) {
        if (!isPro && key !== 'currency') {
          // Sur les champs Pro on bloque, mais on garde la valeur affichée
        }
      }
      if (el.tagName === 'SELECT') {
        const opt = el.options[el.selectedIndex];
        if (opt && opt.hasAttribute('data-pro') && !isPro) {
          if (confirm('Cette option est réservée à la version Pro (9,99€ une fois). Voulez-vous la débloquer maintenant ?')) {
            window.open(GUMROAD_URL, '_blank');
          }
          el.value = state[key];
          return;
        }
      }
      state[key] = value;
      saveState();
      render();
    });
  });
}

// ----------- Items -----------
function renderItems() {
  const list = document.getElementById('itemsList');
  list.innerHTML = '';
  state.items.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'item-row';
    row.innerHTML = `
      <input class="input" placeholder="Description" value="${escapeHtml(item.desc)}" data-idx="${idx}" data-field="desc" />
      <input class="input" type="number" min="0" step="0.01" value="${item.qty}" data-idx="${idx}" data-field="qty" />
      <input class="input" type="number" min="0" step="0.01" value="${item.price}" data-idx="${idx}" data-field="price" />
      <div class="text-right text-sm font-medium">${formatMoney(item.qty * item.price)}</div>
      <span class="item-remove" data-remove="${idx}">×</span>
    `;
    list.appendChild(row);
  });

  list.querySelectorAll('input[data-idx]').forEach(input => {
    input.addEventListener('input', e => {
      const idx = +e.target.dataset.idx;
      const field = e.target.dataset.field;
      const val = field === 'desc' ? e.target.value : (parseFloat(e.target.value) || 0);
      state.items[idx][field] = val;
      saveState();
      renderItems();
      renderPreview();
    });
  });
  list.querySelectorAll('[data-remove]').forEach(btn => {
    btn.addEventListener('click', e => {
      const idx = +e.target.dataset.remove;
      state.items.splice(idx, 1);
      if (state.items.length === 0) state.items.push({ desc: '', qty: 1, price: 0 });
      saveState();
      renderItems();
      renderPreview();
    });
  });
}

document.getElementById('btnAddItem').addEventListener('click', () => {
  state.items.push({ desc: '', qty: 1, price: 0 });
  saveState();
  renderItems();
  renderPreview();
});

// ----------- Calculs -----------
function calcTotals() {
  const subtotal = state.items.reduce((s, i) => s + (i.qty * i.price), 0);
  const discountAmount = subtotal * (state.discount || 0) / 100;
  const afterDiscount = subtotal - discountAmount;
  const tax = afterDiscount * (state.taxRate || 0) / 100;
  const total = afterDiscount + tax;
  return { subtotal, discountAmount, tax, total };
}

const CURRENCY_SYMBOLS = { EUR: '€', USD: '$', GBP: '£', CHF: 'CHF' };
function formatMoney(n) {
  const sym = CURRENCY_SYMBOLS[state.currency] || '€';
  const formatted = (n || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return state.currency === 'CHF' ? `${formatted} ${sym}` : `${formatted} ${sym}`;
}

// ----------- Aperçu -----------
function renderPreview() {
  const t = calcTotals();
  const tmpl = isPro ? state.template : 'modern';
  const accent = isPro ? state.accentColor : '#6366f1';
  const logo = isPro && state.logoUrl ? `<img src="${escapeHtml(state.logoUrl)}" alt="logo" style="max-height:60px;max-width:160px;object-fit:contain" onerror="this.style.display='none'"/>` : '';

  const wm = isPro ? '' : '<div class="invoice-watermark">Généré avec FactureFlash</div>';

  document.getElementById('invoicePreview').className = `p-8 text-sm tmpl-${tmpl} relative`;
  document.getElementById('invoicePreview').style.setProperty('--accent', accent);
  document.getElementById('invoicePreview').innerHTML = `
    <div class="inv-header">
      <div>
        ${logo}
        <div class="inv-title">FACTURE</div>
        <div class="text-xs text-slate-500 mt-1">N° ${escapeHtml(state.invoiceNumber)}</div>
      </div>
      <div class="text-right text-xs">
        <div><strong>Date :</strong> ${formatDate(state.invoiceDate)}</div>
        <div><strong>Échéance :</strong> ${formatDate(state.dueDate)}</div>
      </div>
    </div>

    <div class="grid grid-cols-2 gap-8 mt-6 mb-6">
      <div>
        <div class="text-xs uppercase text-slate-500 font-semibold mb-1">Émetteur</div>
        <div class="font-semibold">${escapeHtml(state.fromName) || '—'}</div>
        <div class="text-xs whitespace-pre-line">${escapeHtml(state.fromAddress)}</div>
        <div class="text-xs">${escapeHtml(state.fromEmail)}</div>
        ${state.fromSiret ? `<div class="text-xs mt-1 text-slate-500">${escapeHtml(state.fromSiret)}</div>` : ''}
      </div>
      <div>
        <div class="text-xs uppercase text-slate-500 font-semibold mb-1">Facturé à</div>
        <div class="font-semibold">${escapeHtml(state.toName) || '—'}</div>
        <div class="text-xs whitespace-pre-line">${escapeHtml(state.toAddress)}</div>
        <div class="text-xs">${escapeHtml(state.toEmail)}</div>
      </div>
    </div>

    <table class="w-full text-sm mb-6">
      <thead>
        <tr style="background:${accent}; color:white;">
          <th class="text-left px-3 py-2">Description</th>
          <th class="text-right px-3 py-2 w-16">Qté</th>
          <th class="text-right px-3 py-2 w-24">Prix unit.</th>
          <th class="text-right px-3 py-2 w-28">Total</th>
        </tr>
      </thead>
      <tbody>
        ${state.items.map(i => `
          <tr class="border-b border-slate-200">
            <td class="px-3 py-2">${escapeHtml(i.desc)}</td>
            <td class="px-3 py-2 text-right">${i.qty}</td>
            <td class="px-3 py-2 text-right">${formatMoney(i.price)}</td>
            <td class="px-3 py-2 text-right font-medium">${formatMoney(i.qty * i.price)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>

    <div class="flex justify-end mb-6">
      <div class="w-64 space-y-1 text-sm">
        <div class="flex justify-between"><span>Sous-total</span><span>${formatMoney(t.subtotal)}</span></div>
        ${state.discount ? `<div class="flex justify-between text-red-600"><span>Remise (${state.discount}%)</span><span>-${formatMoney(t.discountAmount)}</span></div>` : ''}
        <div class="flex justify-between"><span>TVA (${state.taxRate || 0}%)</span><span>${formatMoney(t.tax)}</span></div>
        <div class="flex justify-between font-bold text-lg pt-2 border-t" style="border-color:${accent}; color:${accent}">
          <span>Total</span><span>${formatMoney(t.total)}</span>
        </div>
      </div>
    </div>

    ${state.notes ? `<div class="text-xs text-slate-600 border-t pt-4 whitespace-pre-line">${escapeHtml(state.notes)}</div>` : ''}
    ${wm}
  `;
}

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('fr-FR');
}
function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// ----------- Téléchargement PDF -----------
document.getElementById('btnDownload').addEventListener('click', () => {
  const el = document.getElementById('invoicePreview');
  const filename = (state.invoiceNumber || 'facture') + '.pdf';
  html2pdf().set({
    margin: 10,
    filename,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  }).from(el).save();
});

// ----------- Sauvegarde dans l'historique -----------
document.getElementById('btnSave').addEventListener('click', () => {
  const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
  const entry = { ...state, savedAt: new Date().toISOString(), id: Date.now() };
  history.unshift(entry);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 100)));
  alert('Facture sauvegardée ! Retrouvez-la dans l\'Historique.');
});

document.getElementById('btnNew').addEventListener('click', () => {
  if (!confirm('Créer une nouvelle facture ? La facture actuelle non sauvegardée sera perdue.')) return;
  state = { ...defaultState, items: [{ desc: '', qty: 1, price: 0 }] };
  state.invoiceNumber = 'F-' + new Date().getFullYear() + '-' + String(Math.floor(Math.random() * 900) + 100);
  saveState();
  render();
});

// ----------- Historique -----------
const historyModal = document.getElementById('historyModal');
document.getElementById('btnHistory').addEventListener('click', () => {
  const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
  const list = document.getElementById('historyList');
  list.innerHTML = history.length === 0
    ? '<p class="text-center text-slate-500 py-8">Aucune facture sauvegardée pour le moment.</p>'
    : history.map(h => {
        const t = (h.items || []).reduce((s, i) => s + i.qty * i.price, 0) * (1 + (h.taxRate || 0) / 100);
        return `
          <div class="history-item" data-load="${h.id}">
            <div>
              <div class="font-semibold">${escapeHtml(h.invoiceNumber)} — ${escapeHtml(h.toName || 'Sans nom')}</div>
              <div class="text-xs text-slate-500">${new Date(h.savedAt).toLocaleString('fr-FR')}</div>
            </div>
            <div class="text-right">
              <div class="font-bold">${(t).toLocaleString('fr-FR', {minimumFractionDigits:2})} ${CURRENCY_SYMBOLS[h.currency] || '€'}</div>
              <button class="text-xs text-red-500 mt-1" data-delete="${h.id}">Supprimer</button>
            </div>
          </div>
        `;
      }).join('');
  list.querySelectorAll('[data-load]').forEach(el => {
    el.addEventListener('click', e => {
      if (e.target.dataset.delete) return;
      const id = +el.dataset.load;
      const item = history.find(h => h.id === id);
      if (item) {
        state = { ...defaultState, ...item };
        delete state.savedAt; delete state.id;
        saveState();
        render();
        historyModal.classList.add('hidden');
        historyModal.classList.remove('flex');
      }
    });
  });
  list.querySelectorAll('[data-delete]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const id = +btn.dataset.delete;
      const filtered = history.filter(h => h.id !== id);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(filtered));
      document.getElementById('btnHistory').click();
    });
  });
  historyModal.classList.remove('hidden');
  historyModal.classList.add('flex');
});
document.getElementById('btnCloseHistory').addEventListener('click', () => {
  historyModal.classList.add('hidden');
  historyModal.classList.remove('flex');
});

// ----------- Licence Pro -----------
document.getElementById('btnActivate').addEventListener('click', () => {
  const key = document.getElementById('licenseInput').value.trim().toUpperCase();
  if (VALID_LICENSES.has(key)) {
    localStorage.setItem(LICENSE_KEY, key);
    isPro = true;
    applyProState();
    alert('✅ Licence Pro activée ! Toutes les fonctionnalités sont débloquées.');
    render();
  } else {
    alert('❌ Clé de licence invalide. Vérifiez votre email après achat.');
  }
});

function applyProState() {
  document.body.classList.toggle('pro-unlocked', isPro);
  const btnPro = document.getElementById('btnPro');
  if (isPro && btnPro) {
    btnPro.textContent = '✓ Pro activé';
    btnPro.classList.remove('bg-gradient-to-r', 'from-indigo-600', 'to-purple-600');
    btnPro.classList.add('bg-green-600');
  }
}

// ----------- Clic sur la zone Pro = ouvre Gumroad si pas Pro -----------
const proBlock = document.getElementById('proCustomBlock');
if (proBlock) {
  proBlock.addEventListener('click', (e) => {
    if (isPro) return;
    // On ignore les clics sur le bouton qui mène déjà à Gumroad
    if (e.target.tagName === 'A') return;
    if (e.target.closest('a')) return;
    if (confirm('Cette section est réservée à la version Pro (9,99€ une fois). Voulez-vous la débloquer ?')) {
      window.open(GUMROAD_URL, '_blank');
    }
  }, true);
}

// ----------- Toggle preview sur mobile -----------
const btnTogglePreview = document.getElementById('btnTogglePreview');
const previewWrapper = document.getElementById('previewWrapper');
const previewToggleIcon = document.getElementById('previewToggleIcon');
let previewCollapsed = window.innerWidth < 1024;
function applyPreviewState() {
  if (window.innerWidth >= 1024) {
    previewWrapper.style.display = '';
    return;
  }
  previewWrapper.style.display = previewCollapsed ? 'none' : '';
  if (previewToggleIcon) previewToggleIcon.textContent = previewCollapsed ? '▶' : '▼';
}
btnTogglePreview.addEventListener('click', () => {
  if (window.innerWidth >= 1024) return;
  previewCollapsed = !previewCollapsed;
  applyPreviewState();
});
window.addEventListener('resize', applyPreviewState);
applyPreviewState();

// ----------- Init -----------
function render() {
  bindInputs();
  renderItems();
  renderPreview();
}
bindInputs();
renderItems();
renderPreview();
applyProState();
