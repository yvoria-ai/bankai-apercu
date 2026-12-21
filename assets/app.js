(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const make = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const pad = n => String(n).padStart(2, '0');
  const categories = {manga:'Mangas',cartes:'Cartes à collectionner',figurines:'Figurines'};
  const availabilityLabels = {'disponible':'Disponible en boutique','stock-limite':'Stock limité','sur-commande':'Sur commande','epuise':'Épuisé'};
  const months = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  const monthsShort = ['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
  const dayNames = ['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
  const dateKey = (y,m,d) => y + '-' + pad(m+1) + '-' + pad(d);
  const getNow = () => {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('fr-CH',{timeZone:'Europe/Zurich',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(p=>[p.type,p.value]));
    return {date:parts.year+'-'+parts.month+'-'+parts.day,time:parts.hour+':'+parts.minute,y:Number(parts.year),m:Number(parts.month)-1,d:Number(parts.day)};
  };
  const goodDate = s => {
    if(typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    const [y,m,d]=s.split('-').map(Number);
    const t=new Date(Date.UTC(y,m-1,d));
    return t.getUTCFullYear()===y&&t.getUTCMonth()===m-1&&t.getUTCDate()===d;
  };
  const goodTime = s => typeof s === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s);
  const source = window.BANKAI_DATA || {};
  const isDemo = source.demo === true;
  const str = v => typeof v === 'string' && v.trim() ? v.trim() : '';
  const products = a => (Array.isArray(a)?a:[]).filter(p=>p && typeof p.title==='string' && p.title.trim() && Object.hasOwn(categories,p.category));
  const items = products(source.products), news = products(source.news), preorders = products(source.preorders);
  const events = (Array.isArray(source.events)?source.events:[]).filter(e=>e&&goodDate(e.date)&&goodTime(e.time)&&typeof e.title==='string'&&e.title.trim()).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  const weekly = (Array.isArray(source.weekly)?source.weekly:[]).filter(w=>w&&Number.isInteger(w.weekday)&&w.weekday>=1&&w.weekday<=7&&(w.time===undefined||goodTime(w.time))&&str(w.title));
  let now=getNow(),view={y:now.y,m:now.m};
  const formatDate = iso => {
    const [y,m,d]=iso.split('-').map(Number);
    return new Intl.DateTimeFormat('fr-CH',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(Date.UTC(y,m-1,d)));
  };
  const formatTime = t => t.replace(':','\u00a0h\u00a0'); // espaces insécables : « 18 h 30 » ne se coupe jamais
  const demoFlag = () => make('span','demo-flag','Exemple');
  const weekdayOf = iso => {const [y,m,d]=iso.split('-').map(Number);return new Date(Date.UTC(y,m-1,d)).getUTCDay()};
  // Horaires réels de la boutique ; jours de fermeture exceptionnels dans data.js (hours.closed).
  const schedule={2:['13:30','18:30'],3:['13:30','18:30'],4:['13:30','18:30'],5:['13:30','18:30'],6:['10:30','18:30']};
  const closedDates=[...new Set((source.hours&&Array.isArray(source.hours.closed)?source.hours.closed:[]).filter(goodDate))].sort();
  const isoAdd=(iso,k)=>{const [y,m,d]=iso.split('-').map(Number);const t=new Date(Date.UTC(y,m-1,d+k));return dateKey(t.getUTCFullYear(),t.getUTCMonth(),t.getUTCDate())};
  // Périodes de fermeture : deux dates se rejoignent si seuls des jours habituellement fermés les séparent.
  const closureRanges=from=>{const out=[];for(const iso of closedDates){const last=out[out.length-1];
    if(last){let k=isoAdd(last.end,1),bridge=true;while(k<iso){if(schedule[weekdayOf(k)]){bridge=false;break}k=isoAdd(k,1)}if(bridge){last.end=iso;continue}}
    out.push({start:iso,end:iso})}return out.filter(r=>r.end>=from)};
  const dayMonth=(iso,short)=>{const d=Number(iso.slice(8)),m=Number(iso.slice(5,7));return (d===1?'1er':d)+'\u00a0'+(short?monthsShort:months)[m-1]};
  const rangeText=(r,today,short)=>{
    if(r.start<=today)return r.end===today?'aujourd’hui':'jusqu’au '+dayMonth(r.end,short);
    if(r.start===r.end)return 'le '+dayMonth(r.start,short);
    const d1=Number(r.start.slice(8));return 'du '+(r.start.slice(5,7)===r.end.slice(5,7)?(d1===1?'1er':d1):dayMonth(r.start,short))+' au '+dayMonth(r.end,short)};
  const langLabels={FR:'Version française',DE:'Version allemande',IT:'Version italienne',EN:'Version anglaise',JP:'Version japonaise',KR:'Version coréenne',CN:'Version chinoise'};
  const langBadge=p=>{const k=str(p.language).toUpperCase();if(!langLabels[k])return null;const b=make('span','badge badge-lang');b.title=langLabels[k];
    const v=make('span','',k);v.setAttribute('aria-hidden','true');b.append(v,make('span','sr',langLabels[k]));return b};
  let lastClosure=null;
  function updateHours() {
    const closed=closedDates;
    const dayAt=k=>{const t=new Date(Date.UTC(now.y,now.m,now.d+k));return {iso:dateKey(t.getUTCFullYear(),t.getUTCMonth(),t.getUTCDate()),wd:t.getUTCDay(),d:t.getUTCDate(),m:t.getUTCMonth()}};
    const slot=x=>closed.includes(x.iso)?null:schedule[x.wd]||null;
    const today=dayAt(0),h=slot(today),weekday=today.wd;
    const open=!!h&&now.time>=h[0]&&now.time<h[1];
    let text;
    if(open) text='Ouvert actuellement · Ferme à '+formatTime(h[1]);
    else if(h&&now.time<h[0]) text='Fermé · Ouvre aujourd’hui à '+formatTime(h[0]);
    else {
      text='Fermé';
      for(let k=1;k<=21;k++){const x=dayAt(k),n=slot(x);if(!n)continue;
        text='Fermé · Ouvre '+(k===1?'demain':k<7?dayNames[x.wd]:'le '+x.d+' '+months[x.m])+' à '+formatTime(n[0]);break}
    }
    $('opening-text').textContent=text;
    // Fermetures annoncées : bandeau du haut (dans les 14 jours) et horaires spéciaux (dans les 60 jours).
    const ranges=closureRanges(today.iso),soon=ranges.filter(r=>r.start<=isoAdd(today.iso,14)),later=ranges.filter(r=>r.start<=isoAdd(today.iso,60));
    const closureKey=JSON.stringify([today.iso,soon,later]);
    if(closureKey!==lastClosure){lastClosure=closureKey;
      const bar=$('closure-text');bar.replaceChildren();
      if(soon.length){bar.append(make('span','closure-long','Boutique fermée '+soon.map(r=>rangeText(r,today.iso)).join(' et ')+'.'),make('span','closure-short','Boutique fermée '+rangeText(soon[0],today.iso,true).replace(/\.$/,'')+'.'));if(isDemo)bar.append(demoFlag())}
      $('closure-bar').hidden=!soon.length;
      $('special-list').replaceChildren(...later.map(r=>make('li','','Fermé '+rangeText(r,today.iso))));
      const sh=document.querySelector('#special-hours h3');if(isDemo&&later.length&&!sh.querySelector('.demo-flag'))sh.append(demoFlag());
      $('special-hours').hidden=!later.length;$('hours-caption').hidden=!!later.length}
    document.querySelector('.open-dot').classList.toggle('is-open',open);
    document.querySelectorAll('[data-day]').forEach(tr=>{
      const isToday=Number(tr.dataset.day)===weekday;
      tr.classList.toggle('today',isToday);
      const td=tr.querySelector('td');if(!td.dataset.base)td.dataset.base=td.textContent;
      td.textContent=isToday&&closed.includes(today.iso)&&schedule[weekday]?'Fermé exceptionnellement':td.dataset.base;
      if(isToday) tr.setAttribute('aria-current','date');else tr.removeAttribute('aria-current');
    });
  }
  // Menu : sans JS, tous les liens restent visibles.
  const nav=$('nav'),toggle=$('menu-toggle'),mobile=matchMedia('(max-width:1023px)');
  function menu(open,returnFocus=false){
    nav.classList.toggle('is-closed',mobile.matches&&!open);
    toggle.setAttribute('aria-expanded',String(mobile.matches&&open));
    if(returnFocus&&mobile.matches) toggle.focus({preventScroll:true});
  }
  function syncMenu(){ toggle.hidden=!mobile.matches;menu(false); }
  toggle.addEventListener('click',()=>menu(toggle.getAttribute('aria-expanded')!=='true'));
  mobile.addEventListener('change',syncMenu);syncMenu();
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&mobile.matches&&toggle.getAttribute('aria-expanded')==='true'){menu(false,true);}
  });
  nav.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]')&&mobile.matches)menu(false);});
  // Les images viennent uniquement des dossiers du site.
  const validImage = name=>typeof name==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]*\.(?:webp|png|jpe?g)$/i.test(name);
  function picture(file,folder,alt,cls,fallback){
    const box=make('div',cls);
    if(validImage(file)){
      const img=make('img');img.alt=alt||'';img.loading='lazy';img.decoding='async';
      img.addEventListener('error',()=>box.replaceChildren(make('span','visual-missing',fallback)),{once:true});
      img.src='assets/'+folder+'/'+file;box.append(img);
    }else box.append(make('span','visual-missing',fallback));
    return box;
  }
  // Bannière : scène des quatre univers dès que les visuels sont fournis, sinon photo réelle de la boutique.
  function renderScene(){
    const cfg=source.heroScene||{},chars=(Array.isArray(cfg.characters)?cfg.characters:[]).slice(0,4);
    const ready=chars.filter(c=>c&&validImage(c.image));
    const scene=$('hero-scene');
    if(ready.length){
      scene.append(make('div','scene-sun'));
      ready.forEach((c,i)=>{const img=make('img','scene-char scene-char-'+(i+1));const small=c.image.replace(/\.(\w+)$/,'-s.$1');img.srcset='assets/visuels/'+small+' 360w, assets/visuels/'+c.image+' 700w';img.sizes='(max-width: 699px) 26vw, 700px';img.src='assets/visuels/'+c.image;img.alt=[str(c.name),str(c.universe)].filter(Boolean).join(', ');img.decoding='async';if(i<2)img.fetchPriority='high';scene.append(img)});
      scene.setAttribute('role','img');scene.setAttribute('aria-label','Personnages de '+ready.map(c=>str(c.universe)).filter(Boolean).join(', '));
      scene.hidden=false;$('banner-photo').hidden=true;$('banner').classList.add('has-scene');
    }else if(cfg.placeholders&&chars.length){
      scene.append(make('div','scene-sun'));
      chars.forEach((c,i)=>{const slot=make('div','scene-char scene-slot scene-char-'+(i+1));slot.append(make('strong','',str(c.universe)),make('span','',str(c.name)),make('em','','Visuel autorisé à fournir'));scene.append(slot)});
      scene.setAttribute('aria-hidden','true');
      scene.hidden=false;$('banner-photo').hidden=true;$('banner').classList.add('has-scene');
    }else{
      const photo=$('banner-photo'),tpl=$('banner-photo-src');
      if(tpl&&!photo.firstChild){photo.append(tpl.content.cloneNode(true));photo.hidden=false}
    }
  }
  function renderClosing(){
    const cfg=source.closing||{},box=$('farewell-visual');
    if(validImage(cfg.image)){
      const img=make('img','farewell-char');img.src='assets/visuels/'+cfg.image;img.alt=str(cfg.alt)||'Goku';img.loading='lazy';
      $('farewell-fallback').remove();box.append(img);box.classList.add('has-char');
    }else if(cfg.placeholder){
      $('farewell-fallback').remove();
      const slot=make('div','farewell-slot');slot.append(make('strong','','Goku'),make('em','','Visuel autorisé à fournir'));box.append(slot);box.classList.add('has-char');
    }
  }
  function productCard(p,i){
    const article=make('article','product'+(i>=4?' product-extra':''));
    if(i>=4) article.dataset.collapsed='';
    const media=picture(p.image,'products',str(p.alt),'product-visual','Photo à venir');
    if(str(p.status)) media.append(make('span','badge'+(p.status==='Nouveau'?' badge-new':''),p.status));
    const lang=langBadge(p);if(lang)media.append(lang);
    const body=make('div','product-body');
    const meta=make('p','product-meta');meta.append(make('span','',categories[p.category]));if(str(p.licence))meta.append(make('span','',p.licence));
    const title=make('h3','',p.title);if(isDemo)title.append(demoFlag());
    body.append(meta,title);
    const foot=make('div','product-foot');
    const av=availabilityLabels[p.availability];
    if(av)foot.append(make('span','availability availability-'+p.availability,av));
    if(str(p.price))foot.append(make('span','price',p.price));
    body.append(foot);
    if(p.availability!=='epuise'){
      const ask=make('a','product-action','Le réserver');ask.href='#contact';
      ask.addEventListener('click',()=>prefill('Disponibilité d’un produit','Je souhaite réserver : '+p.title+(str(p.licence)&&!isDemo?' ('+p.licence+')':'')));
      body.append(ask);
    }
    article.append(media,body);return article;
  }
  function renderNews(){
    const list=news.length?news:items;
    if(!list.length)return;
    $('news-list').replaceChildren(...list.map(productCard));$('news-list').classList.add('has-products');
    if(list.length>6){$('news-all').hidden=false;$('news-all').addEventListener('click',()=>{$('news-list').classList.add('show-all');$('news-all').hidden=true})}
    const more=$('news-more');
    if(list.length>4){
      more.hidden=false;
      more.addEventListener('click',()=>{
        const open=more.getAttribute('aria-expanded')!=='true';
        document.querySelectorAll('.product-extra').forEach(n=>open?n.removeAttribute('data-collapsed'):n.setAttribute('data-collapsed',''));
        more.setAttribute('aria-expanded',String(open));more.textContent=open?'Moins d’arrivages':'Tous les arrivages';
      });
    }
  }
  function releaseParts(r){
    if(goodDate(r)){const [y,m,d]=r.split('-').map(Number);return {key:r.slice(0,7),label:months[m-1]+' '+y,day:d+' '+months[m-1]};}
    if(typeof r==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(r)){const [y,m]=r.split('-').map(Number);return {key:r,label:months[m-1]+' '+y,day:''};}
    return {key:'9999',label:'Date à confirmer',day:''};
  }
  function renderPreorders(){
    const list=$('preorder-list');
    if(!preorders.length){
      list.replaceChildren(make('p','preorder-empty','Une sortie Bandai en tête ? Appelez-nous : nous vérifions si elle peut être réservée.'));return;
    }
    const row=make('div','release-row');
    preorders.map(p=>({p,r:releaseParts(p.release)})).sort((a,b)=>a.r.key.localeCompare(b.r.key)).forEach(({p,r})=>{
      const card=make('article','release');
      card.append(make('p','release-month',r.day?r.day+' '+r.label.split(' ')[1]:r.label));
      const media=picture(p.image,'products',str(p.alt),'release-visual','Photo à venir');
      media.append(make('span','badge badge-pre','Précommande ouverte'));
      const lang=langBadge(p);if(lang)media.append(lang);
      const body=make('div','release-body');
      const meta=make('p','product-meta');if(str(p.brand))meta.append(make('strong','brand',p.brand));if(str(p.licence))meta.append(make('span','',p.licence));meta.append(make('span','',categories[p.category]));
      const title=make('h3','',p.title);if(isDemo)title.append(demoFlag());
      body.append(meta,title);
      if(str(p.reference))body.append(make('p','reference','Réf. '+p.reference));
      const ask=make('a','product-action','Réserver');ask.href='#contact';
      ask.addEventListener('click',()=>prefill('Précommande','Je souhaite réserver : '+p.title));
      body.append(ask);card.append(media,body);row.append(card);
    });
    const nodes=[row];
    list.replaceChildren(...nodes);
    if(preorders.length>6){const b=make('button','text-link news-all','Voir toutes les précommandes');b.type='button';b.addEventListener('click',()=>{row.classList.add('show-all');b.remove()});list.append(b)}
  }
  function prefill(subject,message){$('contact').classList.add('is-open');$('subject').value=subject;if(!$('message').value||$('message').dataset.auto==='1'){$('message').value=message;$('message').dataset.auto='1'}}
  // Rayons : les trois principaux visibles, les autres derrière un bouton.
  $('shop-toggle').addEventListener('click',()=>{
    const b=$('shop-toggle'),open=b.getAttribute('aria-expanded')!=='true';
    $('shop-more').hidden=!open;b.setAttribute('aria-expanded',String(open));b.textContent=open?'Masquer les autres rayons':'Découvrir les autres rayons';
  });
  document.querySelectorAll('[data-subject]').forEach(a=>a.addEventListener('click',()=>prefill(a.dataset.subject,'')));
  // Téléphone : le calendrier du mois et le formulaire se replient derrière un bouton (masqué au bureau, rien n'y change).
  function phoneFold(panel,label,openLabel,cls){
    const b=make('button','button phone-only '+cls,label);b.type='button';b.setAttribute('aria-expanded','false');
    b.addEventListener('click',()=>{const open=!panel.classList.contains('is-open');panel.classList.toggle('is-open',open);b.setAttribute('aria-expanded',String(open));b.textContent=open?openLabel:label});
    return b;
  }
  $('calendar-panel').prepend(phoneFold($('calendar-panel'),'Voir le calendrier du mois','Masquer le calendrier','cal-toggle'));
  $('contact-how').after(phoneFold($('contact'),'Écrire ma demande','Masquer le formulaire','contact-toggle'));
  renderScene();renderClosing();renderNews();renderPreorders();
  // Calendrier : horloge suisse, dates exclusivement issues de data.js.
  let lastNext=null;
  function renderAgenda(){
    const w=weekly[0];
    if(w){
      const box=make('article','weekly');
      box.append(make('p','weekly-day','Chaque '+dayNames[w.weekday%7]+(w.time?' · '+formatTime(w.time):'')));
      const title=make('h3','',w.title);if(isDemo)title.append(demoFlag());
      box.append(title);if(str(w.description))box.append(make('p','',w.description));
      $('weekly').replaceChildren(box);
    }
    const list=events.filter(e=>e.date>now.date||(e.date===now.date&&e.time>=now.time)).slice(0,5),key=JSON.stringify(list);
    $('events-empty').hidden=!!(list.length||w);
    $('events-layout').classList.toggle('is-empty',!list.length&&!w);
    if(lastNext===key)return;lastNext=key;
    $('event-list').replaceChildren(...list.map(e=>{
      const li=make('li','event'),date=make('time','event-date'),body=make('div','event-body');
      const [,m,d]=e.date.split('-').map(Number);date.dateTime=e.date+'T'+e.time;
      date.append(make('span','event-dow',dayNames[weekdayOf(e.date)].slice(0,3)+'.'),make('strong','',String(d)),make('span','',monthsShort[m-1]));
      if(str(e.game))body.append(make('p','event-game',e.game));
      const title=make('h3','',e.title);if(isDemo)title.append(demoFlag());body.append(title);
      const info=[formatTime(e.time),str(e.price)?'Entrée\u00a0: '+str(e.price):'',str(e.registration),str(e.description)].filter(Boolean).join(' · ');
      body.append(make('p','event-info',info));
      li.append(date,body);return li;
    }));
  }
  function renderCalendar(){
    const {y,m}=view,monthName=months[m].charAt(0).toUpperCase()+months[m].slice(1)+' '+y;
    if($('month-title').textContent!==monthName)$('month-title').textContent=monthName;
    const table=make('table','calendar');table.append(make('caption','sr','Calendrier de '+monthName));
    const thead=make('thead'),head=make('tr');
    ['Lu','Ma','Me','Je','Ve','Sa','Di'].forEach((x,i)=>{const th=make('th','',x);th.scope='col';th.setAttribute('aria-label',['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'][i]);head.append(th)});
    thead.append(head);table.append(thead);
    const body=make('tbody'),start=(new Date(Date.UTC(y,m,1)).getUTCDay()+6)%7,last=new Date(Date.UTC(y,m+1,0)).getUTCDate();
    let total=0;
    for(let i=0;i<Math.ceil((start+last)/7);i++){
      const row=make('tr');
      for(let j=0;j<7;j++){
        const day=i*7+j-start+1;
        if(day<1||day>last){row.append(make('td'));continue}
        const iso=dateKey(y,m,day),td=make('td','day');
        const items=[...weekly.filter(w=>w.weekday===j+1).map(w=>({time:w.time||'',title:w.title.trim()})),...events.filter(e=>e.date===iso).map(e=>({time:e.time,title:e.title.trim()}))].sort((a,b)=>a.time.localeCompare(b.time)),count=items.length;
        td.append(make('span','day-num',String(day)));
        if(count){const ul=make('ul','day-events');ul.setAttribute('aria-hidden','true');
          items.slice(0,2).forEach(x=>{const li=make('li','',x.title);li.title=(x.time?formatTime(x.time)+' · ':'')+x.title;ul.append(li)});
          if(count>2)ul.append(make('li','day-more','+\u00a0'+(count-2)));td.append(ul)}
        if(iso===now.date){td.classList.add('current');td.setAttribute('aria-current','date')}
        if(count){total+=count;td.classList.add('has-event');if(iso<now.date)td.classList.add('past');td.append(make('span','sr',', '+items.map(x=>x.title).join(', ')))}
        row.append(td);
      }body.append(row);
    }table.append(body);$('calendar-grid').replaceChildren(table);
    const status=total?total+' '+(total===1?'date':'dates')+' en '+monthName.toLowerCase()+'.':'Aucune date annoncée ce mois-ci.';
    if($('event-status').textContent!==status)$('event-status').textContent=status;
  }
  function shiftMonth(n){const d=new Date(Date.UTC(view.y,view.m+n,1));view={y:d.getUTCFullYear(),m:d.getUTCMonth()};renderCalendar()}
  $('prev-month').addEventListener('click',()=>shiftMonth(-1));$('next-month').addEventListener('click',()=>shiftMonth(1));
  $('today-month').addEventListener('click',()=>{now=getNow();view={y:now.y,m:now.m};renderCalendar();renderAgenda();updateHours()});
  $('calendar-nav').hidden=false;$('calendar-bottom').hidden=false;renderCalendar();renderAgenda();updateHours();
  function tick(){const previousDate=now.date;now=getNow();updateHours();renderAgenda();if(now.date!==previousDate){renderCalendar()}}
  setInterval(tick,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
  // Raccourci d'appel sur téléphone : visible une fois la présentation dépassée.
  const callbar=$('callbar'),hero=$('accueil');
  if('IntersectionObserver' in window){new IntersectionObserver(([e])=>callbar.classList.toggle('is-visible',!e.isIntersecting),{threshold:0}).observe(hero)}
  else callbar.classList.add('is-visible');
  // Carte : aucune requête vers Google avant un clic.
  $('load-map').hidden=false;
  $('load-map').addEventListener('click',()=>{
    const area=$('map-frame');if(area.querySelector('iframe'))return;
    const frame=make('iframe');frame.title='Google Maps : Bankai Adventures, Yverdon-les-Bains';frame.referrerPolicy='no-referrer';frame.loading='lazy';
    frame.src='https://maps.google.com/maps?q=Rue%20des%20Remparts%2011%2C%201400%20Yverdon-les-Bains&output=embed';
    area.append(frame);area.hidden=false;area.focus({preventScroll:true});$('map-placeholder').hidden=true;$('map-area').classList.add('has-map');
  });
  // Formulaire : sans adresse e-mail confirmée, il prépare la demande pour l'appel. Rien n'est envoyé ni stocké.
  const email=source.contact&&typeof source.contact.email==='string'&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(source.contact.email)?source.contact.email:'';
  if(email){$('contact-submit').textContent='Ouvrir dans ma messagerie';$('contact-how').textContent='Votre demande s’ouvre dans votre messagerie, adressée à la boutique : vous l’envoyez vous-même.';}
  $('contact-js').hidden=false;
  $('message').addEventListener('input',()=>{$('message').dataset.auto='0'});
  $('contact-form').addEventListener('submit',e=>{
    e.preventDefault();const msg=$('message').value.trim();
    if(!msg){$('contact-status').textContent='Écrivez votre demande avant de continuer.';$('message').focus();return}
    const lines=['Sujet : '+$('subject').value,'Demande : '+msg];
    if($('name').value.trim())lines.push('Prénom : '+$('name').value.trim());
    if($('reply').value.trim())lines.push('Pour me répondre : '+$('reply').value.trim());
    if(email){
      location.href='mailto:'+email+'?subject='+encodeURIComponent('Site Bankai : '+$('subject').value)+'&body='+encodeURIComponent(lines.join('\n'));
      $('contact-status').textContent='Votre messagerie s’ouvre : le message part seulement quand vous l’envoyez.';return;
    }
    $('prepared').value=lines.join('\n');
    $('contact-result').hidden=false;$('contact-status').textContent='Demande prête, rien n’a été envoyé : appelez la boutique et lisez-la.';
    $('prepared').focus({preventScroll:true});
  });
  $('copy-notes').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText($('prepared').value);$('contact-status').textContent='Demande copiée.'}catch{$('prepared').focus();$('prepared').select();$('contact-status').textContent='Sélectionnez puis copiez la demande.'}
  });
})();
