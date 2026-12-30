const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const scrim=$('.scrim');
/* An image that fails to load is asked for again, up to three times */
function retryImage(img){
  const n=+img.dataset.retry||0;if(n>=3)return;img.dataset.retry=n+1;
  setTimeout(()=>{const set=img.getAttribute('srcset');if(set)img.srcset=set;img.src=img.getAttribute('src')},600*(n+1));
}
document.addEventListener('error',e=>{if(e.target.tagName==='IMG')retryImage(e.target)},true);
$$('img').forEach(i=>{if(i.complete&&!i.naturalWidth&&i.getAttribute('src'))retryImage(i)});
function openDrawer(id){closeDrawers();const d=document.getElementById(id);d.hidden=false;scrim.hidden=false;$('input[type=search]',d)?.focus()}
function closeDrawers(){$$('.drawer').forEach(d=>d.hidden=true);scrim.hidden=true}
async function refreshCart(){
  const html=await (await fetch(window.routes.root+'?section_id=cart-drawer')).text();
  const next=new DOMParser().parseFromString(html,'text/html').getElementById('cart-drawer');
  $('#cart-drawer').innerHTML=next.innerHTML;
  const n=(await (await fetch(window.routes.root+'cart.js')).json()).item_count;
  $$('[data-count]').forEach(b=>{b.textContent=n;b.classList.toggle('count--on',n>0)});
}
async function cartPost(url,body){
  const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(body)});
  if(!r.ok){const e=await r.json().catch(()=>({}));alert(e.description||window.strings.bagError);}
  await refreshCart();
  /* the cart page is drawn by the server, so load it again after a change in the drawer */
  if(r.ok&&$('[data-cart-page]'))location.reload();
  return r.ok;
}
const addItems=async ids=>{if(await cartPost(window.routes.add,{items:ids.map(id=>({id:+id,quantity:1}))})){if(window.routes.cartPage)location.href=window.routes.cart;else openDrawer('cart-drawer')}};

document.addEventListener('click',async e=>{
  const t=e.target.closest('button,a,[data-close]');if(!t)return;
  if(t.dataset.open){e.preventDefault();openDrawer(t.dataset.open)}
  else if(t.hasAttribute('data-close'))closeDrawers();
  else if(t.hasAttribute('data-menu'))$('.header').classList.toggle('open');
  else if(t.hasAttribute('data-theme')){const d=document.documentElement.classList.toggle('dark');try{localStorage.theme=d?'dark':'light'}catch(err){}}
  else if(t.dataset.add)addItems([t.dataset.add]);
  else if(t.dataset.key)cartPost(window.routes.change,{id:t.dataset.key,quantity:+t.dataset.qty});
  else if(t.dataset.size!==undefined){
    /* a size choice applies to every picker in its group */
    const group=t.closest('[data-group]');$$('button',group).forEach(b=>b.classList.toggle('on',b===t));
    const scope=t.closest('[data-buy]'),err=$('.error',scope);if(err)err.hidden=true;
  }
  else if(t.hasAttribute('data-buy-button')){
    const scope=t.closest('[data-buy]'),ids=[];
    for(const piece of $$('[data-piece]',scope)){
      const variants=JSON.parse(piece.dataset.piece);
      let v=variants.length===1?variants[0]:null;
      if(!v){
        const on=$(`[data-group="${CSS.escape(piece.dataset.sizes)}"] .on`,scope);
        v=on&&variants.find(x=>x.title===on.dataset.size);
      }
      if(!v||!v.available){const err=$('.error',scope);err.textContent=v?window.strings.soldOut:window.strings.chooseSize;err.hidden=false;return}
      ids.push(v.id);
    }
    addItems(ids);
  }
  else if(t.dataset.filter){
    const box=t.closest('.shopify-section');
    $$('[data-filter]',box).forEach(b=>b.classList.toggle('on',b===t));
    let n=0;$$('[data-gender]',box).forEach(c=>{c.hidden=t.dataset.filter!=='all'&&c.dataset.gender!==t.dataset.filter;n+=!c.hidden});
    $('[data-look-count]',box).textContent=n+' '+window.strings.looks;
  }
  else if(t.hasAttribute('data-more')){
    if(t.disabled)return;t.disabled=true;
    const doc=new DOMParser().parseFromString(await (await fetch(t.dataset.url)).text(),'text/html');
    $('#grid').append(...$('#grid',doc).children);
    const next=$('[data-more]',doc);next?t.dataset.url=next.dataset.url:t.remove();
    t.disabled=false;if(next&&t.hasAttribute('data-infinite')){watchMore.unobserve(t);watchMore.observe(t)}
    const shown=$('[data-shown]');if(shown)shown.textContent=$$('#grid .card').length;
  }
});
/* infinite scroll: press the "show more" button as it comes into view */
const watchMore=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.click()}),{rootMargin:'400px'});
$$('[data-infinite]').forEach(b=>watchMore.observe(b));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDrawers()});

let timer;
$('#search-drawer input').addEventListener('input',e=>{
  clearTimeout(timer);const q=e.target.value.trim();
  timer=setTimeout(async()=>{
    if(!q){$('#search-results').innerHTML='';return}
    const html=await (await fetch(`${window.routes.predictive}?q=${encodeURIComponent(q)}&resources[type]=product,article&section_id=predictive-search`)).text();
    $('#search-results').innerHTML=html;
  },250);
});
/* the language menu closes on an outside click or Escape */
const closeLang=t=>$$('.lang details[open]').forEach(d=>{if(!d.contains(t))d.open=false});
document.addEventListener('click',e=>closeLang(e.target));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeLang(null)});
/* the header changes its look once the page is scrolled */
const headSection=$('.header')?.closest('.shopify-section');
if(headSection){
  const mark=()=>headSection.classList.toggle('is-scrolled',scrollY>0);
  addEventListener('scroll',mark,{passive:true});mark();
}
