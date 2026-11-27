/* ===== Financial query helpers — mirrors React data/query.ts =====
   Pure functions over entries/accounts. Exposes global.Query. */
(function (global) {
  const CATEGORY_BY_ID = Data.CATEGORY_BY_ID;
  const liveStatus = Fin.liveStatus;

  function withinPeriod(iso, period) {
    if (period === 'all') return true;
    const days = period === '30d' ? 30 : period === '90d' ? 90 : 180;
    const cutoff = Date.now() - days * 86400000;
    return new Date(iso).getTime() >= cutoff;
  }

  function filterEntries(list, f) {
    const q = (f.query || '').trim().toLowerCase();
    return list.filter((e) => {
      if (q) {
        const cat = (CATEGORY_BY_ID[e.categoryId] && CATEGORY_BY_ID[e.categoryId].name.toLowerCase()) || '';
        if (!(e.description.toLowerCase().includes(q) || cat.includes(q) || (e.invoiceNumber || '').includes(q)))
          return false;
      }
      if (!withinPeriod(e.dueDate, f.period)) return false;
      if (f.type && e.type !== f.type) return false;
      if (f.categoryId && e.categoryId !== f.categoryId) return false;
      if (f.accountId && e.accountId !== f.accountId) return false;
      if (f.costCenter && e.costCenter !== f.costCenter) return false;
      if (f.status && liveStatus(e) !== f.status) return false;
      return true;
    });
  }

  function sortByDueDesc(list) {
    return list.slice().sort((a, b) => +new Date(b.dueDate) - +new Date(a.dueDate));
  }

  function paginate(list, page, pageSize) {
    const start = (page - 1) * pageSize;
    return list.slice(start, start + pageSize);
  }

  function payable(list) {
    return list.filter((e) => e.type === 'despesa');
  }
  function receivable(list) {
    return list.filter((e) => e.type === 'receita');
  }

  function openTotal(list) {
    return list.filter((e) => liveStatus(e) !== 'pago').reduce((s, e) => s + e.amount, 0);
  }
  function overdueTotal(list) {
    return list.filter((e) => liveStatus(e) === 'vencido').reduce((s, e) => s + e.amount, 0);
  }

  function isSameMonth(iso) {
    const d = new Date(iso);
    const now = new Date();
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }

  function totalBalance(accounts) {
    return accounts.reduce((s, a) => s + a.balance, 0);
  }

  function metrics(entries, accounts) {
    const ap = payable(entries);
    const ar = receivable(entries);
    let monthRevenue = 0;
    let monthExpense = 0;
    for (const e of entries) {
      if (!isSameMonth(e.dueDate)) continue;
      if (e.type === 'receita') monthRevenue += e.amount;
      else monthExpense += e.amount;
    }
    return {
      totalBalance: totalBalance(accounts),
      payableOpen: openTotal(ap),
      receivableOpen: openTotal(ar),
      overdue: overdueTotal(entries),
      monthRevenue,
      monthExpense,
      monthResult: monthRevenue - monthExpense,
    };
  }

  function monthKey(d) {
    return new Date(Date.UTC(d.getFullYear(), d.getMonth(), 1)).toISOString();
  }

  function cashFlowSeries(entries, accounts, back, forward) {
    back = back == null ? 4 : back;
    forward = forward == null ? 2 : forward;
    const now = new Date();
    const buckets = [];
    const index = new Map();
    for (let offset = -back; offset <= forward; offset++) {
      const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
      const key = monthKey(d);
      index.set(key, buckets.length);
      buckets.push({ key, inflow: 0, outflow: 0 });
    }
    for (const e of entries) {
      const key = monthKey(new Date(e.dueDate));
      const idx = index.get(key);
      if (idx === undefined) continue;
      if (e.type === 'receita') buckets[idx].inflow += e.amount;
      else buckets[idx].outflow += e.amount;
    }
    const seed = totalBalance(accounts);
    let netFuture = 0;
    buckets.forEach((b) => {
      if (new Date(b.key) > now) netFuture += b.inflow - b.outflow;
    });
    let running = seed - netFuture;
    return buckets.map((b) => {
      running += b.inflow - b.outflow;
      return { month: b.key, inflow: b.inflow, outflow: b.outflow, balance: running };
    });
  }

  function revenueVsExpense(entries, back) {
    back = back == null ? 5 : back;
    const now = new Date();
    const buckets = [];
    const index = new Map();
    for (let offset = -back; offset <= 0; offset++) {
      const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
      const key = monthKey(d);
      index.set(key, buckets.length);
      buckets.push({ key, receita: 0, despesa: 0 });
    }
    for (const e of entries) {
      const idx = index.get(monthKey(new Date(e.dueDate)));
      if (idx === undefined) continue;
      if (e.type === 'receita') buckets[idx].receita += e.amount;
      else buckets[idx].despesa += e.amount;
    }
    return buckets.map((b) => ({ month: b.key, receita: b.receita, despesa: b.despesa }));
  }

  function expensesByCategory(entries) {
    const map = new Map();
    for (const e of entries) {
      if (e.type !== 'despesa') continue;
      if (!isSameMonth(e.dueDate)) continue;
      map.set(e.categoryId, (map.get(e.categoryId) || 0) + e.amount);
    }
    return [...map.entries()]
      .map(([categoryId, amount]) => ({
        categoryId,
        name: (CATEGORY_BY_ID[categoryId] && CATEGORY_BY_ID[categoryId].name) || categoryId,
        amount,
      }))
      .sort((a, b) => b.amount - a.amount);
  }

  function dueSoon(entries, days) {
    days = days == null ? 30 : days;
    const limit = Date.now() + days * 86400000;
    return entries
      .filter((e) => {
        if (liveStatus(e) === 'pago') return false;
        return new Date(e.dueDate).getTime() <= limit;
      })
      .sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate));
  }

  function dreSummary(entries, monthsBack) {
    monthsBack = monthsBack || 0;
    const now = new Date();
    const cutoff = new Date(now.getFullYear(), now.getMonth() - monthsBack, 1).getTime();
    const futureLimit = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const byGroup = new Map();
    const lines = [];
    for (const e of entries) {
      const d = new Date(e.dueDate);
      if (d.getTime() < cutoff) continue;
      if (d > futureLimit) continue;
      const cat = CATEGORY_BY_ID[e.categoryId];
      if (!cat) continue;
      byGroup.set(cat.group, (byGroup.get(cat.group) || 0) + e.amount);
    }
    const g = (k) => byGroup.get(k) || 0;
    for (const [group, amount] of byGroup.entries()) {
      const type = group.indexOf('receita') === 0 ? 'receita' : 'despesa';
      lines.push({ group, type, amount });
    }
    lines.sort((a, b) => b.amount - a.amount);

    const receitaBruta = g('receita_operacional');
    const deducoes = g('imposto');
    const receitaLiquida = receitaBruta - deducoes;
    const custos = g('custo');
    const lucroBruto = receitaLiquida - custos;
    const despesasOperacionais = g('despesa_operacional') + g('despesa_pessoal');
    const resultadoOperacional = lucroBruto - despesasOperacionais;
    const despesasFinanceiras = g('despesa_financeira');
    const receitasFinanceiras = g('receita_financeira');
    const resultadoLiquido = resultadoOperacional - despesasFinanceiras + receitasFinanceiras;

    return {
      receitaBruta, deducoes, receitaLiquida, custos, lucroBruto,
      despesasOperacionais, resultadoOperacional, despesasFinanceiras, receitasFinanceiras,
      resultadoLiquido,
      margemLiquida: receitaBruta === 0 ? 0 : (resultadoLiquido / receitaBruta) * 100,
      lines,
    };
  }

  function resultByCostCenter(entries) {
    const map = new Map();
    for (const e of entries) {
      const cur = map.get(e.costCenter) || { receita: 0, despesa: 0 };
      if (e.type === 'receita') cur.receita += e.amount;
      else cur.despesa += e.amount;
      map.set(e.costCenter, cur);
    }
    return [...map.entries()]
      .map(([costCenter, v]) => ({ costCenter, receita: v.receita, despesa: v.despesa, net: v.receita - v.despesa }))
      .sort((a, b) => Math.abs(b.despesa) - Math.abs(a.despesa));
  }

  function filterInvoices(list, f) {
    const q = (f.query || '').trim().toLowerCase();
    return list.filter((inv) => {
      if (q && !inv.number.toLowerCase().includes(q)) return false;
      if (f.type && inv.type !== f.type) return false;
      if (f.status && inv.status !== f.status) return false;
      return true;
    });
  }

  global.Query = {
    liveStatus,
    filterEntries,
    sortByDueDesc,
    paginate,
    payable,
    receivable,
    openTotal,
    overdueTotal,
    totalBalance,
    metrics,
    cashFlowSeries,
    revenueVsExpense,
    expensesByCategory,
    dueSoon,
    dreSummary,
    resultByCostCenter,
    filterInvoices,
  };
})(window);
