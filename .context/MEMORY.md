# MEMORY — Conhecendo Ilhabela ERP (Tindo Next)

## Origem do Projeto
- Engenharia reversa completa do ERP legado **TINDO** (`https://app.tindo.com.br/tindo/login.xhtml` - JSF 2.2 / PrimeFaces Spark Layout).
- Conta auditada: `conhecendoilhabela@gmail.com` (`781 - Felipe Luiz de Oliveira Lima`, empresa `CONHECENDO ILHABELA`).

## Stack e Decisões Técnicas
- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS v3.4 (`darkMode: 'class'`).
- **Ícones:** `lucide-react` exclusivamente (zero emojis como ícones de UI).
- **Persistência:** `ErpContext` sincronizado em `localStorage` (`ilhabela_tindo_erp_v1`), com botão para restaurar dados originais de fábrica.
- **Identidade Visual:** Dark Mode Marítimo (`slate-950`/`slate-900`) como padrão + alternância para Modo Claro Tindo Ocean (`#F0F9FF`/`#0EA5E9`).

## Dados Reais Mapeados
- **Frota:** Lancha Vitare 760 (`00`, 14 pax), Lancha CF 29 Pés (`01`, 26 pax), Lancha CF 29 Pés (`02`, 26 pax).
- **Contas Bancárias:** `C6 BANK - Ag: 0001 | Conta: 41942027-4` (Open Finance) e `Caixinha - Ag: 00000 | Conta: 00000`.
- **Equipe:** Felipe Luiz de Oliveira Lima, Luana, Leonardo, Lucas, Venda online.
