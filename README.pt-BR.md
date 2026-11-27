# ERP Financeiro / HTML

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

ERP financeiro empresarial em HTML + Tailwind: dashboard (saldo, a pagar/receber, vencidos, fluxo de caixa), contas a pagar e a receber, lançamentos, notas fiscais, relatórios (DRE) e fluxo de caixa projetado. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Contas a pagar e a receber com status e vencimento
- Fluxo de caixa projetado (entradas/saídas)
- Lançamentos, notas fiscais e plano de contas
- Relatórios DRE + dashboard financeiro
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Dashboard: Saldo e fluxo de caixa
- A pagar / receber: Status e vencimentos
- Fluxo de caixa: Projeção por período
- DRE: Resultado por categoria

## Stack

- HTML5
- JavaScript
- Tailwind CSS v4
- ApexCharts

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `financeiro@empresa.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.
Gera as páginas e assets otimizados em `dist/`. Os arquivos HTML também funcionam servidos direto por qualquer servidor estático.

## Estrutura do projeto

```
16 HTML pages at the root
assets/
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/erp-react
- Vue 3: https://github.com/danilo62x/erp-vue3
- Angular 19: https://github.com/danilo62x/erp-angular
- Laravel 11: https://github.com/danilo62x/erp-laravel

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
