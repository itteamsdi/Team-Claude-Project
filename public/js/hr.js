window.HR = { _expItems:null, _jdEmail:null, _handbook:null, _jdTemplate:null, _hbObserver:null };
HR.strip = function(h){ return (h||"").replace(/<script[\s\S]*?<\/script>/gi,"").replace(/\son\w+="[^"]*"/gi,""); };  // quick tidy only; the server cleans all HTML properly
/* Call the server; returns [data, error] so the screens below read like the original. */
HR.call = async function(action,params){ try{ return [await DB.api(action,params), null]; }catch(e){ return [null, e]; } };
/* Navy page banner (Dec 2026 design): red bar, small capitals line, title, intro, optional buttons
   (opts.actions, HTML) and a strip of label/value facts (opts.meta, or the single rlbl/rval pair). */
HR.hero = function(eyebrow,title,subHtml,rlbl,rval,opts){
  opts=opts||{};
  const meta=opts.meta||((rlbl||rval)?[[rlbl||"",rval||""]]:[]);
  return `<div class="sdi-hero"><div class="sdi-hero-in"><div class="sdi-hero-top"><div class="sdi-hero-l"><span class="sdi-hero-bar"></span>`
    +`<div class="sdi-hero-ey">${DB.esc(eyebrow)}</div><div class="sdi-hero-title">${DB.esc(title)}</div>`
    +(subHtml?`<div class="sdi-hero-sub">${subHtml}</div>`:``)+`</div>`
    +(opts.actions?`<div class="sdi-hero-act">${opts.actions}</div>`:``)+`</div>`
    +(meta.length?`<div class="sdi-hero-meta">${meta.map(m=>`<div><span class="lbl">${DB.esc(m[0])}</span><span class="val">${DB.esc(m[1])}</span></div>`).join("")}</div>`:``)
    +`</div></div>`;
};
HR.ALIGN={
  self_cert:{rows:[
    {k:"sda",tags:[{ref:"SDA 3.1.2",label:"Wellbeing in a Service Desk environment"},{ref:"3.1.4–3.1.5",label:"Work-life balance"},{ref:"3.4.1",label:"Emotional resilience"},{ref:"1.4.1",label:"Purpose of organisational policies"},{ref:"1.5.1",label:"Personal accountability"}]},
    {k:"sdc",tags:[{ref:"SDC 6.9",label:"Workplace Wellbeing"}]}
  ],support:"Supports People Management (Concept 3) and Professionalism &amp; ethics (9.4) of the SDI Global Best Practice Standard."},
  expense:{rows:[
    {k:"sda",tags:[{ref:"SDA 1.4.1",label:"Purpose of organisational policies"},{ref:"1.5.1",label:"Personal accountability"},{ref:"1.6.2–1.6.3",label:"Service attitude & its impact"}]}
  ],support:"Supports Professionalism &amp; ethics (Concept 9.4) of the SDI Global Best Practice Standard."},
  flex_work:{rows:[
    {k:"sda",tags:[{ref:"SDA 3.1.4–3.1.5",label:"Work-life balance"},{ref:"3.2.1–3.2.2",label:"DEIB"}]},
    {k:"sdc",tags:[{ref:"SDC 6.7",label:""},{ref:"6.8",label:""},{ref:"6.10",label:""}]}
  ],support:""},
  dse:{rows:[
    {k:"sda",tags:[{ref:"SDA 3.1.2",label:"Wellbeing in a Service Desk environment"},{ref:"3.1.3",label:""},{ref:"3.4.1",label:"Emotional resilience"}]},
    {k:"sdc",tags:[{ref:"SDC 6.7",label:"Work-life Blend"},{ref:"6.9",label:"Workplace Wellbeing"}]}
  ],support:""}
};
HR.docCtrl=function(){
  return `<div class="doc-ctrl"><div class="dc"><div class="dc-lbl">Owner</div><div class="dc-val">Paul M Rodrigues (Chair &amp; CEO)</div></div><div class="dc"><div class="dc-lbl">Version</div><div class="dc-val">1.0 · 2026</div></div><div class="dc"><div class="dc-lbl">Review cycle</div><div class="dc-val">Annual — next review 2027</div></div><div class="dc"><div class="dc-lbl">Classification</div><div class="dc-val">Internal</div></div></div>`;
};
HR.docBlock=function(type){
  const a=HR.ALIGN[type]||{rows:[],support:""};
  const rows=a.rows.map(r=>`<div class="align-row"><span class="align-lbl ${r.k}">${r.k.toUpperCase()}</span>${r.tags.map(t=>`<span class="align-tag"><b>${DB.esc(t.ref)}</b>${t.label?(" "+DB.esc(t.label)):""}</span>`).join("")}</div>`).join("");
  const box=`<div class="align-box"><div class="align-title">📋 Alignment to SDI Standard V9.0</div><div class="align-sub">This form reflects the following SDI Professional Standard competencies</div>${rows}${a.support?`<div class="align-support">${a.support}</div>`:""}</div>`;
  return HR.docCtrl()+box;
};
HR.orgRow = function(email){ return DB.org.find(m=>(m.email||"").toLowerCase()===(email||"").toLowerCase()); };
HR.iAmLineMgrOf = function(email){ const r=HR.orgRow(email); return !!(r && (r.manager_email||"").toLowerCase()===DB.myEmail); };
HR.needCloud = function(el){ if(window.DB && DB.client && DB.myEmail) return false; el.innerHTML='<div class="doc-card">Please sign in to use this section.</div>'; return true; };
function hrShow(pageId,nav){ if(typeof hideAll==="function") hideAll(); const p=document.getElementById(pageId); if(p) p.classList.add("active"); if(typeof setNav==="function") setNav(nav); }

/* Top-level tab controller. The 1-2-1 Review is one tab; on it we show the
   reviews list until a review is opened. Other tabs are full-width documents. */
function showTab(tab){
  document.querySelectorAll(".topbar-tab").forEach(b=>b.classList.toggle("active", b.dataset.tab===tab));
  const sb=document.getElementById("sidebar");
  if(tab==="review"){
    if(window.DB && DB.mode==="cloud" && !DB.currentId){
      if(sb) sb.style.display="none";
      if(typeof hideAll==="function") hideAll();
      const p=document.getElementById("page-reviews"); if(p) p.classList.add("active");
    } else {
      if(sb) sb.style.display="";
      try{ if(typeof currentSi!=="undefined" && currentSi!=null) showSection(currentSi); else showGoals(); }
      catch(e){ try{ showGoals(); }catch(_){} }
    }
  } else {
    if(sb) sb.style.display="none";
    if(tab==="handbook") showHandbook();
    else if(tab==="jd") showJD();
    else if(tab==="selfcert") showSelfCert();
    else if(tab==="expenses") showExpenses();
    else if(tab==="flexwork") showFlexWork();
    else if(tab==="dse") showDse();
    else if(tab==="followup") showFollowup();
    else if(tab==="history") showHistory();
    else if(tab==="insights") showInsights();
  }
  try{ window.scrollTo(0,0); }catch(e){}
}

/* ---------- Staff Handbook (shared; admin edits) ---------- */
async function showHandbook(){ hrShow("page-handbook","handbook"); await HR.buildHandbook(); }
HR.buildHandbook = async function(){
  const el=document.getElementById("page-handbook"); if(!el) return;
  let content="<p>No handbook loaded.</p>";
  const [hb,hbErr]=await HR.call("docs.get",{key:"handbook"});
  if(hb&&hb.content) content=hb.content; else if(hbErr) content='<p>Couldn\'t load the handbook: '+DB.esc(hbErr.message)+'</p>';
  HR._handbook=content;
  const admin=!!DB.isAdmin;
  // Laid out like the "SDI MASTER Employee Handbook 2026" web page: search bar, navy cover, contents, numbered sections.
  const h1=(content.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)||[])[1]||"Employee Handbook";
  const h1Text=h1.replace(/<[^>]+>/g,"").trim(), yr=(h1Text.match(/\b(20\d\d)\b/)||[])[1]||"";
  const title=h1Text.replace(/\s*\b20\d\d\b\s*/,"").trim()||"Employee Handbook";
  el.innerHTML=`<div class="hbx"><div class="hbx-doc">`
    +`<div class="hbx-bar" role="search"><input id="hb-q" type="search" aria-label="Search the handbook" placeholder="Search the handbook" autocomplete="off" oninput="HR.hbSearch(this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();HR.hbStep(event.shiftKey?-1:1);}">`
    +`<span id="hb-count" class="hbx-cnt" aria-live="polite"></span><button type="button" class="hbx-step" aria-label="Previous match" onclick="HR.hbStep(-1)">↑</button><button type="button" class="hbx-step" aria-label="Next match" onclick="HR.hbStep(1)">↓</button>`
    +`<button type="button" class="hbx-ea hbx-expand" onclick="HR.foldHb(false)">Expand all</button><button type="button" class="hbx-ea" onclick="HR.foldHb(true)">Collapse all</button>`
    +(admin?`<button type="button" class="hbx-edit" onclick="HR.editHandbook()">✎ Edit Handbook</button>`:"")+`</div>`
    +`<header class="hbx-cover" role="img" aria-label="${DB.esc("SDI® Service Desk Institute "+title+(yr?" "+yr:""))}"><img src="images/handbook-cover-logo.png" alt="SDI® Service Desk Institute" width="260" height="68">`
    +`<p class="ct">${DB.esc(title)}</p>${yr?`<p class="cy">${yr}</p>`:""}<p class="tag">Human at heart, Digital by design</p></header>`
    +`<div class="sdi-body hbx-body" id="handbook-body">${content}</div></div>`
    +`<footer class="hbx-legal"><div><p><strong>Service Desk Institute (SDI®) — ${DB.esc(title)}${yr?" "+yr:""}</strong></p><p>Service Desk Institute (SDI) is a trading name of Customers International Limited, registered in England &amp; Wales, company no. 02535318. Registered office: Globe House, Eclipse Park, Sittingbourne Road, Maidstone, Kent, ME14 3EN. Trading address: Aston House, 50 Wheatlands, Southwell, Portland, Dorset, DT5 2EB.</p><p>SDI® is a registered trademark of Customers International Limited.</p></div></footer></div>`;
  const body=document.getElementById("handbook-body");
  HR.makeCollapsible(body);
  HR.hbDocLayout(body);
  const tbh=document.getElementById("topbar"); if(tbh) document.documentElement.style.setProperty("--hb-search-top",tbh.offsetHeight+"px");   // search bar sticks just under the menu bar
};
/* Shape the handbook text like the design file: centred opening lines, a Contents list, red section numbers,
   the leadership team as an org chart, styled tables. Works on any handbook saved in the app (H2 = section). */
HR.hbDocLayout = function(body){
  const pre=body.querySelector(":scope > .hb-pre");
  if(pre){
    pre.querySelector("h1")?.remove();   // shown on the cover
    for(const n of [...pre.children]){ if(/^H\d$/.test(n.tagName)) break; if(n.tagName==="P") n.classList.add("hbx-c"); }
  }
  const secs=[...body.querySelectorAll(":scope > .hb-sec")];
  const rows=[];
  const anyNum=secs.some(s=>{ const d=s.querySelector("h2")?.dataset.num; return d && d!=="•"; });
  secs.forEach((s,i)=>{
    const h=s.querySelector("h2"); h.id="hb-sec-"+i;
    const num=h.dataset.num&&h.dataset.num!=="•"?h.dataset.num:"";
    const b=s.querySelector(".hb-badge"); if(b){ b.className="num"; b.textContent=num; }
    if(!num && anyNum) s.classList.add("hbx-plain");   // e.g. Welcome, when the policies are numbered
    else rows.push(`<p class="toc"><a href="#" data-target="${h.id}" onclick="event.preventDefault();HR.gotoHb(this.dataset.target)"><span class="num">${DB.esc(num)}</span>${DB.esc(h.dataset.title||h.textContent)}</a></p>`);
    if(/^key facts$/i.test((h.dataset.title||h.textContent).trim())){ s.classList.add("collapsed"); s.querySelectorAll("table").forEach(t=>t.classList.add("kf")); }
  });
  if(!rows.length) secs.forEach(s=>{ const h=s.querySelector("h2"); rows.push(`<p class="toc"><a href="#" data-target="${h.id}" onclick="event.preventDefault();HR.gotoHb(this.dataset.target)"><span class="num"></span>${DB.esc(h.dataset.title||h.textContent)}</a></p>`); });   // no numbered sections: list them all
  if(rows.length){
    const toc=document.createElement("div"); toc.className="hbx-toc"; toc.innerHTML=`<h3 class="hbx-toc-h">Contents</h3>`+rows.join("");
    if(pre) pre.after(toc); else body.prepend(toc);
  }
  // "2.1 Sickness" -> red number + title
  body.querySelectorAll("h3,h4").forEach(h=>{
    const m=(h.textContent||"").trim().match(/^(\d+(?:\.\d+)+)\.?\s*(\D.*)$/);   // "2.1 Title" or "2.1Title"
    if(m && h.children.length===0){ h.innerHTML=`<span class="num">${DB.esc(m[1])}</span>${DB.esc(m[2])}`; h.classList.add("hbx-nh"); }
  });
  // Leadership list ("<b>Name</b>, Role" items after "Our Leadership Team") -> org chart boxes
  body.querySelectorAll("p").forEach(p=>{
    if(!/^our leadership team$/i.test(p.textContent.trim())) return;
    const ul=p.nextElementSibling; if(!ul||ul.tagName!=="UL") return;
    const people=[...ul.children].map(li=>{ const nm=li.querySelector("b,strong"); return nm?[nm.textContent.trim(),li.textContent.replace(nm.textContent,"").replace(/^\s*[,–-]\s*/,"").trim()]:null; });
    if(people.length<2||people.some(x=>!x)) return;
    const node=(x,lead)=>`<div class="node${lead?" lead":""}"><strong>${DB.esc(x[0])}</strong><span>${DB.esc(x[1])}</span></div>`;
    const org=document.createElement("div"); org.className="hbx-org"; org.setAttribute("role","img");
    org.setAttribute("aria-label","Organisation chart: "+people.map(x=>x[0]+", "+x[1]).join("; "));
    org.innerHTML=`<div class="org-top">${node(people[0],true)}</div><div class="org-row" style="--n:${people.length-1}">${people.slice(1).map(x=>node(x)).join("")}</div>`;
    ul.replaceWith(org);
  });
  body.querySelectorAll("table").forEach(t=>{ if(t.parentElement.classList.contains("hbx-tw")) return; const w=document.createElement("div"); w.className="hbx-tw"; t.replaceWith(w); w.appendChild(t); });
  // Section headings behave like the design file: a button with a ▾ arrow, Enter/Space to open or close.
  secs.forEach(s=>{
    const head=s.querySelector(".hb-sec-head");
    const old=head.querySelector(".hb-chevron"); if(old) old.remove();
    // Unnumbered sections (Welcome, with the org chart) always stay open, as in the design file; the numbered list follows it.
    if(s.classList.contains("hbx-plain")){ s.classList.remove("collapsed"); head.onclick=null; head.classList.add("hbx-static"); return; }
    const c=document.createElement("span"); c.className="chev"; c.setAttribute("aria-hidden","true"); c.textContent="▾"; head.appendChild(c);
    head.setAttribute("role","button"); head.tabIndex=0;
    head.onclick=function(){ s.classList.toggle("collapsed"); HR.hbSync(); };
    head.onkeydown=function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); head.click(); } };
  });
  HR.hbSync();
  HR.hbFit();
  if(!HR._hbFitBound){ HR._hbFitBound=true; window.addEventListener("resize",()=>{ clearTimeout(HR._hbFitT); HR._hbFitT=setTimeout(HR.hbFit,120); }); }
};
/* Keep each heading's aria-expanded in step with whether its section is open. */
HR.hbSync = function(){ document.querySelectorAll(".hbx .hb-sec:not(.hbx-plain)").forEach(s=>{ const h=s.querySelector(".hb-sec-head"); if(h) h.setAttribute("aria-expanded",s.classList.contains("collapsed")?"false":"true"); }); };
/* Like the design file: every section heading the same size, as large as possible (22px down to 17px) while each fits on one line. */
HR.hbFit = function(){
  const heads=[...document.querySelectorAll(".hbx .hb-sec-head")]; if(!heads.length) return;
  heads.forEach(h=>{ h.style.fontSize="22px"; h.classList.add("fit"); h.classList.remove("wrap"); });
  let ratio=1;
  heads.forEach(h=>{ const t=h.querySelector("h2"); if(!t||!t.clientWidth) return; if(t.scrollWidth>t.clientWidth) ratio=Math.min(ratio,t.clientWidth/t.scrollWidth); });
  const size=Math.max(17,Math.floor(22*ratio*4)/4-0.25);
  heads.forEach(h=>{ h.style.fontSize=size+"px"; const t=h.querySelector("h2"); if(t&&t.scrollWidth>t.clientWidth) h.classList.add("wrap"); });
};
/* Handbook search: highlights every match in the page (nothing is saved) and steps through them. */
HR._hbHits=[]; HR._hbIdx=-1; HR._hbTimer=null;
HR.hbSearch = function(q){ clearTimeout(HR._hbTimer); HR._hbTimer=setTimeout(()=>HR.hbRunSearch(q),220); };
HR.hbClearHits = function(body){
  body.querySelectorAll("mark.hb-hit").forEach(m=>{ const p=m.parentNode; p.replaceChild(document.createTextNode(m.textContent),m); p.normalize(); });
  HR._hbHits=[]; HR._hbIdx=-1;
};
HR.hbRunSearch = function(q){
  const body=document.getElementById("handbook-body"), cnt=document.getElementById("hb-count"); if(!body) return;
  const tb=document.getElementById("topbar"); document.documentElement.style.setProperty("--hb-search-top",(tb?tb.offsetHeight:0)+"px");   // sit just under the menu bar, however many lines it wraps to
  HR.hbClearHits(body);
  q=(q||"").trim();
  if(q.length<2){ if(cnt) cnt.textContent=""; return; }
  const needle=q.toLowerCase(), nodes=[];
  const walker=document.createTreeWalker(body,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeValue.toLowerCase().includes(needle)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
  while(walker.nextNode()) nodes.push(walker.currentNode);
  for(const node of nodes){
    if(HR._hbHits.length>=500) break;
    let n=node;
    for(;;){
      const i=n.nodeValue.toLowerCase().indexOf(needle); if(i<0) break;
      const hit=n.splitText(i); n=hit.splitText(needle.length);
      const m=document.createElement("mark"); m.className="hb-hit"; m.textContent=hit.nodeValue;
      hit.parentNode.replaceChild(m,hit); HR._hbHits.push(m);
      if(HR._hbHits.length>=500) break;
    }
  }
  HR._hbHits.forEach(m=>{ const sec=m.closest(".hb-sec"); if(sec) sec.classList.remove("collapsed"); }); HR.hbSync();
  if(!HR._hbHits.length){ if(cnt) cnt.textContent="No matches"; return; }
  HR.hbStep(1);
};
HR.hbStep = function(dir){
  const hits=HR._hbHits, cnt=document.getElementById("hb-count"); if(!hits.length) return;
  if(HR._hbIdx>=0 && hits[HR._hbIdx]) hits[HR._hbIdx].classList.remove("current");
  HR._hbIdx=(HR._hbIdx+dir+hits.length)%hits.length;
  const m=hits[HR._hbIdx]; m.classList.add("current");
  try{ m.scrollIntoView({behavior:"smooth",block:"center"}); }catch(e){}
  if(cnt) cnt.textContent=(HR._hbIdx+1)+" of "+hits.length+(hits.length>=500?"+":"");
};
HR.buildHandbookToc = function(){
  const body=document.getElementById("handbook-body"), toc=document.getElementById("hb-toc");
  if(!body||!toc) return;
  const heads=[...body.querySelectorAll("h2")];
  if(!heads.length){ toc.style.display="none"; return; }
  const items=heads.map((h,i)=>{
    const id="hb-sec-"+i; h.id=id;
    const raw=(h.textContent||("Section "+(i+1))).trim();
    // makeCollapsible has already split "2 Absence" into a number (data-num) and a title.
    const m=h.dataset.num!=null?[raw,h.dataset.num,h.dataset.title||raw]:raw.match(/^(\d+|DOC)\s+(.+)$/i);
    const num=m?(/^\d+$/.test(m[1])?m[1]:"•"):"•";   // unnumbered sections (e.g. Welcome) get a dot
    const title=m?m[2]:raw;
    let grp="";
    if(i===0) grp=`<div class="hb-grp">Welcome</div>`;
    else if(num==="2") grp=`<div class="hb-grp">Policies A to Z</div>`;
    const badge=num==="•"?`<span class="hb-num"><span class="hb-dot"></span></span>`:`<span class="hb-num">${DB.esc(num)}</span>`;
    return grp+`<a data-target="${id}" onclick="HR.gotoHb('${id}')">${badge}<span>${DB.esc(title)}</span></a>`;
  }).join("");
  toc.innerHTML=`<div class="hb-toc-head"><span class="hb-toc-brand">Contents</span><span class="hb-toc-ver">2026 Edition</span></div>`
    +`<div class="hb-toc-list">${items}</div>`;
  if(HR._hbObserver){ try{HR._hbObserver.disconnect();}catch(e){} }
  try{
    HR._hbObserver=new IntersectionObserver((ents)=>{
      ents.forEach(e=>{ if(e.isIntersecting){ document.querySelectorAll("#hb-toc a").forEach(a=>a.classList.toggle("active", a.dataset.target===e.target.id)); } });
    },{rootMargin:"-140px 0px -70% 0px", threshold:0});
    heads.forEach(h=>HR._hbObserver.observe(h));
  }catch(e){}
};
HR.gotoHb = function(id){
  const t=document.getElementById(id);
  if(t){ const sec=t.closest(".hb-sec"); if(sec) sec.classList.remove("collapsed"); HR.hbSync(); t.scrollIntoView({behavior:"smooth",block:"start"}); }
  document.querySelectorAll("#hb-toc a").forEach(a=>a.classList.toggle("active", a.dataset.target===id));
};
/* Wrap each H2 + its following content into a collapsible section card (like the original). */
HR.makeCollapsible = function(body){
  body = (typeof body==="string") ? document.getElementById(body) : (body||document.getElementById("handbook-body"));
  if(!body) return;
  if(body.querySelector(".hb-sec")) return;   // already done
  const nodes=[...body.childNodes];
  const frag=document.createDocumentFragment();
  let pre=null, curBody=null;
  const flushPre=()=>{ if(pre && pre.childNodes.length) frag.appendChild(pre); pre=null; };
  nodes.forEach(n=>{
    if(n.nodeType===1 && n.tagName==="H2"){
      flushPre();
      const sec=document.createElement("div"); sec.className="hb-sec";
      const head=document.createElement("div"); head.className="hb-sec-head";
      head.onclick=function(){ this.parentNode.classList.toggle("collapsed"); };
      // "2 Absence" becomes a red numbered badge + "Absence" (a red dot for "DOC Document Control").
      const ht=(n.textContent||"").trim();
      const mt=ht.match(/^(\d+)\.?\s*([A-Za-z(].*)$/)||ht.match(/^(DOC)\s+(.+)$/i);   // "2 Absence", "2. Absence" or "2Absence"
      if(mt){
        n.dataset.num=/^\d+$/.test(mt[1])?mt[1]:"•"; n.dataset.title=mt[2]; n.textContent=mt[2];
        const bd=document.createElement("span"); bd.className="hb-badge"+(n.dataset.num==="•"?" dot":""); bd.textContent=n.dataset.num==="•"?"":n.dataset.num;
        head.appendChild(bd);
      } else { const bd=document.createElement("span"); bd.className="hb-badge dot"; head.appendChild(bd); }   // unnumbered section: red dot
      head.appendChild(n);
      const chev=document.createElement("span"); chev.className="hb-chevron";
      chev.innerHTML='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"></path></svg>';
      head.appendChild(chev);
      curBody=document.createElement("div"); curBody.className="hb-sec-body";
      sec.appendChild(head); sec.appendChild(curBody);
      frag.appendChild(sec);
    } else if(curBody){ curBody.appendChild(n); }
    else { if(!pre){ pre=document.createElement("div"); pre.className="hb-pre"; } pre.appendChild(n); }
  });
  flushPre();
  body.innerHTML=""; body.appendChild(frag);
};
HR.foldHb = function(collapse){ document.querySelectorAll("#handbook-body .hb-sec:not(.hbx-plain)").forEach(s=>s.classList.toggle("collapsed",!!collapse)); HR.hbSync(); };
HR.foldJD = function(collapse){ document.querySelectorAll("#jd-view-body .hb-sec").forEach(s=>s.classList.toggle("collapsed",!!collapse)); };
HR.editHandbook = function(){
  const el=document.getElementById("page-handbook");
  el.innerHTML=`<div class="hr-head"><h1>Edit Staff Handbook</h1><div><button class="hr-btn ghost" onclick="showHandbook()">Cancel</button> <button class="hr-btn" onclick="HR.saveHandbook()">Save &amp; publish to all</button></div></div>`
    +`<div class="hr-note">Editing the company-wide handbook. Saving publishes it to everyone immediately.</div>`
    +`<div class="hb-upload"><div><b>Replace it with a new version from Word</b><div class="hr-note" style="margin:3px 0 0;">In Word, use <b>Heading 1</b> for each policy title. Then choose <b>File → Save As</b>, and pick <b>Web Page, Filtered (*.htm)</b> as the file type. Load that file here, check how it looks below, then press <b>Save &amp; publish to all</b>. Nothing changes for staff until you publish. Pictures are not carried over.</div></div>`
    +`<label class="hr-btn ghost hb-upload-btn">📄 Load Word web page…<input type="file" accept=".htm,.html,text/html" style="display:none;" onchange="HR.loadHandbookFile(this)"></label></div>`
    +`<div id="hb-load-msg"></div>`
    +`<div class="hr-editor" id="handbook-edit" contenteditable="true">${HR._handbook||""}</div>`;
};
/* Read a Word "Web Page, Filtered" file in the browser and keep only plain structure.
   The server cleans it again on save (src/HtmlSanitizer.php). */
/* Turn the SDI MASTER Employee Handbook web page into the app's handbook text (the page itself draws the cover,
   contents, org chart and styling): H1 title, H2 "N Title" per policy, H3 "N.N Title", leadership as a list. */
HR.convertSdiHandbook = function(doc){
  const main=doc.querySelector("main.doc").cloneNode(true);
  const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
  const cover=main.querySelector("header.cover");
  const title=[txt(cover&&cover.querySelector(".ct"))||"Employee Handbook", txt(cover&&cover.querySelector(".cy"))].filter(Boolean).join(" ");
  main.querySelectorAll("header.cover,.bar,[role=search],script,style,footer,img,svg,input,button,label,p.toc").forEach(n=>n.remove());
  main.querySelectorAll("h2").forEach(h=>{ if(/^contents$/i.test(txt(h))) h.remove(); });
  // Leadership org chart -> "<b>Name</b>, Role" list (drawn as a chart again by the handbook page)
  main.querySelectorAll("div.org").forEach(org=>{
    const ul=doc.createElement("ul");
    org.querySelectorAll(".node").forEach(nd=>{ const li=doc.createElement("li"); const b=doc.createElement("b"); b.textContent=txt(nd.querySelector("strong")); li.append(b, ", "+txt(nd.querySelector("span"))); ul.appendChild(li); });
    org.replaceWith(ul);
  });
  // Headings
  let first=true;
  main.querySelectorAll("h1,h3").forEach(h=>{
    const num=h.querySelector("span.num"), n=num?txt(num):"";
    if(num) num.remove();
    const t=txt(h);
    let nh;
    if(h.tagName==="H1"){ nh=doc.createElement(!n&&first?"h3":"h2"); first=false; nh.textContent=n?n+" "+t:t; }   // the first, unnumbered H1 is the "Welcome to …" heading
    else { nh=doc.createElement("h3"); nh.textContent=n?n+" "+t:t; }
    h.replaceWith(nh);
  });
  // Unwrap layout tags and keep only safe attributes
  [...main.querySelectorAll("*")].reverse().forEach(el=>{
    const tag=el.tagName.toLowerCase();
    if(["div","span","section","header","nav","main","article"].includes(tag)){ el.replaceWith(...el.childNodes); return; }
    if(tag==="a"){ const href=el.getAttribute("href")||""; if(!/^(https?:|mailto:)/i.test(href)){ el.replaceWith(...el.childNodes); return; } }
    [...el.attributes].forEach(a=>{ const keep=(tag==="a"&&a.name==="href")||((tag==="td"||tag==="th")&&(a.name==="colspan"||a.name==="rowspan")); if(!keep) el.removeAttribute(a.name); });
  });
  main.querySelectorAll("p").forEach(p=>{ if(!txt(p)) p.remove(); });
  const html=`<h1>${DB.esc(title)}</h1>`+main.innerHTML.replace(/\n\s*\n/g,"\n").trim();
  return { html, sections:main.querySelectorAll("h2").length, subs:main.querySelectorAll("h3").length, tables:main.querySelectorAll("table").length };
};
HR.loadHandbookFile = async function(input){
  const f=input.files&&input.files[0]; input.value=""; if(!f) return;
  const msg=document.getElementById("hb-load-msg");
  if(!/\.html?$/i.test(f.name)){ HR.error("Please choose the .htm file Word saved (File → Save As → Web Page, Filtered)."); return; }
  if(f.size>20*1024*1024){ HR.error("That file is too large (over 20 MB)."); return; }
  let html;
  try{
    const buf=await f.arrayBuffer();
    const head=new TextDecoder("latin1").decode(buf.slice(0,4096));
    const cs=((head.match(/charset\s*=\s*["']?([\w-]+)/i)||[])[1]||"utf-8").toLowerCase();
    try{ html=new TextDecoder(cs).decode(buf); }catch(e){ html=new TextDecoder("utf-8").decode(buf); }
  }catch(e){ HR.error("Couldn't read that file: "+e.message); return; }
  const doc=new DOMParser().parseFromString(html,"text/html");
  const body=doc.body; if(!body){ HR.error("That file doesn't look like a web page."); return; }
  // The SDI MASTER Employee Handbook web page (cover, numbered H1 policies, org chart) has its own conversion.
  if(doc.querySelector("main.doc") && doc.querySelector("main.doc h1 > span.num")){
    const out=HR.convertSdiHandbook(doc);
    document.getElementById("handbook-edit").innerHTML=out.html;
    if(msg) msg.innerHTML=`<div class="hr-pending">📄 Loaded <b>${DB.esc(f.name)}</b> (SDI handbook web page): ${out.sections} sections, ${out.subs} sub-sections, ${out.tables} tables. Check it below, then press <b>Save &amp; publish to all</b>.</div>`;
    return;
  }
  body.querySelectorAll("script,style,link,meta,img,svg,object,iframe,form,input,button,label,footer,[role=search],p.toc").forEach(n=>n.remove());
  body.querySelectorAll("span.num").forEach(s=>s.append(" "));   // SDI web-page handbooks: "1Introduction" -> "1 Introduction"
  // Remove comments, Word's own tags (o:p etc.) and wrapper tags, keeping their text.
  const walker=doc.createTreeWalker(body,NodeFilter.SHOW_COMMENT); const cm=[]; while(walker.nextNode()) cm.push(walker.currentNode); cm.forEach(c=>c.remove());
  [...body.querySelectorAll("*")].reverse().forEach(n=>{
    const tag=n.tagName.toLowerCase();
    if(tag.includes(":")||["span","font","div","section","article","center"].includes(tag)){ n.replaceWith(...n.childNodes); return; }
    [...n.attributes].forEach(a=>{ const keep=(tag==="a"&&a.name==="href")||((tag==="td"||tag==="th")&&(a.name==="colspan"||a.name==="rowspan")); if(!keep) n.removeAttribute(a.name); });
  });
  // Word "Heading 1" becomes the handbook's section heading (H2), and so on down.
  // (A file that already uses Heading 2 for its sections, such as one saved from this app, is left as it is.)
  if(body.querySelectorAll("h1").length > body.querySelectorAll("h2").length){
    [...body.querySelectorAll("h1,h2,h3,h4,h5")].forEach(h=>{ const lvl=Math.min(6,parseInt(h.tagName[1],10)+1); const nh=doc.createElement("h"+lvl); nh.append(...h.childNodes); h.replaceWith(nh); });
  }
  body.querySelectorAll("p").forEach(p=>{ if(!p.textContent.replace(/ /g," ").trim() && !p.querySelector("br")) p.remove(); });
  const clean=body.innerHTML.trim();
  const sections=body.querySelectorAll("h2").length;
  if(!clean){ HR.error("No text was found in that file."); return; }
  if(new Blob([clean]).size>1000000){ HR.error("The handbook text is over 1 MB after tidying, which is more than the app can store. Try removing very large tables, or split it."); return; }
  document.getElementById("handbook-edit").innerHTML=clean;
  if(msg) msg.innerHTML=`<div class="hr-pending">📄 Loaded <b>${DB.esc(f.name)}</b>: ${sections} section${sections===1?"":"s"} found. Check it below, make any changes, then press <b>Save &amp; publish to all</b>. ${sections?"":"<br>⚠ No section headings were found, so the contents sidebar will be empty. In Word, apply <b>Heading 1</b> to each policy title and save again."}</div>`;
};
HR.saveHandbook = async function(){
  const html=HR.strip(document.getElementById("handbook-edit").innerHTML);
  const [,error]=await HR.call("docs.save",{key:"handbook",content:html});
  if(error){ HR.error("Save failed: "+error.message); return; }
  if(typeof toast==="function") toast("Handbook updated"); showHandbook();
};

/* ---------- Job Description (per-person; line mgr proposes, admin approves) ---------- */
async function showJD(){ hrShow("page-jd","jd"); await HR.buildJD(); }
HR.pickJD = function(email){ HR._jdEmail=(email||"").toLowerCase(); HR._jdEditing=null; HR.buildJD(); };
HR.getJDTemplate = async function(){
  if(HR._jdTemplate!=null) return HR._jdTemplate;
  const [d]=await HR.call("docs.get",{key:"jd_template"});
  HR._jdTemplate=(d&&d.content)||"";
  return HR._jdTemplate;
};
HR.saveJDTemplate = async function(){
  const html=HR.strip(document.getElementById("jd-edit").innerHTML);
  const [saved,error]=await HR.call("docs.save",{key:"jd_template",content:html});
  if(error){ HR.error("Save failed: "+error.message); return; }
  HR._jdTemplate=(saved&&saved.content)||html;
  if(typeof toast==="function") toast("Master template saved"); HR.buildJD();
};
HR.buildJD = async function(){
  const el=document.getElementById("page-jd"); if(!el) return; if(HR.needCloud(el)) return;
  const admin=!!DB.isAdmin;
  const tpl=await HR.getJDTemplate();
  let people = admin ? DB.org.slice() : DB.org.filter(m=>(m.manager_email||"").toLowerCase()===DB.myEmail);
  const meRow=HR.orgRow(DB.myEmail); if(meRow && !people.find(p=>(p.email||"").toLowerCase()===DB.myEmail)) people.unshift(meRow);
  if(!people.length) people=[{email:DB.myEmail, full_name:(DB.user&&DB.user.name)||DB.myEmail}];
  const validTpl = (HR._jdEmail==="__template__" && admin);
  if(!HR._jdEmail || (!validTpl && !people.find(p=>(p.email||"").toLowerCase()===HR._jdEmail))) HR._jdEmail=(people[0].email||"").toLowerCase();
  const emp=HR._jdEmail;
  // Layout follows "SDI Team Job Descriptions": banner, team roster on the left, one job description sheet on the right.
  const hero=HR.hero("SDI® · Team roles & structure","Job Descriptions",
    admin?"Everyone's job description. Pick a person on the left to read or edit theirs.":"Your job description"+(people.length>1?", and those of the people who report to you.":"."),"","",
    {meta:[["Vision","To be the leading global authority for IT service and support, setting the standard for brilliant service that is human at heart and digital by design."],["Mission","To inspire and enable IT service and support teams to deliver brilliant service."]]});
  const groups={};
  people.forEach(p=>{ const g=p.department||"Other"; (groups[g]=groups[g]||[]).push(p); });
  const roster=Object.keys(groups).sort((a,b)=>a==="Other"?1:b==="Other"?-1:a.localeCompare(b)).map(g=>
    `<li class="jd-grp">${DB.esc(g)}</li>`+groups[g].sort((a,b)=>(a.full_name||a.email).localeCompare(b.full_name||b.email)).map(p=>{
      const e=(p.email||"").toLowerCase();
      return `<li><button type="button" data-e="${DB.esc(e)}" aria-current="${e===emp}" onclick="HR.pickJD(this.dataset.e)"><strong>${DB.esc(p.full_name||p.email)}${e===DB.myEmail?" (you)":""}</strong><span>${DB.esc(p.job_title||"Job title not set")}</span></button></li>`;
    }).join("")).join("");
  const rail=`<aside class="jd-rail"><div class="jd-brand"><b>SDI®</b> · Team job descriptions</div><h2>Team roles</h2>`
    +(admin?`<ul class="jd-roster"><li><button type="button" class="jd-tpl" aria-current="${emp==="__template__"}" onclick="HR.pickJD('__template__')"><strong>★ Master template</strong><span>What every new job description starts from</span></button></li></ul>`:"")
    +`<ul class="jd-roster">${roster}</ul><p class="jd-note">${people.length} ${people.length===1?"person":"people"}. Names, job titles and departments come from Manage Team.</p></aside>`;
  const sheetHead=(ey,title,name,lbl)=>`<header class="jd-head"><p class="jd-eyebrow">${DB.esc(ey)}</p><h1>${DB.esc(title)}</h1>`
    +(name?`<p class="jd-holder"><span class="h-name">${DB.esc(name)}</span><span class="h-label">${DB.esc(lbl)}</span></p>`:"")+`</header>`;
  const page=(sheet,above)=>`${hero}<div class="jd-layout">${rail}<div class="jd-main">${above||""}<main class="jd-sheet">${sheet}</main></div></div>`;

  // Admin-only: edit the master template that every new job description starts from.
  if(emp==="__template__"){
    el.innerHTML=page(sheetHead("Master template","Job description template","","")
      +`<div class="jd-body"><div class="hr-note">Every new job description starts from this. Editing here updates the template for future job descriptions — it does not change anyone's existing one. Use <b>Heading 2</b> for each section; each one becomes a numbered, foldable section.</div>`
      +`<div class="hr-editor" id="jd-edit" contenteditable="true">${tpl}</div>`
      +`<div style="margin-top:10px;"><button class="hr-btn" onclick="HR.saveJDTemplate()">Save master template</button></div></div>`);
    return;
  }

  const empRow=HR.orgRow(emp)||{};
  const empName=empRow.full_name||emp;
  const [jdRes]=await HR.call("jd.get",{employee_email:emp}); const jd=(jdRes&&jdRes.item)||null;
  const live=(jd&&jd.content)||"", pending=(jd&&jd.pending_content)||"";
  const iAmMgr=HR.iAmLineMgrOf(emp);
  let body="";
  // Everyone first sees the formatted job description; admins and the line manager press Edit to change it.
  const editing = (admin||iAmMgr) && HR._jdEditing===emp;
  const cancel=`<button class="hr-btn ghost" onclick="HR._jdEditing=null;HR.buildJD()">Cancel</button>`;
  if(admin && pending) body+=`<div class="hr-pending"><b>⏳ Proposed change awaiting your approval</b> — submitted by ${DB.esc(jd.pending_by||"")}.<div style="margin-top:8px;"><button class="hr-btn approve" onclick="HR.approveJD('${DB.esc(emp)}')">✓ Approve &amp; publish</button> <button class="hr-btn reject" onclick="HR.rejectJD('${DB.esc(emp)}')">✗ Reject</button></div><div class="sdi-doc" style="margin-top:10px;"><div class="sdi-body">${pending}</div></div></div>`;
  else if(iAmMgr && pending) body+=`<div class="hr-pending">⏳ Your proposed change is awaiting Paul's approval.</div>`;
  else if(pending && emp===DB.myEmail) body+=`<div class="hr-note">An update to your job description is awaiting approval.</div>`;
  if(editing && admin){
    body+=`<div class="hr-note">Editing <b>${DB.esc(empName)}</b>'s job description (starts from the master template). As admin, changes publish immediately. Use <b>Heading 2</b> for each section.</div><div class="hr-editor" id="jd-edit" contenteditable="true">${live||tpl||""}</div><div style="margin-top:10px;display:flex;gap:8px;"><button class="hr-btn" onclick="HR.adminSaveJD('${DB.esc(emp)}')">Save &amp; publish</button>${cancel}</div>`;
  } else if(editing){
    body+=`<div class="hr-note">You are ${DB.esc(empName)}'s line manager. Edit below (starts from the master template) and submit for Paul's approval — it goes live only once approved.</div><div class="hr-editor" id="jd-edit" contenteditable="true">${pending||live||tpl||""}</div><div style="margin-top:10px;display:flex;gap:8px;"><button class="hr-btn" onclick="HR.submitJD('${DB.esc(emp)}')">Submit for Paul's approval</button>${cancel}</div>`;
  } else {
    const showContent = live || tpl;
    const placeholder = !live && !!tpl;
    const editBtn=(admin||iAmMgr)?`<button type="button" class="hr-btn" data-e="${DB.esc(emp)}" onclick="HR._jdEditing=this.dataset.e;HR.buildJD()">✎ ${admin?"Edit":"Propose a change"}</button>`:"";
    body+= showContent
      ? (placeholder?`<div class="hr-note">Placeholder — based on the master template until a job description is saved for ${DB.esc(empName)}.</div>`:"")
        +`<div class="jd-fold">${editBtn}<span style="flex:1"></span><button type="button" class="hr-btn ghost" onclick="HR.foldJD(true)">⊖ Collapse all</button><button type="button" class="hr-btn ghost" onclick="HR.foldJD(false)">⊕ Expand all</button></div>`
        +`<div class="sdi-body jd-doc" id="jd-view-body">${showContent}</div>`
      : `<div class="hr-note">No job description on file yet.</div>`+(editBtn?`<div class="jd-fold">${editBtn}</div>`:"");
  }
  el.innerHTML=page(sheetHead("Job description",empRow.job_title||"Job description",empName,emp===DB.myEmail?"Current role holder (you)":"Current role holder")+`<div class="jd-body">${body}</div>`);
  const jvb=document.getElementById("jd-view-body"); if(jvb){ HR.makeCollapsible(jvb); HR.jdSections(jvb,empRow,!live); }
  if(admin) HR.renderJDPending(el);
};
/* Turn the collapsible job description into the design's numbered sheet:
   01 Summary (facts from Manage Team plus any two-column facts table at the top), then 02, 03 ... for each section. */
HR.jdSections = function(body,row,placeholder){
  const pre=body.querySelector(".hb-pre");
  const facts=[];
  const add=(k,v,sub)=>{ if(v && !facts.find(f=>f[0].toLowerCase()===k.toLowerCase())) facts.push([k,v,sub||""]); };
  const mgr=HR.orgRow(row.manager_email||"");
  if(mgr) add("Reports to",mgr.full_name||mgr.email,mgr.job_title);
  add("Department",row.department);
  const reports=(DB.org||[]).filter(m=>(m.manager_email||"").toLowerCase()===(row.email||"").toLowerCase()).map(m=>m.full_name||m.email);
  if(reports.length) add("Direct reports",reports.join(", "));
  const extra=[];
  if(pre){
    pre.querySelectorAll("h1").forEach(h=>h.remove());   // the sheet header already shows the title
    const tbl=pre.querySelector("table");
    // A placeholder copied from the master template would show the template person's details, so skip them.
    if(placeholder){ if(tbl) tbl.remove(); pre.innerHTML=""; }
    else if(tbl && [...tbl.rows].every(r=>r.cells.length===2)){
      [...tbl.rows].forEach(r=>{ const k=r.cells[0].textContent.trim(), v=r.cells[1].textContent.trim();
        if(!/^(job title|post-?holder)$/i.test(k)) add(k,v); });   // Manage Team values come first and win
      tbl.remove();
    }
    if(pre.textContent.trim()) extra.push(pre);
  }
  const sec=document.createElement("div"); sec.className="hb-sec";
  sec.innerHTML=`<div class="hb-sec-head" onclick="this.parentNode.classList.toggle('collapsed')"><span class="hb-badge"></span><h2>Summary</h2><span class="hb-chevron"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"></path></svg></span></div>`
    +`<div class="hb-sec-body">${facts.length?`<dl class="jd-facts">${facts.map(f=>`<div><dt>${DB.esc(f[0])}</dt><dd><span class="dd-name">${DB.esc(f[1])}</span>${f[2]?`<span class="dd-role">${DB.esc(f[2])}</span>`:""}</dd></div>`).join("")}</dl>`:""}</div>`;
  extra.forEach(p=>{ p.className="jd-intro"; sec.lastChild.appendChild(p); });
  if(!facts.length && !extra.length) { /* nothing to summarise */ } else body.insertBefore(sec,body.firstChild);
  [...body.querySelectorAll(":scope > .hb-sec")].forEach((s,i)=>{
    let b=s.querySelector(".hb-badge");
    if(!b){ b=document.createElement("span"); b.className="hb-badge"; s.querySelector(".hb-sec-head").prepend(b); }
    b.classList.remove("dot"); b.textContent=String(i+1).padStart(2,"0");
  });
};
HR.renderJDPending = async function(el){
  try{ const [pr]=await HR.call("jd.pending"); const data=(pr&&pr.items)||[];
    if(data&&data.length){ const box=document.createElement("div"); box.className="jd-pending-list"; box.innerHTML=`<h3>Job descriptions awaiting your approval (${data.length})</h3>`+data.map(d=>{ const r=HR.orgRow(d.employee_email); return `<div class="hr-list-item"><div><b>${DB.esc(r?(r.full_name||r.email):d.employee_email)}</b> — proposed by ${DB.esc(d.pending_by||"")}</div><button class="hr-btn ghost" data-e="${DB.esc(d.employee_email)}" onclick="HR.pickJD(this.dataset.e)">Review</button></div>`; }).join(""); const main=el.querySelector(".jd-main"); if(main) main.prepend(box); else el.appendChild(box); }
  }catch(e){}
};
HR.submitJD = async function(emp){
  const html=HR.strip(document.getElementById("jd-edit").innerHTML);
  const [,error]=await HR.call("jd.submit",{employee_email:emp,content:html});
  if(error){ HR.error("Submit failed: "+error.message); return; }
  if(typeof toast==="function") toast("Submitted for Paul's approval"); HR._jdEditing=null; HR.buildJD();
};
HR.adminSaveJD = async function(emp){
  const html=HR.strip(document.getElementById("jd-edit").innerHTML);
  const [,error]=await HR.call("jd.publish",{employee_email:emp,content:html});
  if(error){ HR.error("Save failed: "+error.message); return; }
  if(typeof toast==="function") toast("Published"); HR._jdEditing=null; HR.buildJD();
};
HR.approveJD = async function(emp){
  const [res,error]=await HR.call("jd.approve",{employee_email:emp});
  if(!error && res && !res.approved){ HR.buildJD(); return; }
  if(error){ HR.error("Approve failed: "+error.message); return; }
  if(typeof toast==="function") toast("Approved & published"); HR.buildJD();
};
HR.rejectJD = async function(emp){
  const [,error]=await HR.call("jd.reject",{employee_email:emp});
  if(error){ HR.error("Reject failed: "+error.message); return; }
  if(typeof toast==="function") toast("Rejected"); HR.buildJD();
};

/* ---------- Self-Certification (employee submits; line manager completes RTW) ---------- */
/* ============ Follow-Up to 1-2-1 (read-only summary of the open review's actions) ============ */
function showFollowup(){ hrShow("page-followup","followup"); HR.buildFollowup(); }
HR.buildFollowup = function(){
  const el=document.getElementById("page-followup"); if(!el) return;
  const who=(typeof S!=="undefined"&&S.meta&&S.meta.empName)||"";
  const hasReview=(window.DB&&DB.currentId)||who;
  if(!hasReview){
    el.innerHTML=`<div class="sdi-doc">${HR.hero("Service Desk Institute® · 1-2-1 Follow-Up","Follow-Up to 1-2-1","Open a 1-2-1 review to see its agreed actions and follow-up here.","","")}<div class="hr-note" style="margin-top:12px;">No review is open. Go to the <b>1-2-1 Review</b> tab, open a review, then come back.</div></div>`;
    return;
  }
  const acts=((typeof S!=="undefined"&&S.actions)||[]).filter(a=>a&&(a.text||"").trim());
  const rows=acts.length?acts.map((a,i)=>{
    const st=a.status||"open";
    const cls=st==="done"?"authorised":(st==="missed"?"rejected":"submitted");
    const lbl=st==="done"?"Done":(st==="missed"?"Not done":"Open");
    const meta=[a.ownerType?("Owner: "+a.ownerType):"",a.date?("Due "+a.date):"",a.source?("From: "+a.source):""].filter(Boolean).join(" · ");
    return `<div class="hr-list-item"><div><b>${i+1}. ${DB.esc(a.text)}</b>${meta?`<div class="hr-note" style="margin:2px 0 0;">${DB.esc(meta)}</div>`:""}</div><span class="hr-status ${cls}">${lbl}</span></div>`;
  }).join(""):`<div class="hr-note">No agreed actions captured yet. Add them in the review via the “+ Add as action” buttons or the Feedback &amp; Close summary.</div>`;
  el.innerHTML=`<div class="sdi-doc">`
    +HR.hero("Service Desk Institute® · 1-2-1 Follow-Up","Follow-Up to 1-2-1","The points discussed in the 1-2-1 to take away and action"+(who?(" — "+DB.esc(who)):"")+", with progress tracked against each.","Review",who||"—")
    +`<div style="margin-bottom:12px;"><button class="hr-btn ghost" onclick="HR.buildFollowup()">↻ Refresh</button></div>`
    +`<div class="doc-card">${rows}</div></div>`;
};
/* ---------- 1-2-1 History (signed-off, locked reviews) ---------- */
/* ---------- Company 1-2-1 Summary (CEO): totals and averages across all signed-off reviews ---------- */
async function showInsights(){ hrShow("page-insights","insights"); await HR.buildInsights(); }
HR.buildInsights = async function(){
  const el=document.getElementById("page-insights"); if(!el) return; if(HR.needCloud(el)) return;
  el.innerHTML=`<div class="doc-card">Loading…</div>`;
  const [d,err]=await HR.call("reviews.companySummary");
  const head=HR.hero("Service Desk Institute® · Confidential · CEO","Company 1-2-1 Summary","How the company is doing, from every signed-off 1-2-1: each person's latest scores, then totals and averages. Press <b>History</b> beside a name to read their reviews.","Signed-off reviews",d?String(d.reviews_total):"—");
  if(err){ el.innerHTML=`<div class="sdi-doc">${head}<div class="hr-errbox show">${DB.esc(err.message)}</div></div>`; return; }
  if(!d.reviews_total){ el.innerHTML=`<div class="sdi-doc">${head}<div class="hr-note" style="margin-top:12px;">No 1-2-1s have been signed off yet. Figures appear here as soon as the first review is signed off by both the employee and their line manager.</div></div>`; return; }
  const L=d.latest||{};
  const f1=v=>v==null?"—":(+v).toFixed(1);
  const stars=v=>{ if(v==null) return "—"; const t=getTrendLight(v); return `${t?t.light+" ":""}<b>${f1(v)}/5</b>${t?` <span class="hr-note" style="display:inline;">${DB.esc(t.label)}</span>`:""}`; };
  const wb=v=>{ if(v==null) return "—"; const b=getWellbeingBand(v); return `${b.light} <b>${(+v).toFixed(2)}</b> <span class="hr-note" style="display:inline;">${DB.esc(b.label.split(" — ")[0])}</span>`; };
  const bar=(v,max,col)=>v==null?"":`<span class="ins-bar"><span style="width:${Math.max(3,Math.round(v/max*100))}%;background:${col||"var(--navy)"};"></span></span>`;
  // Sections, in the order they appear in the review (KPIs after section 4).
  const order=[]; SECTIONS.forEach((s,i)=>{ order.push({k:String(i),name:(i<4?i+1:i+2)+". "+s.icon+" "+s.title}); if(i===3) order.push({k:"kpi",name:"5. 📊 Key Performance Indicators"}); });
  const secs=L.sections||{};
  const secRows=order.filter(o=>secs[o.k]).map(o=>{ const s=secs[o.k]; const col=s.avg<2?"#dc2626":s.avg<3?"#d97706":"#16a34a";
    return `<tr><td>${DB.esc(o.name)}</td><td style="width:42%;">${bar(s.avg,5,col)}</td><td style="white-space:nowrap;"><b>${f1(s.avg)}</b>/5</td><td class="hr-note">${s.n} ${s.n===1?"person":"people"}</td></tr>`; }).join("");
  const weakest=order.filter(o=>secs[o.k]).sort((a,b)=>secs[a.k].avg-secs[b.k].avg)[0];
  const bands=L.wellbeing_bands||{low:0,moderate:0,good:0}, bandTotal=bands.low+bands.moderate+bands.good;
  const moodRow=(id,label)=>{ const m=(L.moods||{})[id]||{}, tot=(m.struggling||0)+(m.good||0)+(m.great||0);
    return `<tr><td>${label}</td><td>😟 ${m.struggling||0}</td><td>🙂 ${m.good||0}</td><td>😁 ${m.great||0}</td><td class="hr-note">${tot} ${tot===1?"person":"people"}</td></tr>`; };
  const deptRows=(d.by_department||[]).map(x=>`<tr><td><b>${DB.esc(x.department)}</b></td><td>${x.people}</td><td>${stars(x.overall)}</td><td>${wb(x.wellbeing)}</td><td class="hr-note">${x.wellbeing_bands&&x.wellbeing_bands.low?`⚠ ${x.wellbeing_bands.low} low`:""}</td></tr>`).join("");
  let prev=null;
  const qRows=(d.by_quarter||[]).map(x=>{ let chg="—"; if(x.overall!=null&&prev!=null){ const c=+(x.overall-prev).toFixed(1); chg=c>0?`<span style="color:#15803d;font-weight:700;">▲ ${c}</span>`:c<0?`<span style="color:#dc2626;font-weight:700;">▼ ${Math.abs(c)}</span>`:`<span class="hr-note" style="display:inline;">＝</span>`; } if(x.overall!=null) prev=x.overall;
    return `<tr><td><b>${DB.esc(x.quarter)}</b></td><td>${x.reviews}</td><td>${stars(x.overall)}</td><td>${chg}</td><td>${wb(x.wellbeing)}</td></tr>`; }).reverse().join("");
  const cov=d.team_size?Math.round(d.people_current/d.team_size*100):0;
  const moodEm={struggling:"😟",good:"🙂",great:"😁"};
  const pplRows=(d.people||[]).map(p=>{
    const sub=[p.job_title,p.department].filter(Boolean).join(" · ");
    const when=p.latest_date?DB.esc(DB.fmtDate(p.latest_date))+(p.current?"":` <span class="ins-flag">over ${d.current_months} months ago</span>`):`<span class="ins-flag">No signed-off review yet</span>`;
    const mood=p.moods||{};
    return `<tr><td><b>${DB.esc(p.name)}</b>${sub?`<div class="hr-note" style="margin:1px 0 0;">${DB.esc(sub)}</div>`:""}</td>`
      +`<td>${DB.esc(p.manager||"—")}</td><td>${when}</td><td style="white-space:nowrap;">${stars(p.overall)}</td><td style="white-space:nowrap;">${wb(p.wellbeing)}</td>`
      +`<td style="white-space:nowrap;font-size:16px;" title="Happiness / Energy">${moodEm[mood.happy]||"—"} ${moodEm[mood.energy]||"—"}</td>`
      +`<td>${p.reviews?`<button class="hr-btn ghost" data-e="${DB.esc((p.email||"").toLowerCase())}" onclick="HR._histEmp=this.dataset.e;showTab('history');">History (${p.reviews})</button>`:""}</td></tr>`;
  }).join("");
  el.innerHTML=`<div class="sdi-doc">${head}
    <div class="hist-stats ins-stats">
      <div class="hist-stat"><div class="lbl">Overall rating now</div><div class="val">${f1(L.overall)}<span class="ins-of">/5</span></div><div class="hr-note">Average of each person's latest review</div></div>
      <div class="hist-stat"><div class="lbl">Wellbeing index now</div><div class="val">${L.wellbeing==null?"—":(+L.wellbeing).toFixed(2)}<span class="ins-of">/3</span></div><div class="hr-note">${L.wellbeing==null?"":DB.esc(getWellbeingBand(L.wellbeing).label)}</div></div>
      <div class="hist-stat"><div class="lbl">People reviewed</div><div class="val">${d.people_reviewed}<span class="ins-of"> of ${d.team_size}</span></div><div class="hr-note">${d.people_current} (${cov}%) in the last ${d.current_months} months</div></div>
    </div>
    ${weakest?`<div class="hr-pending">🔎 Lowest-scoring area right now: <b>${DB.esc(weakest.name)}</b> — ${f1(secs[weakest.k].avg)}/5 on average.${bands.low?` ${bands.low} ${bands.low===1?"person has":"people have"} a <b>low</b> wellbeing index in their latest review.`:""}</div>`:""}
    <div class="sdi-form-sec"><div class="sfs-head"><span class="num">1</span> People — latest signed-off review for each person</div><div class="sfs-body"><div class="hist-wrap"><table class="hist-tbl ins-tbl"><thead><tr><th>Name</th><th>Line manager</th><th>Latest review</th><th>Overall rating</th><th>Wellbeing</th><th>Happiness / Energy</th><th></th></tr></thead><tbody>${pplRows||`<tr><td class="hr-note" colspan="7">Nobody is set up in Manage Team yet.</td></tr>`}</tbody></table></div><div class="hr-note">Everyone with a line manager in Manage Team is listed, so you can also see who has not had a signed-off 1-2-1 recently.</div></div></div>
    <div class="sdi-form-sec"><div class="sfs-head"><span class="num">2</span> Ratings by section — latest review for each person</div><div class="sfs-body"><table class="hist-tbl ins-tbl"><tbody>${secRows||`<tr><td class="hr-note">No section ratings yet.</td></tr>`}</tbody></table></div></div>
    <div class="sdi-form-sec"><div class="sfs-head"><span class="num">3</span> Wellbeing and mood — latest review for each person</div><div class="sfs-body">
      <div class="ins-bands">${[["good","🟢 Good",bands.good,"#16a34a"],["moderate","🟡 Moderate",bands.moderate,"#d97706"],["low","🔴 Low",bands.low,"#dc2626"]].map(b=>`<div class="ins-band"><div class="lbl">${b[1]}</div><div class="val">${b[2]}</div>${bar(bandTotal?b[2]:null,bandTotal||1,b[3])}</div>`).join("")}</div>
      <table class="hist-tbl ins-tbl" style="margin-top:12px;"><thead><tr><th>Indicator</th><th>Struggling</th><th>Good</th><th>Great</th><th></th></tr></thead><tbody>${moodRow("happy","😁 Happiness")}${moodRow("energy","⚡ Energy")}</tbody></table>
      <div class="hr-note">Each person counts once, by the mood they picked most often across their latest review.</div></div></div>
    <div class="sdi-form-sec"><div class="sfs-head"><span class="num">4</span> By department — latest review for each person</div><div class="sfs-body"><div class="hist-wrap"><table class="hist-tbl"><thead><tr><th>Department</th><th>People</th><th>Overall rating</th><th>Wellbeing</th><th></th></tr></thead><tbody>${deptRows}</tbody></table></div><div class="hr-note">Departments come from Manage Team.</div></div></div>
    <div class="sdi-form-sec"><div class="sfs-head"><span class="num">5</span> Trend by quarter — every signed-off review</div><div class="sfs-body"><div class="hist-wrap"><table class="hist-tbl"><thead><tr><th>Quarter</th><th>Reviews</th><th>Overall rating</th><th>Change</th><th>Wellbeing</th></tr></thead><tbody>${qRows}</tbody></table></div><div class="hr-note">Each review is counted in the quarter it was agreed. “Change” compares the overall rating with the quarter before.</div></div></div>
  </div>`;
};

async function showHistory(){ hrShow("page-history","history"); await HR.buildHistory(); }
HR._histEmp=null;
// Overall rating (avg of section + KPI stars) and wellbeing index, as used on the summary page.
HR.reviewScores = function(st){
  st=st||{}; const r=st.ratings||{};
  const stars=SECTIONS.map((_,i)=>(r[i]||{}).stars||0).filter(x=>x>0);
  const kpi=(r.kpi||{}).stars||0; if(kpi>0) stars.push(kpi);
  const avg=stars.length?+(stars.reduce((a,b)=>a+b,0)/stars.length).toFixed(1):null;
  const wv=[]; for(let i=0;i<5;i++){ const q=(st.qratings||{})["0_"+i]; const v=q==="struggling"?1:q==="good"?2:q==="great"?3:null; if(v) wv.push(v); }
  const wb=wv.length?+(wv.reduce((a,b)=>a+b,0)/wv.length).toFixed(2):null;
  return {avg,wb};
};
HR.pickHistory = function(e){ HR._histEmp=e; HR.buildHistory(); };
HR.buildHistory = async function(){
  const el=document.getElementById("page-history"); if(!el) return; if(HR.needCloud(el)) return;
  el.innerHTML=`<div class="doc-card">Loading…</div>`;
  await DB.loadReviews();
  const done=DB.items.filter(r=>DB.signState(r).complete).map(r=>{
    let st={}; try{ st=(typeof r.state==="string")?JSON.parse(r.state||"{}"):(r.state||{}); }catch(e){}
    const when=(st.signoff&&st.signoff.dateAgreed)||r.review_date||r.completed_at||"";
    return Object.assign({_st:st,_when:String(when).slice(0,10)},HR.reviewScores(st),{row:r});
  });
  const byEmp={}; done.forEach(d=>{ const e=(d.row.employee_email||"").toLowerCase(); (byEmp[e]=byEmp[e]||[]).push(d); });
  const emails=Object.keys(byEmp).sort((a,b)=>DB.personName(a).localeCompare(DB.personName(b)));
  const head=HR.hero("Service Desk Institute® · 1-2-1 History","1-2-1 History","Signed-off 1-2-1 reviews. Once the employee and line manager have both signed, a review is locked and kept here as a permanent record.","","");
  if(!emails.length){
    el.innerHTML=`<div class="sdi-doc">${head}<div class="hr-note" style="margin-top:12px;">No signed-off reviews yet. Open a review, go to <b>View summary</b>, and use the Sign-off section once it is finished.</div></div>`;
    return;
  }
  let emp=HR._histEmp; if(!emp||!byEmp[emp]) emp=byEmp[DB.myEmail]?DB.myEmail:emails[0];
  HR._histEmp=emp;
  const list=byEmp[emp].slice().sort((a,b)=>(a._when||"").localeCompare(b._when||""));   // oldest → newest
  const sel=emails.length>1?`<select class="hr-sel" onchange="HR.pickHistory(this.value)">${emails.map(e=>`<option value="${DB.esc(e)}" ${e===emp?"selected":""}>${DB.esc(DB.personName(e))}${e===DB.myEmail?" (you)":""} — ${byEmp[e].length}</option>`).join("")}</select>`:"";
  const rated=list.filter(d=>d.avg!=null);
  const latest=rated.length?rated[rated.length-1].avg:null;
  const mean=rated.length?(rated.reduce((a,d)=>a+d.avg,0)/rated.length).toFixed(1):null;
  const stats=`<div class="hist-stats">
    <div class="hist-stat"><div class="lbl">Signed-off reviews</div><div class="val">${list.length}</div></div>
    <div class="hist-stat"><div class="lbl">Latest overall rating</div><div class="val">${latest!=null?latest+"/5":"—"}</div></div>
    <div class="hist-stat"><div class="lbl">Average across history</div><div class="val">${mean!=null?mean+"/5":"—"}</div></div></div>`;
  let prev=null;
  const rows=list.map(d=>{
    const t=d.avg!=null?getTrendLight(d.avg):null;
    let chg="—";
    if(d.avg!=null && prev!=null){ const x=+(d.avg-prev).toFixed(1); chg=x>0?`<span style="color:#15803d;font-weight:700;">▲ ${x}</span>`:x<0?`<span style="color:#dc2626;font-weight:700;">▼ ${Math.abs(x)}</span>`:`<span style="color:var(--muted);">＝</span>`; }
    if(d.avg!=null) prev=d.avg;
    const wb=d.wb!=null?getWellbeingBand(d.wb):null;
    const r=d.row;
    return {html:`<tr>
      <td><b>${DB.esc(d._when?DB.fmtDate(d._when):"—")}</b></td>
      <td>${DB.esc(DB.personName(r.employee_email)||r.employee_email||"—")}</td>
      <td>${DB.esc(r.manager_name||DB.personName(r.manager_email)||"—")}</td>
      <td>${t?`${t.light} <b>${d.avg}/5</b> <span style="color:var(--muted);font-size:11px;">${DB.esc(t.label)}</span>`:"—"}</td>
      <td>${chg}</td>
      <td>${wb?`${wb.light} ${DB.esc(wb.label.split(" — ")[0])}`:"—"}</td>
      <td style="font-size:11.5px;color:var(--muted);">🔒 ${DB.esc(DB.fmtDate(r.completed_at))}</td>
      <td><button class="hr-btn ghost" style="padding:4px 10px;" onclick="DB.openReview('${DB.esc(String(r.id))}')">Open</button></td></tr>`};
  }).reverse().map(x=>x.html).join("");   // newest first
  el.innerHTML=`<div class="sdi-doc">${head}
    <div class="hr-head" style="margin-top:14px;"><h1 style="font-size:15pt;">${DB.esc(DB.personName(emp))}</h1>${sel}</div>
    ${stats}
    <div class="hist-wrap"><table class="hist-tbl"><thead><tr><th>Review date</th><th>Employee</th><th>Reviewer</th><th>Overall rating</th><th>Change</th><th>Wellbeing</th><th>Signed off</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
    <div class="hr-note" style="margin-top:10px;">Signed-off reviews open read-only. “Change” compares each review’s overall rating with the previous one.</div></div>`;
};

/* ============ Shared helpers for the routed forms (added after initial testing, Oct 2026) ============ */
HR.today = function(){ const d=new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
HR.money = function(n){ return "£"+(Number(n)||0).toFixed(2); };
HR.name = function(email){ return DB.personName(email)||email||""; };
HR.dt = function(ts){ return ts?DB.fmtDate(ts,true):""; };

/* A pop-up box in the page (replaces the browser's plain white alert/prompt boxes).
   Resolves to false on Cancel, or true / the typed text on OK. */
HR.modal = function(o){
  o=o||{};
  let m=document.getElementById("hr-modal");
  if(!m){ m=document.createElement("div"); m.id="hr-modal"; m.setAttribute("role","dialog"); m.setAttribute("aria-modal","true"); document.body.appendChild(m); }
  m.className=o.error?"error":"";
  const input=o.input?(o.input==="textarea"?`<textarea id="hm-input" rows="3" placeholder="${DB.esc(o.placeholder||"")}"></textarea>`:`<input id="hm-input" placeholder="${DB.esc(o.placeholder||"")}">`):"";
  m.innerHTML=`<div class="hm-card"><div class="hm-head">${DB.esc(o.title||(o.error?"Please check":"Confirm"))}</div>`
    +`<div class="hm-body">${o.html||DB.esc(o.body||"")}${input?`<div style="white-space:normal;">${input}</div>`:""}<div id="hm-err" class="hr-errbox" style="margin:10px 0 0;"></div></div>`
    +`<div class="hm-foot">${o.cancel===false?"":`<button class="hr-btn ghost" id="hm-cancel">${DB.esc(o.cancel||"Cancel")}</button>`}<button class="hr-btn ${o.okClass||""}" id="hm-ok">${DB.esc(o.ok||"OK")}</button></div></div>`;
  m.classList.add("show");
  return new Promise(resolve=>{
    const close=v=>{ m.classList.remove("show"); document.removeEventListener("keydown",key); resolve(v); };
    const key=e=>{ if(e.key==="Escape") close(false); };
    document.addEventListener("keydown",key);
    const c=document.getElementById("hm-cancel"); if(c) c.onclick=()=>close(false);
    document.getElementById("hm-ok").onclick=()=>{
      if(!o.input){ close(true); return; }
      const v=(document.getElementById("hm-input").value||"").trim();
      if(o.required && !v){ const e=document.getElementById("hm-err"); e.textContent=o.required; e.classList.add("show"); return; }
      close(v||"");
    };
    const f=document.getElementById("hm-input")||document.getElementById("hm-ok"); if(f) f.focus();
  });
};
HR.error = function(msg){ return HR.modal({title:"Something needs your attention",body:String(msg||""),error:true,ok:"OK",cancel:false}); };

/* Check a form. Each check is {label, ok, el}; failing fields are outlined in red and listed
   by name in a red box, so the message always matches what is actually missing. */
HR.validate = function(boxId, checks){
  const box=document.getElementById(boxId);
  const scope=(box&&box.closest(".sdi-doc"))||document;
  scope.querySelectorAll(".invalid").forEach(e=>e.classList.remove("invalid"));
  const bad=checks.filter(c=>!c.ok);
  bad.forEach(c=>{ (Array.isArray(c.el)?c.el:[c.el]).forEach(e=>{ if(e){ e.classList.add("invalid"); const clear=()=>{ e.classList.remove("invalid"); }; e.addEventListener("input",clear,{once:true}); e.addEventListener("change",clear,{once:true}); } }); });
  if(!box) return !bad.length;
  if(!bad.length){ box.classList.remove("show"); box.innerHTML=""; return true; }
  const labels=[...new Set(bad.map(c=>c.label))];
  box.innerHTML=`⚠ Please complete the following before submitting:<ul>${labels.map(l=>`<li>${DB.esc(l)}</li>`).join("")}</ul>`;
  box.classList.add("show");
  try{ box.scrollIntoView({behavior:"smooth",block:"center"}); }catch(e){}
  return false;
};
HR.serverError = function(boxId, err){
  const box=document.getElementById(boxId);
  if(!box){ HR.error(err.message); return; }
  box.innerHTML="⚠ "+DB.esc(err.message); box.classList.add("show");
  try{ box.scrollIntoView({behavior:"smooth",block:"center"}); }catch(e){}
};
HR.val = function(id){ const e=document.getElementById(id); return e?(e.value||"").trim():""; };
HR.radio = function(name){ return (document.querySelector('input[name="'+name+'"]:checked')||{}).value||""; };
HR.opts = function(name,values,type,checked,extra){
  return values.map(v=>`<label class="opt"><input type="${type||"radio"}" name="${name}" value="${DB.esc(v)}" ${(Array.isArray(checked)?checked.includes(v):checked===v)?"checked":""} ${extra||""}> <span>${DB.esc(v)}</span></label>`).join("");
};
HR.myRows = function(){ const me=HR.orgRow(DB.myEmail)||{}; const mgr=HR.orgRow(me.manager_email||"")||{}; return {me,mgr}; };
/* Line manager boxes are filled in from Manage Team and can't be typed in. */
HR.mgrAttrs = 'class="ro-field" placeholder="None — nobody is set above you in Manage Team" title="Filled in automatically from Manage Team (who you report to). An admin can change it there."';
/* Someone with no line manager (e.g. the CEO): expense claims go to the CFO; other forms are just recorded.
   The server applies the same rules (src/Access.php, src/Api/SubmissionsApi.php). */
HR.cfoRow = function(){ return (DB.org||[]).find(m=>m.is_cfo)||null; };
HR.amCfo = function(){ const r=HR.orgRow(DB.myEmail); return !!(r&&r.is_cfo); };
HR.canApproveExpense = function(email){
  const e=(email||"").toLowerCase(); if(!e||e===DB.myEmail) return false;
  if(HR.iAmLineMgrOf(e)) return true;
  const r=HR.orgRow(e); return !!(r && !r.manager_email && HR.amCfo());
};
HR.submitLabel = function(mgr){ return mgr&&mgr.full_name ? "Submit to "+DB.esc(mgr.full_name) : "Submit (kept as a record)"; };
HR.noMgrNote = function(mgr){
  return (mgr&&mgr.email) ? "" : `<div class="hr-pending">ℹ You have no line manager in Manage Team, so this form needs no approval. When you submit it, it is saved as a record and shows as <b>Recorded</b>.</div>`;
};
HR.recordedNote = function(){ return `<div class="hr-note" style="margin-top:12px;">✔ Recorded — no approval needed, as this person has no line manager in Manage Team.</div>`; };
HR.amFinance = function(){ const r=HR.orgRow(DB.myEmail); return !!(r&&r.is_finance); };
HR.trailHtml = function(md){
  const t=(md&&md.trail)||[];
  if(!t.length) return "";
  const lbl={authorised:"Authorised",rejected:"Rejected",approved:"Approved",payment_authorised:"Payment authorised",paid:"Marked as paid",trial:"Approved on trial",declined:"Declined",reviewed:"Reviewed"};
  return `<div class="sdi-form-sec"><div class="sfs-head"><span class="num">⏱</span> Audit trail</div><div class="sfs-body"><ul class="trail">`
    +t.map(e=>`<li><b>${DB.esc(lbl[e.status]||e.status)}</b> by ${DB.esc(HR.name(e.by))} · ${DB.esc(HR.dt(e.at))}${e.note?`<div class="hr-note" style="margin:2px 0 0;">“${DB.esc(e.note)}”</div>`:""}</li>`).join("")
    +`</ul></div></div>`;
};

/* ---------- Self-Certification (employee submits; line manager authorises) ---------- */
async function showSelfCert(){ hrShow("page-selfcert","selfcert"); await HR.buildSelfCert(); }
HR.buildSelfCert = async function(){
  const el=document.getElementById("page-selfcert"); if(!el) return; if(HR.needCloud(el)) return;
  const {me,mgr}=HR.myRows();
  el.innerHTML=`<div class="sdi-doc">`
   +HR.hero("Service Desk Institute® · Confidential","Self-Certification Form","For sickness absences of <strong>7 calendar days or fewer</strong>. Complete on your return; it routes to "+DB.esc(mgr.full_name||"your line manager")+" for the return-to-work step.","Owner","Paul M Rodrigues")
   +HR.docBlock("self_cert")+HR.noMgrNote(mgr)
   +`<div class="hr-note">Fields marked <span class="req"></span> must be completed.</div>`
   +`<div class="sdi-form-sec"><div class="sfs-head"><span class="num">1</span> Employee details</div><div class="sfs-body">
       <div class="hr-grid2"><div class="hr-field"><label>Full name</label><input id="sc-name" value="${DB.esc(me.full_name||(DB.user&&DB.user.name)||"")}"></div><div class="hr-field"><label>Line manager</label><input id="sc-mgr" value="${DB.esc(mgr.full_name||"")}" readonly ${HR.mgrAttrs}></div></div></div></div>
     <div class="sdi-form-sec"><div class="sfs-head"><span class="num">2</span> Absence details</div><div class="sfs-body">
       <div class="hr-grid3"><div class="hr-field"><label class="req">First day of absence</label><input type="date" id="sc-first"></div><div class="hr-field"><label class="req">Last day of absence</label><input type="date" id="sc-last"></div><div class="hr-field"><label class="req">Date returned</label><input type="date" id="sc-return"></div></div></div></div>
     <div class="sdi-form-sec"><div class="sfs-head"><span class="num">3</span> Reason &amp; cause</div><div class="sfs-body">
       <div class="hr-field"><label class="req">Reason for absence</label><textarea id="sc-reason" rows="2"></textarea></div>
       <div class="hr-grid2"><div class="hr-field"><label>Consulted a doctor?</label><select id="sc-doctor"><option>No</option><option>Yes</option></select></div><div class="hr-field"><label>Work-related?</label><select id="sc-work"><option>No</option><option>Yes</option></select></div></div></div></div>
     <div class="sdi-form-sec"><div class="sfs-head"><span class="num">4</span> Declaration</div><div class="sfs-body">
       <div class="sdi-decl">I certify that I was unable to work for the period shown because of the reason given, and that this information is true and complete. I understand that absences of more than 7 calendar days require a fit note, and that knowingly giving false information may be treated as a disciplinary matter.</div>
       <div class="hr-field"><label class="req">Signed — type your full name</label><input id="sc-sign" placeholder="Your full name"></div>
       <div id="sc-err" class="hr-errbox"></div>
       <button class="hr-btn" onclick="HR.submitSelfCert()">${HR.submitLabel(mgr)}</button></div></div>
   </div><div id="sc-lists"></div>`;
  HR.renderSubs("self_cert","sc-lists");
};
HR.submitSelfCert = async function(){
  const g=id=>document.getElementById(id), v=HR.val;
  const checks=[
    {label:"First day of absence",ok:!!v("sc-first"),el:g("sc-first")},
    {label:"Last day of absence",ok:!!v("sc-last"),el:g("sc-last")},
    {label:"Date returned",ok:!!v("sc-return"),el:g("sc-return")},
    {label:"Reason for absence",ok:!!v("sc-reason"),el:g("sc-reason")},
    {label:"Declaration (type your full name)",ok:!!v("sc-sign"),el:g("sc-sign")}
  ];
  if(v("sc-first")&&v("sc-last")) checks.push({label:"The last day of absence cannot be before the first day",ok:v("sc-last")>=v("sc-first"),el:g("sc-last")});
  if(v("sc-last")&&v("sc-return")) checks.push({label:"The date you returned cannot be before the last day of absence",ok:v("sc-return")>=v("sc-last"),el:g("sc-return")});
  if(!HR.validate("sc-err",checks)) return;
  const data={name:v("sc-name"),first:v("sc-first"),last:v("sc-last"),ret:v("sc-return"),reason:v("sc-reason"),doctor:g("sc-doctor").value,work:g("sc-work").value,signed:v("sc-sign")};
  const [,error]=await HR.call("submissions.create",{type:"self_cert",data});
  if(error){ HR.serverError("sc-err",error); return; }
  if(typeof toast==="function") toast("Self-certification submitted"); HR.buildSelfCert();
};

/* ---------- shared lists: things to action, your own, and history you can see ---------- */
HR.renderSubs = async function(type,mountId){
  const mount=document.getElementById(mountId); if(!mount) return;
  const [sl,err]=await HR.call("submissions.list",{type}); const subs=(sl&&sl.items)||[];
  if(err){ mount.innerHTML=`<div class="hr-errbox show">Couldn't load the list: ${DB.esc(err.message)}</div>`; return; }
  const mine=subs.filter(s=>(s.employee_email||"").toLowerCase()===DB.myEmail);
  const toAction=subs.filter(s=>(s.employee_email||"").toLowerCase()!==DB.myEmail && (HR.iAmLineMgrOf(s.employee_email)||(DB.isAdmin&&!HR.orgRow(s.employee_email)?.manager_email)) && s.status==="submitted");
  const others=subs.filter(s=>(s.employee_email||"").toLowerCase()!==DB.myEmail && !toAction.includes(s));
  const plural={self_cert:"self-certifications",flex_work:"flexible working requests",dse:"DSE assessments"}[type]||"submissions";
  let html="";
  if(toAction.length) html+=`<h3 style="margin-top:22px;">⚑ Awaiting your ${type==="dse"?"review":(type==="flex_work"?"decision":"authorisation")} (${toAction.length})</h3>`+toAction.map(s=>HR.subRow(s,type,true)).join("");
  html+=`<h3 style="margin-top:22px;">Your ${plural}</h3>`+(mine.length?mine.map(s=>HR.subRow(s,type,false)).join(""):`<div class="hr-note">None yet.</div>`);
  if(others.length) html+=`<h3 style="margin-top:22px;">📚 History — ${plural} you can see (${others.length})</h3><div class="hr-note">Previous requests and decisions for the people you manage or oversee. Open any one to see the full form and who decided it, and when.</div>`+others.map(s=>HR.subRow(s,type,false)).join("");
  mount.innerHTML=html;
};
HR.subRow = function(s,type,action){
  const d=s.data||{}, m=s.manager_data||{};
  let summary;
  if(type==="flex_work") summary=((d.changeTypes&&d.changeTypes.length)?d.changeTypes.join(", "):"Flexible working request")+(d.effectiveDate?(" · from "+d.effectiveDate):"")+(d.duration?(" · "+d.duration+(d.endDate?(" to "+d.endDate):"")):"");
  else if(type==="dse") summary="Workstation self-assessment"+(d.date?(" · "+d.date):"");
  else summary=((d.first||"?"))+" → "+(d.last||"?")+(d.ret?(" · returned "+d.ret):"");
  const when="Submitted "+DB.fmtDate(s.submitted_at)+(s.decided_at?(" · "+(s.status)+" by "+HR.name(s.decided_by)+" on "+DB.fmtDate(s.decided_at)):"");
  const note=m.note?`<div class="hr-note" style="margin:3px 0 0;">Manager note: ${DB.esc(m.note)}</div>`:"";
  let btns;
  if(type==="flex_work"||type==="dse"){
    btns=` <button class="hr-btn ghost" style="padding:4px 10px;" onclick="HR.openSubmission('${s.id}')">${action?(type==="dse"?"Review":"Decide"):"Open"}</button>`;
  } else {
    btns=action?` <button class="hr-btn approve" style="padding:4px 10px;" onclick="HR.decide('${s.id}','authorised')">Authorise</button> <button class="hr-btn reject" style="padding:4px 10px;" onclick="HR.decide('${s.id}','rejected')">Reject</button>`:"";
  }
  return `<div class="hr-list-item"><div><b>${DB.esc(HR.name(s.employee_email))}</b><div class="hr-note" style="margin:2px 0 0;">${DB.esc(summary)}</div><div class="hr-note" style="margin:2px 0 0;">${DB.esc(when)}</div>${note}</div><div style="display:flex;align-items:center;gap:8px;"><span class="hr-status ${DB.esc(s.status)}">${DB.esc(s.status==="recorded"?"Recorded":s.status)}</span>${btns}</div></div>`;
};
/* Self-certification decision: a note box with Cancel, which really cancels. */
HR.decide = async function(id,status){
  const note=await HR.modal({
    title:status==="authorised"?"Authorise self-certification":"Reject self-certification",
    body:status==="authorised"?"Add a note if you wish (for example, return-to-work discussion held).":"Please give the reason for rejecting.",
    input:"textarea", required:status==="rejected"?"Enter a reason for rejecting.":"",
    ok:status==="authorised"?"Authorise":"Reject", okClass:status==="authorised"?"approve":"reject"
  });
  if(note===false) return;   // Cancel: nothing happens
  const [,error]=await HR.call("submissions.decide",{id,status,note});
  if(error){ HR.error("Update failed: "+error.message); return; }
  if(typeof toast==="function") toast("Marked "+status);
  HR.buildSelfCert();
};

/* ============ Expense Claim (employee → line manager approves → finance authorises payment → paid) ============ */
HR.EXP_CATS=["Travel (public or non-private)","Mileage","Accommodation","Subsistence","Equipment","Other"];
HR.MILEAGE_RATE=0.35;
HR._expFiles=[]; HR._cc=null; HR._ccManage=false;
HR.EXP_STATUS={submitted:"Awaiting line manager",approved:"Approved – awaiting finance",authorised:"Approved – awaiting finance",payment_authorised:"Payment authorised",paid:"Paid",rejected:"Rejected"};
HR.expBadge=function(st){ return `<span class="hr-status exp-${DB.esc(st)}">${DB.esc(HR.EXP_STATUS[st]||st)}</span>`; };
HR.newExpItem=function(){ return {date:"",cat:"",desc:"",cc:"",miles:"",amount:"",receipt:""}; };
HR.expMonths=function(){
  const out=[], d=new Date(); d.setDate(1);
  for(let i=0;i<13;i++){ out.push(d.toLocaleString("en-GB",{month:"long"})+" "+d.getFullYear()); d.setMonth(d.getMonth()-1); }
  return out;
};
HR.loadCostCentres=async function(force){
  if(HR._cc && !force) return HR._cc;
  const [r]=await HR.call("costCentres.list");
  HR._cc=((r&&r.items)||[]); HR._ccManage=!!(r&&r.can_manage);
  return HR._cc;
};
async function showExpenses(){ hrShow("page-expenses","expenses"); await HR.buildExpenses(); }
HR.buildExpenses = async function(){
  if(HR._ccNext){ HR._ccNext=false; return HR.showCostCentres(); }
  const el=document.getElementById("page-expenses"); if(!el) return; if(HR.needCloud(el)) return;
  const {me,mgr}=HR.myRows();
  await HR.loadCostCentres();
  if(!HR._expItems){ HR._expItems=[HR.newExpItem()]; HR._expFiles=[null]; }
  const months=HR.expMonths();
  el.innerHTML=`<div class="sdi-doc">`
   +HR.hero("Service Desk Institute® · Confidential","Expense Claim Form","Reclaim business expenses. Car mileage is reimbursed at <strong>35p per mile</strong>. "+(mgr.email?"Your line manager approves the claim":"As you have no line manager, the CFO approves the claim")+", then the finance team authorises payment.","Owner","Paul M Rodrigues")
   +HR.docBlock("expense")
   +(HR._ccManage?`<div style="text-align:right;margin-bottom:8px;"><button class="hr-btn ghost" onclick="HR.showCostCentres()">⚙ Manage cost centres</button></div>`:"")
   +`<div class="hr-note">Fields marked <span class="req"></span> must be completed.</div>`
   +`<div class="sdi-form-sec"><div class="sfs-head"><span class="num">1</span> Claimant details</div><div class="sfs-body">
       <div class="hr-grid2"><div class="hr-field"><label class="req">Full name</label><input id="ex-name" value="${DB.esc(me.full_name||(DB.user&&DB.user.name)||"")}"></div>
       <div class="hr-field"><label class="req">Claim period / month</label><select id="ex-period"><option value="">Select month…</option>${months.map(m=>`<option ${HR._expPeriod===m?"selected":""}>${DB.esc(m)}</option>`).join("")}</select></div></div>
       <div class="hr-field"><label>${mgr.email?"Line manager (approves)":"Approved by (you have no line manager)"}</label><input value="${DB.esc(mgr.email?(mgr.full_name||mgr.email):(HR.cfoRow()?((HR.cfoRow().full_name||HR.cfoRow().email)+" (CFO)"):""))}" readonly ${HR.mgrAttrs}></div></div></div>
     <div class="sdi-form-sec"><div class="sfs-head"><span class="num">2</span> Expense items</div><div class="sfs-body">
       <div class="hr-note">Add one line per item. For car mileage, type the miles in the <b>Miles</b> box (the category changes to <b>Mileage</b>) and say what the journey was for — the amount is worked out at 35p per mile. Use <b>Travel (public or non-private)</b> for trains, buses, taxis, flights, parking and similar.</div>
       <div class="hist-wrap"><table class="exp-tbl"><thead><tr><th class="req">Date</th><th class="req">Category</th><th class="req">What it was for</th><th class="req">Cost centre</th><th>Miles</th><th class="req">Amount £</th><th class="req">Receipt attached?</th><th>Receipt file</th><th></th></tr></thead><tbody id="ex-rows"></tbody></table></div>
       <button class="hr-btn ghost" onclick="HR.addExpRow()">+ Add item</button>
       <div class="exp-total">Total amount claimed <b id="ex-total">£0.00</b></div></div></div>
     <div class="sdi-form-sec"><div class="sfs-head"><span class="num">3</span> Declaration</div><div class="sfs-body">
       <div class="sdi-decl">I certify that the expenses claimed were necessarily incurred by me wholly and exclusively for SDI business, that they comply with the Expenses policy, and that valid receipts or invoices are attached for each item marked as having one. Submitting false or fabricated claims is gross misconduct.</div>
       <div class="hr-field"><div class="opt-group" id="ex-decl-wrap"><label class="opt"><input type="checkbox" id="ex-decl"> <span>I agree with the declaration above <span class="req"></span></span></label></div></div>
       <div class="hr-field"><label class="req">Signed — type your full name</label><input id="ex-sign" placeholder="Your full name"></div>
       <div id="ex-err" class="hr-errbox"></div>
       <button class="hr-btn" id="ex-submit" onclick="HR.submitExpense()">Submit for approval</button></div></div>
   </div><div id="ex-lists"></div>`;
  document.getElementById("ex-period").onchange=function(){ HR._expPeriod=this.value; };
  HR.renderExpRows(); HR.calcExp(); HR.renderExpenseLists("ex-lists");
};
HR.addExpRow = function(){ HR._expItems.push(HR.newExpItem()); HR._expFiles.push(null); HR.renderExpRows(); };
HR.removeExpRow = function(i){ HR._expItems.splice(i,1); HR._expFiles.splice(i,1); if(!HR._expItems.length){ HR._expItems=[HR.newExpItem()]; HR._expFiles=[null]; } HR.renderExpRows(); HR.calcExp(); };
HR.setExp = function(i,k,v){
  const it=HR._expItems[i]; it[k]=v;
  if(k==="cat" && v!=="Mileage") it.miles="";
  if(k==="cat"||k==="receipt"){ HR.renderExpRows(); }
  HR.calcExp();
};
/* Miles can be typed on any line; doing so makes it a Mileage line (amount = miles × 35p). */
HR.setMiles = function(i,v){
  const it=HR._expItems[i]; it.miles=v;
  if(parseFloat(v)>0 && it.cat!=="Mileage"){
    it.cat="Mileage";
    const sel=document.getElementById("ex-cat-"+i); if(sel) sel.value="Mileage";
    const d=document.getElementById("ex-desc-"+i); if(d) d.placeholder="Journey from / to and purpose";
  }
  const a=document.getElementById("ex-amt-"+i);
  if(a && it.cat==="Mileage"){ a.readOnly=true; a.title="Miles × 35p"; a.value=(parseFloat(v)>0)?(parseFloat(v)*HR.MILEAGE_RATE).toFixed(2):""; }
  HR.calcExp();
};
HR.setExpFile = function(i,input){ HR._expFiles[i]=(input.files&&input.files[0])||null; };
HR.renderExpRows = function(){
  const tb=document.getElementById("ex-rows"); if(!tb) return;
  const ccNames=(HR._cc||[]).map(c=>c.name);
  tb.innerHTML=HR._expItems.map((it,i)=>{
    const mileage=it.cat==="Mileage";
    const ccOpts=[...ccNames]; if(it.cc && !ccOpts.includes(it.cc)) it.cc="";
    const f=HR._expFiles[i];
    return `<tr class="exp-row" data-i="${i}">
      <td style="min-width:120px;"><input type="date" id="ex-date-${i}" value="${DB.esc(it.date)}" onchange="HR.setExp(${i},'date',this.value)"></td>
      <td style="min-width:150px;"><select id="ex-cat-${i}" onchange="HR.setExp(${i},'cat',this.value)"><option value="">Select…</option>${HR.EXP_CATS.map(c=>`<option ${c===it.cat?"selected":""}>${DB.esc(c)}</option>`).join("")}</select></td>
      <td style="min-width:160px;"><input id="ex-desc-${i}" value="${DB.esc(it.desc)}" placeholder="${mileage?"Journey from / to and purpose":"What it was for"}" oninput="HR.setExp(${i},'desc',this.value)"></td>
      <td style="min-width:140px;"><select id="ex-cc-${i}" onchange="HR.setExp(${i},'cc',this.value)"><option value="">Select…</option>${ccOpts.map(c=>`<option ${c===it.cc?"selected":""}>${DB.esc(c)}</option>`).join("")}</select></td>
      <td style="width:80px;"><input type="number" min="0" step="0.1" id="ex-miles-${i}" value="${DB.esc(it.miles)}" placeholder="${mileage?"":"Car only"}" title="Car mileage: enter the miles and the line becomes a Mileage claim at 35p per mile" oninput="HR.setMiles(${i},this.value)"></td>
      <td style="width:95px;">${mileage?`<input id="ex-amt-${i}" value="${(parseFloat(it.miles)>0)?(parseFloat(it.miles)*HR.MILEAGE_RATE).toFixed(2):""}" readonly title="Miles × 35p">`:`<input type="number" min="0" step="0.01" id="ex-amt-${i}" value="${DB.esc(it.amount)}" oninput="HR.setExp(${i},'amount',this.value)">`}</td>
      <td style="width:90px;"><select id="ex-rec-${i}" onchange="HR.setExp(${i},'receipt',this.value)"><option value="">Select…</option><option ${it.receipt==="Yes"?"selected":""}>Yes</option><option ${it.receipt==="No"?"selected":""}>No</option></select></td>
      <td style="min-width:150px;">${it.receipt==="Yes"?`<input type="file" id="ex-file-${i}" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onchange="HR.setExpFile(${i},this)">${f?`<div class="hr-note" style="margin:2px 0 0;">Chosen: ${DB.esc(f.name)}</div>`:""}`:`<span class="hr-note">${it.receipt==="No"?"No receipt":"—"}</span>`}</td>
      <td><button class="hr-btn ghost" style="padding:4px 8px;" title="Remove this line" onclick="HR.removeExpRow(${i})">×</button></td></tr>`;
  }).join("");
};
HR.expItemAmount = function(it){ return it.cat==="Mileage" ? (parseFloat(it.miles)||0)*HR.MILEAGE_RATE : (parseFloat(it.amount)||0); };
HR.calcExp = function(){
  const tot=HR._expItems.reduce((s,it)=>s+Math.round(HR.expItemAmount(it)*100)/100,0);
  const t=document.getElementById("ex-total"); if(t) t.textContent=HR.money(tot);
  return tot;
};
HR.submitExpense = async function(){
  const g=id=>document.getElementById(id), v=HR.val;
  const checks=[
    {label:"Full name",ok:!!v("ex-name"),el:g("ex-name")},
    {label:"Claim period / month",ok:!!v("ex-period"),el:g("ex-period")}
  ];
  HR._expItems.forEach((it,i)=>{
    const n="Item "+(i+1)+": ";
    checks.push({label:n+"date",ok:!!it.date,el:g("ex-date-"+i)});
    checks.push({label:n+"category",ok:!!it.cat,el:g("ex-cat-"+i)});
    checks.push({label:n+(it.cat==="Mileage"?"what the mileage was for":"what it was for"),ok:!!(it.desc||"").trim(),el:g("ex-desc-"+i)});
    checks.push({label:n+"cost centre",ok:!!it.cc,el:g("ex-cc-"+i)});
    if(it.cat==="Mileage") checks.push({label:n+"miles",ok:parseFloat(it.miles)>0,el:g("ex-miles-"+i)});
    else if(it.cat) checks.push({label:n+"amount",ok:parseFloat(it.amount)>0,el:g("ex-amt-"+i)});
    checks.push({label:n+"receipt attached? (Yes or No)",ok:!!it.receipt,el:g("ex-rec-"+i)});
    if(it.receipt==="Yes") checks.push({label:n+"choose the receipt file (or change to No)",ok:!!HR._expFiles[i],el:g("ex-file-"+i)});
    const f=HR._expFiles[i];
    if(it.receipt==="Yes" && f){
      checks.push({label:n+"receipt must be a PDF, JPG or PNG",ok:/\.(pdf|jpe?g|png)$/i.test(f.name),el:g("ex-file-"+i)});
      checks.push({label:n+"receipt file is larger than 10 MB",ok:f.size<=10*1024*1024,el:g("ex-file-"+i)});
    }
  });
  checks.push({label:"Declaration tick box",ok:g("ex-decl").checked,el:g("ex-decl-wrap")});
  checks.push({label:"Declaration (type your full name)",ok:!!v("ex-sign"),el:g("ex-sign")});
  if(!HR.validate("ex-err",checks)) return;
  const items=HR._expItems.map(it=>({date:it.date,cat:it.cat,desc:(it.desc||"").trim(),cc:it.cc,miles:it.cat==="Mileage"?it.miles:"",amount:it.cat==="Mileage"?"":it.amount,receipt:it.receipt}));
  const data={name:v("ex-name"),period:v("ex-period"),items,declAgree:true,signed:v("ex-sign")};
  const btn=g("ex-submit"); if(btn){ btn.disabled=true; btn.textContent="Submitting…"; }
  const [res,error]=await HR.call("submissions.create",{type:"expense",data});
  if(error){ if(btn){ btn.disabled=false; btn.textContent="Submit for approval"; } HR.serverError("ex-err",error); return; }
  const failed=[];
  for(let i=0;i<HR._expFiles.length;i++){
    const f=HR._expFiles[i]; if(!f || HR._expItems[i].receipt!=="Yes") continue;
    try{ await HR.uploadFile(res.id,i,f); }catch(e){ failed.push("Item "+(i+1)+" ("+f.name+"): "+e.message); }
  }
  HR._expItems=null; HR._expFiles=[]; HR._expPeriod="";
  if(failed.length) await HR.error("Your claim was submitted, but these receipts did not upload:\n\n"+failed.join("\n")+"\n\nOpen the claim under “Your claims” and use “Add receipt” to try again.");
  else if(typeof toast==="function") toast("Expense claim submitted");
  HR.buildExpenses();
};
HR.uploadFile = async function(submissionId,itemIndex,file){
  const fd=new FormData(); fd.append("submission_id",submissionId); if(itemIndex!=null) fd.append("item",String(itemIndex)); fd.append("file",file);
  let res;
  try{ res=await fetch("upload.php",{method:"POST",credentials:"same-origin",headers:{"X-CSRF-Token":DB.csrf()},body:fd}); }
  catch(e){ throw new Error("Couldn't reach the server."); }
  let out={}; try{ out=await res.json(); }catch(e){}
  if(out && out.signed_out){ location.href="login.php"; throw new Error("Your session has ended."); }
  if(!res.ok||!out.ok) throw new Error((out&&out.error)||("Upload failed ("+res.status+")."));
  return out.data.file;
};

/* Lists on the expenses page: approvals, finance queues, your claims and the full history. */
HR._expFilter={who:"",status:""};
HR.renderExpenseLists = async function(mountId){
  const mount=document.getElementById(mountId); if(!mount) return;
  const [sl,err]=await HR.call("submissions.list",{type:"expense"});
  if(err){ mount.innerHTML=`<div class="hr-errbox show">Couldn't load claims: ${DB.esc(err.message)}</div>`; return; }
  const subs=(sl&&sl.items)||[], fin=!!(sl&&sl.is_finance);
  const notMine=s=>(s.employee_email||"").toLowerCase()!==DB.myEmail;
  const toApprove=subs.filter(s=>notMine(s) && s.status==="submitted" && HR.canApproveExpense(s.employee_email));
  const toAuthorise=fin?subs.filter(s=>notMine(s) && (s.status==="approved"||s.status==="authorised")):[];
  const toPay=fin?subs.filter(s=>notMine(s) && s.status==="payment_authorised"):[];
  const mine=subs.filter(s=>!notMine(s));
  const others=subs.filter(notMine);
  let html="";
  const block=(title,list,note)=>list.length?`<h3 style="margin-top:22px;">${title} (${list.length})</h3>${note?`<div class="hr-note">${note}</div>`:""}`+HR.expTable(list,true):"";
  html+=block("⚑ Awaiting your approval",toApprove,"Open a claim to review every line and receipt before approving or rejecting it.");
  html+=block("💷 Approved — awaiting payment authorisation",toAuthorise,"Approved by the line manager. Review and authorise payment, or reject.");
  html+=block("✅ Payment authorised — to be paid",toPay,"Mark each claim as paid once the payment has been made.");
  html+=`<h3 style="margin-top:22px;">Your claims</h3>`+(mine.length?HR.expTable(mine,false):`<div class="hr-note">None yet.</div>`);
  if(others.length){
    const people=[...new Set(others.map(s=>(s.employee_email||"").toLowerCase()))].sort((a,b)=>HR.name(a).localeCompare(HR.name(b)));
    const f=HR._expFilter;
    const shown=others.filter(s=>(!f.who||(s.employee_email||"").toLowerCase()===f.who)&&(!f.status||s.status===f.status||(f.status==="approved"&&s.status==="authorised")));
    html+=`<h3 style="margin-top:22px;">📚 Expense history (${others.length})</h3>`
      +`<div class="hr-note">Every claim you can see — for the people you manage (and the managers below you)${fin?", and for everyone as finance":""} — with who approved it, whether payment was authorised and whether it has been paid. Open any claim to review it in full.</div>`
      +`<div class="hr-filter"><select onchange="HR._expFilter.who=this.value;HR.renderExpenseLists('${mountId}')"><option value="">Everyone</option>${people.map(p=>`<option value="${DB.esc(p)}" ${f.who===p?"selected":""}>${DB.esc(HR.name(p))}</option>`).join("")}</select>`
      +`<select onchange="HR._expFilter.status=this.value;HR.renderExpenseLists('${mountId}')"><option value="">Any status</option>${["submitted","approved","payment_authorised","paid","rejected"].map(st=>`<option value="${st}" ${f.status===st?"selected":""}>${DB.esc(HR.EXP_STATUS[st])}</option>`).join("")}</select></div>`
      +(shown.length?HR.expTable(shown,true):`<div class="hr-note">No claims match.</div>`);
  }
  mount.innerHTML=html;
};
HR.expTable = function(list,showWho){
  const rows=list.map(s=>{
    const d=s.data||{}, m=s.manager_data||{};
    const lm=m.lm?`${m.lm.decision==="rejected"?"Rejected":"Approved"} by ${HR.name(m.lm.by)}<br><span class="hr-note">${DB.fmtDate(m.lm.at)}</span>`:(s.status==="authorised"?`Approved by ${HR.name(s.decided_by)}<br><span class="hr-note">${DB.fmtDate(s.decided_at)}</span>`:"—");
    const fn=m.finance?`${m.finance.decision==="rejected"?"Rejected":"Authorised"} by ${HR.name(m.finance.by)}<br><span class="hr-note">${DB.fmtDate(m.finance.at)}</span>`:"—";
    const paid=m.paid?`${DB.esc(DB.fmtDate(m.paid.on||m.paid.at))}`:"—";
    return `<tr>${showWho?`<td><b>${DB.esc(HR.name(s.employee_email))}</b></td>`:""}<td>${DB.esc(d.period||"—")}</td><td><b>${HR.money(d.total)}</b></td><td>${DB.esc(DB.fmtDate(s.submitted_at))}</td><td>${HR.expBadge(s.status)}</td><td style="font-size:11.5px;">${lm}</td><td style="font-size:11.5px;">${fn}</td><td>${paid}</td><td><button class="hr-btn ghost" style="padding:4px 10px;" onclick="HR.openExpense('${s.id}')">Review</button></td></tr>`;
  }).join("");
  return `<div class="hist-wrap"><table class="hist-tbl"><thead><tr>${showWho?"<th>Employee</th>":""}<th>Period</th><th>Total</th><th>Submitted</th><th>Status</th><th>Line manager</th><th>Finance</th><th>Paid</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`;
};

/* Full claim, with the right actions for whoever is looking at it. */
HR.openExpense = async function(id){
  const el=document.getElementById("page-expenses"); if(!el) return;
  const [sg,err]=await HR.call("submissions.get",{id}); const s=(sg&&sg.item)||null;
  if(!s){ HR.error(err?err.message:"That claim was not found."); return; }
  const d=s.data||{}, m=s.manager_data||{}, files=s.files||[];
  const emp=(s.employee_email||"").toLowerCase(), mine=emp===DB.myEmail;
  const isLM=HR.iAmLineMgrOf(emp);
  const fin=HR.amFinance();
  const fileLinks=i=>files.filter(f=>f.item_index===i).map(f=>`<a href="file.php?id=${encodeURIComponent(f.id)}" target="_blank" rel="noopener">📎 ${DB.esc(f.name)}</a>`).join("<br>");
  const items=(d.items||[]).map((it,i)=>`<tr><td>${DB.esc(it.date||"")}</td><td>${DB.esc(it.cat||"")}</td><td>${DB.esc(it.desc||"")}</td><td>${DB.esc(it.cc||"")}</td><td>${it.miles?DB.esc(String(it.miles)):"—"}</td><td style="text-align:right;">${HR.money(it.amount)}</td><td>${DB.esc(it.receipt||"—")}</td><td style="font-size:11.5px;">${fileLinks(i)||(it.receipt==="Yes"?`<span style="color:#b91c1c;">Not uploaded</span>`:"")}</td></tr>`).join("");
  const legacy=(d.miles>0)?`<tr><td colspan="4">Mileage (older claim format)</td><td>${DB.esc(String(d.miles))}</td><td style="text-align:right;">${HR.money(d.mileageAmt)}</td><td colspan="2"></td></tr>`:"";
  const loose=files.filter(f=>f.item_index==null).map(f=>`<a href="file.php?id=${encodeURIComponent(f.id)}" target="_blank" rel="noopener">📎 ${DB.esc(f.name)}</a>`).join(" · ");
  let action="";
  const st=s.status==="authorised"?"approved":s.status;
  const acts=Array.isArray(s.actions)?s.actions:[];   // buttons decided by the server
  if(acts.includes("approve")){
    action=HR.expActionBox(isLM?"Line manager approval":"CFO approval","Approve this claim to send it to the finance team, or reject it with a reason."+(isLM?"":" You approve it as CFO because "+DB.esc(HR.name(emp))+" has no line manager."),[["approve","✓ Approve","approve"],["reject","✗ Reject","reject"]],id);
  } else if(acts.includes("authorise_payment")){
    action=HR.expActionBox("Finance — authorise payment","Check the claim and receipts, then authorise payment or reject it with a reason.",[["authorise_payment","✓ Authorise payment","approve"],["reject","✗ Reject","reject"]],id);
  } else if(acts.includes("mark_paid")){
    action=HR.expActionBox("Finance — record payment","Enter the date the payment was made.",[["mark_paid","✓ Mark as paid","approve"]],id,true);
  } else if(st==="submitted"||st==="approved"||st==="payment_authorised"){
    // No step for this person: say who the claim is waiting for, so nobody is left wondering where the buttons are.
    const finNames=(DB.org||[]).filter(x=>x.is_finance).map(x=>x.full_name||x.email);
    const finTxt=finNames.length?DB.esc(finNames.join(", ")):"nobody yet. An admin needs to tick <b>Finance team</b> for someone in Manage Team";
    const mgrRow=HR.orgRow(HR.orgRow(emp)?.manager_email||""), cfo=HR.cfoRow();
    const who=st==="submitted"
      ? "Waiting for "+DB.esc(mgrRow?(mgrRow.full_name||mgrRow.email):(cfo?((cfo.full_name||cfo.email)+" (CFO)"):"the line manager"))+" to approve it."
      : (st==="approved"?"Approved. Waiting for the finance team to authorise payment.":"Payment authorised. Waiting for the finance team to record the payment.")+" Finance team (ticked in Manage Team): "+finTxt+"."
        +(fin&&mine?" You cannot authorise your own claim, so another member of the finance team must do it.":"");
    action=`<div class="hr-pending">⏳ ${who}</div>`;
  }
  if(mine && s.status==="submitted"){
    action+=`<div class="sdi-form-sec"><div class="sfs-head"><span class="num">+</span> Add a receipt</div><div class="sfs-body">
      <div class="hr-grid2"><div class="hr-field"><label>Which line is it for?</label><select id="exa-item">${(d.items||[]).map((it,i)=>`<option value="${i}">Item ${i+1}: ${DB.esc(it.desc||it.cat||"")}</option>`).join("")}<option value="">The whole claim</option></select></div>
      <div class="hr-field"><label>File (PDF, JPG or PNG, up to 10 MB)</label><input type="file" id="exa-file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"></div></div>
      <div id="exa-err" class="hr-errbox"></div><button class="hr-btn" onclick="HR.addReceipt('${s.id}')">Upload receipt</button></div></div>`;
  }
  el.innerHTML=`<div class="sdi-doc"><div style="margin-bottom:12px;"><button class="hr-btn ghost" onclick="HR.buildExpenses()">← Back to expenses</button></div>`
    +HR.hero("Service Desk Institute® · Expense Claim","Expense claim — "+(d.period||""),"Claimed by "+DB.esc(HR.name(emp))+" · submitted "+DB.esc(DB.fmtDate(s.submitted_at)),"Total",HR.money(d.total))
    +`<div style="margin-bottom:10px;">Status: ${HR.expBadge(s.status)}</div>`
    +`<div class="sdi-form-sec"><div class="sfs-head"><span class="num">1</span> Claimant</div><div class="sfs-body"><div class="hr-grid2">${HR.ro("Full name",d.name)}${HR.ro("Claim period / month",d.period)}</div></div></div>`
    +`<div class="sdi-form-sec"><div class="sfs-head"><span class="num">2</span> Expense items</div><div class="sfs-body"><div class="hist-wrap"><table class="hist-tbl"><thead><tr><th>Date</th><th>Category</th><th>What it was for</th><th>Cost centre</th><th>Miles</th><th>Amount</th><th>Receipt?</th><th>File</th></tr></thead><tbody>${items}${legacy}</tbody></table></div>`
    +`<div class="exp-total">Total amount claimed <b>${HR.money(d.total)}</b></div>${loose?`<div class="hr-note">Other attachments: ${loose}</div>`:""}</div></div>`
    +`<div class="sdi-form-sec"><div class="sfs-head"><span class="num">3</span> Declaration</div><div class="sfs-body">${HR.ro("Signed",(d.signed||"")+(d.signDate?(" · "+d.signDate):""))}</div></div>`
    +HR.trailHtml(m)+action+`</div>`;
  try{ window.scrollTo(0,0); }catch(e){}
};
HR.expActionBox = function(title,intro,buttons,id,paidDate){
  return `<div class="sdi-form-sec"><div class="sfs-head"><span class="num">✓</span> ${DB.esc(title)}</div><div class="sfs-body">
    <div class="hr-note">${DB.esc(intro)}</div>
    ${paidDate?`<div class="hr-field"><label class="req">Date paid</label><input type="date" id="exa-paid" value="${HR.today()}"></div>`:""}
    <div class="hr-field"><label>Comment${buttons.some(b=>b[0]==="reject")?" (required if rejecting)":" (optional)"}</label><textarea id="exa-note" rows="2"></textarea></div>
    <div id="exa-err" class="hr-errbox"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">${buttons.map(b=>`<button class="hr-btn ${b[2]}" onclick="HR.expenseStep('${id}','${b[0]}')">${b[1]}</button>`).join("")}<button class="hr-btn ghost" onclick="HR.buildExpenses()">Cancel</button></div></div></div>`;
};
HR.expenseStep = async function(id,step){
  const note=HR.val("exa-note");
  const checks=[];
  if(step==="reject") checks.push({label:"A comment explaining why the claim is rejected",ok:!!note,el:document.getElementById("exa-note")});
  if(step==="mark_paid") checks.push({label:"Date paid",ok:!!HR.val("exa-paid"),el:document.getElementById("exa-paid")});
  if(!HR.validate("exa-err",checks)) return;
  const params={id,step,note}; if(step==="mark_paid") params.paid_on=HR.val("exa-paid");
  const [res,error]=await HR.call("submissions.expenseAction",params);
  if(error){ HR.serverError("exa-err",error); return; }
  if(typeof toast==="function") toast("Claim: "+(HR.EXP_STATUS[res.status]||res.status));
  HR.openExpense(id);
};
HR.addReceipt = async function(id){
  const fi=document.getElementById("exa-file"), f=fi&&fi.files&&fi.files[0];
  if(!HR.validate("exa-err",[{label:"Choose a file to upload",ok:!!f,el:fi}])) return;
  const item=HR.val("exa-item");
  try{ await HR.uploadFile(id,item===""?null:parseInt(item,10),f); }catch(e){ HR.serverError("exa-err",e); return; }
  if(typeof toast==="function") toast("Receipt uploaded"); HR.openExpense(id);
};

/* Cost Centres menu item (finance team and CEO): open the expenses page, then the cost centre list. */
HR.openCostCentres = async function(){
  if(typeof showExpenses==="function"){ HR._ccNext=true; showExpenses(); }
  else HR.showCostCentres();
};
/* Finance team and CEO: manage the cost centre list. */
HR.showCostCentres = async function(){
  const el=document.getElementById("page-expenses"); if(!el) return;
  await HR.loadCostCentres(true);
  el.innerHTML=`<div class="sdi-doc"><div style="margin-bottom:12px;"><button class="hr-btn ghost" onclick="HR.buildExpenses()">← Back to expenses</button></div>`
    +HR.hero("Service Desk Institute® · Finance","Cost centres","The list offered on every expense claim. Renaming or deleting a cost centre does not change claims already submitted.","","")
    +`<div class="sdi-form-sec"><div class="sfs-head"><span class="num">1</span> Current cost centres</div><div class="sfs-body">`
    +((HR._cc||[]).map(c=>`<div class="cc-row"><input id="cc-${c.id}" value="${DB.esc(c.name)}" maxlength="100"><button class="hr-btn" onclick="HR.saveCostCentre(${c.id})">Save</button><button class="hr-btn reject" onclick="HR.removeCostCentre(${c.id})">Delete</button></div>`).join("")||`<div class="hr-note">No cost centres yet.</div>`)
    +`</div></div><div class="sdi-form-sec"><div class="sfs-head"><span class="num">2</span> Add a cost centre</div><div class="sfs-body"><div class="cc-row"><input id="cc-new" placeholder="Name" maxlength="100"><button class="hr-btn" onclick="HR.saveCostCentre(null)">+ Add</button></div><div id="cc-err" class="hr-errbox"></div></div></div></div>`;
};
HR.saveCostCentre = async function(id){
  const name=HR.val(id==null?"cc-new":"cc-"+id);
  if(!HR.validate("cc-err",[{label:"Enter a name for the cost centre",ok:!!name,el:document.getElementById(id==null?"cc-new":"cc-"+id)}])) return;
  const p={name}; if(id!=null) p.id=String(id);
  const [,error]=await HR.call("costCentres.save",p);
  if(error){ HR.serverError("cc-err",error); return; }
  if(typeof toast==="function") toast("Cost centres updated"); HR.showCostCentres();
};
HR.removeCostCentre = async function(id){
  const c=(HR._cc||[]).find(x=>x.id===id);
  if(!(await HR.modal({title:"Delete cost centre",body:"Delete “"+(c?c.name:"")+"”? It will no longer be offered on new claims. Past claims keep it.",ok:"Delete",okClass:"reject"}))) return;
  const [,error]=await HR.call("costCentres.remove",{id:String(id)});
  if(error){ HR.serverError("cc-err",error); return; }
  if(typeof toast==="function") toast("Cost centre deleted"); HR.showCostCentres();
};

/* ============ Flexible Working Request (type flex_work) ============ */
HR.FW_CHANGES=["Reduced hours","Compressed hours","Different start / finish times","Different working days","Change of location","Job share","Other"];
HR.FW_REASONS=["Burden of additional costs","Detrimental effect on meeting customer demand","Inability to reorganise work among existing staff","Inability to recruit additional staff","Detrimental impact on quality","Detrimental impact on performance","Insufficient work during proposed periods","Planned structural changes"];
async function showFlexWork(){ hrShow("page-flexwork","flexwork"); await HR.buildFlexWork(); }
HR.buildFlexWork = async function(){
  const el=document.getElementById("page-flexwork"); if(!el) return; if(HR.needCloud(el)) return;
  const {me,mgr}=HR.myRows();
  el.innerHTML=`<div class="sdi-doc">`
   +HR.hero("Service Desk Institute® · Flexible Working · Statutory Request","Flexible Working Request","A statutory request to change how, when or where you work — a day-one right. Routes to "+DB.esc(mgr.full_name||"your line manager")+" for a decision.","Owner","Paul M Rodrigues")
   +HR.docBlock("flex_work")+HR.noMgrNote(mgr)
   +`<div class="hr-note">Fields marked <span class="req"></span> must be completed.</div>`
   +`<div class="sdi-form-sec"><div class="sfs-head"><span class="num">1</span> Your details</div><div class="sfs-body">
     <div class="hr-grid2"><div class="hr-field"><label class="req">Full name</label><input id="fw-name" value="${DB.esc(me.full_name||(DB.user&&DB.user.name)||"")}"></div><div class="hr-field"><label class="req">Job title</label><input id="fw-jobtitle" value="${DB.esc(me.job_title||"")}"></div></div>
     <div class="hr-grid2"><div class="hr-field"><label class="req">Department</label><input id="fw-dept" value="${DB.esc(me.department||"")}"></div><div class="hr-field"><label>Line manager</label><input id="fw-mgr" value="${DB.esc(mgr.full_name||"")}" readonly ${HR.mgrAttrs}></div></div>
     ${(!me.job_title||!me.department)?`<div class="hr-field-hint">Job title and department fill in automatically once an admin adds them to your details in Manage Team.</div>`:""}
     <div class="hr-field"><label class="req">Date of this request</label><input type="date" id="fw-reqdate" value="${HR.today()}"></div></div></div>
   <div class="sdi-form-sec"><div class="sfs-head"><span class="num">2</span> Your current working pattern</div><div class="sfs-body">
     <div class="hr-field"><label class="req">Describe your current days, hours and place of work</label><textarea id="fw-current" rows="2" placeholder="e.g. Mon–Fri, 9:00–17:30, office-based in…"></textarea></div></div></div>
   <div class="sdi-form-sec"><div class="sfs-head"><span class="num">3</span> The change you are requesting</div><div class="sfs-body">
     <div class="hr-field"><label class="req">Type of change (tick all that apply)</label><div class="opt-group" id="fw-chg-wrap">${HR.opts("fw-chg",HR.FW_CHANGES,"checkbox",[])}</div></div>
     <div class="hr-field"><label class="req">Describe the new working pattern you would like</label><textarea id="fw-newpattern" rows="2" placeholder="Set out the exact days, hours and location you are proposing…"></textarea></div>
     <div class="hr-field"><label class="req">Date you would like the change to take effect</label><input type="date" id="fw-effective"></div>
     <div class="hr-field"><label class="req">Is this a permanent or temporary change?</label><div class="opt-group" id="fw-dur-wrap">${HR.opts("fw-dur",["Permanent","Temporary"],"radio","",`onchange="HR.fwToggle()"`)}</div></div>
     <div class="hr-field" id="fw-end-row" style="display:none;"><label class="req">End date of the temporary change</label><input type="date" id="fw-enddate"></div></div></div>
   <div class="sdi-form-sec"><div class="sfs-head"><span class="num">4</span> Statutory statement &amp; previous requests</div><div class="sfs-body">
     <div class="hr-field"><div class="opt-group" id="fw-stat-wrap"><label class="opt"><input type="checkbox" id="fw-statutory"> <span>I confirm that this is a statutory request for flexible working. <span class="req"></span></span></label></div></div>
     <div class="hr-field"><label class="req">Have you made a flexible working request in the last 12 months?</label><div class="opt-group" id="fw-prev-wrap">${HR.opts("fw-prev",["No","Yes"],"radio","",`onchange="HR.fwToggle()"`)}</div></div>
     <div class="hr-field" id="fw-prev-row" style="display:none;"><label class="req">Date of that request</label><input type="date" id="fw-prevdate"><div class="hr-field-hint">So we know which earlier request you mean.</div></div></div></div>
   <div class="sdi-form-sec"><div class="sfs-head"><span class="num">5</span> Effect on the business</div><div class="sfs-body">
     <div class="hr-field"><label>What effect, if any, would this change have on SDI — and how could that be dealt with? (optional)</label><textarea id="fw-effect" rows="2" placeholder="e.g. impact on cover, meetings, customers — and your suggestions…"></textarea></div></div></div>
   <div class="sdi-form-sec"><div class="sfs-head"><span class="num">6</span> Declaration</div><div class="sfs-body">
     <div class="sdi-decl">The information I have given on this form is correct and complete. I understand that if my request is approved the change may first be made on a trial or fixed-term basis, and that a permanent change to my contract will only be made after a formal review and written agreement from both parties.</div>
     <div class="hr-field"><label class="req">Signed — type your full name</label><input id="fw-sign" placeholder="Your full name"></div>
     <div id="fw-err" class="hr-errbox"></div>
     <button class="hr-btn" onclick="HR.submitFlexWork()">${HR.submitLabel(mgr)}</button></div></div>
   </div><div id="fw-lists"></div>`;
  HR.renderSubs("flex_work","fw-lists");
};
HR.fwToggle = function(){
  const tmp=HR.radio("fw-dur")==="Temporary", prev=HR.radio("fw-prev")==="Yes";
  const e=document.getElementById("fw-end-row"); if(e) e.style.display=tmp?"":"none";
  const p=document.getElementById("fw-prev-row"); if(p) p.style.display=prev?"":"none";
};
HR.submitFlexWork = async function(){
  const g=id=>document.getElementById(id), v=HR.val;
  const changeTypes=[...document.querySelectorAll('input[name="fw-chg"]:checked')].map(c=>c.value);
  const dur=HR.radio("fw-dur"), prev=HR.radio("fw-prev");
  const checks=[
    {label:"Full name",ok:!!v("fw-name"),el:g("fw-name")},
    {label:"Job title",ok:!!v("fw-jobtitle"),el:g("fw-jobtitle")},
    {label:"Department",ok:!!v("fw-dept"),el:g("fw-dept")},
    {label:"Date of this request",ok:!!v("fw-reqdate"),el:g("fw-reqdate")},
    {label:"Current working pattern",ok:!!v("fw-current"),el:g("fw-current")},
    {label:"Type of change",ok:changeTypes.length>0,el:g("fw-chg-wrap")},
    {label:"New working pattern",ok:!!v("fw-newpattern"),el:g("fw-newpattern")},
    {label:"Date you would like the change to take effect",ok:!!v("fw-effective"),el:g("fw-effective")},
    {label:"Permanent or temporary",ok:!!dur,el:g("fw-dur-wrap")}
  ];
  if(dur==="Temporary"){
    checks.push({label:"End date of the temporary change",ok:!!v("fw-enddate"),el:g("fw-enddate")});
    if(v("fw-enddate")&&v("fw-effective")) checks.push({label:"The end date must be after the date the change takes effect",ok:v("fw-enddate")>v("fw-effective"),el:g("fw-enddate")});
  }
  checks.push({label:"Statutory request confirmation",ok:g("fw-statutory").checked,el:g("fw-stat-wrap")});
  checks.push({label:"Previous request in the last 12 months (Yes or No)",ok:!!prev,el:g("fw-prev-wrap")});
  if(prev==="Yes") checks.push({label:"Date of the previous request",ok:!!v("fw-prevdate"),el:g("fw-prevdate")});
  checks.push({label:"Declaration (type your full name)",ok:!!v("fw-sign"),el:g("fw-sign")});
  if(!HR.validate("fw-err",checks)) return;
  const data={ name:v("fw-name"), jobTitle:v("fw-jobtitle"), dept:v("fw-dept"), mgr:v("fw-mgr"), reqDate:v("fw-reqdate"), currentPattern:v("fw-current"), changeTypes, newPattern:v("fw-newpattern"), effectiveDate:v("fw-effective"), duration:dur, endDate:dur==="Temporary"?v("fw-enddate"):"", statutory:g("fw-statutory").checked, prevRequest:prev, prevDate:prev==="Yes"?v("fw-prevdate"):"", effect:v("fw-effect"), signed:v("fw-sign") };
  const [,error]=await HR.call("submissions.create",{type:"flex_work",data});
  if(error){ HR.serverError("fw-err",error); return; }
  if(typeof toast==="function") toast("Flexible working request submitted"); HR.buildFlexWork();
};

/* ============ Home Working DSE Self-Assessment (type dse) ============ */
HR.DSE_GROUPS=[
  {title:"Display screen",items:["The characters on screen are clear and easy to read","Text size and screen brightness/contrast are comfortable","The screen tilts, and is about an arm's length away","The top of the screen is roughly at eye level","The screen is free from glare and distracting reflections"]},
  {title:"Keyboard & mouse",items:["The keyboard is separate from the screen and can be positioned comfortably","There is space to rest your hands/wrists in front of the keyboard","The mouse (or other pointer) is close and works smoothly","Your wrists are straight and relaxed when typing"]},
  {title:"Laptop & devices",items:["If a laptop is your main device, you use it with a separate keyboard and mouse","If a laptop is your main device, it is raised on a stand/riser or you use a separate monitor so the top of the screen is near eye level","You have the equipment you need for a comfortable setup, or know how to request it"]},
  {title:"Chair, desk & posture",items:["Your chair is stable and its height can be adjusted","The chair back supports your lower back","Your feet rest flat on the floor (or on a footrest)","There is enough space on the desk for your equipment and documents","You can sit with relaxed shoulders and forearms roughly horizontal"]},
  {title:"Your environment",items:["Lighting is adequate for your tasks","Temperature and ventilation are comfortable","Noise levels let you concentrate","There is enough room to change position and vary movement","Cables and equipment are tidy and free from trip hazards"]},
  {title:"Electrical & equipment safety",items:["Sockets are not overloaded and extension leads are not daisy-chained together","Cables, plugs and chargers are in good condition and free from visible damage","Equipment is positioned so it will not overheat and cables are kept clear of walkways"]},
  {title:"Working routine & eyes",items:["You take regular short breaks or change activity away from the screen","You can rest and refocus your eyes regularly","You know how to raise a health, safety or workstation concern"]},
  {title:"Workspace & wellbeing",items:["You have a suitable, dedicated space to work in","You can stay in regular contact with your team and do not feel isolated","You are able to switch off at the end of the day and keep a healthy work-life boundary"]}
];
async function showDse(){ hrShow("page-dse","dse"); await HR.buildDse(); }
HR.buildDse = async function(){
  const el=document.getElementById("page-dse"); if(!el) return; if(HR.needCloud(el)) return;
  const {me,mgr}=HR.myRows();
  HR._dseFlat=[]; let n=0; let groupsHtml="";
  HR.DSE_GROUPS.forEach((grp,gi)=>{
    const rows=grp.items.map(q=>{
      const i=n++; HR._dseFlat.push({group:grp.title,q});
      return `<tr><td style="padding:6px 4px;font-size:12px;">${DB.esc(q)} <span class="req"></span></td>
        <td style="padding:6px 8px;white-space:nowrap;"><div class="opt-group" id="dse-w${i}" style="flex-wrap:nowrap;margin:0;">${HR.opts("dse-q"+i,["Yes","No"],"radio","")}</div></td>
        <td style="padding:6px 4px;"><input id="dse-n${i}" placeholder="Note (optional)" style="width:100%;border:1px solid var(--border);border-radius:5px;padding:5px 6px;font-size:11.5px;box-sizing:border-box;"></td></tr>`;
    }).join("");
    groupsHtml+=`<div class="sdi-form-sec"><div class="sfs-head"><span class="num">${gi+2}</span> ${DB.esc(grp.title)}</div><div class="sfs-body"><table style="width:100%;border-collapse:collapse;"><tbody>${rows}</tbody></table></div></div>`;
  });
  const nIssues=HR.DSE_GROUPS.length+2, nDecl=nIssues+1;
  el.innerHTML=`<div class="sdi-doc">`
   +HR.hero("Service Desk Institute® · Health &amp; Safety · Home Working","DSE Workstation Self-Assessment","A quick self-check of your home workstation. Answer each item Yes (fine) or No (needs attention). Routes to "+DB.esc(mgr.full_name||"your line manager")+".","Owner","Paul M Rodrigues")
   +HR.docBlock("dse")+HR.noMgrNote(mgr)
   +`<div class="hr-note">All fields marked <span class="req"></span> must be completed. The note next to each question is optional.</div>`
   +`<div class="sdi-form-sec"><div class="sfs-head"><span class="num">1</span> Your details</div><div class="sfs-body">
     <div class="hr-grid2"><div class="hr-field"><label class="req">Full name</label><input id="dse-name" value="${DB.esc(me.full_name||(DB.user&&DB.user.name)||"")}"></div><div class="hr-field"><label class="req">Department</label><input id="dse-dept" value="${DB.esc(me.department||"")}"></div></div>
     <div class="hr-grid2"><div class="hr-field"><label>Line manager</label><input id="dse-mgr" value="${DB.esc(mgr.full_name||"")}" readonly ${HR.mgrAttrs}></div><div class="hr-field"><label class="req">Where you work (room / setup)</label><input id="dse-where" placeholder="e.g. home office, spare room desk"></div></div>
     <div class="hr-field"><label class="req">Date of assessment</label><input type="date" id="dse-date" value="${HR.today()}"></div></div></div>`
   +groupsHtml
   +`<div class="sdi-form-sec"><div class="sfs-head"><span class="num">${nIssues}</span> Issues &amp; support</div><div class="sfs-body">
     <div class="hr-field"><label class="req">Anything you marked “No”, or any discomfort/concern you cannot resolve yourself</label><textarea id="dse-issues" rows="2" placeholder="Describe anything that needs attention, or write “None”."></textarea></div>
     <div class="hr-grid2"><div class="hr-field"><label class="req">Need equipment or support to fix an issue?</label><select id="dse-support"><option value="">Select…</option><option>No</option><option>Yes</option></select></div><div class="hr-field"><label class="req">Would you like an eyesight test?</label><select id="dse-eye"><option value="">Select…</option><option>No</option><option>Yes</option></select></div></div></div></div>
   <div class="sdi-form-sec"><div class="sfs-head"><span class="num">${nDecl}</span> Declaration</div><div class="sfs-body">
     <div class="sdi-decl">I confirm that I have carried out this assessment of my own home workstation, that the answers above are accurate, and that I will take reasonable care of my own health and safety and cooperate with any follow-up. I understand I should raise any concerns I cannot resolve myself promptly.</div>
     <div class="hr-field"><label class="req">Signed — type your full name</label><input id="dse-sign" placeholder="Your full name"></div>
     <div id="dse-err" class="hr-errbox"></div>
     <button class="hr-btn" onclick="HR.submitDse()">${HR.submitLabel(mgr)}</button></div></div>
   </div><div id="dse-lists"></div>`;
  HR.renderSubs("dse","dse-lists");
};
HR.submitDse = async function(){
  const g=id=>document.getElementById(id), v=HR.val;
  const answers=(HR._dseFlat||[]).map((it,i)=>({group:it.group,q:it.q,ans:HR.radio("dse-q"+i),note:v("dse-n"+i)}));
  const unanswered=answers.map((a,i)=>a.ans?null:i).filter(i=>i!==null);
  const checks=[
    {label:"Full name",ok:!!v("dse-name"),el:g("dse-name")},
    {label:"Department",ok:!!v("dse-dept"),el:g("dse-dept")},
    {label:"Where you work",ok:!!v("dse-where"),el:g("dse-where")},
    {label:"Date of assessment",ok:!!v("dse-date"),el:g("dse-date")},
    {label:"Answer Yes or No to every question ("+unanswered.length+" not answered)",ok:!unanswered.length,el:unanswered.map(i=>g("dse-w"+i))},
    {label:"Issues & support (write “None” if nothing needs attention)",ok:!!v("dse-issues"),el:g("dse-issues")},
    {label:"Need equipment or support",ok:!!v("dse-support"),el:g("dse-support")},
    {label:"Eyesight test",ok:!!v("dse-eye"),el:g("dse-eye")},
    {label:"Declaration (type your full name)",ok:!!v("dse-sign"),el:g("dse-sign")}
  ];
  if(!HR.validate("dse-err",checks)) return;
  const data={ name:v("dse-name"), dept:v("dse-dept"), mgr:v("dse-mgr"), where:v("dse-where"), date:v("dse-date"), answers, issues:v("dse-issues"), needSupport:v("dse-support"), eyeTest:v("dse-eye"), signed:v("dse-sign") };
  const [,error]=await HR.call("submissions.create",{type:"dse",data});
  if(error){ HR.serverError("dse-err",error); return; }
  if(typeof toast==="function") toast("DSE self-assessment submitted"); HR.buildDse();
};

/* ============ Detail view (shared by flex_work + dse) ============ */
HR.ro = function(label,val){ return `<div class="hr-field"><label>${DB.esc(label)}</label><div style="font-size:12.5px;white-space:pre-wrap;">${DB.esc((val==null||val==="")?"—":String(val))}</div></div>`; };
HR.openSubmission = async function(id){
  const [sg,err]=await HR.call("submissions.get",{id}); const s=(sg&&sg.item)||null;
  if(!s){ HR.error(err?err.message:"That form was not found."); return; }
  const type=s.type, pageId=type==="flex_work"?"page-flexwork":"page-dse";
  const el=document.getElementById(pageId); if(!el) return;
  const d=s.data||{};
  const emp=(s.employee_email||"").toLowerCase();
  const canManage=emp!==DB.myEmail && (HR.iAmLineMgrOf(emp)||(DB.isAdmin&&!HR.orgRow(emp)?.manager_email)) && s.status==="submitted";
  const back=`<button class="hr-btn ghost" onclick="${type==="flex_work"?"HR.buildFlexWork()":"HR.buildDse()"}">← Back</button>`;
  const empView = type==="flex_work" ? HR.fwEmpView(d) : HR.dseEmpView(d);
  const mgrSec = type==="flex_work" ? HR.fwMgrSection(s,canManage) : HR.dseMgrSection(s,canManage);
  el.innerHTML=`<div class="sdi-doc"><div style="margin-bottom:12px;">${back}</div>`
    +HR.hero("Service Desk Institute® · "+(type==="flex_work"?"Flexible Working":"DSE Self-Assessment"),(type==="flex_work"?"Flexible Working Request":"DSE Self-Assessment"),"Submitted by "+DB.esc(HR.name(emp))+" on "+DB.esc(DB.fmtDate(s.submitted_at))+" · status: "+DB.esc(s.status),"Reference",String(s.id).slice(0,8))
    +empView+mgrSec+HR.trailHtml(s.manager_data)+`</div>`;
  try{ window.scrollTo(0,0); }catch(e){}
};
HR.fwEmpView = function(d){
  return `<div class="sdi-form-sec"><div class="sfs-head"><span class="num">1</span> Employee request</div><div class="sfs-body">`
    +`<div class="hr-grid2">${HR.ro("Full name",d.name)}${HR.ro("Job title",d.jobTitle)}</div>`
    +`<div class="hr-grid2">${HR.ro("Department",d.dept)}${HR.ro("Line manager",d.mgr)}</div>`
    +HR.ro("Date of request",d.reqDate)
    +HR.ro("Current working pattern",d.currentPattern)
    +HR.ro("Type of change",(d.changeTypes||[]).join(", "))
    +HR.ro("Proposed new pattern",d.newPattern)
    +`<div class="hr-grid2">${HR.ro("Requested effective date",d.effectiveDate)}${HR.ro("Permanent or temporary",d.duration?(d.duration+(d.endDate?(" — ends "+d.endDate):"")):"")}</div>`
    +HR.ro("Statutory request confirmed",d.statutory?"Yes":"No")
    +HR.ro("Previous request in last 12 months",(d.prevRequest||"")+(d.prevDate?(" ("+d.prevDate+")"):""))
    +HR.ro("Effect on the business",d.effect)
    +HR.ro("Signed",(d.signed||"")+(d.signDate?(" · "+d.signDate):""))
    +`</div></div>`;
};
HR.dseEmpView = function(d){
  const rows=(d.answers||[]).map(a=>`<tr><td style="padding:5px 4px;font-size:11.5px;">${DB.esc(a.q)}</td><td style="padding:5px 8px;font-weight:700;color:${a.ans==="No"?"var(--red)":"var(--navy)"};">${DB.esc(a.ans||"—")}</td><td style="padding:5px 4px;font-size:11.5px;color:var(--muted);">${DB.esc(a.note||"")}</td></tr>`).join("");
  return `<div class="sdi-form-sec"><div class="sfs-head"><span class="num">1</span> Employee assessment</div><div class="sfs-body">`
    +`<div class="hr-grid2">${HR.ro("Full name",d.name)}${HR.ro("Department",d.dept)}</div>`
    +`<div class="hr-grid2">${HR.ro("Line manager",d.mgr)}${HR.ro("Where they work",d.where)}</div>`
    +HR.ro("Date of assessment",d.date)
    +`<table style="width:100%;border-collapse:collapse;margin-top:8px;"><thead><tr><th style="text-align:left;font-size:9.5px;text-transform:uppercase;color:var(--muted);padding:4px;">Item</th><th style="text-align:left;font-size:9.5px;text-transform:uppercase;color:var(--muted);padding:4px;">Answer</th><th style="text-align:left;font-size:9.5px;text-transform:uppercase;color:var(--muted);padding:4px;">Note</th></tr></thead><tbody>${rows}</tbody></table>`
    +`<div style="margin-top:10px;">${HR.ro("Issues / discomfort noted",d.issues)}</div>`
    +`<div class="hr-grid2">${HR.ro("Needs equipment/support",d.needSupport)}${HR.ro("Eyesight test requested",d.eyeTest)}</div>`
    +HR.ro("Signed",(d.signed||"")+(d.signDate?(" · "+d.signDate):""))
    +`</div></div>`;
};
HR.fwMgrSection = function(s,canManage){
  const m=s.manager_data||{};
  const ocLbl={approved:"Approved",trial:"Approved on trial",declined:"Declined"};
  if(!canManage){
    if(s.status==="recorded") return HR.recordedNote();
    if(!m.outcome) return `<div class="hr-note" style="margin-top:12px;">Awaiting the line manager's decision.</div>`;
    return `<div class="sdi-form-sec"><div class="sfs-head"><span class="num">7</span> Decision (line manager)</div><div class="sfs-body">`
      +HR.ro("Outcome",ocLbl[m.outcome]||m.outcome)+HR.ro("Meeting held on",m.meetingDate)
      +(m.declineReasons&&m.declineReasons.length?HR.ro("Decline reasons",m.declineReasons.join(", ")):"")
      +HR.ro("Trial / review",m.trialReview)+HR.ro("Agreed effective date",m.agreedDate)+HR.ro("Notes",m.notes)
      +HR.ro("Signed",(m.mgrSign||"")+(m.mgrDate?(" · "+m.mgrDate):""))
      +HR.ro("Recorded by",HR.name(s.decided_by)+(s.decided_at?(" · "+HR.dt(s.decided_at)):""))+`</div></div>`;
  }
  return `<div class="sdi-form-sec"><div class="sfs-head"><span class="num">7</span> Decision — for the line manager</div><div class="sfs-body">
    <div class="hr-note">Fields marked <span class="req"></span> must be completed. Once saved, the decision is final and kept in the history.</div>
    <div class="hr-field"><label class="req">Meeting held on</label><input type="date" id="fwm-meeting" value="${HR.today()}"></div>
    <div class="hr-field"><label class="req">Outcome</label><div class="opt-group" id="fwm-outcome-wrap">
      <label class="opt"><input type="radio" name="fwm-outcome" value="approved"> <span>Approved</span></label>
      <label class="opt"><input type="radio" name="fwm-outcome" value="trial"> <span>Approved on trial</span></label>
      <label class="opt"><input type="radio" name="fwm-outcome" value="declined"> <span>Declined</span></label></div></div>
    <div class="hr-field"><label>If declined, the business reason(s) — statutory grounds (at least one if declined)</label><div class="opt-group stack" id="fwm-reasons-wrap">${HR.opts("fwm-reason",HR.FW_REASONS,"checkbox",[])}</div></div>
    <div class="hr-grid2"><div class="hr-field"><label>Trial period / review date (required if on trial)</label><input id="fwm-trial" placeholder="e.g. 3-month trial, review 01/11/2026"></div><div class="hr-field"><label>Agreed effective date</label><input type="date" id="fwm-agreed"></div></div>
    <div class="hr-field"><label>Notes / summary of discussion</label><textarea id="fwm-notes" rows="2"></textarea></div>
    <div class="hr-grid2"><div class="hr-field"><label class="req">Line manager signature — type your full name</label><input id="fwm-sign"></div><div class="hr-field"><label class="req">Date</label><input type="date" id="fwm-date" value="${HR.today()}"></div></div>
    <div id="fwm-err" class="hr-errbox"></div>
    <button class="hr-btn" onclick="HR.saveManagerSection('${s.id}','flex_work')">Save decision</button></div></div>`;
};
HR.dseMgrSection = function(s,canManage){
  const m=s.manager_data||{};
  if(!canManage){
    if(s.status==="recorded") return HR.recordedNote();
    if(!m.actions && !m.reviewer) return `<div class="hr-note" style="margin-top:12px;">Awaiting the line manager's review.</div>`;
    return `<div class="sdi-form-sec"><div class="sfs-head"><span class="num">12</span> Action &amp; review (line manager)</div><div class="sfs-body">`
      +HR.ro("Actions agreed",m.actions)+HR.ro("Review date",m.reviewDate)+HR.ro("Reviewed by",m.reviewer)+`</div></div>`;
  }
  return `<div class="sdi-form-sec"><div class="sfs-head"><span class="num">12</span> Action &amp; review — for the line manager</div><div class="sfs-body">
    <div class="hr-field"><label class="req">Actions agreed to address any issues</label><textarea id="dsem-actions" rows="2" placeholder="Equipment provided, guidance given, adjustments… or “None needed”">${DB.esc(m.actions||"")}</textarea></div>
    <div class="hr-grid2"><div class="hr-field"><label>Review date</label><input type="date" id="dsem-review" value="${DB.esc(m.reviewDate||"")}"></div><div class="hr-field"><label class="req">Reviewed by (name &amp; signature)</label><input id="dsem-reviewer" value="${DB.esc(m.reviewer||"")}"></div></div>
    <div id="dsem-err" class="hr-errbox"></div>
    <button class="hr-btn" onclick="HR.saveManagerSection('${s.id}','dse')">Save review</button></div></div>`;
};
HR.saveManagerSection = async function(id,type){
  const g=x=>document.getElementById(x), v=HR.val;
  let manager_data, box;
  if(type==="flex_work"){
    box="fwm-err";
    const outcome=HR.radio("fwm-outcome");
    const reasons=[...document.querySelectorAll('input[name="fwm-reason"]:checked')].map(c=>c.value);
    const checks=[
      {label:"Meeting held on",ok:!!v("fwm-meeting"),el:g("fwm-meeting")},
      {label:"Outcome",ok:!!outcome,el:g("fwm-outcome-wrap")}
    ];
    if(outcome==="declined") checks.push({label:"Business reason(s) for declining",ok:reasons.length>0,el:g("fwm-reasons-wrap")});
    if(outcome==="trial") checks.push({label:"Trial period / review date",ok:!!v("fwm-trial"),el:g("fwm-trial")});
    checks.push({label:"Line manager signature",ok:!!v("fwm-sign"),el:g("fwm-sign")});
    checks.push({label:"Date signed",ok:!!v("fwm-date"),el:g("fwm-date")});
    if(!HR.validate(box,checks)) return;
    manager_data={ meetingDate:v("fwm-meeting"), outcome, declineReasons:outcome==="declined"?reasons:[], trialReview:v("fwm-trial"), agreedDate:v("fwm-agreed"), notes:v("fwm-notes"), mgrSign:v("fwm-sign"), mgrDate:v("fwm-date") };
  } else {
    box="dsem-err";
    if(!HR.validate(box,[{label:"Actions agreed",ok:!!v("dsem-actions"),el:g("dsem-actions")},{label:"Reviewed by (name & signature)",ok:!!v("dsem-reviewer"),el:g("dsem-reviewer")}])) return;
    manager_data={ actions:v("dsem-actions"), reviewDate:v("dsem-review"), reviewer:v("dsem-reviewer") };
  }
  const [,error]=await HR.call("submissions.saveManagerSection",{id,manager_data});
  if(error){ HR.serverError(box,error); return; }
  if(typeof toast==="function") toast("Saved");
  HR.openSubmission(id);
};
