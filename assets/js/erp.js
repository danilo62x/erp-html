/* ===== Financial store — mirrors React useFinStore. Persist key: "er-fin" =====
   Holds entries/accounts/parties/invoices/categories + persisted table filters.
   Actions: addEntry, updateEntry, removeEntry, markPaid, toggleReconciled,
   setFilters, resetFilters, reset. Exposes global.Fin. */
(function (global) {
  const STORAGE_KEY = 'er-fin';

  const EMPTY_ENTRY_FILTERS = {
    query: '',
    period: 'all',
    type: '',
    categoryId: '',
    accountId: '',
    costCenter: '',
    status: '',
  };

  function liveStatus(e) {
    if (e.status === 'pago' || e.paidDate) return 'pago';
    return new Date(e.dueDate).getTime() < Date.now() ? 'vencido' : 'pendente';
  }

  let state = {
    entries: Data.ENTRIES,
    accounts: Data.BANK_ACCOUNTS,
    parties: Data.PARTIES,
    invoices: Data.INVOICES,
    categories: Data.CATEGORIES,
    filters: { ...EMPTY_ENTRY_FILTERS },
  };

  const listeners = new Set();
  let seq = 0;
  const nextId = () => `ent-new-${Date.now()}-${++seq}`;

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (Array.isArray(p.entries)) state.entries = p.entries;
        if (Array.isArray(p.accounts)) state.accounts = p.accounts;
        if (Array.isArray(p.parties)) state.parties = p.parties;
        if (Array.isArray(p.invoices)) state.invoices = p.invoices;
        if (p.filters) state.filters = { ...EMPTY_ENTRY_FILTERS, ...p.filters };
      }
    } catch (_) {}
  }

  function persist() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          entries: state.entries,
          accounts: state.accounts,
          parties: state.parties,
          invoices: state.invoices,
          filters: state.filters,
        })
      );
    } catch (_) {}
  }

  function emit() {
    persist();
    listeners.forEach((cb) => cb(state));
  }

  function get() {
    return state;
  }
  function subscribe(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  }

  function addEntry(draft) {
    const due = new Date(draft.dueDate);
    const status = due.getTime() < Date.now() ? 'vencido' : 'pendente';
    const entry = {
      id: nextId(),
      description: draft.description,
      type: draft.type,
      categoryId: draft.categoryId,
      amount: Math.abs(Number(draft.amount)),
      dueDate: due.toISOString(),
      paidDate: null,
      status,
      accountId: draft.accountId,
      costCenter: draft.costCenter,
      partyId: draft.partyId,
      invoiceNumber: draft.invoiceNumber || undefined,
      reconciled: false,
    };
    state.entries = [entry, ...state.entries];
    emit();
    return entry;
  }

  function updateEntry(id, patch) {
    state.entries = state.entries.map((e) =>
      e.id === id
        ? { ...e, ...patch, amount: patch.amount != null ? Math.abs(Number(patch.amount)) : e.amount }
        : e
    );
    emit();
  }

  function removeEntry(id) {
    state.entries = state.entries.filter((e) => e.id !== id);
    emit();
  }

  function markPaid(id) {
    const entry = state.entries.find((e) => e.id === id);
    if (!entry || liveStatus(entry) === 'pago') return;
    const delta = entry.type === 'receita' ? entry.amount : -entry.amount;
    state.entries = state.entries.map((e) =>
      e.id === id ? { ...e, status: 'pago', paidDate: new Date().toISOString() } : e
    );
    state.accounts = state.accounts.map((a) =>
      a.id === entry.accountId ? { ...a, balance: a.balance + delta } : a
    );
    emit();
  }

  function toggleReconciled(id) {
    state.entries = state.entries.map((e) => (e.id === id ? { ...e, reconciled: !e.reconciled } : e));
    emit();
  }

  function setFilters(patch) {
    state.filters = { ...state.filters, ...patch };
    emit();
  }
  function resetFilters() {
    state.filters = { ...EMPTY_ENTRY_FILTERS };
    emit();
  }

  function reset() {
    state = {
      entries: Data.ENTRIES,
      accounts: Data.BANK_ACCOUNTS,
      parties: Data.PARTIES,
      invoices: Data.INVOICES,
      categories: Data.CATEGORIES,
      filters: { ...EMPTY_ENTRY_FILTERS },
    };
    emit();
  }

  function partyById(id) {
    return state.parties.find((p) => p.id === id) || null;
  }
  function accountById(id) {
    return state.accounts.find((a) => a.id === id) || null;
  }

  load();

  global.Fin = {
    EMPTY_ENTRY_FILTERS,
    liveStatus,
    get,
    subscribe,
    addEntry,
    updateEntry,
    removeEntry,
    markPaid,
    toggleReconciled,
    setFilters,
    resetFilters,
    reset,
    partyById,
    accountById,
  };
})(window);
