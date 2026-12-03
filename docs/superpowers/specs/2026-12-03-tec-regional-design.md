# Função "Técnico Regional" — design curto

## Por quê
Pedido do Felipe Perin (03/12/2026): um "semi admin" que trabalha em todas as
escolas de uma ou mais regionais escolhidas pelo admin, sem acesso às demais.

## Objetivos / não-objetivos
- Objetivo: o Tec Regional alterna entre as escolas das suas regionais e faz
  nelas tudo o que um usuário comum faz na própria escola.
- Não-objetivo: Gestão (usuários, auditoria, unidades, chamados) segue só do admin.
- Não-objetivo: importação em lote de Tec Regional (cadastro só pelo formulário).
- Anti-objetivo: Tec Regional conseguir entrar em escola fora das suas regionais.

## Abordagens
1. **Reusar `profiles.ue` + seletor de escola do admin (escolhida).** Páginas e
   guards já se guiam por `ue`; basta restringir quem pode gravar qual `ue`.
2. Um contexto "escola ativa" separado (cookie/sessão) para o Tec Regional —
   descartado: duplica a regra de acesso e exigiria mexer em todas as páginas e guards.

## Design
- `role = 'tec_regional'` (rótulo "Técnico Regional"). `role` é text sem CHECK.
- Nova coluna `profiles.regionais_gerenciadas text[]` (valores = `escolas.regional`).
- `permissoes.ts`: tec_regional tem os mesmos módulos do usuário.
- Seletor de escola: lista só escolas das regionais dele, sem "Visualização Geral".
- `updateSelectedSchool`: servidor recusa escola fora das regionais.
- Ao salvar as regionais de um Tec Regional, se o `ue` atual saiu do escopo, vira null.
- Tela Usuários: opção "Técnico Regional" na Função; com ela, seleção múltipla de
  regionais e sem "Escola Vinculada". Criar e editar. Lista/filtro reconhecem o valor.

## Fica para o builder
Layout exato da seleção múltipla; texto de ajuda.
