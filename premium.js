const motion=!matchMedia('(prefers-reduced-motion:reduce)').matches
if(!motion){film.autoplay=false;film.pause()}
let page=0,only=false,shortlist=new Set(JSON.parse(localStorage.getItem('univia-saved')||'[]'))
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){e.target.classList.add('enter');observer.unobserve(e.target)}
}),{rootMargin:'0px 0px -2% 0px'})
function reveal(){
 document.querySelectorAll('.tile,.card,article,section h2,details').forEach((el,i)=>{
 if(!el.classList.contains('enter')){
 el.style.setProperty('--delay',(i%3)*65+'ms')
 observer.observe(el)
 }
 })
}
function updateSaved(){
 saved.textContent=(only?'♥ ':'♡ ')+'Saved ('+shortlist.size+')'
 saved.setAttribute('aria-pressed',only)
 document.querySelectorAll('.heart').forEach(btn=>{
 let i=+btn.dataset.id,active=shortlist.has(i)
 btn.textContent=active?'♥':'♡'
 btn.setAttribute('aria-label',(active?'Remove ':'Save ')+dest[i][1])
 btn.setAttribute('aria-pressed',active)
 })
}
function toggle(i){
 if(shortlist.has(i))shortlist.delete(i);else shortlist.add(i)
 localStorage.setItem('univia-saved',JSON.stringify([...shortlist]))
 if(only)render();else updateSaved()
}
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
function render(){
 let results=dest.map((d,i)=>i).filter(i=>(!only||shortlist.has(i))&&norm(dest[i].slice(0,6).join(' ')+' '+({US:'USA',GB:'UK',AE:'UAE',TR:'Turkey'}[dest[i][0]]||'')).includes(norm(query.value.trim())))
 page=Math.min(page,Math.max(0,Math.ceil(results.length/6)-1))
 let start=page*6
 tiles.innerHTML=results.slice(start,start+6).map(i=>{
 let [code,country,city,uni,url,subject]=dest[i]
 return '<div class=tile><button onclick="countryInfo('+i+')"><img loading=lazy src="'+code+'.webp" alt=""><strong>'+country+'</strong><small>'+city+' &nbsp;·&nbsp; '+subject+' &nbsp; ↗</small></button><button class=heart data-id='+i+' onclick="toggle('+i+')"></button></div>'
 }).join('')||'<p>'+(only&&!shortlist.size?'Tap a heart to save a destination here.':'No matches. Try a different city or subject.')+'</p>'
 counter.textContent=results.length?(start+1)+' – '+Math.min(start+6,results.length)+' of '+results.length:'0 results'
 prev.disabled=!page;next.disabled=start+6>=results.length
 updateSaved();reveal()
}
function countryInfo(i){
 let [code,country,city,uni,url,subject,tip,credit]=dest[i]
 openPanel('<img src="'+code+'.webp" alt="'+city+'"><small>'+city+' · <a target="_blank" href="'+credit+'">Photo & licence</a></small><h2>Study in '+country+'</h2><b>'+subject+'</b><h3>'+uni+'</h3><p>'+tip+'</p><div class=actions><button onclick="book('+(6+i)+')">Ask an advisor ↗</button><a target="_blank" href="https://'+url+'">University site ↗</a></div>')
}
saved.onclick=()=>{only=!only;page=0;render()}
query.oninput=()=>{page=0;render()}
prev.onclick=()=>turn(-1);next.onclick=()=>turn(1)
function turn(n){page+=n;render();destinations.scrollIntoView()}
render()
document.querySelectorAll('article').forEach(a=>a.insertAdjacentHTML('beforeend','<button onclick="book()">Talk to an advisor ↗</button>'))
document.querySelector('#universities select').addEventListener('change',reveal)
panel.addEventListener('click',e=>{if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left)panel.close()})

if(motion)window.addEventListener('scroll',()=>{if(scrollY<innerHeight)film.style.transform='translateY('+scrollY*.26+'px) scale('+(1+scrollY*.00013)+')'},{passive:true})
const pictures=['4794.jpg','photo-1434030216411-0b793f4b4173.jpg','photo-1523580846011-d3a5bc25702b.jpg','photo-1523240795612-9a054b0db644.jpg','4560.jpg','4519.jpg']
document.querySelectorAll('article').forEach((a,i)=>{
 const photo=new Image()
 photo.src=pictures[i];photo.loading='lazy';photo.alt=''
 a.prepend(photo)
})
