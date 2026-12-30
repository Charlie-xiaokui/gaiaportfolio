(()=>{
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const config={enter:800,front:2800,back:3200,turn:1000}
const ease=x=>x*x*(3-2*x)
function clock(el,draw){
 let visible=false,last=null,id=0
 function frame(now){
  const dt=last===null?0:Math.max(0,Math.min(64,now-last))
  last=now
  id=draw(dt)?requestAnimationFrame(frame):0
 }
 function refresh(){
  cancelAnimationFrame(id);last=null
  if(visible&&!document.hidden)id=requestAnimationFrame(frame)
 }
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()}).observe(el)
 document.addEventListener('visibilitychange',refresh)
 reduced.addEventListener('change',refresh)
 return refresh
}
function postcard(el){
 let age=0,hold=config.front,target=0,from=0,position=0,elapsed=0,duration=0
 function turn(){
  target=1-target;from=position;elapsed=0;duration=config.turn*Math.abs(target-from)
  hold=target?config.back:config.front
  el.setAttribute('aria-pressed',String(!!target))
 }
 const wake=clock(el,dt=>{
  age+=dt
  if(reduced.matches){position=target;age=config.enter;elapsed=duration}
  else if(elapsed<duration){
   elapsed=Math.min(duration,elapsed+dt)
   position=from+(target-from)*ease(elapsed/duration)
  }else if((hold-=dt)<=0)turn()
  const entry=(1-Math.min(1,age/config.enter))**3
  const lift=reduced.matches?0:Math.sin(age/950)*3
  el.firstElementChild.style.transform='translateY('+(entry*30-lift)+'px) rotateZ('+(-7+12*position-6*entry)+'deg) rotateY('+position*180+'deg)'
  el.style.filter='drop-shadow(0 '+(11+Math.sin(position*Math.PI)*10)+'px 13px #29465b24)'
  return !reduced.matches
 })
 el.onclick=()=>{turn();wake()}
}
postcard(document.querySelector('#intro'))

// Mintday seven-screen timeline. Durations use the reference's 60 Hz timebase.
const gallery={
 transitionDuration:750,holdDuration:[11,12,17,15,22,19,13].map(f=>1000*f/60),
 easing:[0,.006,.027,.084,.223,.5,.684,.788,.853,.9,.934,.959,.976,.988,.996,1],
 activeScale:1.2,inactiveScale:1,itemGap:.025,viewportPadding:.0635,direction:-1,
 displayOrder:['home','fan','viewA','months','print','viewB','letter']
}
const strip=document.querySelector('.strip'),btn=strip.querySelector('button')
const images=gallery.displayOrder.map(name=>strip.querySelector('img[src$="/'+name+'.webp"]'))
// Advance each photo only after its phone has left the viewport.
const rotations=new Map()
for(const name of ['viewA','viewB']){
 const img=images[gallery.displayOrder.indexOf(name)]
 const sources=[img.src,...[1,2].map(i=>img.src.replace('.webp','-'+i+'.webp'))]
 rotations.set(img,{sources,index:0})
}
const count=images.length
const periods=gallery.holdDuration.map(t=>t+gallery.transitionDuration)
const loop=periods.reduce((a,b)=>a+b)
let time=0,paused=reduced.matches,ready=false,gap=0,width=0
function interpolate(t){
 const keys=gallery.easing,u=t*(keys.length-1),i=Math.floor(u),a=keys[i],b=keys[i+1]
 if(t>=1)return 1
 const m=i?(b-keys[i-1])/2:0,n=i+2<keys.length?(keys[i+2]-a)/2:0
 const f=u-i
 return a+(b-a)*ease(f)+f*(1-f)*(m*(1-f)-n*f)
}
function position(dt){
 if(ready&&!paused)time=(time+dt)%loop
 let k=0,t=time
 while(k<count-1&&t>=periods[k])t-=periods[k++]
 const p=interpolate(t/gallery.transitionDuration)
 const {activeScale:a,inactiveScale:b,direction}=gallery
 const pitch=width*(a+b)/2+gap,side=width*b+gap
 // Only the departing and arriving screens change width. Keep edge gaps fixed.
 images.forEach((img,i)=>{
   const j=(i-k+count+3)%count-3
   const rotation=rotations.get(img)
   if(rotation && j!==rotation.last){
     if(j===0)rotation.shown=true
     if(j===-3 && rotation.shown){
       rotation.shown=false
       rotation.index=(rotation.index+1)%rotation.sources.length
       img.src=rotation.sources[rotation.index]
     }
     rotation.last=j
   }
   const scale=j===0?a-(a-b)*p:j===1?b+(a-b)*p:b
   const x=j===0?-pitch*p:j===1?pitch*(1-p):j<0?j*side-width*(a-b)/2-p*side:j*side+width*(a-b)/2-p*side
   img.style.transform='translate3d(calc(-50% + '+(-direction*x)+'px),-50%,0) scale('+scale/a+')'
 })
 return ready&&!paused
}
new ResizeObserver(([entry])=>{
 const box=entry.contentRect
 // Exclude transparent margins in the 1080 × 1350 export.
 const height=box.height*(1-2*gallery.viewportPadding)
 width=height*580/1240/gallery.activeScale
 gap=box.width*gallery.itemGap
 strip.style.setProperty('--frame-height',height*1350/1240+'px')
 position(0)
}).observe(strip)
const refresh=clock(strip,position)
Promise.all(images.map(img=>{img.loading='eager';return img.decode()})).then(()=>{ready=true;refresh()})
function setPause(value){
 paused=value
 btn.dataset.state=paused?'start':'pause'
 btn.setAttribute('aria-label',paused?'播放画廊':'暂停画廊')
 refresh()
}
setPause(paused)
btn.onclick=()=>setPause(!paused)
reduced.addEventListener('change',()=>setPause(reduced.matches))
})()
