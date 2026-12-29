// Natural Earth 1:50m country boundaries and label points, in destination order.
const points=[[-97.482602, 39.538479], [-2.116346, 54.402739], [-101.9107, 60.324287], [134.04972, -24.129522], [9.678348, 50.961733], [138.44217, 36.142538], [2.552275, 46.696113], [11.076907, 44.732482], [5.61144, 52.422211], [172.787, -39.759], [-7.798588, 53.078726], [103.816925, 1.366587], [128.129504, 36.384924], [-3.464718, 40.090953], [7.463965, 46.719114], [19.01705, 65.85918], [9.018163, 55.966965], [27.276449, 63.252361], [9.679975, 61.357092], [14.130515, 47.518859], [4.800448, 50.785392], [-8.271754, 39.606675], [19.490468, 51.990316], [15.377555, 49.882364], [19.447867, 47.086841], [21.72568, 39.492763], [34.508268, 39.345388], [54.547256, 23.466285], [51.143509, 25.237383], [44.6996, 23.806908], [79.358105, 22.686852], [106.337289, 32.498178], [113.83708, 2.528667], [101.073198, 15.45974], [101.892949, -0.954404], [105.387292, 21.715416], [23.665734, -29.708776], [29.445837, 26.186173], [-49.55945, -12.098687], [-102.289448, 23.919988], [-64.173331, -33.501159], [-72.318871, -38.151771]]
const globe=document.querySelector('#planet')
globe.insertAdjacentHTML('beforeend','<output id="hint">Drag to rotate · Tap a country</output><select id="countries" aria-label="Choose a study destination"><option value="">Choose a country</option>'+dest.map((d,i)=>[d[1],i]).sort().map(([name,i])=>'<option value="'+i+'">'+name+'</option>').join('')+'</select>')
const hint=globe.querySelector('output'),pick=globe.querySelector('select')
function universities(i){
 const [,name,,school,url]=dest[i]
 const list=new Map([[school,url]])
 schools.forEach(([n,c,u])=>{if(c.endsWith(name))list.set(titleOf(n),u)})
 openPanel('<small>STUDY DESTINATION</small><h2>'+name+'</h2><p>Listed universities</p>'+Array.from(list,([n,u])=>'<a class="uniLink" target="_blank" rel="noopener" href="https://'+u+'">'+n+' <b>↗</b></a>').join('')+'<div class=actions><button onclick="countryInfo('+i+')">Explore destination →</button></div>')
}
let yaw=42,pitch=23,manual=false
pick.onchange=()=>{
 if(!pick.value)return
 const i=Number(pick.value)
 ;[yaw,pitch]=points[i];manual=true;pick.value='';universities(i)
}
async function pixels(src,w,h){
 const image=new Image();image.src=src;await image.decode()
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0,w,h)
 return ctx.getImageData(0,0,w,h).data
}
Promise.all([pixels('earth.jpg',2048,1024),pixels('regions.png',4096,2048)]).then(([tex,regions])=>{
 const n=480,r=n/2,rad=Math.PI/180,c=earth.getContext('2d')
 earth.width=earth.height=n
 const frame=c.createImageData(n,n),out=frame.data,uv=new Int32Array(n*n),light=new Float32Array(n*n),rim=new Float32Array(n*n)
 let oldPitch,oldShift,drag,visible=false,last,marks=[]
 function rotate(latitude){
  const a=Math.cos(latitude*rad),b=Math.sin(latitude*rad)
  for(let i=0;i<n*n;i++){
   let x=(i%n-r)/r,y=(r-Math.floor(i/n))/r,z=Math.sqrt(1-x*x-y*y)
   if(!(z>0))continue
   const lon=Math.atan2(x,z*a-y*b),lat=Math.asin(y*a+z*b)
   uv[i]=(Math.min(1023,Math.floor(512-lat*1024/Math.PI))*2048+1024+Math.floor(lon*1024/Math.PI))
   light[i]=.31+.94*Math.max(0,.8*z-.48*x+.35*y);rim[i]=(1-z)**3*175
   out[4*i+3]=255
  }
 }
 function draw(){
  const shift=Math.round(yaw*2048/360)
  if(oldPitch===pitch&&oldShift===shift)return
  if(oldPitch!==pitch)rotate(pitch)
  oldPitch=pitch;oldShift=shift
  for(let i=0;i<n*n;i++){
   if(!out[i*4+3])continue
   let j=((uv[i]&~2047)+((uv[i]+shift)&2047))*4,k=i*4,l=light[i],h=rim[i]
   out[k]=tex[j]*l+h*.7+12;out[k+1]=tex[j+1]*l+h*.78+6;out[k+2]=tex[j+2]*l+h+31
  }
  c.putImageData(frame,0,0)
  marks=[]
  points.forEach(([lon,lat],i)=>{
   const t=(lon-yaw)*rad,v=lat*rad,p=pitch*rad,z=Math.cos(t)*Math.cos(v)
   if(z*Math.cos(p)+Math.sin(v)*Math.sin(p)<.06)return
   const x=r+r*Math.cos(v)*Math.sin(t),y=r-r*(Math.sin(v)*Math.cos(p)-z*Math.sin(p))
   marks.push({x,y,i})
   c.beginPath();c.arc(x,y,5,0,2*Math.PI);c.fillStyle='#e4d3ff';c.strokeStyle='#412080';c.lineWidth=2;c.fill();c.stroke()
  })
 }
 function tick(now){
  if(!visible)return
  if(!manual&&motion&&last)yaw+=Math.min(65,now-last)*.002
  last=now;draw();requestAnimationFrame(tick)
 }
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)requestAnimationFrame(tick)}).observe(globe)
 addEventListener('scroll',()=>{if(!manual&&motion&&visible)yaw=42+(innerHeight/2-globe.getBoundingClientRect().top-globe.offsetHeight/2)*.055},{passive:true})
 function hit(e){
  const box=earth.getBoundingClientRect(),s=n/box.width,x=(e.clientX-box.left)*s,y=(e.clientY-box.top)*s
  const a=(x-r)/r,b=(r-y)/r,z=Math.sqrt(1-a*a-b*b),p=pitch*rad
  let id=-1
  if(z>=0){
   let u=Math.floor((180+yaw+Math.atan2(a,z*Math.cos(p)-b*Math.sin(p))/rad)*4096/360)
   let v=Math.floor((90-Math.asin(b*Math.cos(p)+z*Math.sin(p))/rad)*2048/180)
   id=regions[4*((u&4095)+4096*v)]-1
  }
  const near=marks.map(m=>[Math.hypot(m.x-x,m.y-y)/s,m.i]).sort((a,b)=>a[0]-b[0])
  if(near.length&&near[0][0]<3)id=near[0][1]
  if(id>=0)return [id]
  return near.filter(([d])=>d<(e.pointerType==='touch'?15:8)).map(m=>m[1])
 }
 const prompt='Drag to rotate · Tap a country'
 earth.onpointerdown=e=>{
  if(drag||e.button!==0)return
  manual=true;earth.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,moved:false}
 }
 earth.onpointermove=e=>{
  if(!drag){
   if(e.pointerType==='mouse'){manual=true;const [i]=hit(e);hint.textContent=dest[i]?.[1]||prompt;earth.style.cursor=i==null?'grab':'pointer'}
   return
  }
  if(e.pointerId!==drag.id)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(Math.hypot(dx,dy)>5)drag.moved=true
  if(!drag.moved)return
  const speed=150/earth.getBoundingClientRect().width
  yaw=drag.yaw-dx*speed;pitch=Math.max(-85,Math.min(85,drag.pitch+dy*speed))
  hint.textContent=prompt;earth.style.cursor='grabbing'
 }
 earth.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const tap=!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<=5
  drag=null;earth.style.cursor='grab'
  if(!tap)return
  const ids=hit(e)
  if(ids.length===1){hint.textContent=dest[ids[0]][1];universities(ids[0])}
  else if(ids.length)openPanel('<h2>Choose a country</h2>'+ids.map(i=>'<button class="uniLink" onclick="universities('+i+')">'+dest[i][1]+' →</button>').join(''))
  else hint.textContent='Tap a marked destination'
 }
 earth.onlostpointercapture=()=>{drag=null}
 earth.onpointerleave=()=>{if(!drag)hint.textContent=prompt}
 draw()
})
