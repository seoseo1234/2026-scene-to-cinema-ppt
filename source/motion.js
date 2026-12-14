// ── 움직임: 넘기는 방향 표시, 차례 등장 번호, 카드 기울기 ──
{
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 const baseGo=go
 go=function(n,push){
  const before=idx, oldProgress=document.querySelector('footer progress')?.value
  const result=baseGo.apply(this,arguments)
  document.body.classList.remove('mFwd','mBack')
  if(before!==undefined&&idx!==before){void document.body.offsetWidth;document.body.classList.add(idx>before?'mFwd':'mBack')}
  const stage=document.querySelector('main>.stage')
  if(stage)stage.querySelectorAll('.rows,ol,.grid,.skillPath,.cliprow').forEach(list=>[...list.children].forEach((el,i)=>el.style.setProperty('--i',i)))
  if(stage)animateScene(stage,oldProgress)
  return result
 }
 // 마우스를 올린 카드가 손끝 쪽으로 살짝 기운다.
 const tiltable='.stage .entry,.stage .pick,.stage .rows>button'
 document.addEventListener('pointermove',e=>{
  if(still.matches||e.pointerType!=='mouse'||!fine.matches)return
  const el=e.target.closest?.(tiltable);if(!el)return
  const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5
  el.style.transform='perspective(800px) rotateX('+(-y*5).toFixed(2)+'deg) rotateY('+(x*6).toFixed(2)+'deg)'
 },{passive:true})
 document.addEventListener('pointerout',e=>{
  const el=e.target.closest?.(tiltable);if(el&&!el.contains(e.relatedTarget))el.style.transform=''
 },{passive:true})
 const fine=matchMedia('(hover:hover) and (pointer:fine)')
 let progressFrame=0
 function animateScene(stage,from){
  cancelAnimationFrame(progressFrame)
  const film=stage.querySelector('.filmScene')
  if(film){
   const light=document.createElement('div')
   light.className='projectorLight'
   light.setAttribute('aria-hidden','true')
   for(let i=0;i<18;i++){
    const dot=document.createElement('i')
    dot.style.cssText='left:'+(40+i*37%59)+'%;top:'+(10+i*19%78)+'%;--delay:'+(-i*.39)+'s;--size:'+(2+i%4)+'px'
    light.append(dot)
   }
   stage.querySelector('.filmShade').after(light)
  }
  stage.querySelectorAll('.prep article').forEach((card,i)=>{
   card.style.setProperty('--i',i)
   card.querySelectorAll('svg path,svg rect,svg circle').forEach((path,j)=>{
    path.setAttribute('pathLength','1')
    path.style.setProperty('--strokeDelay',(i*.14+j*.11+.18)+'s')
   })
  })
  if([45,47].includes(+cur[0])){
   const wave=document.createElement('span')
   wave.className='soundBars'
   wave.setAttribute('aria-hidden','true')
   for(let i=0;i<9;i++){
    const bar=document.createElement('i')
    bar.style.cssText='height:'+([30,60,90,55,100,70,45,75,35][i])+'%;--delay:'+(-i*.13)+'s'
    wave.append(bar)
   }
   main.querySelector('header .tag')?.append(wave)
  }
  const progress=main.querySelector('footer progress')
  if(progress&&from&&from!==progress.value&&!still.matches){
   const to=progress.value,start=performance.now()
   progress.value=from
   function advance(now){
    const t=Math.min(1,Math.max(0,(now-start)/420))
    progress.value=still.matches?to:from+(to-from)*(1-(1-t)**3)
    if(t<1&&!still.matches)progressFrame=requestAnimationFrame(advance)
   }
   progressFrame=requestAnimationFrame(advance)
  }
 }
 document.addEventListener('pointermove',e=>{
  if(still.matches||!fine.matches||e.pointerType!=='mouse')return
  const cover=e.target.closest('.stage.cover')
  if(!cover)return
  const rect=cover.getBoundingClientRect()
  const x=(e.clientX-rect.left)/rect.width-.5,y=(e.clientY-rect.top)/rect.height-.5
  cover.style.setProperty('--panX',(-x*1.6)+'%')
  cover.style.setProperty('--panY',(-y*1.4)+'%')
 },{passive:true})
 document.addEventListener('pointerdown',e=>{
  if(still.matches||e.button!==0)return
  const target=e.target.closest('.filmTitle button,.gold,.actions a,.stage .photo,.stage .rows button,.grid button,.grid a,footer button')
  if(!target)return

  const ring=document.createElement('span')
  ring.className='touchRing'
  ring.setAttribute('aria-hidden','true')
  ring.style.left=e.clientX+'px'
  ring.style.top=e.clientY+'px'
  const host=target.closest('dialog')||document.body
  host.append(ring)
  setTimeout(()=>ring.remove(),520)
 },{passive:true})
}
