(()=>{
let stop=null;
function init(){
stop?.();stop=null;
const wall=document.querySelector('[data-wall]'),step=document.getElementById('stepin');
const looks=[...wall.querySelectorAll('template[data-look]')].map(t=>({...t.dataset}));
if(!looks.length)return;
/* Animation settings from the theme editor */
const opt=wall.dataset,num=(v,d)=>v===undefined||v===''?d:+v;
const bound=new AbortController(),signal=bound.signal;
/* Depth keyframes, measured from the original. d: 1 far, 2 mid, 3 main, 4 front; 0.5 and 4.5 are the invisible ends.
   y = vertical centre and h = height (fractions of screen height), gap = spacing (same unit), v = speed factor */
const K=[
  {d:.5,y:.12,h:.09, gap:.245,blur:5,op:0,  v:.25},
  {d:1, y:.16,h:.134,gap:.253,blur:4,op:.45,v:.35},
  {d:2, y:.24,h:.232,gap:.268,blur:3,op:.65,v:.59},
  {d:3, y:.59,h:.38, gap:.305,blur:0,op:1,  v:1},
  {d:4, y:.93,h:.76, gap:1.5, blur:7,op:.96,v:1.38},
  {d:4.5,y:1.3,h:1.05,gap:1.8,blur:9,op:0,  v:1.6}
];
const mobileRate=matchMedia('(max-width: 990px)').matches?num(opt.mobileSpeed,100)/100:1;
const DRIFT=opt.autoplay==='false'?0:num(opt.speed,15)*mobileRate; /* px per second for the main row */
const DIR=opt.direction==='right'?1:-1;            /* -1 moves right to left */
const ALTERNATE=opt.direction==='alternate';       /* every second row goes the other way */
const HOVER_PAUSE=opt.pauseHover!=='false';
const ZOOM=1+num(opt.zoom,10)/100;
const DRAG=num(opt.drag,120)/100;
const WHEEL_STEP=300*100/num(opt.scrollSpeed,100); /* scroll distance that brings the next row forward */
const FLY=num(opt.openTime,1100),PACE=FLY/1100;    /* opening animation, ms */
const ROWS=4,PER=Math.ceil(looks.length/ROWS),COPIES=Math.max(12,PER*2);
const start=[3,2,1,4]; /* first row of looks starts in front of the viewer */
const rows=start.map((slot,r)=>{
  const set=looks.map((l,i)=>i).slice(r*PER,(r+1)*PER);
  const list=set.length?set:looks.map((l,i)=>i);
  const sprites=[];
  for(let i=0;i<COPIES;i++){
    const index=list[i%list.length],img=new Image();
    img.src=looks[index].img;img.alt=looks[index].title;img.draggable=false;img.dataset.index=index;
    const shadowEl=document.createElement('div');shadowEl.className='wall__shadow';
    img.shadowEl=shadowEl;img.grow=1;
    wall.append(shadowEl,img);sprites.push(img);
  }
  return{slot,sprites,x:r*97,dir:ALTERNATE&&r%2?-DIR:DIR};
});
const mix=(a,b,t)=>a+(b-a)*t;
function at(d){
  let i=0;while(i<K.length-2&&d>K[i+1].d)i++;
  const a=K[i],b=K[i+1],t=(d-a.d)/(b.d-a.d),o={};
  for(const k in a)o[k]=mix(a[k],b[k],t);
  return o;
}
const mod=(n,m)=>((n%m)+m)%m;
let depth=0,depthTo=0,push=0,pushTo=0,down=null,moved=0,last=0,idle;
const cursor=document.querySelector('.wall__cursor'),caption=document.querySelector('.wall__caption');
let mouse=null,hover=null;
/* the front-row figure under the mouse, ignoring the see-through sides of the picture */
function pick(){
  if(!mouse||down!==null&&moved>=6||!step.hidden)return null;
  for(const row of rows){
    if(Math.abs(mod(row.slot+depth-.5,ROWS)+.5-3)>.4)continue;
    for(const img of row.sprites){
      if(img.style.visibility!=='visible')continue;
      const r=img.getBoundingClientRect();
      if(Math.abs(mouse.x-(r.left+r.width/2))<r.width*.42&&mouse.y>r.top&&mouse.y<r.bottom)return img;
    }
  }
  return null;
}
function draw(now){
  if(signal.aborted)return;
  const dt=last?Math.min((now-last)/1000,.05):0;last=now;
  depth+=(depthTo-depth)*Math.min(1,dt*6);
  const dPush=(pushTo-push)*Math.min(1,dt*8);push+=dPush;
  const W=innerWidth,H=innerHeight,base=Math.max(H,600),drift=step.hidden&&!(hover&&HOVER_PAUSE)?DRIFT*dt:0;
  for(const row of rows){
    const d=mod(row.slot+depth-.5,ROWS)+.5,p=at(d);
    row.x+=(drift*row.dir+dPush)*p.v;
    const gap=p.gap*base,span=gap*COPIES,h=p.h*H,shadow=p.blur<.5?'drop-shadow(0 16px 10px #0002)':`blur(${p.blur.toFixed(1)}px)`;
    row.sprites.forEach((img,i)=>{
      const x=mod(i*gap+row.x+span/2,span)-span/2+W/2;
      const ratio=img.naturalWidth?img.naturalWidth/img.naturalHeight:.35,w=h*ratio;
      const seen=!img.away&&x+w>0&&x-w<W&&p.op>.01&&img.naturalWidth>0;
      img.style.visibility=img.shadowEl.style.visibility=seen?'visible':'hidden';
      if(!seen)return;
      img.grow+=((img===hover?ZOOM:1)-img.grow)*Math.min(1,dt*9);
      const gh=h*img.grow,gw=w*img.grow,foot=p.y*H+h/2;   /* grows upwards from the feet */
      img.style.height=gh+'px';img.style.transform=`translate(${x-gw/2}px,${foot-gh}px)`;
      img.style.opacity=p.op;img.style.filter=p.blur<.5?'none':`blur(${p.blur.toFixed(1)}px)`;img.style.zIndex=Math.round(d*10);
      img.style.pointerEvents=d<3.5?'auto':'none';
      const sh=img.shadowEl.style;
      sh.width=gw*.78+'px';sh.height=h*.045+'px';sh.opacity=p.op;sh.zIndex=Math.round(d*10);
      sh.transform=`translate(${x-gw*.39}px,${foot-h*.0225}px)`;
    });
  }
  hover=pick();
  cursor.classList.toggle('view',!!hover);
  caption.classList.toggle('on',!!hover);
  if(hover){
    const look=looks[hover.dataset.index],r=hover.getBoundingClientRect();
    caption.firstElementChild.textContent=look.title;
    caption.lastElementChild.textContent=look.code?`${wall.dataset.lookLabel} ${look.code.replace(/^L/,'')} · ${look.price}`:look.price;
    caption.style.transform=`translate(${r.left+r.width/2}px,${r.bottom+16}px)`;
  }
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
/* after scrolling stops, settle on the nearest row */
const settle=()=>{clearTimeout(idle);idle=setTimeout(()=>{depthTo=Math.round(depthTo)},180)};
let lastY=0,downX=0,downY=0;
wall.addEventListener('pointerdown',e=>{down=e.clientX;downX=e.clientX;downY=lastY=e.clientY;moved=0;wall.classList.add('dragging')});
addEventListener('pointermove',e=>{
  if(down===null)return;
  const dx=e.clientX-down,dy=e.clientY-lastY;down=e.clientX;lastY=e.clientY;
  moved=Math.max(moved,Math.hypot(e.clientX-downX,e.clientY-downY));
  pushTo+=dx*DRAG;
  if(e.pointerType==='touch'){depthTo+=dy/WHEEL_STEP;settle()}
},{signal});
addEventListener('pointerup',e=>{
  if(down===null)return;down=null;wall.classList.remove('dragging');
  if(moved>=6)return;
  mouse={x:e.clientX,y:e.clientY};
  const hit=pick()||(e.target.dataset.index!==undefined?e.target:null);
  if(e.pointerType==='touch')mouse=null;
  if(hit&&step.hidden)show(+hit.dataset.index,hit)
},{signal});
addEventListener('pointermove',e=>{
  if(e.pointerType==='touch')return;
  const onWall=wall.contains(e.target);
  mouse=onWall?{x:e.clientX,y:e.clientY}:null;
  cursor.classList.toggle('on',onWall);
  cursor.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;
},{signal});
document.documentElement.addEventListener('pointerleave',()=>{mouse=null;cursor.classList.remove('on')},{signal});
addEventListener('pointercancel',()=>{down=null},{signal});
wall.addEventListener('wheel',e=>{
  e.preventDefault();
  const unit=e.deltaMode===1?40:1;
  depthTo+=e.deltaY*unit/WHEEL_STEP;pushTo-=e.deltaX*unit;settle();
},{passive:false});
/* Opening a look: the clicked figure flies from the wall to the middle while the page blurs, then text and panel slide in */
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE='cubic-bezier(.75,0,.2,1)';
let current=0,source=null,fly=null,token=0;
const landing=ratio=>{
  const mobile=innerWidth<=990,h=mobile?innerHeight*.6:innerHeight-135,w=h*ratio;
  return{left:(mobile?innerWidth*.5:innerWidth*.41)-w/2,top:mobile?76:100,width:w,height:h};
};
const box=r=>({left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
function takeOff(from,to,time,delay){
  return fly.animate([box(from),box(to)],{duration:calm?0:time*PACE,delay:calm?0:delay*PACE,easing:EASE,fill:'both'}).finished.catch(()=>{});
}
const clearFly=()=>{fly?.remove();fly=null};
async function show(i,from){
  const mine=++token,opening=step.hidden,started=performance.now();
  current=(i+looks.length)%looks.length;
  const id=current;
  let landed=Promise.resolve();
  const request=fetch(looks[id].url+'?section_id=look-overlay').then(r=>r.text());
  if(opening){
    step.innerHTML='';step.classList.remove('leaving');step.hidden=false;
    cursor.classList.remove('on','view');caption.classList.remove('on');
    if(from){
      source=from;
      const rect=from.getBoundingClientRect();
      clearFly();fly=new Image();fly.src=from.src;fly.alt='';fly.className='wall__fly';
      document.body.append(fly);from.away=true;
      step.classList.add('flying');
      landed=takeOff(rect,landing(rect.width/rect.height),1100,150);
    }
  }
  const html=await request;
  if(mine!==token)return;
  const doc=new DOMParser().parseFromString(html,'text/html');
  step.style.setProperty('--wait',(opening?Math.max(0,650*PACE-(performance.now()-started)):0)+'ms');
  step.innerHTML=(doc.querySelector('.shopify-section')||doc.body).innerHTML;
  const prev=looks[(id-1+looks.length)%looks.length],next=looks[(id+1)%looks.length];
  const nav=step.querySelector('[data-nav]');
  nav.querySelector('[data-prev] em').textContent=prev.title;
  nav.querySelector('[data-next] em').textContent=next.title;
  nav.querySelector('[data-pos]').textContent=`${id+1} / ${looks.length}`;
  const big=step.querySelector('.stepin__figure img');
  await Promise.all([landed,big?.decode().catch(()=>{})]);
  if(mine!==token)return;
  step.classList.remove('flying');clearFly();
}
async function close(){
  if(step.hidden||step.classList.contains('leaving'))return;
  const mine=++token,back=source;
  step.classList.add('leaving');
  /* fly home only if the figure on screen is still the one that was clicked */
  if(back&&+back.dataset.index===current){
    const shown=step.querySelector('.stepin__figure img');
    const start=fly?fly.getBoundingClientRect():landing(back.naturalWidth/back.naturalHeight);
    clearFly();fly=new Image();fly.src=shown?.currentSrc||back.src;fly.alt='';fly.className='wall__fly';
    document.body.append(fly);step.classList.add('flying');
    const r=back.getBoundingClientRect();
    await takeOff(start,r,800,0);
  }else{
    clearFly();await new Promise(done=>setTimeout(done,calm?0:400*PACE));
  }
  if(mine!==token)return;
  if(back)back.away=false;source=null;clearFly();
  step.hidden=true;step.classList.remove('leaving','flying');
}
/* only a press that began on the open look can close it, so the tap that opened it never does */
let pressed=false;
step.addEventListener('pointerdown',()=>{pressed=true});
step.addEventListener('click',e=>{
  const own=pressed;pressed=false;
  /* Close button, or a click anywhere that is not the panel, a link, a button or the text itself */
  if(e.target.closest('[data-stepout]')||own&&!e.target.closest('.stepin__panel,a,button,h2,p'))close();
  else if(e.target.closest('[data-prev]'))show(current-1);
  else if(e.target.closest('[data-next]'))show(current+1);
});
addEventListener('keydown',e=>{
  if(e.key==='Escape')close();
  if(step.hidden&&e.key==='ArrowDown')depthTo=Math.round(depthTo)+1;
  if(step.hidden&&e.key==='ArrowUp')depthTo=Math.round(depthTo)-1;
  if(e.key==='ArrowRight')step.hidden?pushTo-=300:show(current+1);
  if(e.key==='ArrowLeft')step.hidden?pushTo+=300:show(current-1);
},{signal});
step.style.setProperty('--pace',PACE);
stop=()=>{bound.abort();clearTimeout(idle);token++;clearFly()};
}
init();
document.addEventListener('shopify:section:load',e=>{if(e.target.querySelector('[data-wall]'))init()});
document.addEventListener('shopify:section:unload',e=>{if(e.target.querySelector('[data-wall]')){stop?.();stop=null}});
})();
