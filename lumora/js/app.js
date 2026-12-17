const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const sz=b=>b>1e6?(b/1e6).toFixed(2)+' MB':(b/1e3).toFixed(1)+' KB';
const base=f=>f.name.replace(/\.[^.]+$/,'');
function route(){let h=location.hash.slice(1)||'home';if(!$('#'+h)||!$('#'+h).classList.contains('pg'))h='home';
$$('.pg').forEach(p=>p.classList.toggle('on',p.id===h));$$('nav a').forEach(a=>a.classList.toggle('on',a.dataset.p===h));scrollTo(0,0)}
addEventListener('hashchange',route);route();
/* theme */
try{const t=localStorage.getItem('lm-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}
$('#th').onclick=()=>{const r=document.documentElement,cur=r.dataset.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'),n=cur==='dark'?'light':'dark';r.dataset.theme=n;try{localStorage.setItem('lm-theme',n)}catch(e){}};
/* toast + save */
let dl=null,tt;
try{window.claude&&window.claude.use('downloads').then(d=>dl=d).catch(()=>{})}catch(e){}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),3200)}
async function save(name,data){if(!dl){const a=document.createElement('a'),u=URL.createObjectURL(data instanceof Blob?data:new Blob([data]));a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);return toast('Saved '+name)}
try{await dl.save({filename:name,data});toast('Saved '+name)}catch(e){toast(e&&e.code==='declined'?'Save cancelled':'Couldn’t save the file')}}
/* dropzones */
function dz(id,accept,fn,multi){const z=$('#'+id),i=document.createElement('input');i.type='file';i.multiple=!!multi;const go=l=>{l=[...l];l.length&&fn(multi?l:l[0])};i.accept=accept;i.hidden=true;z.tabIndex=0;z.setAttribute('role','button');z.append(i);
z.onclick=()=>i.click();i.onclick=e=>e.stopPropagation();z.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();i.click()}};
i.onchange=()=>{go(i.files);i.value=''};
['dragenter','dragover'].forEach(v=>z.addEventListener(v,e=>{e.preventDefault();z.classList.add('hot')}));
['dragleave','drop'].forEach(v=>z.addEventListener(v,e=>{e.preventDefault();z.classList.remove('hot')}));
z.addEventListener('drop',e=>go(e.dataTransfer.files))}
const load=f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('That file isn’t a readable image'));i.src=URL.createObjectURL(f)});
function kv(el,rows){el.textContent='';rows.forEach(([k,v,c])=>{const a=document.createElement('div'),b=document.createElement('div');a.className='k';a.textContent=k;b.textContent=v;if(c)b.className=c;el.append(a,b)})}
/* ENHANCE */
const SL=[['eb','Brightness',70,160,100],['ek','Contrast',80,140,100],['es','Color',50,170,100],['eh','Sharpness',0,100,0]];
$('#ectl').innerHTML='<label>Resolution<select id="esc"><option value="1">1× (original)</option><option value="2" selected>2× upscale</option><option value="3">3× upscale</option></select></label>'+SL.map(([i,l,a,b,v])=>`<label>${l}<output id="o${i}">${v}</output><input type="range" id="${i}" min="${a}" max="${b}" value="${v}"></label>`).join('');
let E={},tm;
const go=()=>{clearTimeout(tm);tm=setTimeout(renderE,80)};
$$('#ectl input,#ectl select').forEach(n=>n.oninput=()=>{const o=$('#o'+n.id);o&&(o.textContent=n.value);go()});
function setE(o){for(const k in o){$('#'+k).value=o[k];const l=$('#o'+k);l&&(l.textContent=Math.round(o[k]))}go()}
function renderE(){const img=E.img;if(!img)return;
let s=+$('#esc').value,W=img.naturalWidth*s,H=img.naturalHeight*s,m=Math.max(W,H);if(m>3600){W*=3600/m;H*=3600/m}
W=Math.round(W);H=Math.round(H);const c=$('#ec'),x=c.getContext('2d',{willReadFrequently:true});c.width=W;c.height=H;
x.imageSmoothingQuality='high';x.drawImage(img,0,0,W,H);
const b=$('#eb').value/100,k=$('#ek').value/100,sa=$('#es').value/100,sh=$('#eh').value/100,d=x.getImageData(0,0,W,H),p=d.data;
for(let i=0;i<p.length;i+=4){const r=(p[i]*b-128)*k+128,g=(p[i+1]*b-128)*k+128,bl=(p[i+2]*b-128)*k+128,l=.299*r+.587*g+.114*bl;
p[i]=l+(r-l)*sa;p[i+1]=l+(g-l)*sa;p[i+2]=l+(bl-l)*sa}
if(sh>0){const o=new Uint8ClampedArray(p),a=sh*1.1,w4=W*4;
for(let y=1;y<H-1;y++)for(let z=1;z<W-1;z++){const i=(y*W+z)*4;for(let n=0;n<3;n++){const j=i+n;p[j]=o[j]*(1+4*a)-a*(o[j-4]+o[j+4]+o[j-w4]+o[j+w4])}}}
x.putImageData(d,0,0);
$('#einfo').textContent=`Original ${img.naturalWidth}×${img.naturalHeight} → enhanced ${W}×${H}`+(m>3600?' (capped at 3600 px for your device)':'')}
function autoE(){const t=document.createElement('canvas');t.width=t.height=48;const x=t.getContext('2d');x.drawImage(E.img,0,0,48,48);const p=x.getImageData(0,0,48,48).data;let s=0;
for(let i=0;i<p.length;i+=4)s+=.299*p[i]+.587*p[i+1]+.114*p[i+2];const m=s/2304;
setE({eb:Math.min(145,Math.max(92,100+(125-m)*.55)),ek:108,es:115,eh:35,esc:2})}
dz('dz1','image/*',async f=>{try{E.img=await load(f);E.f=f;$('#eo').src=E.img.src;$('#ew').hidden=false;autoE();toast('Enhanced automatically. Fine-tune below.')}catch(e){toast(e.message)}});
$('#auto').onclick=autoE;$('#rst').onclick=()=>setE({eb:100,ek:100,es:100,eh:0,esc:1});
$('#cs').oninput=e=>$('#cmp').style.setProperty('--x',e.target.value+'%');
$('#esv').onclick=()=>$('#ec').toBlob(b=>save(base(E.f)+'-enhanced.png',b),'image/png');
/* INSPECT */
function exif(u){const o={};if(u[0]!=255||u[1]!=216)return o;let p=2;
while(p+4<u.length&&u[p]==255){const m=u[p+1],L=u[p+2]<<8|u[p+3];if(m==218)break;
if(m==225&&u[p+4]==69&&u[p+5]==120){const B=p+10,v=new DataView(u.buffer,u.byteOffset),le=u[B]==73,
g16=a=>v.getUint16(B+a,le),g32=a=>v.getUint32(B+a,le),
str=(a,n)=>{const s=n>4?g32(a+8):a+8;let t='';for(let i=0;i<n-1;i++)t+=String.fromCharCode(u[B+s+i]);return t.trim()},
rat=a=>{const s=g32(a+8);return[0,1,2].map(i=>g32(s+i*8)/g32(s+i*8+4))},
ifd=(a,f)=>{const n=g16(a);for(let i=0;i<n;i++)f(a+2+i*12,g16(a+2+i*12))},gp={};
ifd(g32(4),(e,t)=>{const n=g32(e+4);if(t==271)o.Make=str(e,n);if(t==272)o.Model=str(e,n);if(t==305)o.Software=str(e,n);if(t==306)o.Modified=str(e,n);
if(t==34665)ifd(g32(e+8),(e2,t2)=>{if(t2==36867)o.Taken=str(e2,g32(e2+4))});
if(t==34853)ifd(g32(e+8),(e2,t2)=>{if(t2==1)gp.a=str(e2,2);if(t2==3)gp.o=str(e2,2);if(t2==2)gp.la=rat(e2);if(t2==4)gp.lo=rat(e2)})});
if(gp.la&&gp.lo){const f=a=>a[0]+a[1]/60+a[2]/3600;o.GPS=((gp.a=='S'?-1:1)*f(gp.la)).toFixed(5)+', '+((gp.o=='W'?-1:1)*f(gp.lo)).toFixed(5)}
break}p+=2+L}return o}
dz('dz2','image/*,.pdf,application/pdf',async f=>{
const u=new Uint8Array(await f.arrayBuffer()),t=new TextDecoder('latin1').decode(u),pdf=/\.pdf$/i.test(f.name)||f.type=='application/pdf';
const rows=[['File',f.name],['Size',sz(f.size)],['Type',f.type||(pdf?'application/pdf':'unknown')]];
try{if(pdf){rows.push(['Pages',(t.match(/\/Type\s*\/Page[^s]/g)||[]).length||'unknown']);
['Title','Author','Subject','Keywords','Creator','Producer'].forEach(k=>{const m=t.match(new RegExp('/'+k+'\\s*\\(([^)]*)\\)'));if(m&&m[1])rows.push([k,m[1],/Author|Keywords/.test(k)?'w':''])})}
else{const i=await load(f);rows.push(['Dimensions',i.naturalWidth+'×'+i.naturalHeight]);const e=exif(u);
for(const k in e)rows.push([k==='GPS'?'GPS location':k,e[k],/GPS|Make|Model/.test(k)?'w':'']);
if(!Object.keys(e).length)rows.push(['EXIF','None found','o'])}
rows.push(['Content credentials',/c2pa|jumbf|trainedAlgorithmicMedia/i.test(t)?'Marker found in this file':'No marker found'])}catch(e){rows.push(['Note',e.message])}
kv($('#ikv'),rows);$('#ir').hidden=false});
/* CLEAN */
let C={};
const stripJpg=u=>{const out=[u.subarray(0,2)];let p=2;while(p+4<u.length&&u[p]==255){const m=u[p+1];if(m==218)break;const L=u[p+2]<<8|u[p+3];
if(!(m==225&&u[p+4]==69&&u[p+5]==120))out.push(u.subarray(p,p+2+L));p+=2+L}out.push(u.subarray(p));return new Blob(out,{type:'image/jpeg'})};
const stripPng=u=>{const v=new DataView(u.buffer,u.byteOffset),out=[u.subarray(0,8)];let p=8;while(p<u.length){const L=v.getUint32(p),t=String.fromCharCode(...u.subarray(p+4,p+8));if(t!='eXIf')out.push(u.subarray(p,p+12+L));p+=12+L}return new Blob(out,{type:'image/png'})};
dz('dz3','image/jpeg,image/png,.pdf,application/pdf',async f=>{
const u=new Uint8Array(await f.arrayBuffer());let blob,ext,res=[];
try{if(f.type=='image/jpeg'){const e=exif(u);blob=stripJpg(u);ext='jpg';res=Object.keys(e).map(k=>[k==='GPS'?'GPS location':k,'Removed','o']);if(!res.length)res=[['EXIF','None found','o']]}
else if(f.type=='image/png'){blob=stripPng(u);ext='png';res=[['EXIF block','Removed if present','o']]}
else if(/\.pdf$/i.test(f.name)||f.type=='application/pdf'){if(!window.PDFLib)throw new Error('PDF tools are still loading. Try again.');
const d=await PDFLib.PDFDocument.load(u,{updateMetadata:false});d.setTitle('');d.setAuthor('');d.setSubject('');d.setKeywords([]);blob=new Blob([await d.save()],{type:'application/pdf'});ext='pdf';res=[['Title, author, subject, keywords','Cleared','o']]}
else throw new Error('Use a JPG, PNG or PDF file.')}catch(e){return toast(e.message||'Couldn’t read that file')}
C={blob,name:base(f)+'-clean.'+ext};kv($('#ckv'),[['File',f.name],['Original',sz(f.size)],['Cleaned',sz(blob.size)],...res]);$('#cr').hidden=false});
$('#csv').onclick=()=>C.blob&&save(C.name,C.blob);
/* RESIZE */
let R={};const EXT={'image/jpeg':'jpg','image/webp':'webp','image/png':'png'};
function renderR(){const img=R.img;if(!img)return;const L=+$('#rl').value,k=Math.min(1,L/Math.max(img.naturalWidth,img.naturalHeight)),W=Math.round(img.naturalWidth*k),H=Math.round(img.naturalHeight*k),c=document.createElement('canvas'),fm=$('#rf').value;
c.width=W;c.height=H;const x=c.getContext('2d');x.imageSmoothingQuality='high';if(fm=='image/jpeg'){x.fillStyle='#fff';x.fillRect(0,0,W,H)}x.drawImage(img,0,0,W,H);
c.toBlob(b=>{if(!b)return;R.blob=b;R.ext=EXT[b.type]||'jpg';$('#rs').innerHTML=`<div><small>Before</small><b>${sz(R.f.size)}</b><span>${img.naturalWidth}×${img.naturalHeight}</span></div><div><small>After</small><b>${sz(b.size)}</b><span>${W}×${H}</span></div><div><small>Smaller by</small><b>${Math.max(0,Math.round(100-b.size/R.f.size*100))}%</b></div>`},fm,$('#rq').value/100)}
let rt;const rgo=()=>{clearTimeout(rt);rt=setTimeout(renderR,100)};
$$('#rl,#rq,#rf').forEach(n=>n.oninput=()=>{$('#orl').textContent=$('#rl').value;$('#orq').textContent=$('#rq').value;rgo()});
dz('dz4','image/*',async f=>{try{R.img=await load(f);R.f=f;const m=Math.max(R.img.naturalWidth,R.img.naturalHeight);$('#rl').max=Math.max(m,320);$('#rl').value=Math.min(m,1600);$('#orl').textContent=$('#rl').value;$('#rw').hidden=false;renderR()}catch(e){toast(e.message)}});
$('#rsv').onclick=()=>R.blob&&save(base(R.f)+'-resized.'+R.ext,R.blob);

/* HANDWRITE */
const H={seed:7,pages:[]};
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
$('#hctl').innerHTML='<label>Handwriting<select id="hf"><option value="Kalam" data-k="1">Kalam (notes)</option><option value="Caveat" data-k="1.3">Caveat (casual)</option><option value="Patrick Hand" data-k="1.05">Patrick Hand (neat)</option><option value="Homemade Apple" data-k=".75">Homemade Apple (cursive)</option><option value="Reenie Beanie" data-k="1.55">Reenie Beanie (quick)</option></select></label><label>Ink<select id="hi"><option value="#1f3fbf">Blue pen</option><option value="#2b2f6b">Dark blue</option><option value="#16213a">Black pen</option></select></label><label>Paper<select id="hp"><option value="r">Ruled</option><option value="p">Plain</option></select></label><label>Text size<output id="ohs">34</output><input type="range" id="hs" min="24" max="52" value="34"></label><label>Natural messiness<output id="ohm">40</output><input type="range" id="hm" min="0" max="100" value="40"></label>';
let ht;const hgo=()=>{clearTimeout(ht);ht=setTimeout(hw,150)};
$$('#hctl input,#hctl select,#ht').forEach(n=>n.oninput=()=>{const o=$('#o'+n.id);o&&(o.textContent=n.value);hgo()});
async function hw(){
const fam=$('#hf').value,k=+$('#hf').selectedOptions[0].dataset.k,fs=+$('#hs').value,size=fs*k,mess=$('#hm').value/100,ink=$('#hi').value,ruled=$('#hp').value=='r';
try{await document.fonts.load(`${size}px "${fam}"`)}catch(e){}
const W=1240,PH=1754,LH=Math.round(fs*1.6),L=ruled?150:110,R=80,T=ruled?150:120,per=Math.floor((PH-T-110)/LH)+1,font=`${size}px "${fam}", cursive`;
const m=document.createElement('canvas').getContext('2d');m.font=font;const rnd=rng(H.seed),lines=[];
$('#ht').value.split('\n').forEach(par=>{if(!par.trim()){lines.push({t:''});return}
const head=/:\s*$/.test(par)&&par.length<70;let cur='';
par.trim().split(/\s+/).forEach(w=>{const t=cur?cur+' '+w:w;if(cur&&m.measureText(t).width>W-L-R){lines.push({t:cur,h:head});cur=w}else cur=t});lines.push({t:cur,h:head})});
const pages=[];
for(let st=0;st<Math.max(1,lines.length);st+=per){
const c=document.createElement('canvas');c.width=W;c.height=PH;const x=c.getContext('2d');
x.fillStyle='#fbfaf4';x.fillRect(0,0,W,PH);
if(ruled){x.strokeStyle='rgba(70,120,200,.3)';x.lineWidth=2;for(let i=0;i<per;i++){const y=T+i*LH+12;x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke()}
x.strokeStyle='rgba(220,70,70,.5)';x.beginPath();x.moveTo(L-35,0);x.lineTo(L-35,PH);x.stroke()}
x.font=font;x.fillStyle=ink;
lines.slice(st,st+per).forEach((ln,i)=>{let px=L+(rnd()-.5)*10*mess;const by=T+i*LH+(rnd()-.5)*4*mess;
ln.t.split(' ').forEach(w=>{if(!w)return;const ww=x.measureText(w).width;
x.save();x.globalAlpha=.82+rnd()*.18;x.translate(px,by+(rnd()-.5)*7*mess);x.rotate((rnd()-.5)*.05*mess-.01);x.fillText(w,0,0);x.restore();
px+=ww+x.measureText(' ').width*(.85+rnd()*.3*(.3+mess*1.4))});
if(ln.h&&ln.t){x.strokeStyle=ink;x.lineWidth=2.2;x.beginPath();x.moveTo(L,by+10);for(let t=20;t<=px-L-10;t+=20)x.lineTo(L+t,by+10+(rnd()-.5)*3*mess);x.stroke()}});
c.onclick=()=>c.toBlob(b=>save('handwritten-page-'+(pages.indexOf(c)+1)+'.png',b),'image/png');
pages.push(c)}
H.pages=pages;$('#hpages').replaceChildren(...pages)}
$('#hgo').onclick=()=>{H.seed=Math.random()*1e9|0;hw()};
$('#hpdf').onclick=async()=>{if(!H.pages.length||!window.PDFLib)return toast('Write the pages first');
const d=await PDFLib.PDFDocument.create();
for(const c of H.pages){const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.92)),im=await d.embedJpg(await b.arrayBuffer());d.addPage([595,842]).drawImage(im,{x:0,y:0,width:595,height:842})}
save('handwritten.pdf',new Blob([await d.save()],{type:'application/pdf'}))};
const hwShow=()=>{if(location.hash==='#handwrite'&&!H.done){H.done=1;hw()}};addEventListener('hashchange',hwShow);hwShow();
/* CONVERT */
const CV={imgs:[]},PV='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/',MM='https://cdn.jsdelivr.net/npm/mammoth@1.6.0/mammoth.browser.min.js',JZ='https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',PGS={a4:[595,842],letter:[612,792]},XH='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
$$('#seg button').forEach(b=>b.onclick=()=>{$$('#seg button').forEach(x=>x.classList.toggle('on',x===b));$$('.cm').forEach(c=>c.hidden=c.id!==b.dataset.m)});
const res=(n,rows,blob,name)=>{CV['b'+n]={blob,name};kv($('#k'+n),rows);$('#r'+n).hidden=false;toast('Converted. Tap Save to download.')};
$('#s2').onclick=()=>CV.b2&&save(CV.b2.name,CV.b2.blob);$('#s3').onclick=()=>CV.b3&&save(CV.b3.name,CV.b3.blob);
/* images -> pdf */
function drawList(){const l=$('#ilist');l.textContent='';
CV.imgs.forEach((o,i)=>{const r=document.createElement('div'),im=document.createElement('img'),n=document.createElement('span');r.className='fl';im.src=o.url;im.alt='';n.textContent=(i+1)+'. '+o.f.name;r.append(im,n);
[['↑',-1,'Move up'],['↓',1,'Move down'],['✕',0,'Remove']].forEach(([t,d,a])=>{const b=document.createElement('button');b.textContent=t;b.setAttribute('aria-label',a);
b.onclick=()=>{if(!d)CV.imgs.splice(i,1);else{const j=i+d;if(j<0||j>=CV.imgs.length)return;[CV.imgs[i],CV.imgs[j]]=[CV.imgs[j],CV.imgs[i]]}drawList()};r.append(b)});l.append(r)});
$('#il').hidden=!CV.imgs.length}
dz('dz6','image/*',fs=>{fs.filter(f=>f.type.startsWith('image/')).forEach(f=>CV.imgs.push({f,url:URL.createObjectURL(f)}));drawList()},true);
const toJ=async f=>{const i=await load(f),c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0);return new Promise(r=>c.toBlob(r,'image/jpeg',.92))};
$('#pm').oninput=e=>$('#opm').textContent=e.target.value;
$('#ipdf').onclick=async()=>{if(!CV.imgs.length)return toast('Add some images first');if(!window.PDFLib)return toast('PDF tools are still loading. Try again.');
const btn=$('#ipdf');btn.disabled=true;toast('Building your PDF…');
try{const d=await PDFLib.PDFDocument.create(),m=+$('#pm').value,ps=$('#ps').value,po=$('#po').value;
for(const o of CV.imgs){let im;
if(o.f.type=='image/png'){try{im=await d.embedPng(await o.f.arrayBuffer())}catch(e){}}
if(!im)im=await d.embedJpg(await(await toJ(o.f)).arrayBuffer());
const iw=im.width,ih=im.height;let pw,ph,w,h;
if(ps=='fit'){const k=Math.min(1,842/Math.max(iw,ih));w=iw*k;h=ih*k;pw=w+2*m;ph=h+2*m}
else{const[a,b]=PGS[ps],ls=po=='l'||(po=='auto'&&iw>ih);pw=ls?b:a;ph=ls?a:b;const k=Math.min((pw-2*m)/iw,(ph-2*m)/ih);w=iw*k;h=ih*k}
d.addPage([pw,ph]).drawImage(im,{x:(pw-w)/2,y:(ph-h)/2,width:w,height:h})}
await save('images.pdf',new Blob([await d.save()],{type:'application/pdf'}))}
catch(e){toast('Couldn’t build the PDF: '+(e.message||'unknown error'))}
btn.disabled=false};
/* word -> pdf */
function walk(n,o){[...n.children].forEach(c=>{const t=c.tagName;
if(/^H[1-6]$/.test(t))o.push({t:c.textContent,b:1,s:[22,18,15,13,13,13][t[1]-1]});
else if(t=='P')o.push({t:c.textContent});
else if(t=='UL'||t=='OL')[...c.children].forEach((li,i)=>o.push({t:(t=='UL'?'• ':(i+1)+'. ')+li.textContent}));
else if(t=='TABLE')c.querySelectorAll('tr').forEach(r=>o.push({t:[...r.cells].map(x=>x.textContent.trim()).join('  |  ')}));
else walk(c,o)});return o}
dz('dz7','.docx',async f=>{try{
if(!/\.docx$/i.test(f.name))throw new Error('Use a .docx file. Older .doc files aren’t supported.');
if(!window.PDFLib)throw new Error('PDF tools are still loading. Try again.');
toast('Converting…');await ldScript(MM);
const html=(await mammoth.convertToHtml({arrayBuffer:await f.arrayBuffer()})).value,bl=walk(new DOMParser().parseFromString(html,'text/html').body,[]);
if(!bl.some(b=>b.t.trim()))throw new Error('No text found in that document.');
const d=await PDFLib.PDFDocument.create(),fr=await d.embedFont(PDFLib.StandardFonts.Helvetica),fb=await d.embedFont(PDFLib.StandardFonts.HelveticaBold),ok=new Set(fr.getCharacterSet());let bad=0;
const clean=t=>[...t.replace(/\s+/g,' ')].map(c=>ok.has(c.codePointAt(0))?c:(bad++,'?')).join('');
let pg=d.addPage([595,842]),y=786;
for(const b of bl){const font=b.b?fb:fr,fz=b.s||11.5,lh=fz*1.4,ws=clean(b.t).split(' ').filter(Boolean);
if(!ws.length){y-=lh*.6;continue}
if(b.b)y-=fz*.5;
const ls=[];let cur='';ws.forEach(w=>{const t=cur?cur+' '+w:w;if(cur&&font.widthOfTextAtSize(t,fz)>483){ls.push(cur);cur=w}else cur=t});ls.push(cur);
ls.forEach(l=>{if(y-lh<56){pg=d.addPage([595,842]);y=786}y-=lh;pg.drawText(l,{x:56,y:y+lh*.25,size:fz,font})});y-=fz*.55}
const bytes=await d.save();
res(2,[['File',f.name],['Pages',String(d.getPageCount())],['PDF size',sz(bytes.length)],...(bad?[['Replaced',bad+' characters the standard font lacks became “?”','w']]:[])],new Blob([bytes],{type:'application/pdf'}),base(f)+'.pdf')
}catch(e){toast(e.message&&e.message!='load'?e.message:'Couldn’t convert that file')}});
/* pdf -> word */
async function pdfParas(f){await ldScript(PV+'pdf.min.js');await ldScript(PV+'pdf.worker.min.js').catch(()=>{});pdfjsLib.GlobalWorkerOptions.workerSrc=PV+'pdf.worker.min.js';
const d=await pdfjsLib.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise,out=[];
for(let n=1;n<=Math.min(d.numPages,60);n++){const c=await(await d.getPage(n)).getTextContent(),ls=[];
c.items.forEach(it=>{if(!it.str)return;const y=it.transform[5],h=Math.abs(it.transform[3])||it.height,L=ls[ls.length-1];if(L&&Math.abs(L.y-y)<3){L.t+=it.str;L.h=Math.max(L.h,h)}else ls.push({t:it.str,y,h})});
const gs=ls.slice(1).map((l,i)=>ls[i].y-l.y).filter(g=>g>0).sort((a,b)=>a-b),med=gs[gs.length>>1]||12,hs=ls.map(l=>l.h).sort((a,b)=>a-b),mh=hs[hs.length>>1]||10;let cur=null;
ls.forEach((l,i)=>{const t=l.t.trim();if(!t)return;const big=l.h>mh*1.2,gap=i?ls[i-1].y-l.y:99;
if(cur&&!big&&!cur.big&&gap>0&&gap<=med*1.5)cur.t+=' '+t;else cur=out[out.push({t,big})-1]});
out.push({pb:1})}return out}
const xe=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
async function mkDocx(ps){await ldScript(JZ);const z=new JSZip();
z.file('[Content_Types].xml',XH+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
z.file('_rels/.rels',XH+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
const body=ps.map(p=>p.pb?'<w:p><w:r><w:br w:type="page"/></w:r></w:p>':'<w:p><w:pPr><w:spacing w:after="160"/></w:pPr><w:r><w:rPr>'+(p.big?'<w:b/><w:sz w:val="32"/>':'')+'</w:rPr><w:t xml:space="preserve">'+xe(p.t)+'</w:t></w:r></w:p>').join('');
z.file('word/document.xml',XH+'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>');
return z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}
dz('dz8','.pdf,application/pdf',async f=>{try{
if(!/\.pdf$/i.test(f.name)&&f.type!='application/pdf')throw new Error('Use a PDF file.');
toast('Reading the PDF…');let ps=await pdfParas(f);
if(ps.map(p=>p.t||'').join('').replace(/\s/g,'').length<20){const t=await pdfRead(f);ps=t.split(/\n\s*\n/).map(x=>({t:x.replace(/\s*\n\s*/g,' ').trim()})).filter(p=>p.t)}
while(ps.length&&ps[ps.length-1].pb)ps.pop();
if(!ps.length)throw new Error('No text found in that PDF.');
const blob=await mkDocx(ps);
res(3,[['File',f.name],['Paragraphs',String(ps.filter(p=>p.t).length)],['Word size',sz(blob.size)]],blob,base(f)+'.docx')
}catch(e){toast(e.message&&e.message!='load'?e.message:'Couldn’t read that PDF. Try a different file.')}});
/* read text from image / PDF */
const ldScript=u=>new Promise((ok,no)=>{if(document.querySelector(`script[src="${u}"]`))return ok();const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(new Error('load'));document.head.append(s)});
const jpg=(s,w,h)=>{const k=Math.min(1,1800/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(s,0,0,c.width,c.height);return new Promise(r=>c.toBlob(r,'image/jpeg',.85))};
async function ocr(b){let sm=null;try{sm=window.claude&&await window.claude.use('sample')}catch(e){}
if(sm){try{const l=await sm.limits();if(l&&l.images){const r=await sm('Transcribe all the text in this image exactly as written, keeping line breaks. Write maths symbols in plain text. Return only the transcription.',{images:[b],cache:false});return r.text}}catch(e){}}
await ldScript('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js');return (await Tesseract.recognize(b,'eng')).data.text}
async function pdfRead(f){const V='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
await ldScript(V+'pdf.min.js');await ldScript(V+'pdf.worker.min.js').catch(()=>{});pdfjsLib.GlobalWorkerOptions.workerSrc=V+'pdf.worker.min.js';
const d=await pdfjsLib.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise;let t='';const pg=[];
for(let n=1;n<=Math.min(d.numPages,8);n++){const p=await d.getPage(n),c=await p.getTextContent();let y=null;
c.items.forEach(it=>{const yy=it.transform[5];if(y!==null)t+=Math.abs(yy-y)>3?'\n':' ';t+=it.str;y=yy});t+='\n\n';pg.push(p)}
if(t.replace(/\s/g,'').length>20)return t;
t='';for(const p of pg.slice(0,3)){const v=p.getViewport({scale:2}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;await p.render({canvasContext:c.getContext('2d'),viewport:v}).promise;t+=await ocr(await jpg(c,c.width,c.height))+'\n\n'}return t}
dz('dz5','image/*,.pdf,application/pdf',async f=>{toast('Reading text…');
try{let t;if(/\.pdf$/i.test(f.name)||f.type=='application/pdf')t=await pdfRead(f);else{const i=await load(f);t=await ocr(await jpg(i,i.naturalWidth,i.naturalHeight))}
t=(t||'').trim();if(!t)throw 0;$('#ht').value=t;H.seed=Math.random()*1e9|0;hw();toast('Text loaded. Edit it if needed.')}
catch(e){toast('Couldn’t read the text automatically. Paste it into the box instead.')}});
