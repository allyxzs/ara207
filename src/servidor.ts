import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { analisarReuniao, type Reuniao } from "./reuniao.ts";
import { DATA_REFERENCIA, reuniaoDemo } from "./demo.ts";
import { paginaHTML } from "./pagina.ts";

function json(res: ServerResponse, status: number, corpo: unknown): void {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(corpo));
}

export function criarServidor() {
  return createServer((req: IncomingMessage, res: ServerResponse) => {
    const url = req.url ?? "/";
    if (req.method === "GET" && url === "/api/health") {
      json(res, 200, { ok: true, agente: "ara207", porta: 2070 });
    } else if (req.method === "GET" && url === "/api/demo") {
      const r = reuniaoDemo();
      json(res, 200, { reuniao: r, analise: analisarReuniao(r), referencia: DATA_REFERENCIA });
    } else if (req.method === "POST" && url === "/api/analisar") {
      let dados = "";
      req.on("data", (c) => {
        dados += c;
        if (dados.length > 1_000_000) req.destroy();
      });
      req.on("end", () => {
        try {
          const r = JSON.parse(dados) as Reuniao;
          json(res, 200, { analise: analisarReuniao(r) });
        } catch {
          json(res, 400, { erro: "JSON inválido" });
        }
      });
    } else if (req.method === "GET" && url === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(paginaHTML());
    } else {
      json(res, 404, { erro: "não encontrado" });
    }
  });
}

export function servir(): void {
  criarServidor().listen(2070, "127.0.0.1", () => {
    console.log("ARA 207 · Reuniões Produtivas em http://127.0.0.1:2070 (Ctrl+C para parar)");
  });
}
