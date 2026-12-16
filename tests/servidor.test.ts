import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { criarServidor } from "../src/servidor.ts";
import { reuniaoDemo } from "../src/demo.ts";

let base = "";
let servidor: ReturnType<typeof criarServidor>;

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((ok) => servidor.listen(0, "127.0.0.1", ok));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});
after(() => servidor.close());

test("health", async () => {
  const j = await (await fetch(`${base}/api/health`)).json();
  assert.deepEqual(j, { ok: true, agente: "ara207", porta: 2070 });
});

test("demo", async () => {
  const j = await (await fetch(`${base}/api/demo`)).json();
  assert.ok(j.analise.pontuacao >= 85);
  assert.equal(j.referencia, "2026-12-16");
});

test("POST analisar", async () => {
  const r = await fetch(`${base}/api/analisar`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(reuniaoDemo()),
  });
  const j = await r.json();
  assert.equal(r.status, 200);
  assert.ok(j.analise.cronograma.length === 4);
});

test("POST inválido devolve 400", async () => {
  const r = await fetch(`${base}/api/analisar`, { method: "POST", body: "{quebrado" });
  assert.equal(r.status, 400);
});

test("página tem relógio, linha do tempo e decisões", async () => {
  const html = await (await fetch(`${base}/`)).text();
  for (const trecho of ["Reuniões", "Cronômetro", "Linha do tempo da pauta", "Decisões registradas"]) {
    assert.ok(html.includes(trecho), `página sem ${trecho}`);
  }
});
