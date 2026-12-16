import { analisarReuniao } from "./reuniao.ts";
import { reuniaoDemo } from "./demo.ts";

// Gráfico SVG determinístico: cronograma da pauta da demo.
export function graficoSVG(): string {
  const r = reuniaoDemo();
  const a = analisarReuniao(r);
  const cores = ["#b6f09c", "#a3e635", "#65a30d", "#d9f99d"];
  const escala = 640 / Math.max(r.duracaoMin, a.totalPautaMin, 1);
  let barras = "";
  a.cronograma.forEach((item, i) => {
    const y = 150 + i * 62;
    const x = 240 + item.inicioMin * escala;
    const w = Math.max(8, item.minutos * escala);
    barras +=
      `<text x="48" y="${y + 22}" font-family="sans-serif" font-size="16" fill="#ecfccb">${item.tema}</text>\n` +
      `<rect x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="30" rx="15" fill="${cores[i % cores.length]}"/>\n` +
      `<text x="${(x + w + 12).toFixed(1)}" y="${y + 21}" font-family="sans-serif" font-size="15" fill="#d9f99d">${item.minutos} min</text>\n`;
  });
  const fimX = 240 + r.duracaoMin * escala;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="920" height="460" viewBox="0 0 920 460">
<rect width="920" height="460" rx="28" fill="#070a02"/>
<text x="48" y="64" font-family="sans-serif" font-size="30" font-weight="bold" fill="#f7fee7">Reuniões Produtivas — pauta no relógio</text>
<text x="48" y="96" font-family="sans-serif" font-size="16" fill="#a3e635">demo fictícia · ${a.pontuacao}/100 · ${a.veredito} · custo ${a.custoHoras} h de equipe</text>
${barras}<line x1="${fimX.toFixed(1)}" y1="140" x2="${fimX.toFixed(1)}" y2="400" stroke="#f43f5e" stroke-width="3" stroke-dasharray="6 6"/>
<text x="${fimX.toFixed(1)}" y="424" font-family="sans-serif" font-size="14" fill="#fda4af" text-anchor="middle">fim (${r.duracaoMin} min)</text>
<text x="48" y="438" font-family="sans-serif" font-size="14" fill="#84cc16">ARA 207 · local e privado · 127.0.0.1:2070</text>
</svg>
`;
}
