# MarketWatch BR 📊

Dashboard financeiro profissional para acompanhar indicadores de mercado do Brasil e do mundo.

## Stack

- **Next.js 14** (App Router)
- **React 18** + **TypeScript**
- **Tailwind CSS**
- **Recharts** (mini gráficos)
- **Vercel** (deploy gratuito)

## Fontes de Dados

| Seção | Fonte | Autenticação |
|---|---|---|
| Renda Fixa (Selic, CDI, IPCA, IGP-M, TR) | BCB SGS API | ❌ Gratuito |
| Índices B3, Setores, Moedas, Commodities | Yahoo Finance Spark | ❌ Gratuito |
| Índices Internacionais | Yahoo Finance Spark | ❌ Gratuito |
| Criptomoedas | CoinGecko | ❌ Gratuito |
| Busca global | Yahoo Finance Search | ❌ Gratuito |

> Todas as fontes primárias funcionam sem chave de API. As variáveis de ambiente são opcionais para aumentar rate limits.

---

## Instalação local

```bash
# Clone o projeto
git clone https://github.com/seu-usuario/marketwatch-br
cd marketwatch-br

# Instale dependências
npm install

# Copie o arquivo de variáveis de ambiente
cp .env.example .env.local

# (Opcional) Preencha chaves em .env.local

# Inicie em desenvolvimento
npm run dev
```

Acesse: http://localhost:3000

---

## Deploy na Vercel (gratuito)

### Opção 1 — Via GitHub (recomendado)

1. Faça push do projeto para um repositório GitHub
2. Acesse [vercel.com](https://vercel.com) e clique em **"Add New Project"**
3. Importe o repositório
4. Configure as variáveis de ambiente (opcional — veja `.env.example`)
5. Clique em **Deploy**

### Opção 2 — Via CLI

```bash
npm install -g vercel
vercel login
vercel --prod
```

---

## Estrutura de pastas

```
src/
├── app/
│   ├── api/                    # Route Handlers (endpoints internos)
│   │   ├── fixed-income/       # BCB SGS
│   │   ├── brazil-indices/     # Ibovespa, SMAL, IBrX, IDIV
│   │   ├── sectors/            # Setores B3 com ações
│   │   ├── intl-indices/       # S&P 500, Nasdaq, etc.
│   │   ├── currencies/         # USD/BRL, EUR/BRL, etc.
│   │   ├── commodities/        # Ouro, Petróleo, etc.
│   │   ├── cryptos/            # Top 10 CoinGecko
│   │   └── search/             # Busca Yahoo Finance
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── dashboard/              # Componentes de seção
│   │   ├── Dashboard.tsx       # Componente raiz (client)
│   │   ├── Navbar.tsx          # Header sticky com filtros
│   │   ├── TopBar.tsx          # Cards de resumo
│   │   ├── SearchBar.tsx       # Busca global
│   │   ├── FixedIncome.tsx
│   │   ├── IndicesSection.tsx  # Reutilizado para B3 e internacional
│   │   ├── SectorsSection.tsx  # Cards + modal lateral
│   │   ├── CurrenciesSection.tsx
│   │   ├── CommoditiesSection.tsx
│   │   └── CryptoSection.tsx
│   └── ui/                     # Componentes reutilizáveis
│       ├── ChangeChip.tsx      # Variação % com cor condicional
│       ├── MiniChart.tsx       # Sparkline 30 dias
│       ├── PeriodsTable.tsx    # Tabela multi-período genérica
│       ├── SectionHeader.tsx
│       ├── Skeleton.tsx        # Loading states
│       └── ErrorBanner.tsx
│
├── hooks/
│   ├── useDashboard.ts         # Hook central de dados
│   └── useSearch.ts            # Hook de busca com debounce
│
├── services/
│   ├── bcb.ts                  # Banco Central do Brasil SGS
│   ├── market.ts               # Yahoo Finance / Brapi (índices, FX, commodities, setores)
│   └── coingecko.ts            # CoinGecko (cripto)
│
├── lib/
│   ├── cache.ts                # Cache em memória no servidor
│   └── utils.ts                # Formatadores e helpers
│
└── types/
    └── index.ts                # Todos os tipos TypeScript
```

---

## Como adicionar novas APIs

### Trocar Yahoo Finance por Brapi.dev

Em `src/services/market.ts`, a função `fetchBrapiQuotes` já está implementada.
Basta definir `BRAPI_TOKEN=seu_token` no `.env.local` — o serviço usa automaticamente.

### Adicionar novo ativo a um setor

Em `src/services/market.ts`, localize `SECTOR_DEFINITIONS` e adicione o ticker:

```ts
petroleo: {
  stocks: [
    { ticker: 'PETR4.SA', name: 'Petrobras PN' },
    { ticker: 'NOVA_EMPRESA.SA', name: 'Nova Empresa' }, // ← adicione aqui
  ],
}
```

### Adicionar nova commodity

Em `src/services/market.ts`, localize `COMMODITY_LIST` e adicione:

```ts
{ ticker: 'PA=F', name: 'Paládio', unit: 'USD/oz' },
```

### Adicionar novo índice internacional

Em `src/services/market.ts`, localize `INTL_INDICES` e adicione:

```ts
{ ticker: '^N225', name: 'Nikkei 225' },
```

---

## Roadmap (funcionalidades futuras preparadas na arquitetura)

- [ ] **Alertas de preço** — hook `useAlerts` + WebSocket ou polling
- [ ] **Carteira personalizada** — localStorage + componente `Portfolio`
- [ ] **Relatórios em PDF** — `jspdf` ou rota de exportação server-side
- [ ] **Alpha Vantage** — dados históricos anuais mais precisos (25 req/dia grátis)
- [ ] **Gráficos expandidos** — modal com gráfico completo via Recharts LineChart

---

## Observações importantes

- O projeto usa o endpoint **público** do Yahoo Finance. Em produção de alta escala, considere Yahoo Finance via RapidAPI ou Brapi.dev para garantir disponibilidade.
- O cache em memória (`src/lib/cache.ts`) **reseta a cada deploy** na Vercel. Para persistência, substitua por Redis (Upstash tem plano gratuito) ou KV da Vercel.
- Os dados são puramente informativos. Não use para decisões de investimento sem validação adicional das fontes.
