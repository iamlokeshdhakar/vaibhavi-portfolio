// Serves the built site: node scripts/serve.mjs [folder] [port]
import http from 'http';import fs from 'fs';import path from 'path';
const root=process.argv[2]??'out',port=+(process.argv[3]??3000);const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.txt':'text/plain','.json':'application/json','.xml':'text/xml'};
http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);let f=path.join(root,path.normalize('/'+u));
for(const c of [f,f+'.html',path.join(f,'index.html')]){if(fs.existsSync(c)&&fs.statSync(c).isFile()){r.writeHead(200,{'content-type':T[path.extname(c)]||'application/octet-stream'});return fs.createReadStream(c).pipe(r)}}
r.writeHead(404,{'content-type':'text/html'});r.end(fs.existsSync(root+'/404.html')?fs.readFileSync(root+'/404.html'):'nf')}).listen(port,()=>console.log('http://localhost:'+port));
