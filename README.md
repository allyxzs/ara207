<p align="center"><img src="assets/demo.gif" alt="ARA 207 em ação: cronômetro e linha do tempo da pauta" width="820"></p>

<p align="center"><img src="assets/logo.svg" alt="Logo ARA 207" width="120"></p>

# ARA 207 · Reuniões Produtivas

> **Pauta, tempo e decisões registradas.**

Ferramenta **local e privada** (TypeScript no Node 22+, zero dependências) que analisa uma reunião antes de ela acontecer: a pauta cabe no tempo? Cada item tem responsável e objetivo? As decisões estão registradas com dono e prazo? Quanto custa em horas de equipe? O servidor escuta só em `127.0.0.1:2070`, sem nuvem e sem telemetria.

## O que ele faz

- **Cronograma da pauta** — horário de início/fim de cada item, com marca de estouro quando passa da duração.
- **Custo real** — pessoa-minutos e horas de equipe (45 min × 6 pessoas = 4,5 h).
- **Pontuação com alertas** — item sem responsável/objetivo/tempo, informe ocupando a reunião, plateia acima de 12 pessoas, decisão sem dono ou prazo.
- **Decisões registradas** — conta só as completas (texto + responsável + prazo); o resto é desejo, não decisão.
- **Página web** lima neon sobre preto, com **cronômetro herói** (começar/pausar/reiniciar, fica rosado nos últimos 5 min), linha do tempo da pauta e pílulas de decisão.
- **Segredos mascarados** na saída, caso algo sensível seja colado nos textos.

## Exemplo (saída real da demo)

```console
$ ./bin/ara207 demo
ARA 207 · Reuniões Produtivas — demo (referência 2026-12-16, dados fictícios)

== Reunião com pauta e decisões ==
Planejamento semanal do produto (fictício) — 100/100 · Reunião enxuta e decidível
Duração 45 min · pauta 40 min · folga 5 min · 6 pessoas · custo 270 pessoa-min (4.5 h)

Cronograma da pauta:
    0–  5 min  Abertura e objetivo (informe, Ana)
    5– 20 min  Prioridades da semana (decisão, Bruno)
   20– 35 min  Bloqueio do lançamento (decisão, Carla)
   35– 40 min  Riscos e próximos passos (discussão, Ana)

Decisões registradas: 2/2 completas (texto + responsável + prazo)
Alertas:
  • Pauta cabe: 40 min planejados, 5 min de folga para imprevistos.
Sugestões:
  → Reunião pronta: envie pauta e material antes, comece e termine no horário.

== Reunião sem pauta enxuta (para contraste) ==
Reunião de alinhamento geral (fictícia) — 3/100 · Repensar antes de convidar
```

A demo é determinística e offline, com dados fictícios e data de referência fixa (2026-12-16).

## Como rodar

Requer Node 22.18+ (type stripping nativo; nada para instalar).

```bash
./bin/ara207 demo                                  # demonstração
./bin/ara207 analisar exemplo/reuniao-exemplo.json
./bin/ara207 grafico > assets/grafico.svg
./bin/ara207 serve                                 # http://127.0.0.1:2070
make check                                         # testes + diff do gráfico
```

Entrada do `analisar` (JSON): `titulo`, `objetivo`, `duracaoMin`, `participantes[]`, `pauta[]` (`tema`, `responsavel`, `minutos`, `objetivo`, `tipo`) e `decisoes[]` (`texto`, `responsavel`, `prazo`) — veja `exemplo/reuniao-exemplo.json`.

## API local

| Rota | Descrição |
|---|---|
| `GET /api/health` | `{"ok":true,"agente":"ara207","porta":2070}` |
| `GET /api/demo` | reunião fictícia + análise |
| `POST /api/analisar` | corpo JSON da reunião → análise completa |

## Print e gráfico

<p align="center"><img src="assets/print.png" alt="Print da página do ARA 207" width="820"></p>
<p align="center"><img src="assets/grafico.svg" alt="Gráfico da pauta no relógio" width="820"></p>

## Testes

13 testes (`node --test`) cobrindo núcleo (folga, estouro, custo, decisões), mascaramento de segredos, determinismo da demo/gráfico e o servidor (health, demo, POST válido/inválido e página).

## Privacidade e limites

Tudo roda localmente; nenhuma pauta ou ata sai da sua máquina. A pontuação é uma heurística de desenho de reunião — ela não mede a qualidade da conversa em si, e reunião boa também depende de facilitação e confiança da equipe.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
