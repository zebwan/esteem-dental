(()=>{
const d=document,$=(s,r=d)=>r.querySelector(s),$$=(s,r=d)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const see=(els,fn,th=.5,once=true)=>{if(!els.length)return;const o=new IntersectionObserver(es=>es.forEach(e=>{const tall=e.rootBounds&&e.boundingClientRect.height>e.rootBounds.height*.7;const ok=e.isIntersecting&&(e.intersectionRatio>=th-.01||tall&&e.intersectionRatio>.12);if(once){if(ok){fn(e.target,true);o.unobserve(e.target)}}else fn(e.target,ok)}),{threshold:[0,.13,.25,th,1]});els.forEach(e=>o.observe(e))};

/* smooth wheel */
let L=null;
if(!calm&&window.Lenis){L=new Lenis({duration:1});const f=t=>{L.raf(t);requestAnimationFrame(f)};requestAnimationFrame(f)}
const go=(el,now)=>{const y=el.getBoundingClientRect().top+scrollY-(el.dataset.off|0||60);L&&!now?L.scrollTo(y):scrollTo(0,y)};
d.addEventListener('click',e=>{const a=e.target.closest('a[href*="#"]');if(!a)return;const u=new URL(a.href);if(u.pathname!==location.pathname||!u.hash)return;const t=d.getElementById(u.hash.slice(1));if(t){e.preventDefault();menu(false);history.pushState(null,'',u.hash);go(t)}});
if(location.hash){const t=d.getElementById(location.hash.slice(1));if(t)addEventListener('load',()=>setTimeout(()=>go(t,true),60))}

/* words or lines rise into place */
const split=el=>{const line=el.dataset.rv==='l';const w=d.createTreeWalker(el,NodeFilter.SHOW_TEXT);const ns=[];while(w.nextNode())ns.push(w.currentNode);
  ns.forEach(n=>{const f=d.createDocumentFragment();n.data.split(/(\s+)/).forEach(p=>{if(!p)return;if(/^\s+$/.test(p)){f.append(' ');return}const s=d.createElement('span');s.className='rvw';s.textContent=p;f.append(s)});n.replaceWith(f)});
  const ws=$$('.rvw',el);let top=null,k=-1;ws.forEach((s,i)=>{if(line){const t=s.offsetTop;if(t!==top){top=t;k++}s.style.setProperty('--d',k)}else s.style.setProperty('--d',i)});el.classList.add('sp')};
const rv=$$('[data-rv]');
const start=()=>{rv.forEach(split);setTimeout(()=>see(rv,e=>e.classList.add('go')),30)};
(d.fonts&&d.fonts.ready?Promise.race([d.fonts.ready,new Promise(r=>setTimeout(r,900))]):Promise.resolve()).then(start);

/* hero photos slide, words roll */
const pics=$$('.sl picture');
if(pics.length>1&&!calm){let i=0;setInterval(()=>{if(d.hidden)return;const a=pics[i],b=pics[i=(i+1)%pics.length];pics.forEach(p=>p!==a&&p.classList.remove('off','on','first'));b.offsetWidth;a.classList.remove('on','first');a.classList.add('off');b.classList.add('on')},5200)}
const mv=$$('.mv li');
if(mv.length>1&&!calm){let i=0;setInterval(()=>{const a=mv[i],b=mv[i=(i+1)%mv.length];mv.forEach(m=>{if(m!==a){m.style.transition='none';m.classList.remove('up','on');m.offsetWidth;m.style.transition=''}});a.classList.remove('on');a.classList.add('up');b.classList.add('on')},2600)}

/* counters */
const cnt=(el,on)=>{const to=+el.dataset.to,fr=+(el.dataset.from||0),dp=+(el.dataset.dp||0);clearInterval(el._t);const s=$('span',el);if(!on||calm){if(calm)s.textContent=to.toFixed(dp);return}const t0=performance.now();const tick=()=>{const t=Math.min(1,(performance.now()-t0)/1400),w=8,v=1-(1+w*t)*Math.exp(-w*t);s.textContent=(t>=1?to:fr+(to-fr)*v).toFixed(dp);if(t>=1)clearInterval(el._t)};tick();el._t=setInterval(tick,24)};
see($$('[data-to]'),cnt,.5,false);

/* drag to compare: digital plan and finished work */
$$('.ba').forEach(b=>{const h=$('.hn',b);let on=false;const set=p=>{p=Math.max(0,Math.min(100,p));b.style.setProperty('--x',p+'%');h.setAttribute('aria-valuenow',Math.round(p));const X=b.clientWidth*p/100,l=$('.lb.x',b),r=$('.lb.y',b);l.classList.toggle('gone',X<l.offsetLeft+l.offsetWidth+6);r.classList.toggle('gone',X>r.offsetLeft-6)};const at=e=>{const r=b.getBoundingClientRect();set((e.clientX-r.left)/r.width*100)};
  b.addEventListener('pointerdown',e=>{on=true;b.classList.add('dr');b.setPointerCapture(e.pointerId);at(e)});b.addEventListener('pointermove',e=>on&&at(e));['pointerup','pointercancel'].forEach(n=>b.addEventListener(n,()=>{on=false;b.classList.remove('dr')}));
  h.addEventListener('keydown',e=>{const v=+h.getAttribute('aria-valuenow');const k={ArrowLeft:-5,ArrowRight:5}[e.key];if(k){e.preventDefault();set(v+k)}})});

/* questions: one open at a time */
$$('.fs').forEach(f=>$$('.it',f).forEach(it=>{const b=$('button',it);b.onclick=()=>{const o=!it.classList.contains('op');$$('.it',f).forEach(x=>{x.classList.toggle('op',x===it&&o);$('button',x).setAttribute('aria-expanded',x===it&&o)})}}));

/* story cards, process steps */
see($$('.stw .c'),(e,on)=>e.classList.toggle('on',on),.5,false);
see($$('.pr li'),e=>e.classList.add('on'),.6);
see($$('.fw li'),e=>e.classList.add('on'),.35);

/* phone: dots under every row are replaced; rows stack, open on tap, or move by themselves */
{const phone=matchMedia('(max-width:809px)');
const plus='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg>';
const wrap=ns=>{const f=d.createElement('div'),n=d.createElement('div');f.className='fold';ns[0].before(f);f.append(n);n.append(...ns);return f};
/* tap to open: one at a time, the tapped title stays where the finger is */
$$('.mt').forEach((r,ri)=>{const wy=r.classList.contains('wy'),its=[...r.children].filter(x=>x.matches('.c,.o'));const bs=[];
  its.forEach((o,i)=>{const h=$('h3',o),tb=d.createElement('div'),b=d.createElement('button');tb.className='tb';b.type='button';let f;
    if(wy){const w=h.parentNode;w.classList.add('w');f=wrap($$('p',w));b.setAttribute('aria-label',h.textContent);b.innerHTML=plus}
    else{const im=$('.im img',o),t=r.classList.contains('tg')?$('.tag',o):h;tb.setAttribute('role','heading');tb.setAttribute('aria-level','3');b.innerHTML=`<img class="th" alt="" loading="lazy" src="${im.getAttribute('src')}"><span class="t">${t.innerHTML}</span>`+plus;f=wrap([...o.children])}
    f.id='fo'+ri+'-'+i;b.setAttribute('aria-controls',f.id);tb.append(b);o.prepend(tb);bs.push(b);
    b.onclick=()=>{const op=!o.classList.contains('op'),y=o.getBoundingClientRect().top;set(op?i:-1);let t0=performance.now(),stop=false;const end=()=>stop=true;addEventListener('touchstart',end,{once:true,passive:true});addEventListener('wheel',end,{once:true,passive:true});
      const k=()=>{const df=o.getBoundingClientRect().top-y;if(stop)return;if(Math.abs(df)>.5)scrollBy({top:df,behavior:'instant'});if(performance.now()-t0<820)requestAnimationFrame(k)};requestAnimationFrame(k)}});
  const set=n=>its.forEach((x,i)=>{x.classList.toggle('op',i===n);bs[i].setAttribute('aria-expanded',i===n)});set(0)});
/* stack: every card as tall as the tallest; covered cards step back a little */
$$('.mk').forEach(r=>{const cs=[...r.children];let H=0,near=false,q=0;
  const fit=()=>{r.classList.remove('ns');r.style.removeProperty('--mh');cs.forEach(c=>c.style.scale='');if(!phone.matches)return;H=Math.max(...cs.map(c=>c.offsetHeight));r.style.setProperty('--mh',H+'px');r.classList.toggle('ns',H+84+10*cs.length>innerHeight-8);draw()};
  const draw=()=>{q=0;if(calm||!phone.matches||r.classList.contains('ns'))return;const t=cs.map(c=>c.getBoundingClientRect().top);cs.forEach((c,i)=>{let s=0;for(let j=i+1;j<cs.length;j++)s+=1-Math.max(0,Math.min(1,(t[j]-t[i]-10*(j-i))/(H*.9)));c.style.scale=s>.001?(1-Math.min(s,3)*.035).toFixed(4):''})};
  new IntersectionObserver(e=>{near=e[e.length-1].isIntersecting;if(near&&!q)q=requestAnimationFrame(draw)},{rootMargin:'200px 0px'}).observe(r);addEventListener('scroll',()=>{if(near&&!q)q=requestAnimationFrame(draw)},{passive:true});
  let w=0;const again=()=>{if(innerWidth!==w){w=innerWidth;fit()}};addEventListener('resize',again);again();addEventListener('load',fit);if(d.fonts){d.fonts.ready.then(fit);d.fonts.addEventListener('loadingdone',fit)}});
/* moves by itself: endless, stops under a finger, carries on after it is let go */
if(!calm)$$('.ma').forEach(r=>{let W=0,pos=0,on=false,held=false,till=0,last=0,t0=0,v=0,ready=false,raf=0;const own=[...r.children];
  const make=()=>{if(ready)return;ready=true;for(let k=0;k<2;k++)own.forEach(o=>{const c=o.cloneNode(true);c.classList.add('cp');c.setAttribute('aria-hidden','true');c.inert=false;(c.matches('a,button')?[c]:$$('a,button',c)).forEach(x=>x.tabIndex=-1);r.append(c)});$$('img',r).forEach(i=>i.loading='eager');r.classList.add('run')};
  const size=()=>{W=r.children[own.length].offsetLeft-own[0].offsetLeft};
  const step=t=>{raf=0;if(!on||!phone.matches)return;const dt=Math.min(50,t-t0||16);t0=t;const cur=r.scrollLeft;
    if(held){last=cur;v=0}
    else if(t<till||Math.abs(cur-last)>2.5){if(Math.abs(cur-last)>.6)till=Math.max(till,t+900);last=cur;pos=cur;v=0}
    else{v=Math.min(1,v+dt/900);if(!v||Math.abs(pos-cur)>2.5)pos=cur;pos+=26*v*dt/1000;if(pos>=2*W)pos-=W;if(pos<W)pos+=W;r.scrollLeft=pos;last=r.scrollLeft}
    raf=requestAnimationFrame(step)};
  const go=()=>{if(raf||!phone.matches)return;make();r.offsetWidth;size();if(r.scrollLeft<W){r.scrollLeft+=W}pos=last=r.scrollLeft;v=0;t0=performance.now();raf=requestAnimationFrame(step)};
  r.addEventListener('touchstart',()=>held=true,{passive:true});['touchend','touchcancel'].forEach(n=>r.addEventListener(n,e=>{if(!e.touches.length){held=false;till=performance.now()+1100}},{passive:true}));
  r.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))held=true});r.addEventListener('focusout',()=>held=false);
  new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting;if(on)go()},{rootMargin:'300px 0px'}).observe(r);addEventListener('resize',()=>{if(ready)size();if(on)go()})})}

/* quote lights up word by word */
const q=$('.qt .q');
if(q){q.innerHTML=q.textContent.trim().split(/\s+/).map(w=>`<span>${w}</span>`).join(' ');const s=$$('span',q);const f=()=>{const p=calm?1:Math.max(0,Math.min(1,(innerHeight*.86-q.getBoundingClientRect().top)/500));s.forEach((x,i)=>x.style.opacity=.2+.8*Math.max(0,Math.min(1,p*s.length-i)))};addEventListener('scroll',f,{passive:true});addEventListener('resize',f);f()}

/* the WhatsApp button steps aside at the footer */
const fb=$('.fb'),ft=$('footer');if(fb)new IntersectionObserver(e=>fb.classList.toggle('aw',e[0].isIntersecting),{rootMargin:'0px 0px -60px'}).observe($('.z',ft));

/* phone menu */
const mm=$('.mm'),bur=$('.bur');
function menu(o){if(!mm)return;mm.classList.toggle('op',o);bur.setAttribute('aria-expanded',o);bur.setAttribute('aria-label',o?'Close menu':'Open menu')}
if(bur){bur.onclick=()=>menu(!mm.classList.contains('op'));d.addEventListener('click',e=>{if(!e.target.closest('.mm,.bur'))menu(false)})}

/* profiles */
let last=null;const shut=()=>{const m=$('.md.op');if(!m)return;m.classList.remove('op');L&&L.start();d.documentElement.style.overflow='';$('main').inert=false;last&&last.focus({preventScroll:true})};
$$('[data-md]').forEach(b=>b.onclick=()=>{last=b;const m=$('#'+b.dataset.md);m.classList.add('op');$('.c',m).scrollTop=0;L&&L.stop();d.documentElement.style.overflow='hidden';$('main').inert=true;setTimeout(()=>$('.x',m).focus({preventScroll:true}),60)});
$$('.md').forEach(m=>{$('.x',m).onclick=shut;$('.bk',m).onclick=shut});
addEventListener('keydown',e=>{if(e.key==='Escape'){shut();menu(false)}});

/* message goes to WhatsApp */
const fm=$('.fm');
if(fm)fm.onsubmit=e=>{e.preventDefault();const v=n=>fm.elements[n].value.trim();let ok=true;['name','message'].forEach(n=>{const bad=!v(n);fm.elements[n].classList.toggle('bad',bad);if(bad&&ok)fm.elements[n].focus();ok=ok&&!bad});$('.er',fm).style.display=ok?'none':'block';if(!ok)return;const t=[`Hello Esteem Dental, my name is ${v('name')}.`,v('topic')&&`About: ${v('topic')}`,v('message'),v('phone')&&`Phone: ${v('phone')}`,v('email')&&`Email: ${v('email')}`].filter(Boolean).join('\n');open('https://wa.me/60198578829?text='+encodeURIComponent(t),'_blank','noopener')};

/* closing panel: a slow field of small letters, drawn on a plain canvas so it works on every machine */
const P=new Uint8Array(512);{let s=7;const a=[...Array(256).keys()];for(let i=255;i>0;i--){s=(s*16807)%2147483647;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<512;i++)P[i]=a[i&255]}
const G=(h,x,y,z)=>{h&=15;const u=h<8?x:y,v=h<4?y:h===12||h===14?x:z;return(h&1?-u:u)+(h&2?-v:v)},fd=t=>t*t*t*(t*(t*6-15)+10),mx=(a,b,t)=>a+(b-a)*t;
const N=(x,y,z)=>{const X=Math.floor(x)&255,Y=Math.floor(y)&255,Z=Math.floor(z)&255;x-=Math.floor(x);y-=Math.floor(y);z-=Math.floor(z);const u=fd(x),v=fd(y),w=fd(z),A=P[X]+Y,B=P[X+1]+Y,a=P[A]+Z,b=P[A+1]+Z,c=P[B]+Z,e=P[B+1]+Z;return mx(mx(mx(G(P[a],x,y,z),G(P[c],x-1,y,z),u),mx(G(P[b],x,y-1,z),G(P[e],x-1,y-1,z),u),v),mx(mx(G(P[a+1],x,y,z-1),G(P[c+1],x-1,y,z-1),u),mx(G(P[b+1],x,y-1,z-1),G(P[e+1],x-1,y-1,z-1),u),v),w)};
$$('.cta canvas').forEach(c=>{const g=c.getContext('2d');const S=14.6,R=Math.min(devicePixelRatio||1,2);let W,H,gl,on=false,tm;
  const glyph=()=>{gl=d.createElement('canvas');gl.width=gl.height=Math.round(S*R);const k=gl.getContext('2d');k.scale(R,R);k.fillStyle='#f3dccd';k.font='11px "Fragment Mono",monospace';k.textAlign='center';k.textBaseline='middle';k.fillText('e',S/2,S/2)};
  const size=()=>{W=c.clientWidth;H=c.clientHeight;c.width=W*R;c.height=H*R;glyph()};
  const hue=h=>{const f=o=>Math.max(0,Math.min(1,Math.abs(((h+o)%1)*6-3)-1));return .3*f(1)+.59*f(2/3)+.11*f(1/3)};
  const draw=()=>{const t=performance.now()*.00009+4.3;g.clearRect(0,0,c.width,c.height);const cols=Math.ceil(W/S),rows=Math.ceil(H/S);
    for(let y=0;y<rows;y+=2)for(let x=0;x<cols;x+=2){const h=Math.abs(N(x*S/900*1.15+9,y*S/900*1.15+3,t))*.95;const a=Math.pow(hue(h),5.2);if(a<.012)continue;g.globalAlpha=Math.min(.62,a*1.05);for(let j=0;j<2;j++)for(let i=0;i<2;i++)g.drawImage(gl,Math.round((x+i)*S*R),Math.round((y+j)*S*R))}};
  const loop=()=>{draw();if(on&&!calm)tm=setTimeout(loop,55)};size();draw();d.fonts&&d.fonts.load('11px "Fragment Mono"').then(()=>{glyph();draw()});addEventListener('resize',()=>{if(c.clientWidth!==W||c.clientHeight!==H){size();draw()}});
  new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!on){on=true;clearTimeout(tm);loop()}else if(!v){on=false;clearTimeout(tm)}}).observe(c)});
})();
