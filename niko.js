const http=require('http');
let ev=[{id:'E2',n:'李若彤',s:'pending',v:62,sc:[['需求理解',70],['提示词设计',62],['结果校验',45],['作品表达',72]]},{id:'E4',n:'陈思远',s:'pending',v:72,sc:[['需求理解',78],['工具调用',80],['结果校验',58],['作品表达',70]]}];
let cs=[];
http.createServer((q,r)=>{
  r.setHeader('Access-Control-Allow-Origin','*');
  if(q.url==='/'){
    r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
    return r.end(`<meta charset=utf-8><title>作业批改</title><h1>作业批改</h1><p>AI 预评 → 教师采纳/驳回 → 能力画像</p><div id=a></div><h3>能力画像（采纳才计入）</h3><div id=b></div><script>
    async function f(){
      let d=await(await fetch('/q')).json();
      document.getElementById('a').innerHTML=d.map(e=>e.n+' AI总分'+e.v+' '+(e.s==='pending'?'<button onclick="go('+e.id+',1)">采纳</button> <button onclick="go('+e.id+',0)">驳回</button>':e.s)).join('<br>');
      let c=await(await fetch('/c')).json();
      document.getElementById('b').innerHTML=c.length?c.map(x=>x.join(' ')).join('<br>'):'（暂无，点采纳试试）';
    }
    async function go(id,ok){await fetch('/r/'+id+'?ok='+ok);f()}
    f()</script>`);
  }
  if(q.url==='/q'){r.writeHead(200,{'Content-Type':'application/json'});return r.end(JSON.stringify(ev))}
  if(q.url==='/c'){r.writeHead(200,{'Content-Type':'application/json'});return r.end(JSON.stringify(cs))}
  let m=q.url.match(/^\/r\/(E\d+)\?ok=([01])/);
  if(m){
    let e=ev.find(x=>x.id===m[1]);
    if(e&&e.s==='pending'){e.s=m[2]==='1'?'accepted':'rejected';if(m[2]==='1')e.sc.forEach(s=>cs.push([e.n,...s]))}
    r.writeHead(200,{'Content-Type':'application/json'});return r.end(JSON.stringify({ev,cs}))
  }
  r.writeHead(404).end()
}).listen(8787,'0.0.0.0',()=>console.log('OK http://localhost:8787'));
