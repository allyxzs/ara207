import { readFileSync } from "node:fs";
import { analisarReuniao, formatarAnalise, type Reuniao } from "./reuniao.ts";
import { demoTexto } from "./demo.ts";
import { graficoSVG } from "./grafico.ts";
import { servir } from "./servidor.ts";

const VERSAO = "1.0.0";
const comando = process.argv[2];

switch (comando) {
  case "--version":
  case "-v":
    console.log(`ara207 ${VERSAO}`);
    break;
  case "demo":
    process.stdout.write(demoTexto());
    break;
  case "analisar": {
    const arquivo = process.argv[3];
    if (!arquivo) {
      console.error("uso: ara207 analisar <arquivo.json>");
      process.exit(2);
    }
    const r = JSON.parse(readFileSync(arquivo, "utf-8")) as Reuniao;
    process.stdout.write(formatarAnalise(r, analisarReuniao(r)));
    break;
  }
  case "grafico":
    process.stdout.write(graficoSVG());
    break;
  case "serve":
    servir();
    break;
  default:
    console.log("ARA 207 · Reuniões Produtivas — pauta, tempo e decisões registradas");
    console.log("Uso: ara207 <demo|analisar arquivo.json|grafico|serve|--version>");
    if (comando) process.exit(2);
}
