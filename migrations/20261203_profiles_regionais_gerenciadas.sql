-- Regionais que um Tecnico Regional (role = 'tec_regional') pode administrar.
--
-- O Tecnico Regional alterna entre as escolas dessas regionais pelo seletor do
-- topo, que grava profiles.ue - o mesmo mecanismo do admin. O servidor recusa
-- escola fora da lista (src/lib/tec-regional.ts). Os valores sao os mesmos de
-- escolas.regional. Para admin e usuario comum a lista fica vazia.
--
-- profiles.role e text sem CHECK: o valor 'tec_regional' nao precisa de
-- alteracao no banco alem desta coluna.
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS regionais_gerenciadas text[] NOT NULL DEFAULT '{}';

COMMENT ON COLUMN public.profiles.regionais_gerenciadas IS
  'Regionais (valores de escolas.regional) que o Tecnico Regional administra. Vazio para os demais perfis.';
