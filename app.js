/* Dollar Productions site.
   You should never need to edit this file. All words and photos live in /content
   and are edited from the admin panel at /admin. */
const $=s=>document.querySelector(s);
const pad=n=>String(n).padStart(2,"0");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* uploads are saved as /images/uploads/x.webp; make them relative so the site also works in a sub-folder (GitHub Pages) */
const u=s=>String(s||"").replace(/^\/(?=(images|videos)\/)/,"");
const paras=t=>String(t||"").split(/\n\s*\n/).filter(Boolean).map(p=>`<p>${esc(p.trim())}</p>`).join("");
let SITE={},SERVICES=[],COLLECTIONS=[],POSTS=[],VIDEOS=[];

async function load(){
  const get=f=>fetch(`content/${f}.json`,{cache:"no-cache"}).then(r=>{if(!r.ok)throw new Error(f);return r.json()});
  const [s,sv,c,j]=await Promise.all([get("site"),get("services"),get("collections"),get("journal")]);
  SITE=s; SERVICES=sv.services||[]; COLLECTIONS=(c.collections||[]).filter(x=>x.id&&x.name);
  COLLECTIONS.forEach(x=>x.photos=(x.photos||[]));
  VIDEOS=await get("videos").then(v=>(v.videos||[]).map(parseVideo).filter(Boolean)).catch(()=>[]);
  POSTS=(j.posts||[]).filter(p=>!p.draft&&p.title).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
}

function tones(c){return [c.tone||"#5B5346",c.tone_dark||"#1A1814"]}
function phBg(c,i){const t=tones(c);return `radial-gradient(120% 90% at ${30+(i*23)%50}% ${20+(i*17)%40}%,${t[0]},${t[1]} 70%)`}
function art(c,p,i){
  if(p&&p.src) return `<img src="${esc(u(p.src))}" alt="${esc(p.caption||c.name)}" loading="lazy">`;
  return `<div class="ph" style="background:${phBg(c,i)}"><i>${esc(c.name)} · ${pad(i+1)}</i></div>`;
}
function coverOf(c){return c.cover?{src:c.cover,caption:c.name}:c.photos[0]}
function collectionCards(){
  return `<div class="cols">${COLLECTIONS.map(c=>`
    <a class="col" href="#${esc(c.id)}">
      <div class="cover">${art(c,coverOf(c),0)}</div>
      <div class="row"><h3>${esc(c.name)}</h3><small>${pad(c.photos.length)} photos</small></div>
      <p>${esc(c.note)}</p>
    </a>`).join("")}</div>`;
}
const servicesList=()=>`<ul class="services">${SERVICES.map(s=>`<li><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p><small>${esc(s.tag)}</small></li>`).join("")}</ul>`;
function postThumb(p,cls){
  if(p.cover) return `<div class="${cls} img"><img src="${esc(u(p.cover))}" alt="" loading="lazy"></div>`;
  const c=COLLECTIONS.find(x=>x.id===p.placeholder_from)||COLLECTIONS[0]||{};
  return `<div class="${cls} ph" style="background:${phBg(c,1)}"></div>`;
}
const meta=p=>[p.category,p.read_time].filter(Boolean).map(esc).join(" · ");
const postCards=n=>POSTS.length?`<div class="posts">${POSTS.slice(0,n).map(p=>`<a class="post" href="#post/${encodeURIComponent(p.slug||p.title)}">${postThumb(p,"th")}<span class="label">${meta(p)}</span><h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p></a>`).join("")}</div>`:`<p class="label" style="margin-bottom:4rem">No posts yet.</p>`;
const steps=()=>`<div class="steps">${(SITE.steps||[]).map(s=>`<div class="step"><span class="label">${esc(s.when)}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>`).join("")}</div>`;
const cta=()=>`<div class="cta"><h2>${esc(SITE.cta_title)}</h2><a class="btn" href="#contact">${esc(SITE.cta_button)}</a></div>`;
const igUrl=()=>SITE.instagram?`https://instagram.com/${encodeURIComponent(SITE.instagram.replace(/^@/,""))}`:"";

/* ===== VIDEOS: YouTube, YouTube Shorts, Vimeo, Instagram Reels, or a small uploaded MP4 ===== */
function parseVideo(v){
  if(!v||v.hidden) return null;
  const url=String(v.url||"").trim(), file=u(v.file);
  let kind="none",id="",hash="",m;
  if((m=url.match(/youtube\.com\/shorts\/([\w-]{6,})/))){kind="yt";id=m[1];v.vertical=true;}
  else if((m=url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|live\/|v\/))([\w-]{6,})/))){kind="yt";id=m[1];}
  else if((m=url.match(/instagram\.com\/(?:[\w.]+\/)?(?:reels?|p|tv)\/([\w-]+)/))){kind="ig";id=m[1];v.vertical=true;}
  else if((m=url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/))){kind="vimeo";id=m[1];hash=(url.match(/[?&]h=(\w+)/)||[])[1]||m[2]||"";}
  else if(file){kind="mp4";}
  if(v.shape==="vertical") v.vertical=true;
  if(v.shape==="wide") v.vertical=false;
  return {...v,kind,id,hash,file,vertical:!!v.vertical};
}
function embedSrc(v){
  if(v.kind==="yt") return `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&playsinline=1`;
  if(v.kind==="vimeo") return `https://player.vimeo.com/video/${v.id}?autoplay=1${v.hash?"&h="+v.hash:""}`;
  if(v.kind==="ig") return `https://www.instagram.com/reel/${v.id}/embed/`;
  return "";
}
function vidThumb(v,i){
  if(v.thumb) return `<img src="${esc(u(v.thumb))}" alt="" loading="lazy">`;
  if(v.kind==="yt") return `<img src="https://i.ytimg.com/vi/${v.id}/${v.vertical?"oar2":"hqdefault"}.jpg" onerror="this.src='https://i.ytimg.com/vi/${v.id}/hqdefault.jpg';this.onerror=null" alt="" loading="lazy">`;
  const c=COLLECTIONS[(i+2)%Math.max(COLLECTIONS.length,1)]||{};
  return `<div class="ph" style="background:${phBg(c,i)}"><i>${v.kind==="ig"?"Reel":v.kind==="none"?"Add a link in admin":"Film"}</i></div>`;
}
function vidCard(v,i){
  const ratio=v.vertical?"9/16":"16/9";
  const inner=v.kind==="mp4"
    ?`<video src="${esc(v.file)}" ${v.thumb?`poster="${esc(u(v.thumb))}"`:""} controls playsinline preload="metadata"></video>`
    :`<button type="button" class="vplay" data-src="${esc(embedSrc(v))}" ${v.kind==="none"?"disabled":""} aria-label="Play ${esc(v.title||"video")}">${vidThumb(v,i)}<span class="pb" aria-hidden="true"></span></button>`;
  return `<figure class="vid${v.vertical?" tall":""}${v.kind==="ig"?" ig":""}"><div class="frame" style="aspect-ratio:${ratio}">${inner}</div>
    <figcaption>${v.category?`<span class="label">${esc(v.category)}</span>`:""}<h3>${esc(v.title)}</h3>${v.caption?`<p>${esc(v.caption)}</p>`:""}</figcaption></figure>`;
}
const films=()=>VIDEOS.filter(v=>!v.vertical), reels=()=>VIDEOS.filter(v=>v.vertical);
function videoGrids(nf,nr){
  const f=films().slice(0,nf), r=reels().slice(0,nr);
  if(!f.length&&!r.length) return `<p class="label" style="margin-bottom:4rem">No videos yet.</p>`;
  return `${f.length?`<div class="vgrid films">${f.map(vidCard).join("")}</div>`:""}${r.length?`<div class="vgrid reels">${r.map((v,i)=>vidCard(v,i+5)).join("")}</div>`:""}`;
}
function bindVideos(){
  document.querySelectorAll(".vplay").forEach(b=>b.onclick=()=>{
    if(!b.dataset.src) return;
    const f=document.createElement("iframe");
    f.src=b.dataset.src; f.title=b.getAttribute("aria-label")||"Video";
    f.allow="autoplay; fullscreen; picture-in-picture; encrypted-media"; f.allowFullscreen=true; f.loading="lazy";
    b.replaceWith(f);
  });
}
(function videoChrome(){
  const st=document.createElement("style");
  st.textContent=`
.vgrid{display:grid;gap:clamp(14px,2vw,28px);margin-bottom:clamp(2rem,5vw,3.5rem)}
.vgrid.films{grid-template-columns:repeat(2,minmax(0,1fr))}
.vgrid.reels{grid-template-columns:repeat(4,minmax(0,1fr))}
.vid{margin:0;display:grid;gap:.7rem;align-content:start}
.vid .frame{position:relative;max-width:100%;border-radius:2px;overflow:hidden;background:#0d0d0d}
.vid .frame>*{position:absolute;inset:0;width:100%;height:100%;border:0}
.vid.ig .frame{aspect-ratio:9/17!important;background:#fff}
.vid video{object-fit:contain;background:#000}
.vplay{padding:0;cursor:pointer;background:none;display:block}
.vplay[disabled]{cursor:default}
.vplay>img,.vplay>.ph{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .8s cubic-bezier(.2,.7,.2,1)}
.vplay:hover>img{transform:scale(1.03)}
.vplay .pb{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;background:rgba(17,17,17,.55);border:1.5px solid rgba(246,243,236,.85);backdrop-filter:blur(4px);transition:background .2s}
.vplay .pb::after{content:"";position:absolute;left:26px;top:20px;border-style:solid;border-width:12px 0 12px 19px;border-color:transparent transparent transparent #F6F3EC}
.vplay:hover .pb{background:#C8962A}
.vplay[disabled] .pb{display:none}
.vid h3{font-size:1.1rem;font-weight:700;letter-spacing:-.01em;line-height:1.3}
.vid figcaption{display:grid;gap:.35rem}
.vid figcaption p{color:var(--muted);font-size:.92rem}
@media (max-width:820px){.vgrid.films{grid-template-columns:1fr}.vgrid.reels{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:520px){.vgrid.reels{gap:10px}.vid.tall figcaption p{display:none}.vplay .pb{width:48px;height:48px;margin:-24px 0 0 -24px}.vplay .pb::after{left:19px;top:14px;border-width:10px 0 10px 15px}}`;
  document.head.appendChild(st);
  const g=document.querySelector('nav.top a[href="#gallery"]');
  if(g&&!document.querySelector('nav.top a[href="#videos"]')){const li=document.createElement("li");li.innerHTML='<a href="#videos">Videos</a>';g.parentElement.after(li);}
})();

const VIEWS={
  home:()=>{const c=COLLECTIONS[0]||{name:"",photos:[]};const hp=SITE.hero_photo?{src:SITE.hero_photo,caption:SITE.title}:coverOf(c);return `<div class="wrap">
    <section class="hero">
      <div class="intro">
        <span class="label">${esc(SITE.hero_label)}</span>
        <h1>${esc(SITE.hero_title)} <em>${esc(SITE.hero_title_gold)}</em></h1>
        <p>${esc(SITE.hero_text)}</p>
        <div class="ctas"><a class="btn" href="#gallery">See the gallery</a><a class="btn-line" href="#contact">Start a project</a></div>
      </div>
      <a class="vf" href="#${esc(c.id||"gallery")}" aria-label="Open the ${esc(c.name)} collection"><i class="c1"></i><i class="c2"></i>
        <div class="pic">${art(c,hp,0)}</div>
        <span class="rec"><i></i>REC</span><span class="cap"><span>${esc(SITE.hero_caption)}</span><span>${esc(SITE.hero_settings)}</span></span>
      </a>
    </section>
    <div class="sec-head"><h2>Collections</h2><a href="#gallery">View all →</a></div>
    ${collectionCards()}
    <div class="sec-head"><h2>What I make</h2><a href="#services">Services →</a></div>
    ${servicesList()}
    ${VIDEOS.length?`<div class="sec-head"><h2>Films &amp; reels</h2><a href="#videos">All videos →</a></div>${videoGrids(2,4)}`:""}
    <div class="sec-head"><h2>How a project runs</h2></div>
    ${steps()}
    <div class="sec-head"><h2>Journal</h2><a href="#journal">All posts →</a></div>
    ${postCards(3)}
    ${cta()}
  </div>`},
  services:()=>`<div class="wrap">
    <section class="c-head"><span class="label">Services</span><h1>${esc(SITE.services_title)}</h1><p>${esc(SITE.services_intro)}</p></section>
    ${servicesList()}
    ${(SITE.packages||[]).length?`<div class="sec-head"><h2>Starting points</h2></div>
    <ul class="services">${SITE.packages.map(p=>`<li><h3>${esc(p.name)}</h3><p>${esc(p.text)}</p><small>${esc(p.price)}</small></li>`).join("")}</ul>
    ${SITE.price_note?`<p class="price-note">${esc(SITE.price_note)}</p>`:""}`:""}
    <div class="sec-head"><h2>How a project runs</h2></div>
    ${steps()}
    ${cta()}
  </div>`,
  journal:()=>`<div class="wrap">
    <section class="c-head"><span class="label">Journal</span><h1>${esc(SITE.journal_title)}</h1><p>${esc(SITE.journal_intro)}</p></section>
    ${postCards(999)}
  </div>`,
  videos:()=>`<div class="wrap">
    <section class="c-head"><span class="label">Videos</span><h1>${esc(SITE.videos_title||"Films & reels")}</h1><p>${esc(SITE.videos_intro||"Brand films, travel cuts and reels. Press play.")}</p></section>
    ${films().length?`<div class="sec-head"><h2>Films</h2></div>${videoGrids(999,0)}`:""}
    ${reels().length?`<div class="sec-head"><h2>Reels</h2></div>${videoGrids(0,999)}`:""}
    ${VIDEOS.length?"":videoGrids(0,0)}
    ${cta()}
  </div>`,
  gallery:()=>`<div class="wrap">
    <section class="c-head"><span class="label">Gallery</span><h1>Collections</h1><p>${esc(SITE.gallery_intro)}</p></section>
    ${collectionCards()}
  </div>`,
  about:()=>`<div class="wrap page">
    ${SITE.about_photo?`<div class="portrait img"><img src="${esc(u(SITE.about_photo))}" alt="Portrait of Suju"></div>`:`<div class="portrait ph" style="background:radial-gradient(120% 90% at 40% 30%,#6B4B4F,#1D1416 70%)"><i>Portrait</i></div>`}
    <div>
      <span class="label">About</span>
      <h1>${esc(SITE.about_title)}</h1>
      ${paras(SITE.about_text)}
      <ul class="list">${(SITE.about_list||[]).map(l=>`<li><b>${esc(l.name)}</b><span>${esc(l.detail)}</span></li>`).join("")}</ul>
    </div>
  </div>`,
  contact:()=>`<div class="wrap page">
    <div>
      <span class="label">Contact</span>
      <h1>Say hello.</h1>
      <p>${esc(SITE.contact_text)}</p>
      <ul class="list">
        ${SITE.email?`<li><b>Email</b><span><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></span></li>`:""}
        ${SITE.instagram?`<li><b>Instagram</b><span><a href="${igUrl()}">@${esc(SITE.instagram.replace(/^@/,""))}</a></span></li>`:""}
        ${SITE.location?`<li><b>Based in</b><span>${esc(SITE.location)}</span></li>`:""}
      </ul>
    </div>
    <form id="hello" novalidate>
      <label for="f-name">Name<input id="f-name" name="name" required placeholder="Priya Sharma"></label>
      <label for="f-mail">Email<input id="f-mail" name="email" type="email" required placeholder="priya@brand.com"></label>
      <label for="f-msg">Message<textarea id="f-msg" name="message" placeholder="We'd love a print of the Rain series for our café."></textarea></label>
      <button class="btn" type="submit">Send message</button>
      <p class="label" id="formMsg" role="status" style="line-height:1.6"></p>
    </form>
  </div>`
};
function collectionView(c){
  const i=COLLECTIONS.indexOf(c), prev=COLLECTIONS[(i-1+COLLECTIONS.length)%COLLECTIONS.length], next=COLLECTIONS[(i+1)%COLLECTIONS.length];
  return `<div class="wrap">
    <section class="c-head"><a class="back" href="#gallery">← All collections</a><h1>${esc(c.name)}</h1><p>${esc(c.note)}</p><span class="label">${pad(c.photos.length)} photos</span></section>
    <div class="masonry">${c.photos.map((p,k)=>`<button class="shot${p.src?" real":""}" type="button" data-k="${k}" ${p.src?"":`style="aspect-ratio:${+p.ratio||1}"`} aria-label="Open ${esc(p.caption||"photo "+(k+1))}">${art(c,p,k)}</button>`).join("")}</div>
    <div class="next"><a href="#${esc(prev.id)}"><span class="label">Previous</span><b>${esc(prev.name)}</b></a><a href="#${esc(next.id)}"><span class="label">Next</span><b>${esc(next.name)}</b></a></div>
  </div>`;
}
function postView(p){
  const body=window.marked?marked.parse(String(p.body||"")).replace(/(src|href)="\/images\//g,'$1="images/'):paras(p.body);
  const i=POSTS.indexOf(p),nx=POSTS[(i+1)%POSTS.length];
  return `<div class="wrap">
    <article class="article">
      <a class="back" href="#journal">← Journal</a>
      <span class="label">${meta(p)}${p.date?` · ${esc(new Date(p.date).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}))}`:""}</span>
      <h1>${esc(p.title)}</h1>
      ${p.excerpt?`<p class="lede">${esc(p.excerpt)}</p>`:""}
      ${postThumb(p,"hero-img")}
      <div class="body">${body}</div>
    </article>
    ${POSTS.length>1?`<div class="next"><span></span><a href="#post/${encodeURIComponent(nx.slug||nx.title)}"><span class="label">Next post</span><b>${esc(nx.title)}</b></a></div>`:""}
    ${cta()}
  </div>`;
}

let cur=null,idx=0;
function openLb(k){idx=k;$("#lb").hidden=false;drawLb();$("#lbClose").focus();}
function drawLb(){
  const p=cur.photos[idx];
  $("#lbStage").innerHTML=art(cur,p,idx);
  const ph=$("#lbStage .ph"); if(ph) ph.style.aspectRatio=+p.ratio||1;
  $("#lbCount").textContent=`${cur.name.toUpperCase()} · ${pad(idx+1)} / ${pad(cur.photos.length)}`;
  $("#lbCap").textContent=p.caption||"";
}
function step(d){idx=(idx+d+cur.photos.length)%cur.photos.length;drawLb();}
$("#lbPrev").onclick=()=>step(-1);$("#lbNext").onclick=()=>step(1);$("#lbClose").onclick=()=>$("#lb").hidden=true;
document.addEventListener("keydown",e=>{if($("#lb").hidden)return;if(e.key==="Escape")$("#lb").hidden=true;if(e.key==="ArrowRight")step(1);if(e.key==="ArrowLeft")step(-1);});
let sx=0;$("#lb").addEventListener("touchstart",e=>sx=e.touches[0].clientX,{passive:true});
$("#lb").addEventListener("touchend",e=>{const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)step(dx<0?1:-1);});

function bindForm(){
  const f=$("#hello"); if(!f) return;
  f.onsubmit=async e=>{
    e.preventDefault();
    const n=$("#f-name").value.trim(),m=$("#f-mail").value.trim(),msg=$("#f-msg").value.trim(),out=$("#formMsg");
    if(!n||!/^\S+@\S+\.\S+$/.test(m)){out.textContent="Add your name and a valid email.";return;}
    if(SITE.form_endpoint){
      out.textContent="Sending…";
      try{const r=await fetch(SITE.form_endpoint,{method:"POST",headers:{Accept:"application/json"},body:new FormData(f)});
        if(!r.ok)throw 0; f.reset(); out.textContent=`Thanks ${n.split(" ")[0]}. Message sent, I'll reply soon.`;}
      catch{out.textContent="That didn't go through. Please email me directly.";}
    }else if(SITE.email){
      location.href=`mailto:${SITE.email}?subject=${encodeURIComponent("Project enquiry from "+n)}&body=${encodeURIComponent(msg+"\n\n"+n+" · "+m)}`;
      out.textContent="Opening your email app…";
    }
  };
}
function route(){
  const h=decodeURIComponent(location.hash.slice(1))||"home";
  const c=COLLECTIONS.find(x=>x.id===h);
  const p=h.startsWith("post/")?POSTS.find(x=>(x.slug||x.title)===h.slice(5)):null;
  cur=c||null;
  const html=c?collectionView(c):p?postView(p):(VIEWS[h]||VIEWS.home)();
  $("#app").innerHTML=`<div class="view">${html}</div>`;
  $("#lb").hidden=true;
  const navKey=c?"gallery":p?"journal":h;
  document.querySelectorAll("nav.top a").forEach(a=>a.getAttribute("href")==="#"+navKey?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
  document.querySelectorAll(".shot").forEach(b=>b.onclick=()=>openLb(+b.dataset.k));
  bindForm(); bindVideos();
  document.title=p?`${p.title} · ${SITE.title}`:SITE.title||"Dollar Productions";
  window.scrollTo(0,0);
}
function chrome(){
  $("#year").textContent=new Date().getFullYear();
  const soc=[[igUrl(),"Instagram"],[SITE.youtube,"YouTube"]].filter(x=>x[0]);
  $("#social").innerHTML=soc.map(([u,l])=>`<li><a href="${esc(u)}">${l}</a></li>`).join("");
}
load().then(()=>{chrome();window.addEventListener("hashchange",route);route();})
  .catch(err=>{console.error(err);$("#app").innerHTML=`<div class="wrap c-head"><h1>Loading problem</h1><p>Couldn't read the content files. If you opened index.html by double-clicking, run it through a web server instead (see SETUP-GUIDE).</p></div>`;});
