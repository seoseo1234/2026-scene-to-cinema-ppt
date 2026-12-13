// ── 움직임: 넘기는 방향 표시, 차례 등장 번호, 카드 기울기 ──
{
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 const baseGo=go
 go=function(n,push){
  const before=idx
  const result=baseGo.apply(this,arguments)
  document.body.classList.remove('mFwd','mBack')
  if(before!==undefined&&idx!==before){void document.body.offsetWidth;document.body.classList.add(idx>before?'mFwd':'mBack')}
  const stage=document.querySelector('main>.stage')
  if(stage)stage.querySelectorAll('.rows,ol,.grid,.skillPath,.cliprow').forEach(list=>[...list.children].forEach((el,i)=>el.style.setProperty('--i',i)))
  return result
 }
 // 마우스를 올린 카드가 손끝 쪽으로 살짝 기운다.
 const tiltable='.stage .entry,.stage .pick,.stage .rows>button,.stage .photo'
 document.addEventListener('pointermove',e=>{
  if(still.matches||e.pointerType!=='mouse')return
  const el=e.target.closest?.(tiltable);if(!el)return
  const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5
  el.style.transform='perspective(800px) rotateX('+(-y*5).toFixed(2)+'deg) rotateY('+(x*6).toFixed(2)+'deg)'
 },{passive:true})
 document.addEventListener('pointerout',e=>{
  const el=e.target.closest?.(tiltable);if(el&&!el.contains(e.relatedTarget))el.style.transform=''
 },{passive:true})
}
