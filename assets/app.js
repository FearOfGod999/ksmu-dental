import { archive } from './data.js';
import { ui, tr, categories, services, doctors, paths, patientTopics, documents, aboutLinks, photos } from './content.js';

const icons = {
  tooth: 'M12 5c-2-2-8-3-8 3 0 3 2 4 2.5 8 .5 3 1 4 2 4 2 0 1-7 3.5-7s1.5 7 3.5 7c1 0 1.5-1 2-4C18 12 20 11 20 8c0-6-6-5-8-3Z M9 7l3 1 3-1',
  spark: 'M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2Z',
  crown: 'M3 8l5 4 4-7 4 7 5-4-2 10H5L3 8Z M6 21h12',
  cross: 'M12 5v14 M5 12h14 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  smile: 'M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0Z M8 10h.01 M16 10h.01 M8 14c2 4 6 4 8 0',
  scan: 'M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5 M7 12h10',
  search: 'M17 17l4 4 M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  moon: 'M20.7 14.2A9 9 0 0 1 9.8 3.3 9 9 0 1 0 20.7 14.2Z',
  menu: 'M4 7h16M4 12h16M4 17h16',
  x: 'm6 6 12 12M18 6 6 18',
  phone: 'M7 3H4c-.6 0-1 .4-1 1 0 9.4 7.6 17 17 17 .6 0 1-.4 1-1v-3l-5-2-2 2c-3-1-6-4-7-7l2-2-2-5Z',
  pin: 'M20 10c0 5-8 11-8 11s-8-6-8-11a8 8 0 1 1 16 0Z M12 7a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z',
  clock: 'M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0Z M12 6v6l4 2',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  outward: 'M6 18 18 6M8 6h10v10',
  person: 'M16 8a4 4 0 1 0-8 0 4 4 0 0 0 8 0Z M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',
  plus: 'M12 5v14M5 12h14',
  shield: 'M12 22s8-3 8-11V5l-8-3-8 3v6c0 8 8 11 8 11Z M9 12l2 2 4-4',
};
const icon = name => '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="' + icons[name] + '"/></svg>';
const escape = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const storage = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  save(key,value) { try { localStorage.setItem(key,value); } catch {} },
};
const languages = {ru:'Русский',tt:'Татарча',en:'English'};
const paramLang = new URLSearchParams(location.search).get('lang');
let lang = Object.hasOwn(languages,paramLang) ? paramLang : storage.get('dental-lang');
if (!Object.hasOwn(languages,lang)) lang = 'ru';
const choose = value => escape(value?.[lang] ?? value?.ru ?? value);
const t = name => choose(ui[name]);
const nav = ['services','prices','doctors','patients','contacts'];
const routeNames = ['home',...nav,'about','news','book','docs','sitemap'];
const root = document.querySelector('#shell');
const dialog = document.querySelector('#search-dialog');
let menuOpen = false;
let listState = {};
let section = '';
const perPage = 24;
const tel = 'tel:+78432361498';
const phone = '+7 (843) 236-14-98';
const old = paths.official.slice(0,-1);
const locationRoute = () => {
  const [name, id] = location.hash.slice(1).split('/');
  return [routeNames.includes(name) ? name : 'home', id ?? ''];
};
const link = (href,label,kind='button primary',glyph='arrow') => '<a class="' + kind + '" href="' + escape(href) + '">' + label + (glyph ? icon(glyph) : '') + '</a>';
const external = (href,label,kind='button outline') => link(href,label,kind,'outward');
const phoneButton = () => link(tel,t('call'),'button primary','phone');
const active = (page,current) => page === current ? ' aria-current="page"' : '';
const normalize = str => str.toLocaleLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ').trim();
const matches = (query,...fields) => normalize(query).split(' ').every(token=>normalize(fields.join(' ')).includes(token));

function header(page) {
  const theme = document.documentElement.dataset.theme;
  const accessible = document.documentElement.classList.contains('accessible');
  return `<a class="skip" href="#content">${t('skip')}</a>
  <div class="topline"><div class="wrap top-inner"><span>${t('preview')}</span><a href="${paths.official}">${t('official')} ${icon('outward')}</a></div></div>
  <header class="site-header"><div class="wrap header-inner">
    <a class="brand" href="#home" aria-label="${t('brand')}"><img width="42" height="42" src="./assets/mark.png" alt=""><span>${t('brand')}</span></a>
    <nav class="desktop-nav" aria-label="${t('menu')}">${nav.map(key=>`<a href="#${key}"${active(key,page)}>${t(key)}</a>`).join('')}</nav>
    <div class="header-tools">
      <button class="icon-button" id="open-search" type="button" aria-label="${t('search')}" title="${t('search')}">${icon('search')}</button>
      <label class="sr-only" for="language">${choose(tr('Язык сайта','Сайт теле','Website language'))}</label>
      <select id="language" class="language">${Object.entries(languages).map(([key,label])=>`<option value="${key}" lang="${key}" aria-label="${label}" ${key===lang?'selected':''}>${key.toUpperCase()}</option>`).join('')}</select>
      <button class="icon-button" id="theme" type="button" aria-label="${t('theme')}" title="${t('theme')}" aria-pressed="${theme==='dark'}">${icon(theme==='dark'?'sun':'moon')}</button>
      <button class="icon-button mobile-toggle" id="menu" type="button" aria-label="${t('menu')}" aria-controls="mobile-menu" aria-expanded="${menuOpen}">${icon(menuOpen?'x':'menu')}</button>
    </div>
  </div>
  <nav class="mobile-nav ${menuOpen?'is-open':''}" id="mobile-menu" aria-label="${t('menu')}" ${menuOpen?'':'inert'}><div class="wrap">${[...nav,'book','about','docs'].map(key=>`<a href="#${key}"${active(key,page)}>${t(key)}${icon('arrow')}</a>`).join('')}</div></nav>
  </header>
  <span class="sr-only" id="a11y-state">${accessible?t('accessibility'):''}</span>`;
}

function footer() {
  return `<footer class="footer"><div class="wrap footer-grid">
    <div class="footer-brand"><picture><img class="logo-light" src="./assets/logo-light.jpg" width="116" height="145" alt="${t('brand')}"><img class="logo-dark" src="./assets/logo-dark.jpg" width="116" height="145" alt="${t('brand')}"></picture><p>${t('address')}<br><a href="${tel}">${phone}</a></p></div>
    <div class="footer-links">${['about','patients','docs','contacts'].map(x=>link('#'+x,t(x),'text-link','')).join('')}</div>
    <div class="footer-links">${['news','sitemap'].map(x=>link('#'+x,t(x),'text-link','')).join('')}<button id="accessible" class="text-link" type="button" aria-pressed="${document.documentElement.classList.contains('accessible')}">${t('accessibility')}</button>${external(paths.official,t('official'),'text-link')}</div>
  </div><div class="wrap footer-last"><span>${t('preview')}</span><span>${t('brand')}</span></div></footer>
  <div class="mobile-actions"><a href="${tel}">${icon('phone')}${t('reception')}</a><a href="#book">${t('book')}${icon('arrow')}</a></div>`;
}

function serviceCard(service) {
  return `<a href="#services/${service.id}" class="service-card"><span class="card-icon">${icon(service.icon)}</span><span class="card-arrow">${icon('arrow')}</span><h3>${choose(categories[service.id])}</h3><p>${choose(service.text)}</p></a>`;
}
function serviceCards(items=services) {
  return '<div class="service-grid">' + items.map(serviceCard).join('') + '</div>';
}
function routeTile(key, glyph, href, subtitle) {
  return `<a href="${href}" class="quick-link"><span class="small-icon">${icon(glyph)}</span><span><strong>${t(key)}</strong>${subtitle?'<small>'+subtitle+'</small>':''}</span>${icon('arrow')}</a>`;
}
function infoRibbon() {
  return `<div class="info-ribbon"><a href="#contacts">${icon('pin')}<span><small>${t('visit')}</small><strong>${t('address')}</strong></span></a><a href="#contacts">${icon('clock')}<span><small>${t('hours')}</small><strong>${t('hoursValue')}</strong></span></a><a href="${tel}">${icon('phone')}<span><small>${t('reception')}</small><strong>${phone}</strong></span></a></div>`;
}
function home() {
  return `<div class="wrap">
    <section class="hero">
      <div class="hero-copy"><h1>${t('clinic')}<br><em>${t('university')}</em></h1>
        <p>${t('intro')}</p>
        <div class="buttons">${link('#book',t('book'))}${link('#prices',t('prices'),'button outline','')}</div>
      </div>
      <figure class="hero-figure"><img src="./assets/hero.jpg" alt="${t('photo')}" width="820" height="900" fetchpriority="high"><figcaption>${t('photo')}</figcaption></figure>
    </section>
    ${infoRibbon()}
    <section class="home-services block"><div class="section-head"><h2>${t('overview')}</h2>${link('#services',t('allServices'),'text-link accent')}</div>${serviceCards()}</section>
    <section class="patient-panel block"><div><h2>${t('patients')}</h2><p>${t('bookIntro')}</p>${link('#patients',t('detail'),'button outline')}</div><div class="quick-grid">${routeTile('chooseDoctor','person','#doctors')}${routeTile('oms','shield','#patients/oms')}${routeTile('route','pin','#contacts')}${routeTile('docs','cross','#docs')}</div></section>
    <section class="visit-banner block"><div><h2>${t('contacts')}</h2><p>${t('address')} · ${t('hoursValue')}</p></div>${phoneButton()}</section>
  </div>`;
}

function heading(page, title, lead) {
  return `<div class="page-head"><nav class="breadcrumb" aria-label="${t('sitemap')}"><a href="#home">${t('home')}</a><span aria-hidden="true">/</span><span>${t(page)}</span></nav><h1>${title}</h1>${lead?'<p>'+lead+'</p>':''}</div>`;
}
function pageContent(page, id) {
  if(page==='home') return home();
  let content = '';
  if(page==='services') {
    const service = services.find(item=>item.id===id);
    content = service
      ? heading(page,choose(categories[id]),choose(service.text)) + `<div class="detail-grid"><article class="panel"><h2>${t('book')}</h2><p>${t('bookIntro')}</p><div class="buttons">${link('#book',t('book'))}${link('#prices/'+id,t('prices'),'button outline')}</div></article><aside class="panel"><h2>${t('docs')}</h2>${external(old+service.path,t('sourceRu'),'text-link accent')}<p>${link('#services',t('allServices'),'text-link','')}</p></aside></div>`
      : heading(page,t('services'),t('serviceIntro')) + serviceCards();
  }
  if(page==='doctors') {
    const doctor = doctors.find(d=>d.id===id);
    content = doctor
      ? heading(page,choose(doctor.name),choose(categories[doctor.field])) + doctorDetail(doctor)
      : heading(page,t('doctors'),t('doctorsIntro')) + filterForm('doctorHint',[...new Set(doctors.map(d=>d.field))]);
  }
  if(page==='prices') {
    content = heading(page,t('prices'),t('priceIntro')) + `<div class="price-notice">${icon('clock')}<span>${t('priceLanguage')}</span>${external(archive.sources.prices,t('sourceRu'),'text-link accent')}<button id="print-prices" class="text-link" type="button">${t('print')}</button></div>` + filterForm('priceHint',[...new Set(archive.prices.map(p=>p.group))]);
  }
  if(page==='patients') {
    content = heading(page,t('patients'),choose(tr('Порядок приёма, документы и помощь с организационными вопросами.','Кабул итү тәртибе, документлар һәм оештыру мәсьәләләрендә ярдәм.','Appointments, documents and answers to administrative questions.'))) + `<div class="patient-layout"><section class="faq">${patientTopics.map((topic,i)=>`<details ${id==='oms'&&i===0?'open':''}><summary>${choose(topic.title)}<span>${icon('plus')}</span></summary><div><p>${choose(topic.text)}</p>${topic.link?link(topic.link,choose(topic.label),'text-link accent',''):''}</div></details>`).join('')}</section><aside class="panel contact-panel"><h2>${t('book')}</h2><p>${t('bookIntro')}</p>${phoneButton()}${external(paths.quality,t('quality'),'text-link accent')}</aside></div>`;
  }
  if(page==='contacts') {
    content = heading(page,t('contacts'),t('address')) + infoRibbon() + `<div class="detail-grid contact-details"><section class="panel"><h2>${t('route')}</h2><p>${t('routeText')}</p>${external(paths.map,t('map'))}</section><section class="panel"><h2>${t('reception')}</h2><p>${t('saturday')}</p>${phoneButton()}</section></div><details id="contact-map" class="contact-details"><summary>${t('showMap')}<span>${icon('plus')}</span></summary><div id="map-body"></div></details>`;
  }
  if(page==='about') {
    content = heading(page,t('about'),t('aboutIntro')) + `<div class="detail-grid"><div class="panel official-list">${itemLinks(aboutLinks.map(([label,where])=>[label,old+where]))}</div><aside class="panel about-aside"><img class="logo-light" src="./assets/logo-light.jpg" alt="${t('brand')}"><img class="logo-dark" src="./assets/logo-dark.jpg" alt="${t('brand')}">${link('#docs',t('docs'),'text-link accent')}</aside></div>${gallery()}`;
  }
  if(page==='docs') content = heading(page,t('docs'),t('documentsIntro')) + `<div class="panel official-list">${itemLinks(documents)}</div>`;
  if(page==='book') content = heading(page,t('book'),t('bookIntro')) + `<div class="detail-grid book-grid"><article class="panel"><span class="card-icon">${icon('phone')}</span><h2>${t('askReception')}</h2><p>${t('address')}<br>${t('hoursValue')}</p>${phoneButton()}<p class="small-note">${t('saturday')}</p></article><article class="panel"><span class="card-icon">${icon('person')}</span><h2>${t('callback')}</h2><p>${t('callbackBody')}</p>${link('#doctors',t('chooseDoctor'),'button outline')}${link(archive.sources.roster,t('originalProfiles'),'text-link accent','')}</article></div>`;
  if(page==='news') {
    const article = archive.news.find(a=>a.url.split('/')[2]===id);
    content = article
      ? heading(page,escape(article.title),t('sourceRu')) + `<article class="panel"><p>${t('newsIntro')}</p>${external(old+article.url,t('source'))}<p>${link('#news',t('back'),'text-link','')}</p></article>`
      : heading(page,t('news'),t('newsIntro')) + filterForm('newsHint');
  }
  if(page==='sitemap') content = heading(page,t('sitemap')) + `<div class="panel official-list">${routeNames.map(key=>link('#'+key,t(key),'row-link')).join('')}</div>`;
  return '<div class="wrap inner-page">'+content+'</div>';
}
function itemLinks(items) {
  return items.map(([label,href])=>external(href,choose(label),'row-link')).join('');
}
function gallery() {
  const [id,label]=photos[0];
  return `<section class="clinic-gallery" aria-labelledby="gallery-title"><div class="section-head"><h2 id="gallery-title">${t('gallery')}</h2>${external(paths.official,t('official'),'text-link accent')}</div><figure><div class="gallery-image"><img id="clinic-photo" src="./assets/clinic-${id}.jpg" alt="${choose(label)}" width="924" height="326" loading="lazy"></div><figcaption><span id="clinic-caption" aria-live="polite">${choose(label)} · 1 / ${photos.length}</span><div class="gallery-controls"><button id="photo-back" class="icon-button" aria-label="${t('previousPhoto')}" type="button">${icon('arrow')}</button><button id="photo-next" class="icon-button" aria-label="${t('nextPhoto')}" type="button">${icon('arrow')}</button></div></figcaption></figure></section>`;
}
function connectGallery() {
  const image=document.querySelector('#clinic-photo');
  if(!image) return;
  const caption=document.querySelector('#clinic-caption');
  let position=0;
  function move(direction) {
    position=(position+direction+photos.length)%photos.length;
    const [id,label]=photos[position];
    image.src='./assets/clinic-'+id+'.jpg';
    image.alt=label[lang];
    caption.textContent=label[lang]+' · '+(position+1)+' / '+photos.length;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.documentElement.classList.contains('accessible')) {
      image.animate([{opacity:.55,transform:'scale(1.015)'},{opacity:1,transform:'scale(1)'}],{duration:285,easing:'ease-out'});
    }
  }
  document.querySelector('#photo-back').addEventListener('click',()=>move(-1));
  document.querySelector('#photo-next').addEventListener('click',()=>move(1));
}
function filterForm(hint, groups=[]) {
  return `<div class="filters"><label class="filter-field">${icon('search')}<span class="sr-only">${t(hint)}</span><input id="filter-query" type="search" autocomplete="off" placeholder="${t(hint)}" value="${escape(listState.query||'')}"></label>${groups.length?`<label class="filter-select"><span class="sr-only">${t('all')}</span><select id="filter-group"><option value="">${t('all')}</option>${groups.map(group=>`<option value="${group}" ${group===listState.group?'selected':''}>${choose(categories[group])}</option>`).join('')}</select></label>`:''}</div><div id="results"></div>`;
}
function doctorDetail(doctor) {
  const source = old+'/doctor/'+doctor.legacy+'/';
  const form = doctor.id==='saleev-rinat-akhmedullovich' ? t('feedback') : t('profile');
  return `<div class="detail-grid"><article class="panel"><div class="initials large">${initials(doctor.name[lang])}</div><h2>${choose(categories[doctor.field])}</h2><p>${t('doctorsIntro')}</p>${phoneButton()}</article><aside class="panel"><h2>${form}</h2><p>${t('callbackBody')}</p>${external(source,t('official'))}<p>${link('#doctors',t('allDoctors'),'text-link','')}</p></aside></div>`;
}
const initials = name => escape(name.split(/\s+/).slice(0,2).map(p=>p[0]).join(''));
function doctorCard(doctor) {
  return `<a class="doctor-card" href="#doctors/${doctor.id}"><span class="initials">${initials(doctor.name[lang])}</span><div><h3>${choose(doctor.name)}</h3><p>${choose(categories[doctor.field])}</p></div>${icon('arrow')}</a>`;
}
function updateResults(page) {
  const results = document.querySelector('#results');
  if(!results) return;
  const q = listState.query||'';
  const filter = listState.group||'';
  const limit = listState.limit||perPage;
  let items, inner;
  if(page==='doctors') {
    items = doctors.filter(d=>(!filter||d.field===filter)&&matches(q,...Object.values(d.name),...Object.values(categories[d.field])));
    inner = '<div class="doctor-grid">'+items.slice(0,limit).map(doctorCard).join('')+'</div>';
  }
  if(page==='prices') {
    items = archive.prices.filter(p=>(!filter||p.group===filter)&&matches(q,p.name,p.code,p.section,...Object.values(categories[p.group])));
    inner = `<table class="price-table"><thead><tr><th scope="col">${t('priceCode')}</th><th scope="col">${t('priceService')}</th><th scope="col">${t('priceAmount')}</th></tr></thead><tbody>${items.slice(0,limit).map(p=>`<tr><td>${escape(p.code)}</td><th scope="row" lang="ru">${escape(p.name)}</th><td>${escape(p.amount)}</td></tr>`).join('')}</tbody></table>`;
  }
  if(page==='news') {
    items = archive.news.filter(item=>matches(q,item.title));
    inner = '<div class="news-list">'+items.slice(0,limit).map(item=>link('#news/'+item.url.split('/')[2],escape(item.title),'row-link')).join('')+'</div>';
  }
  if(!items) return;
  results.innerHTML = `<p class="result-count" aria-live="polite">${t('result')} · ${items.length}</p>`+(items.length?inner:`<div class="empty">${t('noResults')}</div>`)+(items.length>limit?`<button id="load-more" class="button outline more" type="button">${t('more')}</button>`:'');
  document.querySelector('#load-more')?.addEventListener('click',()=>{
    listState.limit=limit+perPage;
    updateResults(page);
    document.querySelector('#load-more')?.focus({preventScroll:true});
  });
}
function openSearch() {
  dialog.innerHTML = `<form method="dialog"><h2 id="dialog-title">${t('search')}</h2><button class="icon-button" aria-label="${t('close')}">${icon('x')}</button></form>
  <label class="filter-field"><span class="sr-only">${t('search')}</span>${icon('search')}<input id="site-query" type="search" placeholder="${t('searchHint')}" autocomplete="off"></label><div id="search-results"></div>`;
  const field = dialog.querySelector('#site-query');
  const index = [
    ...routeNames.map(key=>({label:ui[key],href:'#'+key})),
    ...services.map(item=>({label:categories[item.id],href:'#services/'+item.id,text:Object.values(item.text).join(' ')})),
    ...doctors.map(item=>({label:item.name,href:'#doctors/'+item.id,text:Object.values(categories[item.field]).join(' ')})),
  ];
  const results = dialog.querySelector('#search-results');
  function show() {
    const found = index.filter(x=>matches(field.value,...Object.values(x.label),x.text||'')).slice(0,12);
    const foundPrices = field.value.trim().length>2 && archive.prices.some(p=>matches(field.value,p.name,p.code));
    results.innerHTML = found.map(item=>link(item.href,choose(item.label),'row-link')).join('')+(foundPrices?link('#prices',t('prices'),'row-link'):'')+(!found.length&&!foundPrices?`<p>${t('noResults')}</p>`:'');
    results.querySelectorAll('a').forEach(anchor=>anchor.addEventListener('click',()=>{
      if(anchor.getAttribute('href')==='#prices'&&foundPrices) listState={route:'prices/',query:field.value};
      dialog.close();
      if(anchor.hash===location.hash) render(false);
    }));
  }
  field.addEventListener('input',show);
  show();
  dialog.showModal();
  field.focus();
}

function render(routeChange = false, focusId) {
  const [page,id] = locationRoute();
  const current = page+'/'+id;
  if (listState.route!==current) {
    listState = {route:current,group:page==='prices'&&Object.hasOwn(categories,id)?id:''};
  }
  section = current;
  document.documentElement.lang = lang;
  document.title = page==='home' ? t('brand') : t(page)+' · '+t('brand');
  root.innerHTML = header(page)+`<main id="content" class="screen" tabindex="-1">${pageContent(page,id)}</main>`+footer();
  document.querySelector('.skip').addEventListener('click',event=>{event.preventDefault();document.querySelector('main').focus();});
  document.querySelector('#theme').addEventListener('click',()=>{
    const theme=document.documentElement.dataset.theme==='dark'?'light':'dark';
    document.documentElement.dataset.theme=theme;
    document.querySelector('meta[name=theme-color]').content=theme==='dark'?'#171214':'#f7f3ed';
    storage.save('dental-theme',theme);
    render(false,'theme');
  });
  document.querySelector('#language').addEventListener('change',event=>{
    lang=event.target.value;
    storage.save('dental-lang',lang);
    const url=new URL(location.href);
    url.searchParams.set('lang',lang);
    history.replaceState(null,'',url);
    render(false,'language');
  });
  document.querySelector('#menu').addEventListener('click',()=>{
    menuOpen=!menuOpen;
    const button=document.querySelector('#menu'), menu=document.querySelector('#mobile-menu');
    button.setAttribute('aria-expanded',menuOpen);
    button.innerHTML=icon(menuOpen?'x':'menu');
    menu.inert=!menuOpen;
    menu.classList.toggle('is-open',menuOpen);
  });
  document.querySelector('#accessible').addEventListener('click',()=>{
    const enabled=document.documentElement.classList.toggle('accessible');
    storage.save('dental-accessible',enabled);
    render(false,'accessible');
  });
  document.querySelector('#open-search').addEventListener('click',openSearch);
  connectGallery();
  const map=document.querySelector('#contact-map');
  map?.addEventListener('toggle',()=>{
    if (!map.open || map.querySelector('iframe')) return;
    const frame=document.createElement('iframe');
    frame.src=paths.mapEmbed;
    frame.title=t('map');
    frame.referrerPolicy='no-referrer';
    map.querySelector('#map-body').append(frame);
  });
  document.querySelector('#print-prices')?.addEventListener('click',()=>{
    const previous=listState.limit;
    listState.limit=archive.prices.length;
    updateResults('prices');
    window.print();
    listState.limit=previous;
    updateResults('prices');
  });
  document.querySelector('#filter-query')?.addEventListener('input',event=>{listState.query=event.target.value;listState.limit=perPage;updateResults(page);});
  document.querySelector('#filter-group')?.addEventListener('change',event=>{listState.group=event.target.value;listState.limit=perPage;updateResults(page);});
  updateResults(page);
  if (routeChange) {
    scrollTo(0,0);
    document.querySelector('main').focus({preventScroll:true});
  } else if (focusId) {
    document.getElementById(focusId)?.focus({preventScroll:true});
  }
}
window.addEventListener('hashchange',()=>{menuOpen=false;render(locationRoute().join('/')!==section);});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menuOpen&&!dialog.open) document.querySelector('#menu')?.click();});
render();
