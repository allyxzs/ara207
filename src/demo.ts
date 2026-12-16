import { analisarReuniao, formatarAnalise, type Reuniao } from "./reuniao.ts";

// Demo determinística offline: dados fictícios fixos, referência fixa.
export const DATA_REFERENCIA = "2026-12-16";

export function reuniaoDemo(): Reuniao {
  return {
    titulo: "Planejamento semanal do produto (fictício)",
    objetivo: "Decidir prioridades da semana e destravar o lançamento",
    duracaoMin: 45,
    participantes: ["Ana", "Bruno", "Carla", "Diego", "Elisa", "Fábio"],
    pauta: [
      { tema: "Abertura e objetivo", responsavel: "Ana", minutos: 5, objetivo: "alinhar o que sai decidido hoje", tipo: "informe" },
      { tema: "Prioridades da semana", responsavel: "Bruno", minutos: 15, objetivo: "decidir as 3 prioridades", tipo: "decisão" },
      { tema: "Bloqueio do lançamento", responsavel: "Carla", minutos: 15, objetivo: "destravar a dependência de infra", tipo: "decisão" },
      { tema: "Riscos e próximos passos", responsavel: "Ana", minutos: 5, objetivo: "registrar donos e prazos", tipo: "discussão" },
    ],
    decisoes: [
      { texto: "Congelar escopo da versão 2.1", responsavel: "Bruno", prazo: "2026-12-18" },
      { texto: "Revisar custos de infra", responsavel: "Carla", prazo: "2026-12-19" },
    ],
  };
}

export function reuniaoBaguncadaDemo(): Reuniao {
  return {
    titulo: "Reunião de alinhamento geral (fictícia)",
    duracaoMin: 30,
    participantes: Array.from({ length: 16 }, (_, i) => `Pessoa ${i + 1}`),
    pauta: [
      { tema: "Atualizações de cada área", minutos: 25, tipo: "informe" },
      { tema: "Assuntos diversos", minutos: 20 },
    ],
    decisoes: [{ texto: "Melhorar a comunicação" }],
  };
}

export function demoTexto(): string {
  const boa = reuniaoDemo();
  const ruim = reuniaoBaguncadaDemo();
  return (
    `ARA 207 · Reuniões Produtivas — demo (referência ${DATA_REFERENCIA}, dados fictícios)\n\n` +
    `== Reunião com pauta e decisões ==\n${formatarAnalise(boa, analisarReuniao(boa))}\n` +
    `== Reunião sem pauta enxuta (para contraste) ==\n${formatarAnalise(ruim, analisarReuniao(ruim))}`
  );
}
