// Campo de vento em caracteres: esteiras pelo modelo de Jensen, busca local para otimizar.
{
const $=(s,r=document)=>r.querySelector(s);
const txt=JSON.parse($('#wind-text').textContent);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const field=$('#field'),cv=$('canvas',field),c=cv.getContext('2d'),N=9,CW=9,CH=17;
let paused=calm,windDeg=90,run=0,seen=true,raf=0,last=0,tick=0,W=1,H=1,D=1,F={w:1,h:1},col={};
const T=Array.from({length:N},(_,i)=>({x:.16+(i%3)*.34,y:.15+(i/3|0)*.35,a:i}));
const dir=d=>{const a=(d+90)*Math.PI/180;return[Math.cos(a),Math.sin(a)]};
const deficit=(px,py,L,skip,u)=>{let s=0;for(let j=0;j<L.length;j++){if(j===skip)continue;const dx=px-L[j].x*F.w,dy=py-L[j].y*F.h,a=dx*u[0]+dy*u[1];if(a<=1)continue;const r=D/2+.075*a,o=(r+D/2-Math.abs(dy*u[0]-dx*u[1]))/D;if(o<=0)continue;const q=.553*(D/2/r)**2*Math.min(1,o);s+=q*q}return Math.min(.8,Math.sqrt(s))};
const power=(L,d=windDeg)=>{const u=dir(d);let s=0;L.forEach((k,i)=>s+=(1-deficit(k.x*F.w,k.y*F.h,L,i,u))**3);return s/L.length};
const score=L=>{let s=.6*power(L)+.2*power(L,windDeg-8)+.2*power(L,windDeg+8);for(let i=0;i<N;i++)for(let j=0;j<i;j++){const g=Math.hypot((L[i].x-L[j].x)*F.w,(L[i].y-L[j].y)*F.h)/(D*1.5);if(g<1)s-=(1-g)*.5}return s};
  function info(){const u=dir(windDeg);$('#yield').textContent=Math.round(power(T)*100);$('#deg').textContent=`${txt.names[Math.round(windDeg/45)%8]}, ${windDeg}°`;
  T.forEach((k,i)=>{const v=1-deficit(k.x*F.w,k.y*F.h,T,i,u),b=btn[i];b.style.left=k.x*100+'%';b.style.top=k.y*100+'%';const s=(1.5/v**2).toFixed(1)+'s';if(b.dataset.s!==s){b.dataset.s=s;b.style.setProperty('--s',s)}b.setAttribute('aria-label',txt.turbine.replace('{n}',i+1).replace('{p}',Math.round(v*100)))})}
const btn=T.map(()=>{const b=document.createElement('button');b.type='button';b.className='turb';field.append(b);return b});
const vel=T.map(()=>1);
function info(){
  const u=dir(windDeg),p=Math.round(power(T)*100);
  $('#yield').textContent=p+'%';$('#bar').textContent='['+'#'.repeat(Math.round(p/6.25)).padEnd(16,'.')+']';
  $('#deg').textContent=txt.names[Math.round(windDeg/45)%8];
  T.forEach((k,i)=>{vel[i]=1-deficit(k.x*F.w,k.y*F.h,T,i,u);const b=btn[i];b.style.left=k.x*100+'%';b.style.top=k.y*100+'%';b.setAttribute('aria-label',txt.turbine.replace('{n}',i+1).replace('{p}',Math.round(vel[i]*100)))});
}
function size(){const r=field.getBoundingClientRect(),q=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;F={w:W,h:H};D=Math.min(W,H)*.14;cv.width=W*q;cv.height=H*q;c.setTransform(q,0,0,q,0,0);
  const s=getComputedStyle(document.documentElement);col={a:s.getPropertyValue('--dim'),b:s.getPropertyValue('--rose')};info();draw()}
const hash=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
const SPIN=['|','/','-','\\'];
function draw(){
  const u=dir(windDeg),g=['-','\\','|','/'][Math.round((windDeg-90)/45+8)%4];
  c.clearRect(0,0,W,H);c.font='500 14px "Martian Mono",monospace';c.textBaseline='middle';c.textAlign='center';
  for(let y=CH/2;y<H;y+=CH)for(let x=CW/2;x<W;x+=CW){
    const a=x*u[0]+y*u[1],b=-x*u[1]+y*u[0],lane=Math.round(b/CH),h=hash(lane);
    let s=(a-tick*CW*1.4)/(CW*(13+9*h))+h*9;s-=Math.floor(s);
    const d=deficit(x,y,T,-1,u),wake=d>.13;
    if(s<(wake?.5:.34)){c.fillStyle=wake?col.b:col.a;c.globalAlpha=wake?Math.min(1,.45+d*1.5):.5+.8*s;c.fillText(wake&&s>.25?'.':g,x,y)}
  }
  c.globalAlpha=1;
  btn.forEach((b,i)=>{b.textContent=SPIN[Math.floor(T[i].a)%4]});
}
function step(z){const i=Math.random()*N|0,L=T.map(q=>({...q}));L[i].x=Math.min(.94,Math.max(.06,L[i].x+(Math.random()-.5)*z));L[i].y=Math.min(.92,Math.max(.08,L[i].y+(Math.random()-.5)*z));if(score(L)>score(T))T.splice(0,N,...L)}
const done=()=>{run=0;const o=$('#opt');o.disabled=false;o.textContent=txt.optimize};
function loop(now){
  raf=0;
  if(run){for(let k=0;k<14&&run;k++,run--)step(.05+.3*run/1800);info();if(!run)done()}
  if(now-last>80){last=now;if(!paused){tick++;T.forEach((k,i)=>{k.a+=vel[i]**2})}draw()}   // 12 quadros por segundo, como um terminal
  if(seen&&(!paused||run))raf=requestAnimationFrame(loop);
}
const go=()=>{if(!raf)raf=requestAnimationFrame(loop)};
const label=()=>{$('#pause').textContent=paused?txt.resume:txt.pause};
const refresh=()=>{info();draw();go()};
$('#turn').onclick=()=>{windDeg=(windDeg+45)%360;refresh()};
$('#pause').onclick=()=>{paused=!paused;label();go()};
$('#opt').onclick=e=>{run=1800;if(calm){while(run){step(.05+.3*run/1800);run--}refresh();return}e.target.disabled=true;e.target.textContent=txt.optimizing;go()};
const move=(i,x,y)=>{T[i].x=Math.min(.94,Math.max(.06,x));T[i].y=Math.min(.92,Math.max(.08,y));refresh()};
btn.forEach((b,i)=>{
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);done()};
  b.onpointermove=e=>{if(b.hasPointerCapture(e.pointerId)){const f=field.getBoundingClientRect();move(i,(e.clientX-f.left)/f.width,(e.clientY-f.top)/f.height)}};
  b.onkeydown=e=>{const m={ArrowLeft:[-.03,0],ArrowRight:[.03,0],ArrowUp:[0,-.03],ArrowDown:[0,.03]}[e.key];if(m){e.preventDefault();move(i,T[i].x+m[0],T[i].y+m[1])}};
});
new ResizeObserver(size).observe(field);
new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen)go()}).observe(field);
document.fonts?.ready.then(()=>draw());
label();size();go();
}
