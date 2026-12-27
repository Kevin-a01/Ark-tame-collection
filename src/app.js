import { maps, checklistCreatureIds, isSpecialTame } from './data/maps.js?v=3';
import { creatures } from './data/creatures.js?v=3';
import { progressFor, toggleSlot, sumProgress, slotLabels } from './progress.js';
import { pictureUrl, pictureSource } from './images.js';

const icons={
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',checkcircle:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',circle:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z M9 3v15m6-12v15"/>',compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6 6-2Z"/>',paw:'<ellipse cx="6" cy="8" rx="2.4" ry="3"/><ellipse cx="12" cy="5.5" rx="2.4" ry="3"/><ellipse cx="18" cy="8" rx="2.4" ry="3"/><path d="M5 18c0-3 3.5-6 7-6s7 3 7 6c0 3-3.5 3.5-7 1.5C8.5 21.5 5 21 5 18Z"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',filter:'<path d="M4 7h16M7 12h10m-7 5h4"/>',sort:'<path d="M7 4v16m-3-3 3 3 3-3M14 5h6m-6 5h4m-4 5h2"/>',chevron:'<path d="m6 9 6 6 6-6"/>',list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/>',refresh:'<path d="M20 11a8 8 0 1 0-2 6m2-13v7h-7"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',check:'<path d="m5 12 4 4L19 6"/>',square:'<rect x="4" y="4" width="16" height="16" rx="3"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',leaf:'<path d="M20 4C8 3 4 7 5 14c1 6 9 6 12 1 2-3 2-7 3-11Z M4 20l10-10"/>',wing:'<path d="M3 19c4-3 5-9 13-13 3-2 5-1 5-1-2 6-3 11-11 13l-7 1Z M7 16l8-6"/>',wave:'<path d="M3 6c3-4 6 4 9 0s6 4 9 0M3 12c3-4 6 4 9 0s6 4 9 0M3 18c3-4 6 4 9 0s6 4 9 0"/>',spark:'<path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>'
};
const ico=(name,cls='')=>'<svg aria-hidden="true" class="ico '+cls+'" viewBox="0 0 24 24">'+(icons[name]||icons.paw)+'</svg>';
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=ico(e.dataset.icon));
const storageKey='ark-tame-collection-v1';let saved={};try{saved=JSON.parse(localStorage.getItem(storageKey)||'{}')||{}}catch{};let mapId=maps.some(m=>m.id===saved.map)?saved.map:'island',checked=saved.checked&&typeof saved.checked==='object'?saved.checked:{},mode='map',filter='all',layout=saved.layout==='list'?'list':'grid',query='',category='all',sort='default',includeSpecial=saved.includeSpecial===true;
const $=id=>document.getElementById(id);
const pairKey=(m,c)=>m+':'+c;
const statusFor=(m,c)=>progressFor(creatures[c],checked[pairKey(m,c)]);
const isTamed=(m,c)=>statusFor(m,c).started;
const isComplete=(m,c)=>statusFor(m,c).complete;
const save=()=>{try{localStorage.setItem(storageKey,JSON.stringify({map:mapId,checked,layout,includeSpecial}))}catch{}};
const mapPairs=m=>checklistCreatureIds(m, includeSpecial).map(id=>({map:m,creature:creatures[id]}));
const mapProgress=m=>sumProgress(mapPairs(m),checked);
const count=m=>mapProgress(m).count;
const targetCount=m=>mapProgress(m).total;
const typeIcon=t=>({Land:'paw',Flygande:'wing',Vatten:'wave',Special:'spark'}[t]||'paw');
let toastTimer;
function toast(message){$('toast').textContent=message;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2400)}
function current(){return maps.find(m=>m.id===mapId)||maps[0]}
function allPairs(){return maps.flatMap(mapPairs)}
function pairs(){if(mode==='collection')return allPairs().filter(p=>isTamed(p.map.id,p.creature.id));if(mode==='overview')return allPairs();return mapPairs(current())}
function mapNav(){const total=maps.reduce((a,m)=>a+count(m),0);$('totalTamed').textContent=total;$('mobileTotal').textContent=total;const select=$('mobileMap');select.innerHTML='<option value="overview">Alla kartor / Översikt</option>'+maps.map(m=>'<option value="'+m.id+'">'+m.name+' ('+count(m)+'/'+targetCount(m)+')</option>').join('')+'<option value="collection">Mina tämjda</option>';select.value=mode==='map'?mapId:mode;document.querySelectorAll('[data-nav]').forEach(b=>b.classList.toggle('active',b.dataset.nav===mode));$('mapNav').innerHTML=maps.map(m=>'<button class="nav-button map-btn '+(mode==='map'&&m.id===mapId?'active':'')+'" data-map="'+m.id+'" '+(mode==='map'&&m.id===mapId?'aria-current="page"':'')+'><span class="map-icon">'+ico('map')+'</span><span class="map-title">'+m.name+'</span><span class="nav-count">'+count(m)+'/'+targetCount(m)+'</span></button>').join('')}
function stats(){const m=current(),list=mode==='map'?mapPairs(m):allPairs(),progress=sumProgress(list,checked),total=progress.total,tamed=progress.count,pct=total?Math.round(tamed/total*100):0;const name=mode==='map'?m.name:mode==='overview'?'Alla kartor':'Mina tämjda';$('crumbMap').textContent=name;$('heroTitle').textContent=name;$('mapType').textContent=mode==='map'?m.kind:'Din samling';$('heroDescription').textContent=mode==='map'?m.desc:mode==='overview'?'Följ dina framsteg genom alla kartor i ARK: Survival Evolved.':'Alla varelser du har markerat som tämjda, organiserade per karta.';$('heroTotal').textContent=list.length;$('heroTamed').textContent=tamed;$('progressNumber').textContent=pct+'%';$('progressFraction').textContent=tamed+' / '+total;$('progressBar').style.width=pct+'%';$('tamedCount').textContent=tamed;$('remainingCount').textContent=total-tamed;$('catalogTitle').textContent=mode==='collection'?'Din samling':'Tämjbara varelser';$('catalogSubtitle').textContent=mode==='collection'?'Här hittar du alla dina tämjda varelser per karta.':'Markera hane och hona separat där arten har kön.'}
// The data is maintained locally; escape text in rendered HTML anyway.
const esc = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
function picture(c, detail=false) {
  return '<span class="creature-picture '+(detail?'detail-picture':'')+'">'+
    '<span class="picture-fallback" aria-hidden="true">'+ico(typeIcon(c.type))+'</span>'+
    '<img src="'+esc(pictureUrl(c))+'" alt="'+esc(c.name)+'" loading="'+(detail?'eager':'lazy')+'" decoding="async" referrerpolicy="no-referrer" width="72" height="72" data-creature-image></span>';
}
function checkControls(m,c,detail=false) {
  const key=pairKey(m.id,c.id), status=statusFor(m.id,c.id);
  const buttons=status.slots.map(slot=>{
    const active=status.selected.includes(slot);
    const label=slotLabels[slot];
    const symbol=slot==='male'?'♂':slot==='female'?'♀':'';
    return '<button class="check-button sex-check '+(active?'checked':'')+'" data-check="'+esc(key)+'" data-slot="'+slot+'" aria-pressed="'+active+'" aria-label="'+esc(c.name+' på '+m.name+': '+label)+'">'+ico(active?'checkcircle':'square')+
      (symbol?'<span class="sex-symbol '+slot+'" aria-hidden="true">'+symbol+'</span>':'')+'<span>'+label+'</span></button>';
  }).join('');
  return '<div class="tame-controls '+(detail?'detail-controls':'')+'">'+
    '<div class="sex-buttons">'+buttons+'</div>'+
    (status.legacy?'<div class="legacy-progress"><span>Tidigare tämjd – välj kön</span><button class="legacy-clear" data-check="'+esc(key)+'" data-slot="legacy" aria-label="Ta bort tidigare markering för '+esc(c.name)+'">'+ico('x')+'</button></div>':'')+
    '</div>';
}
function card(p){
  const c=p.creature,m=p.map,status=statusFor(m.id,c.id);
  const state=status.complete?'tamed':status.started?'partial':'';
  return '<article class="creature '+state+'"><div class="creature-body">'+
    '<button class="creature-details" data-detail="'+esc(pairKey(m.id,c.id))+'" aria-label="Visa information om '+esc(c.name)+' på '+esc(m.name)+'">'+picture(c)+
    '<span class="creature-text"><span class="creature-name">'+esc(c.name)+'</span><span class="creature-info">'+ico(typeIcon(c.type))+'<span>'+esc(c.type)+' · '+esc(c.variant)+(isSpecialTame(m,c.id)?' · Specialtame':'')+(mode!=='map'?' · '+esc(m.name):'')+'</span></span></span></button>'+
    checkControls(m,c)+'</div></article>';
}
function renderCards(){const base=pairs(),tamed=base.filter(p=>isComplete(p.map.id,p.creature.id)).length;$('allTab').textContent=base.length;$('tamedTab').textContent=tamed;$('untamedTab').textContent=base.length-tamed;document.querySelectorAll('[data-filter]').forEach(b=>{b.classList.toggle('active',b.dataset.filter===filter);b.setAttribute('aria-pressed',String(b.dataset.filter===filter))});let list=base.filter(p=>{const c=p.creature,t=isComplete(p.map.id,c.id);return(query===''||(c.name+' '+p.map.name).toLowerCase().includes(query.toLowerCase()))&&(category==='all'||category===c.type)&&(filter==='all'||(filter==='tamed'?t:!t))});if(sort==='az'||sort==='za')list.sort((a,b)=>(sort==='az'?1:-1)*a.creature.name.localeCompare(b.creature.name));else if(sort==='untamed')list.sort((a,b)=>Number(isComplete(a.map.id,a.creature.id))-Number(isComplete(b.map.id,b.creature.id)));$('results').textContent=list.length+(list.length===1?' varelse':' varelser');$('cards').classList.toggle('list-view',layout==='list');$('gridView').classList.toggle('active',layout==='grid');$('listView').classList.toggle('active',layout==='list');$('cards').innerHTML=list.length?list.map(card).join(''):'<div class="empty">'+ico(filter==='tamed'||mode==='collection'?'checkcircle':'search')+'<h3>'+(filter==='tamed'||mode==='collection'?'Inga varelser matchar ännu':'Inga varelser matchar')+'</h3><p>'+(mode==='collection'?'Välj en karta och markera dina första varelser.':'Ändra dina filter eller sök efter en annan varelse.')+'</p><button id="emptyReset">'+(mode==='collection'?'Till The Island':'Visa alla varelser')+'</button></div>'}
function render(){$('includeSpecial').checked=includeSpecial;mapNav();stats();renderCards()}
function resetFilters(){query='';filter='all';category='all';sort='default';$('search').value='';$('category').value='all';$('sort').value='default'}
function choose(id){mode='map';mapId=id;resetFilters();save();render();window.scrollTo({top:0,behavior:'smooth'})}
function toggleCheck(key,slot){
  const [m,c]=key.split(':');
  if(!maps.some(x=>x.id===m&&checklistCreatureIds(x,includeSpecial).includes(c)))return;
  const creature=creatures[c], before=statusFor(m,c);
  if(!before.slots.includes(slot)&&!(slot==='legacy'&&before.legacy))return;
  const next=toggleSlot(creature,checked[key],slot);
  if(next)checked[key]=next;else delete checked[key];
  save();
  const dialogOpen=$('detail').open;
  render();
  if(dialogOpen)detail(key,true);
  const after=statusFor(m,c);
  toast(creature.name+' · '+slotLabels[slot]+(after.selected.includes(slot)?' markerad':' avmarkerad'));
  // Keep keyboard focus on the same action after re-rendering.
  const scope=dialogOpen?$('detail'):$('cards');
  const same=Array.from(scope.querySelectorAll('[data-check]')).find(b=>b.dataset.check===key&&b.dataset.slot===slot);
  const nextFocus=same||Array.from(scope.querySelectorAll('[data-check]')).find(b=>b.dataset.check===key);
  nextFocus?.focus({preventScroll:true});
}
function detail(key,refresh=false){
  const [mid,cid]=key.split(':'),m=maps.find(x=>x.id===mid),c=creatures[cid];
  if(!m||!c||!checklistCreatureIds(m,includeSpecial).includes(cid))return;
  const locations=maps.filter(x=>checklistCreatureIds(x,includeSpecial).includes(cid)).map(x=>x.name).join(', ');
  $('detailContent').innerHTML='<div class="dialog-inner"><button class="dialog-close" id="closeDialog" aria-label="Stäng">'+ico('x')+'</button>'+
    '<div class="dialog-creature-heading">'+picture(c,true)+'<h2>'+esc(c.name)+'</h2></div>'+
    '<dl><dt>Typ</dt><dd>'+esc(c.type)+'</dd><dt>Variant</dt><dd>'+esc(c.variant)+'</dd><dt>Kön</dt><dd>'+(c.hasSex?'Hane och hona':'Inget separat kön i ASE')+'</dd>'+
    ((m.specialNotes?.[cid]||c.note)?'<dt>Tämjning</dt><dd>'+esc(m.specialNotes?.[cid]||c.note)+'</dd>':'')+
    '<dt>Vald karta</dt><dd>'+esc(m.name)+'</dd><dt>Finns i checklistan</dt><dd>'+esc(locations)+'</dd></dl>'+
    checkControls(m,c,true)+
    '<a href="https://ark.wiki.gg/wiki/'+encodeURIComponent(c.wikiPage.replaceAll(' ','_'))+'" target="_blank" rel="noopener">Läs mer på ARK Community Wiki</a>'+
    '<a class="picture-source" href="'+esc(pictureSource(c))+'" target="_blank" rel="noopener">Bildkälla: ARK Wiki / Studio Wildcard</a></div>';
  if(!refresh)$('detail').showModal();
}
// A missing or blocked remote image must never break the checklist.
document.addEventListener('error',event=>{
  if(event.target instanceof HTMLImageElement && event.target.hasAttribute('data-creature-image'))event.target.hidden=true;
},true);
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.map)choose(b.dataset.map);else if(b.dataset.nav){mode=b.dataset.nav;resetFilters();render();window.scrollTo({top:0,behavior:'smooth'})}else if(b.dataset.filter){filter=b.dataset.filter;renderCards()}else if(b.dataset.check)toggleCheck(b.dataset.check,b.dataset.slot);else if(b.dataset.detail)detail(b.dataset.detail);else if(b.id==='closeDialog')$('detail').close();else if(b.id==='emptyReset'){if(mode==='collection')choose('island');else{resetFilters();renderCards()}}else if(b.id==='gridView'||b.id==='listView'){layout=b.id==='listView'?'list':'grid';save();renderCards()}else if(b.id==='reset'||b.id==='mobileReset'){if(confirm('Vill du återställa checklistorna för alla kartor på den här enheten?')){checked={};save();render();toast('Progress återställd')}}});
$('includeSpecial').addEventListener('change',e=>{includeSpecial=e.target.checked;save();render()});
$('mobileMap').addEventListener('change',e=>{const val=e.target.value;if(val==='overview'||val==='collection'){mode=val;resetFilters();render();window.scrollTo({top:0,behavior:'smooth'})}else choose(val)});$('detail').addEventListener('click',e=>{if(e.target===$('detail'))$('detail').close()});$('search').addEventListener('input',e=>{query=e.target.value.trim();renderCards()});$('category').addEventListener('change',e=>{category=e.target.value;renderCards()});$('sort').addEventListener('change',e=>{sort=e.target.value;renderCards()});document.querySelector('.brand').addEventListener('click',e=>{e.preventDefault();choose('island')});
render();
