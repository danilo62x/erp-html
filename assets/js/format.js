/* ===== Money / date formatting helpers — mirrors React lib/format.ts =====
   Business finance ERP: all figures are BRL regardless of UI language
   (only the locale separators change). Exposes global.Format. */
(function (global) {
  const LOCALE_MAP = { 'pt-BR': 'pt-BR', en: 'en-US', es: 'es-ES' };

  function formatCurrency(value, lang) {
    lang = lang || 'pt-BR';
    const locale = LOCALE_MAP[lang] || 'pt-BR';
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  }

  // Compact money for chart axes / KPIs, e.g. R$ 184,3 mil.
  function formatCompactCurrency(value, lang) {
    lang = lang || 'pt-BR';
    const locale = LOCALE_MAP[lang] || 'pt-BR';
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'BRL',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value);
  }

  // Signed amount for an entry: receita "+", despesa "−".
  function formatSigned(amount, type, lang) {
    const sign = type === 'receita' ? '+ ' : '− ';
    return sign + formatCurrency(Math.abs(amount), lang);
  }

  // Net value with explicit +/- based on the number's own sign.
  function formatNet(value, lang) {
    const sign = value > 0 ? '+ ' : value < 0 ? '− ' : '';
    return sign + formatCurrency(Math.abs(value), lang);
  }

  // Percent with sign, e.g. +2.4% / −1.1%.
  function formatPercent(value, lang) {
    lang = lang || 'pt-BR';
    const locale = LOCALE_MAP[lang] || 'pt-BR';
    const sign = value > 0 ? '+' : value < 0 ? '−' : '';
    const n = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(Math.abs(value));
    return `${sign}${n}%`;
  }

  // Tailwind text color class for an entry type (receita green / despesa red).
  function amountColor(type) {
    return type === 'receita'
      ? 'text-success-600 dark:text-success-500'
      : 'text-error-600 dark:text-error-500';
  }

  function deltaColor(value) {
    if (value > 0) return 'text-success-600 dark:text-success-500';
    if (value < 0) return 'text-error-600 dark:text-error-500';
    return 'text-muted';
  }

  function formatDate(iso, lang) {
    lang = lang || 'pt-BR';
    const locale = LOCALE_MAP[lang] || 'pt-BR';
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(iso));
  }

  // Short month + year label, e.g. "mai/26".
  function formatMonth(iso, lang) {
    lang = lang || 'pt-BR';
    const locale = LOCALE_MAP[lang] || 'pt-BR';
    return new Intl.DateTimeFormat(locale, { month: 'short', year: '2-digit' }).format(new Date(iso));
  }

  function formatMonthShort(iso, lang) {
    lang = lang || 'pt-BR';
    const locale = LOCALE_MAP[lang] || 'pt-BR';
    return new Intl.DateTimeFormat(locale, { month: 'short' }).format(new Date(iso));
  }

  // Days between now and an ISO date (negative = overdue).
  function daysUntil(iso) {
    const ms = new Date(iso).getTime() - Date.now();
    return Math.round(ms / 86400000);
  }

  global.Format = {
    formatCurrency,
    formatCompactCurrency,
    formatSigned,
    formatNet,
    formatPercent,
    amountColor,
    deltaColor,
    formatDate,
    formatMonth,
    formatMonthShort,
    daysUntil,
  };
})(window);
