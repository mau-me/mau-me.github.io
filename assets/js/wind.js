{
const $=(s,r=document)=>r.querySelector(s);
const txt=JSON.parse($('#wind-text').textContent);
/* Simulação: esteiras pelo modelo de Jensen, busca local para otimizar */
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let paused=calm, windDeg=90, T=null;
function sim(){
 const hero=$('#hero'),cv=$('canvas',hero),c=cv.getContext('2d'),field=$('#field'),N=9;
 if(!T)T=Array.from({length:N},(_,i)=>({x:.14+(i%3)*.36,y:.16+(i/3|0)*.34}));
 let W,H,F,D,raf=0,seen=true,run=0,P=[],col={};
 const btn=T.map((_,i)=>{const b=document.createElement('button');b.type='button';b.className='turb';b.innerHTML='<svg viewBox="0 0 56 56" aria-hidden="true"><path d="M28 28V60" stroke="var(--on-sun)" stroke-width="3" stroke-linecap="round"/><g fill="var(--on-sun)">'+[0,120,240].map(a=>`<path transform="rotate(${a} 28 28)" d="M26 28C24 18 26 8 28 2c3 7 4 16 2 26z"/>`).join('')+'</g><circle cx="28" cy="28" r="3.6" fill="var(--wake)"/></svg>';field.append(b);return b});
 const dir=d=>{const a=(d+90)*Math.PI/180;return[Math.cos(a),Math.sin(a)]};
 const deficit=(px,py,L,skip,u)=>{let s=0;for(let j=0;j<L.length;j++){if(j===skip)continue;const dx=px-L[j].x*F.w,dy=py-L[j].y*F.h,a=dx*u[0]+dy*u[1];if(a<=1)continue;const r=D/2+.075*a,o=(r+D/2-Math.abs(dy*u[0]-dx*u[1]))/D;if(o<=0)continue;const q=.553*(D/2/r)**2*Math.min(1,o);s+=q*q}return Math.min(.8,Math.sqrt(s))};
 const power=(L,d=windDeg)=>{const u=dir(d);let s=0;L.forEach((k,i)=>s+=(1-deficit(k.x*F.w,k.y*F.h,L,i,u))**3);return s/L.length};
 const score=L=>{let s=.6*power(L)+.2*power(L,windDeg-8)+.2*power(L,windDeg+8);for(let i=0;i<N;i++)for(let j=0;j<i;j++){const g=Math.hypot((L[i].x-L[j].x)*F.w,(L[i].y-L[j].y)*F.h)/(D*1.5);if(g<1)s-=(1-g)*.5}return s};
  function info(){const u=dir(windDeg);$('#yield').textContent=Math.round(power(T)*100);$('#deg').textContent=`${txt.names[Math.round(windDeg/45)%8]}, ${windDeg}°`;
  T.forEach((k,i)=>{const v=1-deficit(k.x*F.w,k.y*F.h,T,i,u),b=btn[i];b.style.left=k.x*100+'%';b.style.top=k.y*100+'%';const s=(1.5/v**2).toFixed(1)+'s';if(b.dataset.s!==s){b.dataset.s=s;b.style.setProperty('--s',s)}b.setAttribute('aria-label',txt.turbine.replace('{n}',i+1).replace('{p}',Math.round(v*100)))})}
 function size(){const r=hero.getBoundingClientRect(),f=field.getBoundingClientRect(),q=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;F={x:f.left-r.left,y:f.top-r.top,w:f.width,h:f.height};D=Math.min(F.w,F.h)*.12;cv.width=W*q;cv.height=H*q;c.setTransform(q,0,0,q,0,0);const n=Math.min(900,W*H/900|0);P=Array.from({length:n},()=>({x:Math.random()*W,y:Math.random()*H}));paint();info();draw(0)}
 function paint(){const s=getComputedStyle(document.documentElement);col={a:s.getPropertyValue('--streak'),b:s.getPropertyValue('--wake')}}
 function draw(step){const u=dir(windDeg);c.clearRect(0,0,W,H);c.lineCap='round';
  for(const p of P){const d=deficit(p.x-F.x,p.y-F.y,T,-1,u),v=1-d*1.35,l=7+22*v;p.x+=u[0]*step*v*2.6;p.y+=u[1]*step*v*2.6;
   if(p.x<-30)p.x=W+30;else if(p.x>W+30)p.x=-30;if(p.y<-30)p.y=H+30;else if(p.y>H+30)p.y=-30;
   const w=d>.07,inF=p.x>F.x-30&&p.y>F.y-30&&p.y<F.y+F.h+30;c.globalAlpha=inF?(w?.35+Math.min(.6,d*1.6):.4):.1;c.strokeStyle=w&&inF?col.b:col.a;c.lineWidth=w?1.4+d*3:1.4;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-u[0]*l,p.y-u[1]*l);c.stroke()}c.globalAlpha=1}
 function loop(){raf=0;if(run){for(let k=0;k<14&&run;k++,run--){const i=Math.random()*N|0,z=.05+.3*run/1800,L=T.map(q=>({...q}));L[i].x=Math.min(.95,Math.max(.05,L[i].x+(Math.random()-.5)*z));L[i].y=Math.min(.9,Math.max(.07,L[i].y+(Math.random()-.5)*z));if(score(L)>score(T))T.splice(0,N,...L)}info();if(!run)done()}
  draw(paused?0:1);if(seen&&(!paused||run))raf=requestAnimationFrame(loop)}
 const go=()=>{if(!raf)raf=requestAnimationFrame(loop)};
 const done=()=>{const o=$('#opt');o.disabled=false;o.textContent=txt.optimize};
 const label=()=>{$('#pause').textContent=paused?txt.resume:txt.pause;hero.classList.toggle('still',paused)};
 $('#wind').value=windDeg;$('#wind').oninput=e=>{windDeg=+e.target.value;info();go()};
 $('#pause').onclick=()=>{paused=!paused;label();go()};
 $('#opt').onclick=e=>{e.target.disabled=true;e.target.textContent=txt.optimizing;run=1800;if(calm){while(run){run--;const i=Math.random()*N|0,L=T.map(q=>({...q}));L[i].x=Math.min(.95,Math.max(.05,L[i].x+(Math.random()-.5)*.25));L[i].y=Math.min(.9,Math.max(.07,L[i].y+(Math.random()-.5)*.25));if(score(L)>score(T))T.splice(0,N,...L)}info();done()}go()};
 const move=(i,x,y)=>{T[i].x=Math.min(.95,Math.max(.05,x));T[i].y=Math.min(.9,Math.max(.07,y));info();go()};
 btn.forEach((b,i)=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);run=0;done()};b.onpointermove=e=>{if(b.hasPointerCapture(e.pointerId)){const f=field.getBoundingClientRect();move(i,(e.clientX-f.left)/f.width,(e.clientY-f.top)/f.height)}};
  b.onkeydown=e=>{const m={ArrowLeft:[-.03,0],ArrowRight:[.03,0],ArrowUp:[0,-.03],ArrowDown:[0,.03]}[e.key];if(m){e.preventDefault();move(i,T[i].x+m[0],T[i].y+m[1])}}});
 const ro=new ResizeObserver(size);ro.observe(hero);
 const io=new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen)go()});io.observe(hero);
 const repaint=()=>{paint();draw(0)};new MutationObserver(repaint).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',repaint);label();size();go();
}
sim();
}
