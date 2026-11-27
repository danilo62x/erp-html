/* ===== Reusable ledger table view (AP / AR / all entries) =====
   Mirrors React LedgerView: persisted filters + create/edit modal +
   mark-as-paid + detail drawer. Depends on UI/Fin/Data/Query/EntryForm.
   Ledger.render(containerId, lockType?) — lockType 'despesa'|'receita'|''. */
(function (global) {
  const PAGE_SIZE = 10;

  function t(k, o) { return UI.t(k, o); }

  function renderInto(containerId, lockType, page) {
    page = page || 1;
    const st = Fin.get();
    const filters = st.filters;
    const scoped = lockType ? st.entries.filter((e) => e.type === lockType) : st.entries;
    const rows = Query.sortByDueDesc(Query.filterEntries(scoped, filters));
    const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    if (page > pages) page = pages;
    const slice = Query.paginate(rows, page, PAGE_SIZE);

    // Filter bar
    const catList = (lockType ? st.categories.filter((c) => c.type === lockType) : st.categories);
    const selects = [
      { key: 'period', value: filters.period, options: ['all', '30d', '90d', '180d'].map((p) => ({ value: p, label: t('filters.period.' + p) })) },
      { key: 'status', value: filters.status, options: [{ value: '', label: t('filters.allStatus') }].concat(['pago', 'pendente', 'vencido'].map((s) => ({ value: s, label: t('status.' + s) }))) },
      { key: 'categoryId', value: filters.categoryId, options: [{ value: '', label: t('filters.allCategories') }].concat(catList.map((c) => ({ value: c.id, label: c.name }))) },
    ];
    if (!lockType) {
      selects.push({ key: 'type', value: filters.type, options: [{ value: '', label: t('filters.allTypes') }, { value: 'receita', label: t('entryType.receita') }, { value: 'despesa', label: t('entryType.despesa') }] });
    }
    const bar = UI.filterBar({ search: filters.query, selects });

    // Table
    const partyHeader = lockType === 'receita' ? t('entryForm.cliente') : lockType === 'despesa' ? t('entryForm.fornecedor') : t('table.party');
    const columns = [
      { header: t('table.description') },
      { header: partyHeader },
      { header: t('table.dueDate') },
      { header: t('table.status') },
      { header: t('table.amount'), align: 'right' },
      { header: '', align: 'right' },
    ];
    const tableRows = slice.map((e) => {
      const cat = Data.CATEGORY_BY_ID[e.categoryId];
      const party = Fin.partyById(e.partyId);
      const status = Query.liveStatus(e);
      const paid = status === 'pago';
      const desc = '<button type="button" data-detail="' + e.id + '" class="text-left"><span class="font-medium text-heading hover:text-brand-600">' + e.description + '</span><span class="block text-xs text-muted">' + (cat ? cat.name : '') + '</span></button>';
      const actions = '<div class="flex items-center justify-end gap-1">' +
        (!paid ? '<button type="button" data-pay="' + e.id + '" title="' + t('entryDetail.markPaid') + '" class="flex h-8 w-8 items-center justify-center rounded-lg text-success-600 hover:bg-success-50 dark:hover:bg-success-500/10">' + UI.icon('check-circle', { size: 16 }) + '</button>' : '') +
        '<button type="button" data-edit="' + e.id + '" title="' + t('common.edit') + '" class="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-gray-100 dark:hover:bg-gray-800">' + UI.icon('edit', { size: 16 }) + '</button></div>';
      return [
        desc,
        '<span class="text-body">' + (party ? party.name : '—') + '</span>',
        UI.dueDateBadge(e.dueDate, paid),
        UI.statusPill(status),
        UI.amountText(e.amount, e.type),
        actions,
      ];
    });
    const table = UI.dataTable({ columns, rows: tableRows, footer: UI.pagination(page, pages) });

    const newBtn = '<div class="flex items-center justify-end"><button type="button" data-new-entry class="focus-ring inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">' + UI.icon('plus', { size: 16 }) + ' ' + t('entryForm.newTitle') + '</button></div>';
    const updated = '<p class="text-xs text-muted">' + t('table.lastUpdated', { date: UI.fmtDate(new Date().toISOString()) }) + '</p>';

    const wrap = document.getElementById(containerId);
    wrap.innerHTML = '<div class="space-y-4">' + newBtn + bar + table + updated + '</div>' + EntryForm.modalHtml() + EntryForm.drawerHtml();

    // ---- wire events ----
    const rerender = () => renderInto(containerId, lockType, page);
    EntryForm.bind(rerender);

    wrap.querySelector('[data-new-entry]').addEventListener('click', () => EntryForm.openCreate(lockType || undefined));

    // filter inputs
    wrap.querySelectorAll('[data-filter]').forEach((el) => {
      const key = el.getAttribute('data-filter');
      const evt = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evt, () => {
        const patch = {}; patch[key] = el.value;
        Fin.setFilters(patch);
        renderInto(containerId, lockType, 1);
      });
    });
    const clearBtn = wrap.querySelector('[data-filter-clear]');
    if (clearBtn) clearBtn.addEventListener('click', () => { Fin.resetFilters(); renderInto(containerId, lockType, 1); });

    // row actions
    wrap.querySelectorAll('[data-detail]').forEach((b) => b.addEventListener('click', () => EntryForm.openDetail(b.getAttribute('data-detail'))));
    wrap.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => EntryForm.openEdit(b.getAttribute('data-edit'))));
    wrap.querySelectorAll('[data-pay]').forEach((b) => b.addEventListener('click', () => {
      Fin.markPaid(b.getAttribute('data-pay'));
      UI.notify(t('entryDetail.markedPaid'), 'success');
      rerender();
    }));

    // pagination
    wrap.querySelectorAll('[data-page-prev]').forEach((b) => b.addEventListener('click', () => { if (page > 1) renderInto(containerId, lockType, page - 1); }));
    wrap.querySelectorAll('[data-page-next]').forEach((b) => b.addEventListener('click', () => { if (page < pages) renderInto(containerId, lockType, page + 1); }));
  }

  global.Ledger = { render: renderInto };
})(window);
