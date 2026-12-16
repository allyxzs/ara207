import { test } from "node:test";
import assert from "node:assert/strict";
import { analisarReuniao, formatarAnalise, mascararSegredos } from "../src/reuniao.ts";
import { demoTexto, reuniaoBaguncadaDemo, reuniaoDemo } from "../src/demo.ts";
import { graficoSVG } from "../src/grafico.ts";

test("demo pontua alto e pauta cabe com folga", () => {
  const a = analisarReuniao(reuniaoDemo());
  assert.ok(a.pontuacao >= 85, `pontuação ${a.pontuacao}`);
  assert.equal(a.totalPautaMin, 40);
  assert.equal(a.folgaMin, 5);
  assert.equal(a.decisoesCompletas, 2);
});

test("custo em pessoa-minutos e horas", () => {
  const a = analisarReuniao(reuniaoDemo());
  assert.equal(a.pessoaMinutos, 270);
  assert.equal(a.custoHoras, 4.5);
});

test("cronograma acumula horários e marca estouro", () => {
  const a = analisarReuniao(reuniaoBaguncadaDemo());
  assert.equal(a.cronograma[0].inicioMin, 0);
  assert.equal(a.cronograma[1].fimMin, 45);
  assert.equal(a.cronograma[1].estoura, true);
  assert.ok(a.folgaMin < 0);
});

test("reunião bagunçada pontua baixo com alertas", () => {
  const a = analisarReuniao(reuniaoBaguncadaDemo());
  assert.ok(a.pontuacao < 45, `pontuação ${a.pontuacao}`);
  assert.ok(a.alertas.some((x) => x.includes("estoura")));
  assert.ok(a.alertas.some((x) => x.includes("sem responsável")));
});

test("decisão sem dono/prazo não conta como completa", () => {
  const a = analisarReuniao({ titulo: "x", duracaoMin: 30, participantes: ["Ana"],
    pauta: [{ tema: "t", responsavel: "Ana", minutos: 10, objetivo: "decidir" }],
    decisoes: [{ texto: "fazer algo" }] });
  assert.equal(a.decisoesCompletas, 0);
  assert.equal(a.decisoesTotal, 1);
});

test("mascara segredos e e-mails", () => {
  const s = mascararSegredos("token=abc123 falar com ana@exemplo.com");
  assert.ok(!s.includes("abc123") && !s.includes("ana@exemplo.com"));
});

test("demo e gráfico determinísticos", () => {
  assert.equal(demoTexto(), demoTexto());
  assert.equal(graficoSVG(), graficoSVG());
  assert.ok(graficoSVG().includes("fim (45 min)"));
});

test("formatação traz cronograma e decisões", () => {
  const r = reuniaoDemo();
  const texto = formatarAnalise(r, analisarReuniao(r));
  assert.ok(texto.includes("Cronograma da pauta"));
  assert.ok(texto.includes("2/2 completas"));
});
