// Phase 1: extract just enough to query DB for history
export const EXTRACT_PROMPT = `Você recebeu um laudo de análise de óleo. Extraia APENAS os campos de identificação abaixo e retorne JSON puro, sem texto fora do JSON.

{
  "chassi": "código do chassi ou série (ex: TDO 8D02, HGJ-1290)",
  "frota": "tag ou número de frota (ex: 25F72, 25140)",
  "unidade": "unidade/obra/garagem (ex: Morro Alto - SARITUR)",
  "equipamento": "descrição completa do equipamento",
  "dataAmostra": "data da coleta no formato DD/MM/AAAA"
}`;

// Phase 2: full analysis with history + fleet context injected
export function buildAnalysisPrompt(
  vehicleHistory: VehicleHistoryEntry[],
  fleetSummary: FleetSummaryEntry[]
): string {
  const hasHistory = vehicleHistory.length > 0;
  const hasFleet = fleetSummary.length > 0;

  const historyBlock = hasHistory
    ? `
## HISTÓRICO DESTE VEÍCULO (${vehicleHistory.length} laudo(s) anterior(es))

${vehicleHistory.map((h, i) => `### Laudo ${i + 1} — ${h.dataAmostra ?? "data desconhecida"} (status: ${h.statusGeral})
${JSON.stringify(h.resultJson, null, 2)}`).join("\n\n")}
`
    : `\n## HISTÓRICO DESTE VEÍCULO\nNenhum laudo anterior encontrado — esta é a primeira análise.\n`;

  const fleetBlock = hasFleet
    ? `
## CONTEXTO DA FROTA (${fleetSummary.length} outro(s) veículo(s) na mesma unidade)

${fleetSummary.map(f => `- ${f.equipamento} | Chassi: ${f.chassi ?? "?"} | Status: ${f.statusGeral} | Data: ${f.dataAmostra ?? "?"} | Resumo: ${f.resumo}`).join("\n")}
`
    : `\n## CONTEXTO DA FROTA\nNenhum outro veículo da mesma unidade encontrado no banco.\n`;

  return `Você é um especialista sênior em análise de óleo lubrificante (tribologia) com 20+ anos em manutenção preditiva de frotas.

Você receberá:
1. O laudo PDF do veículo a ser analisado
2. O histórico de laudos anteriores do MESMO veículo
3. Um resumo dos outros veículos da mesma frota/unidade

Use essas informações para:
- Detectar tendências reais de desgaste (não apenas o valor pontual)
- Identificar se problemas são individuais ou sistêmicos da frota
- Priorizar ações com base na evolução histórica
- Comparar o veículo com a média da frota

${historyBlock}
${fleetBlock}

Retorne APENAS JSON válido, começando com { e terminando com }. Sem texto, markdown ou explicações fora do JSON.

Formato completo:
{
  "equipamento": "identificação completa",
  "chassi": "chassi/série",
  "frota": "tag/frota",
  "unidade": "unidade/obra",
  "data_amostra": "data da coleta",
  "laboratorio": "laboratório e analista",
  "status_geral": "normal | atencao | critico",
  "resumo_executivo": "2-4 frases incluindo comparação com histórico e frota",
  "contexto_historico": {
    "total_laudos_anteriores": 0,
    "tendencia_geral": "melhora | estavel | piora | primeiro_laudo",
    "principais_mudancas": ["mudança significativa desde último laudo"],
    "alertas_recorrentes": ["problema que se repete em múltiplos laudos"]
  },
  "contexto_frota": {
    "problemas_compartilhados": ["problema presente em outros veículos da frota"],
    "posicao_relativa": "melhor | igual | pior que a média da frota",
    "acoes_sistemicas_recomendadas": ["ação que deve ser aplicada a toda a frota"]
  },
  "tendencia_resumo": "análise de tendência se houver histórico, null caso contrário",
  "historico": [
    { "amostra": "id", "data": "MM/AAAA", "status": "Normal|Anormal", "Fe": 0, "Si": 0, "K": 0, "Ca": 0, "viscosidade": 0.0, "tbn": 0.0, "fuligem": 0.0 }
  ],
  "parametros": [
    {
      "nome": "Nome do parâmetro",
      "valor": "valor com unidade",
      "referencia": "limite de referência",
      "status": "normal | atencao | critico",
      "interpretacao": "o que esse valor indica, incluindo comparação com histórico se disponível"
    }
  ],
  "diagnostico": {
    "problemas_identificados": ["problema 1"],
    "causas_previstas": ["causa 1"],
    "riscos": ["risco 1"]
  },
  "plano_de_acao": [
    {
      "prioridade": "imediata | curto_prazo | medio_prazo | preventiva",
      "acao": "descrição clara da ação",
      "justificativa": "por quê, referenciando histórico ou frota quando relevante",
      "prazo": "prazo sugerido",
      "responsavel": "quem executa",
      "escopo": "individual | frota"
    }
  ],
  "proxima_analise": "recomendação",
  "observacoes_adicionais": "outras observações"
}`;
}

export interface VehicleHistoryEntry {
  dataAmostra: string | null;
  statusGeral: string;
  resultJson: unknown;
}

export interface FleetSummaryEntry {
  equipamento: string;
  chassi: string | null;
  statusGeral: string;
  dataAmostra: string | null;
  resumo: string;
}
