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
  const months = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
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
  const products = a => (Array.isArray(a)?a:[]).filter(p=>p && typeof p.title==='string' && p.title.trim() && Object.hasOwn(categories,p.category));
  const items = products(source.products), news = products(source.news), preorders = products(source.preorders);
  const events = (Array.isArray(source.events)?source.events:[]).filter(e=>e&&goodDate(e.date)&&goodTime(e.time)&&typeof e.title==='string'&&e.title.trim()).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  const weekly = (Array.isArray(source.weekly)?source.weekly:[]).filter(w=>w&&Number.isInteger(w.weekday)&&w.weekday>=1&&w.weekday<=7&&goodTime(w.time)&&typeof w.title==='string'&&w.title.trim());
  let now=getNow(),view={y:now.y,m:now.m};
  const buttonLink=(label,href,cls='button')=>{const a=make('a',cls,label);a.href=href;return a};
  const phone='tel:+41244380188';
  const formatDate = iso => {
    const [y,m,d]=iso.split('-').map(Number);
    return new Intl.DateTimeFormat('fr-CH',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(Date.UTC(y,m-1,d)));
  };
  const formatTime = t => t.replace(':',' h ');
  const demoFlag = () => make('span','demo-flag','Exemple');
  const weekdayOf = iso => {const [y,m,d]=iso.split('-').map(Number);return new Date(Date.UTC(y,m-1,d)).getUTCDay()};
  // Dates à venir : événements datés + rendez-vous de chaque semaine, sur les 60 prochains jours.
  function upcoming(limit){
    const list=events.filter(e=>e.date>now.date||(e.date===now.date&&e.time>=now.time)).map(e=>({...e,recurring:false}));
    if(weekly.length){
      for(let i=0;i<60;i++){
        const t=new Date(Date.UTC(now.y,now.m,now.d+i)),iso=t.toISOString().slice(0,10),wd=t.getUTCDay()||7;
        weekly.filter(w=>w.weekday===wd&&(iso>now.date||w.time>=now.time)).forEach(w=>list.push({...w,date:iso,recurring:true}));
      }
    }
    return list.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,limit);
  }
  function updateHours() {
    const weekday=new Date(Date.UTC(now.y,now.m,now.d)).getUTCDay();
    const start=weekday===6?'10:30':'13:30';
    const workday=weekday>=2&&weekday<=6;
    const open=workday&&now.time>=start&&now.time<'18:30';
    let text;
    if(open) text='Ouvert maintenant · jusqu’à 18 h 30';
    else if(workday&&now.time<start) text='Ouvre aujourd’hui à '+formatTime(start);
    else {
      const next=weekday===6||weekday===0?2:weekday+1;
      text='Fermé · ouvre '+(next===weekday+1?'demain':dayNames[next])+' à '+(next===6?'10 h 30':'13 h 30');
    }
    $('opening-text').textContent=text;
    document.querySelector('.open-dot').classList.toggle('is-open',open);
    document.querySelectorAll('[data-day]').forEach(tr=>{
      const isToday=Number(tr.dataset.day)===weekday;
      tr.classList.toggle('today',isToday);
      if(isToday) tr.setAttribute('aria-current','date');else tr.removeAttribute('aria-current');
    });
  }
  // Menu : sans JS, tous les liens restent visibles.
  const nav=$('nav'),toggle=$('menu-toggle'),mobile=matchMedia('(max-width:959px)');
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
  // Les images du catalogue viennent uniquement de assets/products/.
  const validImage = name=>typeof name==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]*\.(?:webp|png|jpe?g)$/i.test(name);
  function visual(p,cls){
    const box=make('div',cls);
    if(validImage(p.image)){
      const img=make('img');img.alt=typeof p.alt==='string'?p.alt:'';img.loading='lazy';img.width=600;img.height=600;
      img.addEventListener('error',()=>box.replaceChildren(make('span','','Photo à venir')),{once:true});
      img.src='assets/products/'+p.image;box.append(img);
    }else box.append(make('span','','Photo à venir'));
    return box;
  }
  function productCard(p,i){
    const article=make('article','product'+(i>=4?' product-extra':''));
    if(i>=4) article.dataset.collapsed='';
    const status=typeof p.status==='string'&&p.status.trim()?p.status:'';
    if(status) article.append(make('span','badge'+(status==='Nouveau'?' badge-new':''),status));
    const title=make('h3','',p.title);if(isDemo)title.append(demoFlag());
    article.append(visual(p,'product-visual'),make('span','product-category',categories[p.category]),title);
    return article;
  }
  function renderNews(){
    if(!news.length)return;
    $('news-list').replaceChildren(...news.map(productCard));
    const more=$('news-more');
    if(news.length>4){
      more.hidden=false;
      more.addEventListener('click',()=>{
        const open=more.getAttribute('aria-expanded')!=='true';
        document.querySelectorAll('.product-extra').forEach(n=>open?n.removeAttribute('data-collapsed'):n.setAttribute('data-collapsed',''));
        more.setAttribute('aria-expanded',String(open));more.textContent=open?'Voir moins':'Voir plus';
      });
    }
  }
  function releaseLabel(r){
    if(typeof r!=='string')return '';
    if(goodDate(r)){const [y,m,d]=r.split('-').map(Number);return d+' '+months[m-1]+' '+y;}
    if(/^\d{4}-(0[1-9]|1[0-2])$/.test(r)){const [y,m]=r.split('-').map(Number);return months[m-1]+' '+y;}
    return '';
  }
  function renderPreorders(){
    if(!preorders.length)return;
    const nodes=preorders.slice().sort((a,b)=>String(a.release||'9').localeCompare(String(b.release||'9'))).map(p=>{
      const li=make('li','preorder'),body=make('div'),date=make('p','preorder-date');
      const title=make('h3','',p.title);if(isDemo)title.append(demoFlag());
      body.append(title,make('p','',[typeof p.brand==='string'?p.brand:'',categories[p.category]].filter(Boolean).join(' · ')));
      const when=releaseLabel(p.release);
      date.append(make('strong','',when?'Arrivée prévue':'Date à confirmer'),document.createTextNode(when));
      li.append(visual(p,'preorder-visual'),body,date);return li;
    });
    $('preorder-list').replaceChildren(...nodes);
  }
  // Rayons : les trois principaux visibles, le reste derrière « Découvrir plus ».
  $('shop-toggle').addEventListener('click',()=>{
    const b=$('shop-toggle'),open=b.getAttribute('aria-expanded')!=='true';
    $('shop-more').hidden=!open;b.setAttribute('aria-expanded',String(open));b.textContent=open?'Voir moins':'Découvrir plus';
  });
  document.querySelectorAll('[data-subject]').forEach(a=>a.addEventListener('click',()=>{
    $('subject').value=a.dataset.subject;if(!$('message').value)$('message').value=a.dataset.hint||'';
  }));
  renderNews();renderPreorders();
  // Partenaires : affichés seulement s'ils sont renseignés.
  const partners=(Array.isArray(source.partners)?source.partners:[]).filter(p=>p&&typeof p.name==='string'&&p.name.trim());
  if(partners.length){
    const box=$('partners');box.append(make('span','',partners[0].label||'Partenaire'),document.createTextNode(partners.map(p=>p.name).join(', ')));
    if(isDemo)box.append(demoFlag());box.hidden=false;
  }
  // Calendrier : horloge suisse, dates exclusivement issues de data.js.
  let lastNext=null;
  function renderNext(){
    const w=weekly[0];
    if(w){
      const box=make('article','weekly'),day=make('p','weekly-day');
      day.append(make('small','',formatTime(w.time)),document.createTextNode('Chaque '+dayNames[w.weekday%7]));
      const title=make('h3','',w.title);if(isDemo)title.append(demoFlag());
      box.append(day,title);if(w.description)box.append(make('p','',w.description));
      $('weekly').replaceChildren(box);
    }
    const list=upcoming(12).filter(e=>!e.recurring).slice(0,4),key=JSON.stringify(list);
    if(lastNext===key)return;lastNext=key;
    if(!list.length){$('next-event').hidden=false;$('event-list').replaceChildren();return}
    $('next-event').replaceChildren(make('h3','','Prochaines dates'));
    $('event-list').replaceChildren(...list.map(e=>{
      const li=make('li','event'),date=make('time','event-date'),body=make('div');
      const [,m,d]=e.date.split('-').map(Number);date.dateTime=e.date+'T'+e.time;
      date.append(make('strong','',String(d)),make('span','',['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'][m-1]));
      const title=make('h4','',e.title);if(isDemo)title.append(demoFlag());
      body.append(title,make('p','',dayNames[weekdayOf(e.date)]+' · '+formatTime(e.time)+(e.description?' · '+e.description:'')));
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
        const iso=dateKey(y,m,day),count=events.filter(e=>e.date===iso).length+weekly.filter(w=>w.weekday===j+1).length,td=make('td','day',String(day));
        if(iso===now.date){td.classList.add('current');td.setAttribute('aria-current','date')}
        if(count){total+=count;td.classList.add('has-event');if(iso<now.date)td.classList.add('past');td.append(make('span','sr',', '+count+' événement'+(count===1?'':'s')))}
        row.append(td);
      }body.append(row);
    }table.append(body);$('calendar-grid').replaceChildren(table);
    const status=total?total+' '+(total===1?'date':'dates')+' en '+monthName.toLowerCase()+'.':'Aucune date annoncée pour ce mois.';
    if($('event-status').textContent!==status)$('event-status').textContent=status;
  }
  function shiftMonth(n){const d=new Date(Date.UTC(view.y,view.m+n,1));view={y:d.getUTCFullYear(),m:d.getUTCMonth()};renderCalendar()}
  $('prev-month').addEventListener('click',()=>shiftMonth(-1));$('next-month').addEventListener('click',()=>shiftMonth(1));
  $('today-month').addEventListener('click',()=>{now=getNow();view={y:now.y,m:now.m};renderCalendar();renderNext();updateHours()});
  $('calendar-nav').hidden=false;$('calendar-bottom').hidden=false;renderCalendar();renderNext();updateHours();
  function tick(){const previousDate=now.date;now=getNow();updateHours();renderNext();if(now.date!==previousDate){renderCalendar()}}
  setInterval(tick,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
  // Raccourci d'appel sur téléphone : apparaît une fois la bannière dépassée.
  const callbar=$('callbar'),hero=$('accueil');
  if('IntersectionObserver' in window){new IntersectionObserver(([e])=>callbar.classList.toggle('is-visible',!e.isIntersecting),{threshold:0}).observe(hero)}
  else callbar.classList.add('is-visible');
  // Carte : aucune requête vers Google avant un clic.
  $('load-map').hidden=false;
  $('load-map').addEventListener('click',()=>{
    const area=$('map-frame');if(area.querySelector('iframe'))return;
    const frame=make('iframe');frame.title='Google Maps : Bankai Adventures, Yverdon-les-Bains';frame.referrerPolicy='no-referrer';frame.loading='lazy';
    frame.src='https://maps.google.com/maps?q=Rue%20des%20Remparts%2011%2C%201400%20Yverdon-les-Bains&output=embed';
    area.append(frame);area.hidden=false;area.focus({preventScroll:true});$('map-placeholder').hidden=true;
  });
  // Formulaire : sans adresse e-mail confirmée, il prépare la demande pour l'appel (rien n'est envoyé ni stocké).
  const email=source.contact&&typeof source.contact.email==='string'&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(source.contact.email)?source.contact.email:'';
  if(email)$('contact-submit').textContent='Envoyer ma demande';
  $('contact-panel').hidden=false;
  $('contact-form').addEventListener('submit',e=>{
    e.preventDefault();const msg=$('message').value.trim();
    if(!msg){$('contact-status').textContent='Écrivez votre demande avant de continuer.';$('message').focus();return}
    const lines=['Sujet : '+$('subject').value,'Demande : '+msg];
    if($('name').value.trim())lines.push('Prénom : '+$('name').value.trim());
    if($('reply').value.trim())lines.push('Pour me répondre : '+$('reply').value.trim());
    if(email){
      location.href='mailto:'+email+'?subject='+encodeURIComponent('Site Bankai : '+$('subject').value)+'&body='+encodeURIComponent(lines.join('\n'));
      $('contact-status').textContent='Votre messagerie s’ouvre avec la demande prête à envoyer.';return;
    }
    $('prepared').value=lines.join('\n');
    $('contact-result').hidden=false;$('contact-status').textContent='Votre demande est prête : appelez-nous, elle est sous vos yeux.';
    $('prepared').focus({preventScroll:true});
  });
  $('copy-notes').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText($('prepared').value);$('contact-status').textContent='Demande copiée.'}catch{$('prepared').focus();$('prepared').select();$('contact-status').textContent='Sélectionnez puis copiez la demande.'}
  });
})();
