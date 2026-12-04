const http=require('http');
let ev=[{id:'E2',n:'李若彤',s:'pending',v:62,sc:[['需求理解',70],['提示词设计',62],['结果校验',45],['作品表达',72]]},{id:'E4',n:'陈思远',s:'pending',v:72,sc:[['需求理解',78],['工具调用',80],['结果校验',58],['作品表达',70]]}];
let cs=[];
const DIMS=['需求理解','提示词设计','工具调用','结果校验','作品表达'];

function stats(){
  return DIMS.map(d=>{
    let a=cs.filter(x=>x.c===d);
    return {d,avg:a.length?Math.round(a.reduce((s,x)=>s+x.score,0)/a.length):0,n:a.length,items:a};
  });
}
function radar(){
  const cx=160,cy=160,R=105,N=DIMS.length;
  const pt=(i,v)=>{let a=-Math.PI/2+i*2*Math.PI/N;return [cx+Math.cos(a)*R*v/100,cy+Math.sin(a)*R*v/100]};
  let g='';
  for(let ring=20;ring<=100;ring+=20){
    g+=`<polygon points="${DIMS.map((_,i)=>pt(i,ring).map(x=>x.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#e5e7eb"/>`;
  }
  for(let i=0;i<N;i++){let p=pt(i,100);g+=`<line x1="${cx}" y1="${cy}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}" stroke="#e5e7eb"/>`}
  let s=stats();
  g+=`<polygon points="${s.map((x,i)=>pt(i,x.avg).map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="rgba(37,99,235,.25)" stroke="#2563eb" stroke-width="2"/>`;
  s.forEach((x,i)=>{
    let p=pt(i,x.avg),lp=pt(i,128);
    g+=`<circle onclick="pick(${i})" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="6" fill="#2563eb" style="cursor:pointer"/>`;
    g+=`<text onclick="pick(${i})" x="${lp[0].toFixed(1)}" y="${lp[1].toFixed(1)}" text-anchor="middle" font-size="13" fill="#374151" style="cursor:pointer">${x.d} ${x.avg}</text>`;
  });
  return g;
}

http.createServer((q,r)=>{
  r.setHeader('Access-Control-Allow-Origin','*');
  if(q.url==='/'){
    r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
    return r.end(`<meta charset=utf-8><title>AI-UP 教师端</title>
<style>
body{font-family:-apple-system,"Microsoft YaHei",sans-serif;max-width:960px;margin:30px auto;padding:0 20px;color:#1f2937}
h1{font-size:24px}h2{font-size:18px}h3{font-size:15px;margin-top:28px}
.muted{color:#6b7280;font-size:14px}button{padding:7px 14px;border:0;border-radius:6px;cursor:pointer;margin-right:6px}
.a{background:#2563eb;color:#fff}.b{background:#dc2626;color:#fff}.tab{background:#f3f4f6;color:#374151;padding:8px 16px;border-radius:6px 6px 0 0}
.tab.on{background:#2563eb;color:#fff}table{width:100%;border-collapse:collapse;margin-top:10px}td,th{border-bottom:1px solid #eee;padding:8px;text-align:left;font-size:14px}
.card{border:1px solid #e5e7eb;border-radius:8px;padding:16px;margin:12px 0}
</style>
<h1>AI-UP 教师端 · 功能复现</h1>
<p class="muted">功能一：作业批改（AI 预评 → 教师采纳/驳回）　功能二：学情分析（采纳的分数进入雷达图，点击维度看证据链）</p>
<p><button class="tab on" id="t1" onclick="show(1)">作业批改</button><button class="tab" id="t2" onclick="show(2)">学情分析</button></p>
<div id="p1"><h2>作业批改</h2><div id="work"></div><h3>能力画像（采纳才计入）</h3><div id="prof"></div></div>
<div id="p2" style="display:none"><h2>学情分析 · 能力雷达</h2><div id="chart"></div><div id="evi"></div></div>
<script>
let page=1;
function show(n){page=n;for(let i=1;i<=2;i++){document.getElementById('p'+i).style.display=i===n?'block':'none';document.getElementById('t'+i).className='tab'+(i===n?' on':'')}load()}
async function f(){
  let d=await(await fetch('/q')).json();
  document.getElementById('work').innerHTML=d.map(e=>e.n+' AI总分'+e.v+' '+(e.s==='pending'?'<button class="a" onclick="go('+e.id+',1)">采纳</button> <button class="b" onclick="go('+e.id+',0)">驳回</button>':e.s)).join('<br>');
  let c=await(await fetch('/c')).json();
  document.getElementById('prof').innerHTML=c.length?c.map(x=>x.student+' '+x.c+' '+x.score).join('<br>'):'（暂无，点采纳试试）';
}
function chart(){
  fetch('/svg').then(r=>r.text()).then(s=>{
    document.getElementById('chart').innerHTML='<svg viewBox="0 0 320 320" width="380" height="380">'+s+'</svg>';
  });
}
async function load(){if(page===1)await f();else chart()}
async function go(id,ok){await fetch('/r/'+id+'?ok='+ok);load()}
function pick(i){
  fetch('/evi/'+i).then(r=>r.json()).then(a=>{
    document.getElementById('evi').innerHTML='<div class=card><h3>'+a.d+' · 证据链</h3>'+
      (a.items.length?a.items.map(x=>x.student+' '+x.score+' 分　来源：'+x.src).join('<br>'):'（该维度暂无采纳记录）')+'</div>';
  });
}
load()</script>`);
  }
  if(q.url==='/q'){r.writeHead(200,{'Content-Type':'application/json'});return r.end(JSON.stringify(ev))}
  if(q.url==='/c'){r.writeHead(200,{'Content-Type':'application/json'});return r.end(JSON.stringify(cs))}
  if(q.url==='/svg'){r.writeHead(200,{'Content-Type':'text/plain; charset=utf-8'});return r.end(radar())}
  let e=q.url.match(/^\/evi\/(\d+)/);
  if(e){let s=stats()[+e[1]];r.writeHead(200,{'Content-Type':'application/json'});return r.end(JSON.stringify(s))}
  let m=q.url.match(/^\/r\/(E\d+)\?ok=([01])/);
  if(m){
    let e=ev.find(x=>x.id===m[1]);
    if(e&&e.s==='pending'){e.s=m[2]==='1'?'accepted':'rejected';if(m[2]==='1')e.sc.forEach(s=>cs.push({student:e.n,c:s[0],score:s[1],src:e.id}))}
    r.writeHead(200,{'Content-Type':'application/json'});return r.end(JSON.stringify({ev,cs}))
  }
  r.writeHead(404).end()
}).listen(8787,'0.0.0.0',()=>console.log('OK http://localhost:8787'));
