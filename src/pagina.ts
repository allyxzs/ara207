// Página: lima neon sobre preto, relógio/cronômetro herói, linha do tempo
// da pauta e pílulas de decisão.
export function paginaHTML(): string {
  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>ARA 207 · Reuniões Produtivas</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;background:#050702;color:#f7fee7;
background-image:radial-gradient(900px 520px at 90% -10%,rgba(163,230,53,.18),transparent 60%),radial-gradient(700px 420px at -10% 110%,rgba(101,163,13,.14),transparent 60%)}
.wrap{max-width:1180px;margin:0 auto;padding:28px 22px 48px}
nav{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:24px}
.pill{border:1px solid rgba(163,230,53,.35);background:rgba(26,46,5,.55);backdrop-filter:blur(10px);
padding:8px 16px;border-radius:999px;font-size:13px;color:#d9f99d}
.pill.on{background:#a3e635;color:#1a2e05;font-weight:800;border-color:#a3e635}
h1{font-size:clamp(34px,5vw,58px);margin:0 0 6px;letter-spacing:-.02em}h1 span{color:#a3e635}
.sub{color:#bef264;font-size:17px;max-width:660px;line-height:1.5;opacity:.85}
.grade{display:grid;grid-template-columns:1fr 1.6fr;gap:18px;margin-top:26px}
@media(max-width:880px){.grade{grid-template-columns:1fr}}
.card{background:linear-gradient(160deg,rgba(38,64,10,.65),rgba(10,18,3,.88));border:1px solid rgba(163,230,53,.22);
border-radius:24px;padding:20px;backdrop-filter:blur(12px);box-shadow:0 18px 40px rgba(0,0,0,.5)}
.relogio{text-align:center}
.hora{font-size:clamp(64px,9vw,104px);font-weight:800;letter-spacing:-.03em;line-height:1;color:#fff;
font-variant-numeric:tabular-nums;text-shadow:0 0 34px rgba(163,230,53,.45)}
.hora small{font-size:26px;color:#a3e635}
.nota{font-size:20px;color:#d9f99d;margin-top:10px}.nota b{font-size:34px;color:#a3e635}
button{background:#a3e635;color:#1a2e05;border:0;border-radius:999px;padding:12px 24px;font-weight:800;font-size:15px;cursor:pointer}
button.ghost{background:transparent;color:#d9f99d;border:1px solid rgba(163,230,53,.45)}
.acoes{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px}
h3{margin:0 0 14px;font-size:14px;color:#a3e635;text-transform:uppercase;letter-spacing:.12em}
.linha{position:relative;margin-left:14px;padding-left:26px;border-left:2px solid rgba(163,230,53,.35)}
.item{position:relative;padding:10px 0 14px}
.item::before{content:"";position:absolute;left:-35px;top:16px;width:14px;height:14px;border-radius:50%;
background:#a3e635;box-shadow:0 0 14px rgba(163,230,53,.8)}
.item .quando{font-size:12px;color:#a3e635;font-weight:700;letter-spacing:.06em}
.item .tema{font-size:18px;font-weight:700}
.item .quem{color:#bef264;font-size:13px;opacity:.85}
.barra{height:10px;background:#1a2e05;border-radius:99px;overflow:hidden;margin-top:6px;max-width:420px}
.barra i{display:block;height:100%;background:linear-gradient(90deg,#65a30d,#d9f99d);border-radius:99px}
.decisoes{display:flex;gap:10px;flex-wrap:wrap}
.decisao{background:rgba(163,230,53,.12);border:1px solid rgba(163,230,53,.4);border-radius:999px;
padding:9px 16px;font-size:14px;color:#ecfccb}
.decisao b{color:#a3e635}
ul{margin:6px 0 0;padding-left:18px;color:#ecfccb;font-size:14px;line-height:1.55}
footer{color:#84cc16;font-size:13px;margin-top:30px;opacity:.8}
</style></head><body><div class="wrap">
<nav><span class="pill on">ARA 207</span><span class="pill">Pauta · Tempo · Decisões</span><span class="pill">Local · 127.0.0.1:2070</span><span class="pill">Sem nuvem</span></nav>
<h1>Reuniões <span>Produtivas</span></h1>
<p class="sub">Pauta, tempo e decisões registradas. O relógio manda: cada item tem dono, minutos e objetivo — e decisão sem responsável e prazo não é decisão.</p>
<div class="grade">
<section class="card relogio">
<h3>Cronômetro da reunião</h3>
<div class="hora" id="hora">45<small>:00</small></div>
<div class="nota"><b id="nota">–</b>/100 · <span id="veredito">carregando demo…</span></div>
<div class="nota" id="custo" style="font-size:15px"></div>
<div class="acoes"><button onclick="alternar()" id="botao">▶ Começar</button>
<button class="ghost" onclick="reiniciar()">Reiniciar</button>
<button class="ghost" onclick="demo()">Demo</button></div>
</section>
<section style="display:flex;flex-direction:column;gap:18px">
<div class="card"><h3>Linha do tempo da pauta</h3><div class="linha" id="linha"></div></div>
<div class="card"><h3>Decisões registradas</h3><div class="decisoes" id="decisoes"></div></div>
<div class="card"><h3>Alertas &amp; sugestões</h3><ul id="lista"></ul></div>
</section></div>
<footer>ARA 207 roda só na sua máquina. Nenhuma pauta, ata ou decisão sai daqui.</footer>
</div>
<script>
const $=id=>document.getElementById(id);
let restante=45*60, rodando=false, timer=null, duracao=45;
function pintar(){const m=Math.floor(restante/60),s=restante%60;
 $('hora').innerHTML=m+'<small>:'+String(s).padStart(2,'0')+'</small>';
 $('hora').style.color=restante<300?'#fda4af':'#fff';}
function alternar(){rodando=!rodando;$('botao').textContent=rodando?'⏸ Pausar':'▶ Começar';
 if(rodando){timer=setInterval(()=>{if(restante>0){restante--;pintar();}else alternar();},1000);}
 else clearInterval(timer);}
function reiniciar(){restante=duracao*60;pintar();}
async function demo(){const r=await fetch('/api/demo');const j=await r.json();const a=j.analise;
 duracao=j.reuniao.duracaoMin;reiniciar();
 $('nota').textContent=a.pontuacao;$('veredito').textContent=a.veredito;
 $('custo').textContent=j.reuniao.participantes.length+' pessoas · custo '+a.custoHoras+' h de equipe · folga '+a.folgaMin+' min';
 $('linha').innerHTML=a.cronograma.map(i=>'<div class="item"><div class="quando">'+i.inicioMin+'–'+i.fimMin+' MIN · '+i.tipo.toUpperCase()+'</div>'+
  '<div class="tema">'+i.tema+'</div><div class="quem">'+(i.responsavel||'sem responsável')+' — '+(i.objetivo||'sem objetivo')+'</div>'+
  '<div class="barra"><i style="width:'+Math.min(100,i.minutos/duracao*100)+'%"></i></div></div>').join('');
 $('decisoes').innerHTML=j.reuniao.decisoes.map(d=>'<span class="decisao">✓ '+d.texto+' · <b>'+d.responsavel+'</b> · '+d.prazo+'</span>').join('');
 $('lista').innerHTML=a.alertas.concat(a.sugestoes).map(x=>'<li>'+x+'</li>').join('');}
pintar();demo();
</script></body></html>`;
}
