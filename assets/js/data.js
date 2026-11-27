/* ===== Mock financial dataset — mirrors React data/mock.ts =====
   Deterministic (seeded) so the dataset is stable across reloads/builds.
   Exposes global.Data: BANK_ACCOUNTS, CATEGORIES, CATEGORY_BY_ID, PARTIES,
   ENTRIES (~66 lançamentos), INVOICES (20), COST_CENTERS. */
(function (global) {
  // ---- Bank accounts --------------------------------------------------------
  const BANK_ACCOUNTS = [
    { id: 'bank-itau', name: 'Conta Movimento', bank: 'Itaú', number: 'Ag 0001 / 12345-6', type: 'corrente', balance: 184320.55, color: '#465fff' },
    { id: 'bank-bb', name: 'Conta Reserva', bank: 'Banco do Brasil', number: 'Ag 1234 / 98765-4', type: 'poupanca', balance: 96500.0, color: '#12b76a' },
    { id: 'bank-caixa', name: 'Caixa Interno', bank: 'Tesouraria', number: 'Fundo fixo', type: 'caixa', balance: 8240.3, color: '#f79009' },
  ];

  // ---- Chart of accounts (plano de contas) ----------------------------------
  const CATEGORIES = [
    { id: 'cat-vendas', name: 'Vendas de produtos', type: 'receita', group: 'receita_operacional' },
    { id: 'cat-servicos', name: 'Prestação de serviços', type: 'receita', group: 'receita_operacional' },
    { id: 'cat-assinaturas', name: 'Assinaturas / SaaS', type: 'receita', group: 'receita_operacional' },
    { id: 'cat-juros-receita', name: 'Rendimentos financeiros', type: 'receita', group: 'receita_financeira' },
    { id: 'cat-mercadorias', name: 'Compra de mercadorias', type: 'despesa', group: 'custo' },
    { id: 'cat-insumos', name: 'Insumos e matéria-prima', type: 'despesa', group: 'custo' },
    { id: 'cat-frete', name: 'Frete e logística', type: 'despesa', group: 'custo' },
    { id: 'cat-aluguel', name: 'Aluguel e condomínio', type: 'despesa', group: 'despesa_operacional' },
    { id: 'cat-energia', name: 'Energia e utilidades', type: 'despesa', group: 'despesa_operacional' },
    { id: 'cat-software', name: 'Software e assinaturas', type: 'despesa', group: 'despesa_operacional' },
    { id: 'cat-marketing', name: 'Marketing e publicidade', type: 'despesa', group: 'despesa_operacional' },
    { id: 'cat-viagens', name: 'Viagens e representação', type: 'despesa', group: 'despesa_operacional' },
    { id: 'cat-salarios', name: 'Salários e encargos', type: 'despesa', group: 'despesa_pessoal' },
    { id: 'cat-beneficios', name: 'Benefícios', type: 'despesa', group: 'despesa_pessoal' },
    { id: 'cat-juros-despesa', name: 'Juros e tarifas bancárias', type: 'despesa', group: 'despesa_financeira' },
    { id: 'cat-impostos', name: 'Impostos e tributos', type: 'despesa', group: 'imposto' },
  ];

  const CATEGORY_BY_ID = {};
  CATEGORIES.forEach((c) => { CATEGORY_BY_ID[c.id] = c; });

  // ---- Parties (clients + suppliers) ----------------------------------------
  const CLIENT_NAMES = [
    'Construtora Aurora Ltda', 'Mercado Central S.A.', 'Clínica Vida Plena', 'TechNova Sistemas',
    'Restaurante Sabor & Cia', 'Logística Sul Express', 'Editora Horizonte', 'Academia Movimento',
    'Padaria Pão Quente', 'Studio Criativo Pixel', 'Farmácia Bem Estar', 'Indústria MetalForte',
  ];
  const SUPPLIER_NAMES = [
    'Distribuidora Atlântico', 'Papelaria Office Plus', 'Energia Luz & Cia', 'CloudHost Serviços',
    'Imobiliária Prime', 'Transportes RápidoCargo', 'Gráfica Impressa Bem', 'Suprimentos Industriais MG',
    'Agência Foco Marketing', 'Contabilidade Exata', 'Telecom Conecta', 'Materiais ConstruBase',
  ];
  const SEGMENTS = ['Varejo', 'Indústria', 'Serviços', 'Tecnologia', 'Saúde', 'Alimentação', 'Logística', 'Educação'];

  function makeParties() {
    const parties = [];
    CLIENT_NAMES.forEach((name, i) => {
      parties.push({
        id: `cli-${i + 1}`, name, kind: 'cliente',
        document: `${12 + i}.${345 + i}.${678 + i}/0001-${10 + i}`,
        email: `financeiro@${name.split(' ')[0].toLowerCase().replace(/[^a-z]/g, '')}.com.br`,
        segment: SEGMENTS[i % SEGMENTS.length],
      });
    });
    SUPPLIER_NAMES.forEach((name, i) => {
      parties.push({
        id: `for-${i + 1}`, name, kind: 'fornecedor',
        document: `${45 + i}.${678 + i}.${901 + i}/0001-${20 + i}`,
        email: `contato@${name.split(' ')[0].toLowerCase().replace(/[^a-z]/g, '')}.com.br`,
        segment: SEGMENTS[(i + 3) % SEGMENTS.length],
      });
    });
    return parties;
  }

  const PARTIES = makeParties();
  const CLIENTS = PARTIES.filter((p) => p.kind === 'cliente');
  const SUPPLIERS = PARTIES.filter((p) => p.kind === 'fornecedor');

  // ---- Entries (lançamentos) ------------------------------------------------
  function mulberry32(seed) {
    let a = seed;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const rng = mulberry32(20260530);
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const between = (min, max) => Math.round((min + rng() * (max - min)) * 100) / 100;

  const REVENUE_CATS = CATEGORIES.filter((c) => c.type === 'receita');
  const EXPENSE_CATS = CATEGORIES.filter((c) => c.type === 'despesa');
  const COST_CENTERS = ['comercial', 'operacoes', 'administrativo', 'financeiro', 'marketing', 'ti'];

  const REVENUE_DESC = {
    'cat-vendas': ['Venda pedido', 'Faturamento lote', 'Venda balcão'],
    'cat-servicos': ['Consultoria mensal', 'Projeto sob medida', 'Manutenção contratual'],
    'cat-assinaturas': ['Assinatura plano Pro', 'Mensalidade SaaS', 'Licença anual'],
    'cat-juros-receita': ['Rendimento aplicação', 'Juros sobre saldo'],
  };
  const EXPENSE_DESC = {
    'cat-mercadorias': ['Compra de mercadorias', 'Reposição de estoque'],
    'cat-insumos': ['Compra de insumos', 'Matéria-prima lote'],
    'cat-frete': ['Frete entrega', 'Transporte de carga'],
    'cat-aluguel': ['Aluguel do mês', 'Condomínio comercial'],
    'cat-energia': ['Conta de energia', 'Água e saneamento'],
    'cat-software': ['Licença software', 'Assinatura cloud'],
    'cat-marketing': ['Campanha de mídia', 'Anúncios digitais'],
    'cat-viagens': ['Viagem comercial', 'Diárias e hospedagem'],
    'cat-salarios': ['Folha de pagamento', 'Encargos trabalhistas'],
    'cat-beneficios': ['Vale-refeição', 'Plano de saúde'],
    'cat-juros-despesa': ['Tarifa bancária', 'Juros de empréstimo'],
    'cat-impostos': ['DAS / Simples', 'ICMS apurado', 'ISS mensal'],
  };

  function isoDate(year, month, day) {
    return new Date(Date.UTC(year, month, Math.min(day, 28))).toISOString();
  }
  function statusFor(due, paid) {
    if (paid) return 'pago';
    return due.getTime() < Date.now() ? 'vencido' : 'pendente';
  }

  function buildEntries() {
    const entries = [];
    const now = new Date();
    let seq = 0;

    for (let offset = -4; offset <= 1; offset++) {
      const base = new Date(now.getFullYear(), now.getMonth() + offset, 1);
      const year = base.getFullYear();
      const month = base.getMonth();
      const isFuture = offset > 0;
      const isCurrent = offset === 0;
      const revCount = 6;
      const expCount = 5;

      for (let i = 0; i < revCount; i++) {
        const cat = pick(REVENUE_CATS);
        const day = Math.floor(rng() * 26) + 1;
        const due = new Date(Date.UTC(year, month, Math.min(day, 28)));
        const paid = isFuture ? false : isCurrent ? rng() > 0.5 : rng() > 0.18;
        const status = statusFor(due, paid);
        const party = pick(CLIENTS);
        seq++;
        entries.push({
          id: `ent-${seq}`,
          description: `${pick(REVENUE_DESC[cat.id] || ['Receita'])} #${1000 + seq}`,
          type: 'receita',
          categoryId: cat.id,
          amount: cat.id === 'cat-juros-receita' ? between(120, 1800) : between(3500, 42000),
          dueDate: due.toISOString(),
          paidDate: paid ? isoDate(year, month, Math.min(day + 1, 28)) : null,
          status,
          accountId: pick(BANK_ACCOUNTS).id,
          costCenter: pick(['comercial', 'operacoes', 'financeiro']),
          partyId: party.id,
          invoiceNumber: `000.0${10 + seq}`,
          reconciled: paid && rng() > 0.3,
        });
      }

      for (let i = 0; i < expCount; i++) {
        const cat = pick(EXPENSE_CATS);
        const day = Math.floor(rng() * 26) + 1;
        const due = new Date(Date.UTC(year, month, Math.min(day, 28)));
        const paid = isFuture ? false : isCurrent ? rng() > 0.45 : rng() > 0.22;
        const status = statusFor(due, paid);
        const party = pick(SUPPLIERS);
        let amount;
        if (cat.id === 'cat-salarios') amount = between(28000, 52000);
        else if (cat.id === 'cat-aluguel') amount = between(7000, 12000);
        else if (cat.id === 'cat-impostos') amount = between(4000, 16000);
        else if (cat.id === 'cat-mercadorias') amount = between(8000, 30000);
        else amount = between(500, 9000);
        seq++;
        entries.push({
          id: `ent-${seq}`,
          description: `${pick(EXPENSE_DESC[cat.id] || ['Despesa'])} #${1000 + seq}`,
          type: 'despesa',
          categoryId: cat.id,
          amount,
          dueDate: due.toISOString(),
          paidDate: paid ? isoDate(year, month, Math.min(day + 1, 28)) : null,
          status,
          accountId: pick(BANK_ACCOUNTS).id,
          costCenter: pick(COST_CENTERS),
          partyId: party.id,
          invoiceNumber: rng() > 0.5 ? `000.1${10 + seq}` : undefined,
          reconciled: paid && rng() > 0.35,
        });
      }
    }

    return entries.sort((a, b) => +new Date(b.dueDate) - +new Date(a.dueDate));
  }

  const ENTRIES = buildEntries();

  // ---- Invoices (notas fiscais) ---------------------------------------------
  function buildInvoices() {
    const invoices = [];
    const now = new Date();
    const statuses = ['autorizada', 'autorizada', 'autorizada', 'pendente', 'cancelada'];
    for (let i = 0; i < 20; i++) {
      const out = rng() > 0.45;
      const party = out ? pick(CLIENTS) : pick(SUPPLIERS);
      const monthOffset = -Math.floor(rng() * 5);
      const d = new Date(now.getFullYear(), now.getMonth() + monthOffset, Math.floor(rng() * 26) + 1);
      const amount = between(2500, 38000);
      invoices.push({
        id: `nf-${i + 1}`,
        number: `000.0${(12 + i).toString().padStart(2, '0')}.${(345 + i * 7).toString().slice(0, 3)}`,
        type: out ? 'saida' : 'entrada',
        partyId: party.id,
        issueDate: d.toISOString(),
        amount,
        tax: Math.round(amount * (0.06 + rng() * 0.1) * 100) / 100,
        status: pick(statuses),
      });
    }
    return invoices.sort((a, b) => +new Date(b.issueDate) - +new Date(a.issueDate));
  }

  const INVOICES = buildInvoices();

  global.Data = {
    BANK_ACCOUNTS,
    CATEGORIES,
    CATEGORY_BY_ID,
    PARTIES,
    ENTRIES,
    INVOICES,
    COST_CENTERS,
  };
})(window);
