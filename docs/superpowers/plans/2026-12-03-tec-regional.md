# Técnico Regional Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Nova função `tec_regional` que alterna entre as escolas de uma ou mais regionais e trabalha nelas como usuário comum.

**Architecture:** Reusa `profiles.ue` como "escola atual" (mesmo mecanismo do admin). O servidor só deixa o Tec Regional gravar um `ue` cuja escola pertença a `profiles.regionais_gerenciadas`; páginas e guards existentes, que já se guiam por `ue`, não mudam.

**Tech Stack:** Next.js 15 Server Actions, Postgres (shim `src/lib/db`), shadcn/ui.

**Spec:** `docs/superpowers/specs/2026-12-03-tec-regional-design.md`

## Global Constraints
- Valor do role: `tec_regional`; rótulo na tela: "Técnico Regional".
- Coluna: `profiles.regionais_gerenciadas text[]`, valores iguais a `escolas.regional`.
- Gestão (usuarios, auditoria, unidades, chamados) continua só do admin.
- Sem testes automatizados no repo: verificação por script `npx tsx`, `npm run typecheck`, `npm run lint` e navegador.
- Commits sem linha Co-Authored-By do Claude (preferência do usuário).

## Review Focus
1. Tec Regional chama `updateSelectedSchool` com id de escola de outra regional → recusado.
2. Admin remove a regional da escola atual do Tec Regional → `ue` vira null ao salvar.
3. Tec Regional com `regionais_gerenciadas` vazio/null → seletor vazio, nenhuma troca aceita.
4. Comparação de regional com espaços/caixa diferentes ("PALMAS " vs "Palmas") → tratar igual.
5. Trocar a função de Tec Regional para Usuário/Admin → `regionais_gerenciadas` vira `[]`.

---

### Task 1: Migration, tipos e regra pura de escopo

**Files:**
- Create: `migrations/20261203_profiles_regionais_gerenciadas.sql`
- Create: `src/lib/tec-regional.ts`
- Create: `scripts/testar-tec-regional.ts`
- Modify: `src/lib/types.ts` (`ProfileRole`, `Profile`)

**Interfaces:**
- Produces: `ProfileRole = 'admin' | 'user' | 'tec_regional'`; `Profile.regionais_gerenciadas?: string[] | null`
- Produces: `normalizarRegional(r: string | null | undefined): string` (trim + upper)
- Produces: `escolaNoEscopoRegional(regionais: string[] | null | undefined, regionalDaEscola: string | null | undefined): boolean`

- [ ] Script `scripts/testar-tec-regional.ts` com `node:assert`: `escolaNoEscopoRegional(['PALMAS'], 'PALMAS') === true`; `(['PALMAS'], ' palmas ') === true`; `(['PALMAS'], 'GURUPI') === false`; `([], 'PALMAS') === false`; `(null, 'PALMAS') === false`; `(['PALMAS'], null) === false`.
- [ ] `npx tsx scripts/testar-tec-regional.ts` → falha (módulo não existe).
- [ ] Implementar `src/lib/tec-regional.ts` e tipos; migration `ADD COLUMN IF NOT EXISTS regionais_gerenciadas text[] NOT NULL DEFAULT '{}'` + COMMENT.
- [ ] Script → "ok". `node scripts/aplicar-migration.js 20261203_profiles_regionais_gerenciadas.sql --simular` → sem erro; depois aplicar no banco local.
- [ ] Commit.

### Task 2: Servidor — troca de escola e cadastro

**Files:**
- Modify: `src/app/(app)/profile/actions.ts` (`updateSelectedSchool`)
- Modify: `src/app/(app)/usuarios/actions.ts` (`updateUserPermissions`, `createUserSchema`, `NovaConta`, `criarConta`, `createUser`)
- Modify: `src/lib/permissoes.ts` (só o comentário: tec_regional = módulos do usuário)
- Modify: `src/app/(app)/chamados/actions.ts:100` (rótulo do perfil)

**Interfaces:**
- Consumes: `escolaNoEscopoRegional`, `ProfileRole`
- Produces: `updateUserPermissions(userId, role: ProfileRole, ue, escolas_favoritas?, regional?, regionais_gerenciadas?: string[])`; `createUser` aceita `regionais_gerenciadas?: string[]`

- [ ] `updateSelectedSchool`: se `role === 'tec_regional'` e `schoolId !== null`, buscar `escolas.regional` do id e recusar se `!escolaNoEscopoRegional(perfil.regionais_gerenciadas, regional)`. Regra de admin/user inalterada.
- [ ] `updateUserPermissions` / `criarConta`: tec_regional grava `regionais_gerenciadas` (normalizado, sem vazios, exige ≥1 → erro "Escolha ao menos uma regional."), `escolas_favoritas: []`, `regional: null`; mantém o `ue` atual só se a escola dele estiver no escopo novo, senão `null` (no create: `ue = null`). Demais roles gravam `regionais_gerenciadas: []`.
- [ ] `npm run typecheck` → sem erros novos.
- [ ] Commit.

### Task 3: Telas — seletor de escola e Usuários

**Files:**
- Modify: `src/components/school-selector.tsx`
- Modify: `src/app/(app)/usuarios/create-user-sheet.tsx`
- Modify: `src/app/(app)/usuarios/edit-permissions-sheet.tsx`
- Modify: `src/app/(app)/usuarios/users-client.tsx` (filtro Função + badge)

**Interfaces:**
- Consumes: `escolaNoEscopoRegional`, actions da Task 2

- [ ] Seletor: tec_regional usa o mesmo combobox do admin com `allEscolas` filtrado por `escolaNoEscopoRegional`, agrupado por regional, sem "Visualização Geral" e sem abas de favoritas.
- [ ] Sheets: opção `tec_regional` "Técnico Regional"; com ela, esconder Regional/Escola/Favoritas e mostrar multi-seleção de regionais (Popover+Command com check, badges removíveis, mesmo padrão das favoritas). Texto de ajuda da Função cita o Técnico Regional.
- [ ] Lista: filtro Função ganha "Técnico Regional"; badge mostra rótulo legível.
- [ ] `npm run typecheck` e `npm run lint` → sem erros novos.
- [ ] Navegador (dev, porta 9002): criar Tec Regional com 1 regional, logar como ele, ver só escolas da regional no seletor, trocar escola, abrir Professores; Gestão negada.
- [ ] Commit.
