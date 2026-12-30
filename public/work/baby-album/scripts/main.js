(()=>{
const all=s=>[...document.querySelectorAll('.baby-case '+s)]
function toggle(b){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')}
function InteractiveFolder(b){
 const open=on=>{b.classList.toggle('down',on);b.setAttribute('aria-pressed',String(on))}
 b.onpointerenter=e=>{if(e.pointerType==='mouse')open(true)}
 b.onpointerdown=e=>{if(e.isPrimary&&e.button===0)open(true)}
 b.onpointerleave=b.onpointercancel=b.onblur=()=>open(false)
 b.onpointerup=e=>{if(e.pointerType!=='mouse')open(false)}
 b.onclick=e=>{if(!e.detail)open(!b.classList.contains('down'))}
 b.oncontextmenu=e=>e.preventDefault()
}
all('.folder').forEach(InteractiveFolder)
})()

// Keep the Visual Language captions in sync with the rendered CSS.
;(()=>{
 const panel=document.querySelector('.baby-case .specimens')
 if(!panel)return
 const roles=['模块标题','图片标题','正文','英文标签']
 const px=value=>Number(parseFloat(value).toFixed(2))
 function update(){
  document.querySelectorAll('.baby-case .colors div').forEach(tile=>{
   const rgb=getComputedStyle(tile).backgroundColor.match(/\d+/g)
   tile.querySelector('span').textContent='#'+rgb.slice(0,3).map(n=>Number(n).toString(16).padStart(2,'0')).join('').toUpperCase()
  })
  panel.querySelectorAll('small').forEach((caption,i)=>{
   const style=getComputedStyle(caption.previousElementSibling)
   caption.textContent=roles[i]+' · '+px(style.fontSize)+' / '+px(style.lineHeight)+' px · '+style.fontWeight
  })
 }
 update()
 window.addEventListener('resize',update)
})()
