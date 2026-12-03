export type ProfileRole = 'admin' | 'user' | 'tec_regional';

/** Rotulo de cada funcao na tela. */
export const ROTULO_FUNCAO: Record<ProfileRole, string> = {
  admin: 'Administrador',
  user: 'Usuário',
  tec_regional: 'Técnico Regional',
};

export type Escola = {
  id: string;
  escolar: string;
  regional?: string | null;
  cidade?: string | null;
  inep?: string | null;
};

export type Profile = {
  id: string; // uuid
  name?: string;
  email: string;
  role?: ProfileRole;
  modules?: string[];
  ue?: string | null; // uuid da escola
  /** Com escola, espelha escolas.regional; sem escola (admin, equipe de regional), e a informada no cadastro. */
  regional?: string | null;
  /** So para tec_regional: regionais (valores de escolas.regional) cujas escolas ele pode acessar. */
  regionais_gerenciadas?: string[] | null;
  escolas_favoritas?: string[];
  /** IDs dos tutoriais de tela ja concluidos. Vazio = ainda sera obrigado a ver. */
  tutoriais_vistos?: string[];
  active: boolean;
  escolas?: Partial<Escola> | null;
  created_at: string; // timestamp with time zone
  updated_at: string; // timestamp with time zone
};

export type HorarioAula = {
  id: string;
  inicio: string; // "HH:mm"
  fim: string; // "HH:mm"
  tem_intervalo_depois?: boolean;
};

export type Turno = {
  id: string;
  escola_id: string;
  nome: string;
  ativo: boolean;
  dias_semana: string[];
  aulas_por_dia: number;
  horarios: HorarioAula[];
  created_at: string;
};

export type NivelEnsino = {
    id: string;
    escola_id: string;
    nome: string;
    sigla: string;
    created_at: string;
};

export type ComponenteCurricular = {
    id: string;
    escola_id: string;
    nome: string;
    sigla: string;
    created_at: string;
};

export type LivreDocenciaPeriodo = 'matutino' | 'vespertino' | 'noturno';

export type LivreDocenciaItem = {
    dia: string;
    periodo: LivreDocenciaPeriodo;
};

/**
 * Geminação decidida no cadastro do PROFESSOR, e não na tela de geração.
 *
 * `ConfiguracaoGerminacao` é por componente: "Matemática 2x" vale para todos os
 * professores de Matemática. Isto aqui é o acordo com um docente específico e
 * vence aquela configuração nas turmas/disciplinas em que ele dá aula — dois
 * professores da mesma matéria podem sair com regras diferentes na mesma grade.
 */
export type GeminacaoPersonalizada = {
    /** Maior emenda de aulas seguidas da disciplina, e tamanho do bloco pedido. `1` = sem geminação. */
    max_consecutivas: 1 | 2 | 3;
    /** Quantas aulas da disciplina cabem no dia, no total — teto, não piso. Nunca menor que `max_consecutivas`. */
    max_no_dia: 1 | 2 | 3 | 4;
};

/**
 * O acordo por MATÉRIA: `componente_id` → regra.
 *
 * O mesmo professor aceita dobradinha em Matemática e recusa em Projeto de
 * Vida, então a regra não pode ser uma só para a pessoa inteira. Matéria sem
 * entrada aqui segue a configuração da tela de geração, como todo mundo.
 *
 * `undefined`/`null` = nenhuma personalização. Ler sempre por
 * `regraDaMateria` (`src/lib/geminacao-professor.ts`), que trata também o
 * formato antigo, de quando a regra era única por professor.
 */
export type GeminacaoPorComponente = Record<string, GeminacaoPersonalizada>;

export type Professor = {
    id: string;
    escola_id: string;
    cpf: string;
    nome_completo: string;
    nome_horario: string;
    email?: string | null;
    turnos_ids: string[];
    aulas_disponiveis: number;
    aulas_planejamento: number;
    restricoes?: any;
    livre_docencia?: LivreDocenciaItem[];
    sem_preferencia_livre_docencia?: boolean;
    justificativa?: string | null;
    dias_preferidos?: string[]; // Dias preferidos para concentração de aulas
    geminacao_personalizada?: GeminacaoPorComponente | null;
    created_at: string;
};

export type SolicitacaoRestricao = {
    id: string;
    professor_id: string;
    token: string;
    status: 'pendente' | 'respondido' | 'concluido';
    dados_temp: any;
    livre_docencia_temp?: LivreDocenciaItem[];
    sem_preferencia_livre_docencia_temp?: boolean;
    justificativa?: string | null;
    expires_at: string;
    created_at: string;
};

// This will be the type returned by the main get action
export type ProfessorComDados = Professor & {
    componentes: Pick<ComponenteCurricular, 'id' | 'nome' | 'sigla'>[];
    turnos: Turno[];
    aulas_atribuidas?: number;
    alocacoes?: { turma_nome: string; serie_nome: string; aulas: number; componente_nome: string }[];
    solicitacao_pendente?: SolicitacaoRestricao | null;
};

/**
 * Aula travada em dia/horário fixo, por turma.
 *
 * Era por série (`series_aulas_fixas`), o que obrigava todas as turmas ao mesmo
 * slot. A "aula coletiva" (`compartilhada` + `professor_responsavel_id`) saiu
 * junto na migração: cada turma tem a sua aula, com o professor que ela já tem
 * alocado. As colunas homônimas em `horario_aulas` continuam existindo para as
 * grades publicadas antes disso.
 */
export type TurmaAulaFixa = {
  id: string;
  turma_id: string;
  componente_id: string;
  tipo_aula: 'presencial' | 'nao_presencial';
  dia_semana: string;
  aula_index: number;
  created_at: string;
  updated_at: string;
};

export type Serie = {
  id: string;
  escola_id: string;
  nome: string;
  nivel_ensino_id: string;
  turno_id: string;
  aulas_nao_presenciais_semanais: number;
  restricoes?: any; // JSONB for restrictions
  created_at: string;
};

export type SerieComponente = {
  serie_id: string;
  componente_id: string;
  aulas_presenciais: number;
  aulas_nao_presenciais: number;
};

// This type represents the comprehensive data needed for the /serie page
export type SerieComDados = Serie & {
  nivel_ensino: Pick<NivelEnsino, 'id' | 'nome' | 'sigla'>;
  turno: Turno;
  componentes: (SerieComponente & {
      componente: Pick<ComponenteCurricular, 'id' | 'nome' | 'sigla'>;
  })[];
  total_aulas_presenciais_semanais: number;
  total_aulas_presenciais_distribuidas: number;
  total_aulas_nao_presenciais_distribuidas: number;
  turmas_count: number;
};


// --- TURMAS ---

export type Turma = {
    id: string;
    escola_id: string;
    serie_id: string;
    nome: string; // e.g., 'A', 'B'
    created_at: string;
};

export type TurmaProfessor = {
    turma_id: string;
    componente_id: string;
    professor_id: string;
};

export type TurmaComDados = Turma & {
    serie: Pick<Serie, 'id' | 'nome' | 'turno_id' | 'restricoes'> & {
        componentes: (SerieComponente & {
            componente: Pick<ComponenteCurricular, 'id' | 'nome' | 'sigla'>;
        })[];
    };
    professores: (TurmaProfessor & {
        professor: Pick<Professor, 'id' | 'nome_horario'>;
    })[];
    aulas_fixas: TurmaAulaFixa[];
};


// --- HORARIO ---

export type ChecklistItemStatus = 'ok' | 'warning' | 'error';

export type ChecklistItem = {
    id: string;
    title: string;
    description: string;
    status: ChecklistItemStatus;
    details?: string;
    link?: string;
};

export type ChecklistReportData = ChecklistItem[];

export type Horario = {
  id: string;
  escola_id: string;
  turno_id: string;
  nome: string;
  status: 'em_rascunho' | 'publicado' | 'pre_producao';
  created_at: string;
  /** Aulas que o gerador não conseguiu alocar. null/ausente = grade completa. */
  pendencias?: PendenciaDetalhada[] | null;
};

export type HorarioAulaGerada = {
  id: string;
  horario_id: string;
  turma_id: string;
  componente_id: string;
  professor_id: string | null;
  dia_semana: string;
  aula_index: number;
  tipo: 'presencial' | 'nao_presencial';
  /**
   * Turno físico onde a aula acontece. Existe na tabela desde sempre; faltava
   * no tipo, e sem ele a agenda do professor não conseguia dizer em que grade
   * cada aula entra sem cair no `any`.
   */
  turno_id?: string | null;
  // Fixed/shared class tracking (mirrors DB columns added in aulas_fixas migration)
  aula_fixa_id?: string | null;
  compartilhada?: boolean;
  aula_compartilhada_id?: string | null;
};

export type TurmaConfigHorario = {
    id: string;
    serie: {
        id: string;
        componentes: {
            componente_id: string;
            aulas_presenciais: number;
            aulas_nao_presenciais: number;
            componente: Pick<ComponenteCurricular, 'id' | 'nome' | 'sigla'>;
        }[];
    };
    professores: {
        componente_id: string;
        professor: {
            nome_horario: string;
        } | null;
    }[];
};

export type HorarioCompleto = Horario & {
    turno: Turno;
    turno_oposto?: Turno;
    aulas: (HorarioAulaGerada & {
        componente: Pick<ComponenteCurricular, 'id' | 'nome' | 'sigla'>;
        professor: Pick<Professor, 'id' | 'nome_horario' | 'nome_completo' | 'restricoes' | 'livre_docencia' | 'sem_preferencia_livre_docencia' | 'turnos_ids'> | null;
        turma: Pick<Turma, 'id' | 'nome'>;
    })[];
    outras_aulas_publicadas?: (HorarioAulaGerada & {
        componente: Pick<ComponenteCurricular, 'id' | 'nome' | 'sigla'>;
        professor: Pick<Professor, 'id' | 'nome_horario' | 'nome_completo' | 'restricoes' | 'livre_docencia' | 'sem_preferencia_livre_docencia' | 'turnos_ids'> | null;
        turma: Pick<Turma, 'id' | 'nome'>;
        horario: { turno: Turno };
    })[];
    turmas_config: TurmaConfigHorario[];
};

export type ConfiguracaoGerminacao = {
    componente_id: string;
    geminar: boolean;
    tamanho_bloco: number;
};

export type PendenciaDetalhada = {
    turma_nome: string;
    disciplina_nome: string;
    professor_nome: string | null;
    tipo_aula: 'presencial' | 'nao_presencial';
    motivo_real: string;
};

/**
 * Veredito sobre a existência de solução.
 *
 * `impossivel` é uma prova: com estes dados nenhuma arrumação funcionaria, e
 * gerar de novo não adianta. `indeterminado` significa que a busca não achou
 * solução e as verificações também não acharam prova de que não exista — pode
 * haver uma, difícil de encontrar. A tela precisa distinguir os dois: mandar o
 * usuário desfazer restrições quando o problema era só a busca custa caro.
 */
export type CertificadoInviabilidade = {
  veredito: 'impossivel' | 'indeterminado';
  causas: {
    tipo: 'carga_turma' | 'carga_professor' | 'horario_sem_cobertura';
    titulo: string;
    detalhe: string;
    correcao: string;
  }[];
  observacoes: string[];
};

export type DiagnosticoFalha = {
  /** Prova de inviabilidade, quando existe. Ausente em diagnósticos antigos. */
  certificado?: CertificadoInviabilidade;
  causasIdentificadas: {
    tipo: 'excess_ban' | 'excess_folga' | 'choque_turno_oposto' | 'choque_turno_local' | 'falta_slot_turma' | 'geminacao_impossivel' | 'restricao_serie' | 'sem_professor' | 'heuristica_busca';
    descricao: string;
    sugestao: string;
    professoresAfetados: string[];
    turmasAfetadas: string[];
    impacto: number;
  }[];
  pendenciasDetalhadas: PendenciaDetalhada[];
};
