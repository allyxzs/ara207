// ARA 207 · Reuniões Produtivas — núcleo de análise (puro, testável, offline).

export interface ItemPauta {
  tema: string;
  responsavel?: string;
  minutos: number;
  objetivo?: string;
  tipo?: string; // decisão | informe | discussão | brainstorm
}

export interface Decisao {
  texto: string;
  responsavel?: string;
  prazo?: string;
}

export interface Reuniao {
  titulo: string;
  duracaoMin: number;
  participantes: string[];
  pauta: ItemPauta[];
  decisoes?: Decisao[];
  objetivo?: string;
}

export interface ItemCronograma extends ItemPauta {
  inicioMin: number;
  fimMin: number;
  estoura: boolean;
}

export interface AnaliseReuniao {
  pontuacao: number;
  veredito: string;
  totalPautaMin: number;
  folgaMin: number;
  pessoaMinutos: number;
  custoHoras: number;
  cronograma: ItemCronograma[];
  alertas: string[];
  sugestoes: string[];
  decisoesCompletas: number;
  decisoesTotal: number;
}

const RE_SEGREDO = /(token|senha|password|secret|api[_-]?key|bearer)\s*[:=]?\s*\S+/gi;
const RE_EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/g;

export function mascararSegredos(s: string): string {
  return s.replace(RE_SEGREDO, "$1=•••").replace(RE_EMAIL, "•••@•••");
}

function limpo(s: string | undefined): string {
  return mascararSegredos((s ?? "").trim());
}

function limitar(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function analisarReuniao(entrada: Reuniao): AnaliseReuniao {
  const duracao = Math.max(0, entrada.duracaoMin || 0);
  const participantes = (entrada.participantes ?? []).map((p) => limpo(p)).filter(Boolean);
  const pauta: ItemPauta[] = (entrada.pauta ?? []).map((i) => ({
    tema: limpo(i.tema) || "(sem tema)",
    responsavel: limpo(i.responsavel),
    minutos: Math.max(0, i.minutos || 0),
    objetivo: limpo(i.objetivo),
    tipo: limpo(i.tipo) || "discussão",
  }));
  const decisoes: Decisao[] = (entrada.decisoes ?? []).map((d) => ({
    texto: limpo(d.texto),
    responsavel: limpo(d.responsavel),
    prazo: limpo(d.prazo),
  }));

  let relogio = 0;
  const cronograma: ItemCronograma[] = pauta.map((item) => {
    const inicioMin = relogio;
    relogio += item.minutos;
    return { ...item, inicioMin, fimMin: relogio, estoura: relogio > duracao };
  });
  const totalPautaMin = relogio;
  const folgaMin = duracao - totalPautaMin;
  const pessoaMinutos = duracao * participantes.length;

  const semResponsavel = pauta.filter((i) => !i.responsavel).length;
  const semObjetivo = pauta.filter((i) => !i.objetivo).length;
  const semTempo = pauta.filter((i) => i.minutos <= 0).length;
  const informes = pauta.filter((i) => i.tipo === "informe");
  const minutosInforme = informes.reduce((s, i) => s + i.minutos, 0);
  const decisoesCompletas = decisoes.filter((d) => d.texto && d.responsavel && d.prazo).length;

  // Pontuação: tempo que cabe, pauta com dono/objetivo, decisões registradas.
  let pontos = 100;
  if (duracao <= 0) pontos -= 40;
  if (folgaMin < 0) pontos -= Math.min(35, Math.abs(folgaMin) * 2);
  if (folgaMin > duracao * 0.4 && duracao > 0) pontos -= 10; // folga demais = pauta frouxa
  pontos -= semResponsavel * 8;
  pontos -= semObjetivo * 6;
  pontos -= semTempo * 10;
  if (pauta.length === 0) pontos -= 45;
  if (participantes.length === 0) pontos -= 15;
  if (participantes.length > 12) pontos -= 10;
  if (!limpo(entrada.objetivo)) pontos -= 10;
  if (decisoes.length === 0) pontos -= 8;
  pontos -= (decisoes.length - decisoesCompletas) * 7;
  if (minutosInforme > duracao * 0.5 && duracao > 0) pontos -= 12;
  const pontuacao = limitar(Math.round(pontos), 0, 100);

  const alertas: string[] = [];
  const sugestoes: string[] = [];
  if (folgaMin < 0) {
    alertas.push(`Pauta estoura a reunião em ${Math.abs(folgaMin)} min (${totalPautaMin} min de pauta para ${duracao} min).`);
    sugestoes.push("Corte ou adie itens, ou aumente a duração com consciência do custo.");
  } else if (duracao > 0) {
    alertas.push(`Pauta cabe: ${totalPautaMin} min planejados, ${folgaMin} min de folga para imprevistos.`);
  }
  if (semResponsavel > 0) {
    alertas.push(`${semResponsavel} item(ns) da pauta sem responsável.`);
    sugestoes.push("Cada item precisa de uma pessoa que conduz e responde pelo resultado.");
  }
  if (semObjetivo > 0) {
    alertas.push(`${semObjetivo} item(ns) sem objetivo declarado.`);
    sugestoes.push("Escreva o objetivo como decisão: “decidir X”, “alinhar Y”, “destravar Z”.");
  }
  if (semTempo > 0) sugestoes.push("Item sem tempo vira conversa infinita: estime minutos para todos.");
  if (minutosInforme > duracao * 0.5 && duracao > 0) {
    alertas.push(`${minutosInforme} min são só informe — mais da metade da reunião.`);
    sugestoes.push("Informe vai por escrito antes; reunião é para decidir e destravar.");
  }
  if (participantes.length > 12) {
    alertas.push(`${participantes.length} participantes: acima de 12, a conversa vira plateia.`);
    sugestoes.push("Convide quem decide ou executa; o resto recebe a ata.");
  }
  if (decisoes.length > decisoesCompletas) {
    alertas.push(`${decisoes.length - decisoesCompletas} decisão(ões) sem responsável e/ou prazo.`);
    sugestoes.push("Decisão registrada = texto + responsável + prazo. Sem isso, é desejo.");
  }
  if (!limpo(entrada.objetivo)) sugestoes.push("Declare o objetivo da reunião em uma frase antes de convidar.");
  if (sugestoes.length === 0) sugestoes.push("Reunião pronta: envie pauta e material antes, comece e termine no horário.");

  return {
    pontuacao,
    veredito: veredito(pontuacao),
    totalPautaMin,
    folgaMin,
    pessoaMinutos,
    custoHoras: Math.round((pessoaMinutos / 60) * 10) / 10,
    cronograma,
    alertas,
    sugestoes,
    decisoesCompletas,
    decisoesTotal: decisoes.length,
  };
}

function veredito(p: number): string {
  if (p >= 85) return "Reunião enxuta e decidível";
  if (p >= 65) return "Boa, com ajustes";
  if (p >= 45) return "Risco de virar conversa longa";
  return "Repensar antes de convidar";
}

export function formatarAnalise(r: Reuniao, a: AnaliseReuniao): string {
  const linhas: string[] = [];
  linhas.push(`${mascararSegredos(r.titulo || "Reunião")} — ${a.pontuacao}/100 · ${a.veredito}`);
  linhas.push(
    `Duração ${r.duracaoMin} min · pauta ${a.totalPautaMin} min · folga ${a.folgaMin} min · ` +
      `${(r.participantes ?? []).length} pessoas · custo ${a.pessoaMinutos} pessoa-min (${a.custoHoras} h)`,
  );
  linhas.push("");
  linhas.push("Cronograma da pauta:");
  for (const item of a.cronograma) {
    const marca = item.estoura ? " ⚠ estoura" : "";
    linhas.push(
      `  ${String(item.inicioMin).padStart(3)}–${String(item.fimMin).padStart(3)} min  ${item.tema}` +
        ` (${item.tipo}, ${item.responsavel || "sem responsável"})${marca}`,
    );
  }
  linhas.push("");
  linhas.push(`Decisões registradas: ${a.decisoesCompletas}/${a.decisoesTotal} completas (texto + responsável + prazo)`);
  linhas.push("Alertas:");
  for (const x of a.alertas) linhas.push(`  • ${x}`);
  linhas.push("Sugestões:");
  for (const x of a.sugestoes) linhas.push(`  → ${x}`);
  return linhas.join("\n") + "\n";
}
