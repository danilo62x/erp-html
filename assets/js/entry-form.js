/* ===== Entry create/edit modal + detail drawer (shared by app pages) =====
   Mirrors React EntryFormModal + EntryDetailDrawer. Depends on UI/Fin/Data/Query.
   Usage in a page:
     page html  += EntryForm.modalHtml() + EntryForm.drawerHtml();
     EntryForm.bind(renderPage);   // after innerHTML set, wires events
     EntryForm.openCreate(lockType?) / openEdit(id) / openDetail(id) */
(function (global) {
  const MODAL_ID = 'entry-modal';
  const DRAWER_ID = 'entry-drawer';
  const COST_CENTERS = ['comercial', 'operacoes', 'administrativo', 'financeiro', 'marketing', 'ti'];

  let lockType = '';
  let editingId = null;
  let onChange = function () {};

  function t(k, o) { return UI.t(k, o); }
  function toDateInput(iso) { return new Date(iso).toISOString().slice(0, 10); }

  function modalHtml() {
    return UI.modal(MODAL_ID, { size: 'lg', title: '', subtitle: '', body: '' });
  }
  function drawerHtml() {
    return UI.drawer(DRAWER_ID, { title: t('entryDetail.title'), body: '' });
  }

  function setModalHeader(title, subtitle) {
    const root = document.getElementById(MODAL_ID);
    if (!root) return;
    root.querySelector('h2').textContent = title;
    // header subtitle node is the <p> in the header block; create if missing.
    const header = root.querySelector('h2').parentElement;
    let p = header.querySelector('p');
    if (!p) { p = document.createElement('p'); p.className = 'mt-0.5 text-sm text-muted'; header.appendChild(p); }
    p.textContent = subtitle;
  }

  function fieldLabel(text) {
    return '<label class="mb-2 block text-sm font-medium text-heading">' + text + '</label>';
  }
  const inputCls = 'h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body focus-ring';
  const selectCls = 'h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring';

  function formHtml(entry) {
    const st = Fin.get();
    const type = lockType || (entry && entry.type) || 'despesa';
    const catList = st.categories.filter((c) => c.type === type);
    const partyKind = type === 'receita' ? 'cliente' : 'fornecedor';
    const partyList = st.parties.filter((p) => p.kind === partyKind);

    const catOpts = '<option value="">' + t('form.choose') + '</option>' +
      catList.map((c) => '<option value="' + c.id + '" ' + (entry && entry.categoryId === c.id ? 'selected' : '') + '>' + c.name + '</option>').join('');
    const partyOpts = '<option value="">' + t('form.choose') + '</option>' +
      partyList.map((p) => '<option value="' + p.id + '" ' + (entry && entry.partyId === p.id ? 'selected' : '') + '>' + p.name + '</option>').join('');
    const accOpts = st.accounts.map((a) => '<option value="' + a.id + '" ' + (entry && entry.accountId === a.id ? 'selected' : '') + '>' + a.name + ' · ' + a.bank + '</option>').join('');
    const ccOpts = COST_CENTERS.map((cc) => '<option value="' + cc + '" ' + (entry && entry.costCenter === cc ? 'selected' : (!entry && cc === 'administrativo' ? 'selected' : '')) + '>' + t('costCenter.' + cc) + '</option>').join('');
    const typeOpts = '<option value="receita" ' + (type === 'receita' ? 'selected' : '') + '>' + t('entryType.receita') + '</option>' +
      '<option value="despesa" ' + (type === 'despesa' ? 'selected' : '') + '>' + t('entryType.despesa') + '</option>';

    const dueVal = entry ? toDateInput(entry.dueDate) : toDateInput(new Date().toISOString());

    return '<form id="entry-form-el" class="space-y-4">' +
      '<div>' + fieldLabel(t('entryForm.description')) + '<input name="description" required minlength="3" value="' + (entry ? entry.description.replace(/"/g, '&quot;') : '') + '" placeholder="' + t('entryForm.descriptionPh') + '" class="' + inputCls + '"/></div>' +
      '<div class="grid gap-4 sm:grid-cols-2">' +
      '<div>' + fieldLabel(t('entryForm.type')) + '<select name="type" data-type-select ' + (lockType ? 'disabled' : '') + ' class="' + selectCls + '">' + typeOpts + '</select></div>' +
      '<div>' + fieldLabel(t('entryForm.amount')) + '<input name="amount" type="number" step="0.01" required value="' + (entry ? entry.amount : '') + '" placeholder="0,00" class="' + inputCls + '"/></div>' +
      '</div>' +
      '<div class="grid gap-4 sm:grid-cols-2">' +
      '<div>' + fieldLabel(t('entryForm.category')) + '<select name="categoryId" data-cat-select required class="' + selectCls + '">' + catOpts + '</select></div>' +
      '<div>' + fieldLabel(t('entryForm.' + partyKind)) + '<select name="partyId" data-party-select required class="' + selectCls + '">' + partyOpts + '</select></div>' +
      '</div>' +
      '<div class="grid gap-4 sm:grid-cols-2">' +
      '<div>' + fieldLabel(t('entryForm.dueDate')) + '<input name="dueDate" type="date" required value="' + dueVal + '" class="' + inputCls + '"/></div>' +
      '<div>' + fieldLabel(t('entryForm.account')) + '<select name="accountId" class="' + selectCls + '">' + accOpts + '</select></div>' +
      '</div>' +
      '<div class="grid gap-4 sm:grid-cols-2">' +
      '<div>' + fieldLabel(t('entryForm.costCenter')) + '<select name="costCenter" class="' + selectCls + '">' + ccOpts + '</select></div>' +
      '<div>' + fieldLabel(t('entryForm.invoice')) + '<input name="invoiceNumber" value="' + (entry && entry.invoiceNumber ? entry.invoiceNumber : '') + '" placeholder="000.000.000" class="' + inputCls + '"/></div>' +
      '</div>' +
      '<div class="flex items-center justify-end gap-2 border-t border-themed pt-4">' +
      '<button type="button" data-modal-close class="focus-ring rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">' + t('common.cancel') + '</button>' +
      '<button type="submit" class="focus-ring rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600">' + (entry ? t('common.save') : t('common.create')) + '</button>' +
      '</div></form>';
  }

  // Re-render category + party selects when the type changes (create mode).
  function refreshDependentSelects(form) {
    const type = form.querySelector('[data-type-select]').value;
    const st = Fin.get();
    const catSel = form.querySelector('[data-cat-select]');
    const partySel = form.querySelector('[data-party-select]');
    const catList = st.categories.filter((c) => c.type === type);
    catSel.innerHTML = '<option value="">' + t('form.choose') + '</option>' + catList.map((c) => '<option value="' + c.id + '">' + c.name + '</option>').join('');
    const partyKind = type === 'receita' ? 'cliente' : 'fornecedor';
    const partyList = st.parties.filter((p) => p.kind === partyKind);
    partySel.innerHTML = '<option value="">' + t('form.choose') + '</option>' + partyList.map((p) => '<option value="' + p.id + '">' + p.name + '</option>').join('');
    // update the party label
    const lbl = partySel.parentElement.querySelector('label');
    if (lbl) lbl.textContent = t('entryForm.' + partyKind);
  }

  function openForm(entry) {
    setModalHeader(entry ? t('entryForm.editTitle') : t('entryForm.newTitle'), entry ? t('entryForm.editSubtitle') : t('entryForm.newSubtitle'));
    const body = document.querySelector('#' + MODAL_ID + ' [data-modal-body]');
    body.innerHTML = formHtml(entry);
    const form = document.getElementById('entry-form-el');
    const typeSel = form.querySelector('[data-type-select]');
    if (typeSel && !lockType) typeSel.addEventListener('change', () => refreshDependentSelects(form));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const draft = {
        description: fd.get('description'),
        type: fd.get('type'),
        categoryId: fd.get('categoryId'),
        amount: Number(fd.get('amount')),
        dueDate: new Date(fd.get('dueDate')).toISOString(),
        accountId: fd.get('accountId'),
        costCenter: fd.get('costCenter'),
        partyId: fd.get('partyId'),
        invoiceNumber: fd.get('invoiceNumber') || undefined,
      };
      if (editingId) {
        Fin.updateEntry(editingId, draft);
        UI.notify(t('entryForm.updated'), 'success');
      } else {
        Fin.addEntry(draft);
        UI.notify(t('entryForm.created'), 'success');
      }
      UI.closeModal(MODAL_ID);
      onChange();
    });
    UI.openModal(MODAL_ID);
  }

  function openCreate(type) {
    lockType = type || '';
    editingId = null;
    openForm(null);
  }
  function openEdit(id) {
    const entry = Fin.get().entries.find((e) => e.id === id);
    if (!entry) return;
    editingId = id;
    openForm(entry);
  }

  // ---- Detail drawer --------------------------------------------------------
  function detailField(label, value) {
    return '<div class="flex items-center justify-between gap-4 border-b border-themed py-3 last:border-0"><span class="text-sm text-muted">' + label + '</span><span class="text-right text-sm font-medium text-heading">' + value + '</span></div>';
  }

  function openDetail(id) {
    const entry = Fin.get().entries.find((e) => e.id === id);
    if (!entry) return;
    const status = Query.liveStatus(entry);
    const cat = Data.CATEGORY_BY_ID[entry.categoryId];
    const account = Fin.accountById(entry.accountId);
    const party = Fin.partyById(entry.partyId);

    let fields = '';
    fields += detailField(t('entryForm.type'), t('entryType.' + entry.type));
    fields += detailField(t('entryForm.category'), cat ? cat.name : '');
    fields += detailField(t('entryForm.dueDate'), UI.dueDateBadge(entry.dueDate, status === 'pago'));
    if (entry.paidDate) fields += detailField(t('entryDetail.paidOn'), UI.fmtDate(entry.paidDate));
    fields += detailField(t('entryForm.account'), account ? account.name : '');
    fields += detailField(t('entryForm.costCenter'), t('costCenter.' + entry.costCenter));
    fields += detailField(entry.type === 'receita' ? t('entryForm.cliente') : t('entryForm.fornecedor'), party ? party.name : '');
    if (entry.invoiceNumber) fields += detailField(t('entryForm.invoice'), entry.invoiceNumber);
    fields += detailField(t('entryDetail.reconciled'), entry.reconciled ? t('common.yes') : t('common.no'));

    const markBtn = status !== 'pago'
      ? '<button type="button" data-mark-paid="' + entry.id + '" class="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-success-500 text-sm font-medium text-white transition hover:bg-success-600">' + UI.icon('check-circle', { size: 18 }) + ' ' + t('entryDetail.markPaid') + '</button>'
      : '';

    const body =
      '<div class="space-y-5">' +
      '<div class="text-center">' + UI.amountText(entry.amount, entry.type, 'text-2xl') + '<p class="mt-1 text-sm text-muted">' + entry.description + '</p><div class="mt-3 flex justify-center">' + UI.statusPill(status) + '</div></div>' +
      '<div class="surface-card rounded-xl border p-4">' + fields + '</div>' +
      '<div class="flex flex-col gap-2">' + markBtn +
      '<button type="button" data-reconcile="' + entry.id + '" class="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">' + UI.icon('list-checks', { size: 18 }) + ' ' + t('entryDetail.toggleReconcile') + '</button>' +
      '<button type="button" data-edit-entry="' + entry.id + '" class="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">' + UI.icon('edit', { size: 18 }) + ' ' + t('common.edit') + '</button>' +
      '</div></div>';

    document.querySelector('#' + DRAWER_ID + ' [data-drawer-body]').innerHTML = body;
    UI.openDrawer(DRAWER_ID);
  }

  // Delegated handlers for drawer action buttons (bound once).
  function bind(rerender) {
    onChange = rerender || function () {};
    const drawerEl = document.getElementById(DRAWER_ID);
    if (!drawerEl) return;
    drawerEl.addEventListener('click', (e) => {
      const mp = e.target.closest('[data-mark-paid]');
      const rc = e.target.closest('[data-reconcile]');
      const ed = e.target.closest('[data-edit-entry]');
      if (mp) {
        Fin.markPaid(mp.getAttribute('data-mark-paid'));
        UI.notify(t('entryDetail.markedPaid'), 'success');
        UI.closeDrawer(DRAWER_ID);
        onChange();
      } else if (rc) {
        Fin.toggleReconciled(rc.getAttribute('data-reconcile'));
        UI.closeDrawer(DRAWER_ID);
        onChange();
      } else if (ed) {
        UI.closeDrawer(DRAWER_ID);
        openEdit(ed.getAttribute('data-edit-entry'));
      }
    });
  }

  global.EntryForm = {
    modalHtml,
    drawerHtml,
    openCreate,
    openEdit,
    openDetail,
    bind,
  };
})(window);
