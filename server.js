const http=require('http');
const cs=[
  {student:'李若彤',c:'需求理解',score:70,src:'E2'},{student:'李若彤',c:'提示词设计',score:62,src:'E2'},{student:'李若彤',c:'结果校验',score:45,src:'E2'},{student:'李若彤',c:'作品表达',score:72,src:'E2'},
  {student:'王梓涵',c:'需求理解',score:90,src:'E3'},{student:'王梓涵',c:'提示词设计',score:92,src:'E3'},{student:'王梓涵',c:'结果校验',score:85,src:'E3'},{student:'王梓涵',c:'作品表达',score:86,src:'E3'},
  {student:'陈思远',c:'需求理解',score:78,src:'E4'},{student:'陈思远',c:'工具调用',score:80,src:'E4'},{student:'陈思远',c:'结果校验',score:58,src:'E4'},{student:'陈思远',c:'作品表达',score:70,src:'E4'},
];
const DIMS=['需求理解','提示词设计','工具调用','结果校验','作品表达'];
const stats=()=>DIMS.map(d=>{let a=cs.filter(x=>x.c===d);return{d,avg:a.length?Math.round(a.reduce((s,x)=>s+x.score,0)/a.length):0,n:a.length,items:a}});
function radar(s){
  const cx=160,cy=160,R=105,N=DIMS.length;
  const pt=(i,v)=>{let a=-Math.PI/2+i*2*Math.PI/N;return[cx+Math.cos(a)*R*v/100,cy+Math.sin(a)*R*v/100]};
  let g='';
  for(let r=20;r<=100;r+=20)g+=`<polygon points="${DIMS.map((_,i)=>pt(i,r).map(x=>x.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#e5e7eb"/>`;
  for(let i=0;i<N;i++){let p=pt(i,100);g+=`<line x1="${cx}" y1="${cy}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}" stroke="#e5e7eb"/>`}
  g+=`<polygon points="${s.map((x,i)=>pt(i,x.avg).map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="rgba(37,99,235,.25)" stroke="#2563eb" stroke-width="2"/>`;
  s.forEach((x,i)=>{let p=pt(i,x.avg),lp=pt(i,128);g+=`<circle onclick="pick(${i})" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="6" fill="#2563eb" style="cursor:pointer"/><text onclick="pick(${i})" x="${lp[0].toFixed(1)}" y="${lp[1].toFixed(1)}" text-anchor="middle" font-size="13" fill="#374151" style="cursor:pointer">${x.d} ${x.avg}</text>`});
  return g;
}
http.createServer((q,r)=>{
  const s=stats();
  r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
  r.end(`<meta charset=utf-8><title>学情分析</title><style>body{font-family:-apple-system,"Microsoft YaHei",sans-serif;max-width:800px;margin:30px auto;padding:0 20px;color:#1f2937}h1{font-size:24px}p{color:#6b7280;font-size:14px}.card{border:1px solid #e5e7eb;border-radius:8px;padding:16px;margin-top:20px}</style>
<h1>功能二 · 学情分析雷达</h1><p>点雷达图上的任一维度，展开证据链（谁、多少分、来自哪次预评）</p>
<svg viewBox="0 0 320 320" width="400" height="400">${radar(s)}</svg>
<div id="evi" class="card">点一个维度试试</div>
<script>const D=${JSON.stringify(s)};function pick(i){let a=D[i];document.getElementById('evi').innerHTML='<b>'+a.d+' · 证据链</b><br>'+a.items.map(x=>x.student+' '+x.score+' 分　来源：'+x.src).join('<br>')}</script>`);
}).listen(8787,'0.0.0.0',()=>console.log('OK http://localhost:8787'));
