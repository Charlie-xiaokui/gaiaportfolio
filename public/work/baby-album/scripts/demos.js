(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const buttons=[...document.querySelectorAll('.pair .film')]
 const visible=new Set()
 const waiting=new Map()
 const stopped=new Set()
 function play(v){
   clearTimeout(waiting.get(v))
   waiting.delete(v)
   if(!v.src)v.src=v.dataset.src
   if(v.ended)v.currentTime=0
   v.play().catch(()=>{})
 }
 function sync(){
   let delay=0
   for(const button of buttons){
     const v=button.querySelector('video')
     if(document.hidden||!visible.has(button)||reduced.matches){
       clearTimeout(waiting.get(v))
       waiting.delete(v)
       v.pause()
     }else if(!v.ended&&!stopped.has(v)&&!waiting.has(v)&&v.paused){
       waiting.set(v,setTimeout(()=>play(v),delay))
       delay+=750
     }else if(waiting.has(v))delay+=750
   }
 }
 const observer=new IntersectionObserver(entries=>{
   for(const e of entries){
     if(e.intersectionRatio>=.4)visible.add(e.target)
     else visible.delete(e.target)
   }
   sync()
 },{threshold:.4})
 for(const button of buttons){
   const v=button.querySelector('video')
   const control=button.querySelector('.play')
   function state(name){
     control.dataset.state=name
     control.setAttribute('aria-label',({start:'播放',pause:'暂停',replay:'重新播放'})[name]+v.getAttribute('aria-label'))
   }
   v.onplay=()=>state('pause')
   v.onpause=()=>state(v.ended?'replay':'start')
   v.onended=()=>state('replay')
   state('start')
   observer.observe(button)
   button.onpointerenter=e=>{
     if(e.pointerType==='mouse'&&v.ended&&!reduced.matches)play(v)
   }
   button.onclick=()=>{
     if(v.paused){stopped.delete(v);play(v)}
     else {stopped.add(v);v.pause()}
   }
 }
 document.addEventListener('visibilitychange',sync)
 reduced.addEventListener('change',sync)
})()
