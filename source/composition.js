// 캡처의 비율과 실습 동작에 따라 화면을 배치한다.
const compositions={
  skillIntro:[16,120],routeArt:[7],chapter:[14],sequence:[],glossary:[],editor:[22],
  reverse:[13,45,51,90,92,93,94,100,106],panorama:[19,40,53,91,95,113,114],
  spotlight:[58,63],journal:[105],illustrated:[42],
  credits:[50],ledger:[74],directory:[59,60]
}
function composeSlide(id){
 const stage=$('.stage')
 const type=Object.keys(compositions).find(k=>compositions[k].includes(id))
 if(!type)return
 stage.classList.add(type)
 stage.dataset.page=id
 const lead=stage.firstElementChild
 function still(host,index){
   let art=document.createElement('div')
   art.className='art still'
   art.setAttribute('aria-hidden','true')
   art.style.backgroundPosition=(index%2?99:1)+'% '+[.6,50,99.4][Math.floor(index/2)]+'%'
   host.prepend(art)
 }
 if(id===16){
   lead.querySelector('.desc').innerHTML=cur[4].replace('우리 반 전용 작가','<mark>우리 반 전용 작가</mark>')
 }
 if(id===7)stage.querySelectorAll('.rows button').forEach((b,i)=>still(b,[1,3,2][i]))
 if(id===14||type==='illustrated')still(lead,({14:3,42:5,55:1})[id])
 // 042: 영상 저장은 리믹스 스토리보드의 다운로드 버튼을 보여 준다.
 if(id===55)stage.classList.add('tightLead')
 if(id===42){const art=lead.querySelector('.art.still');if(art){stage.classList.add('saveShot');art.style.background='none';art.removeAttribute('aria-hidden');art.innerHTML=markedCapture('step-save','만든 영상 오른쪽 아래의 다운로드 버튼',[584,386,94,34,684,426])}}
 if(type==='panorama'){
   const heading=document.createElement('div')
   heading.className='headband'
   heading.append(lead.querySelector('h1'))
   const hint=lead.querySelector('.step-hint')
   if(hint)heading.append(hint)
   stage.prepend(heading)
 }
 if(type==='spotlight'||type==='journal'){
   stage.prepend(lead.querySelector('h1'))
 }
 if(id===21)stage.classList.remove('L-flip')
 if(id===13){const f=stage.querySelector('figure');f.className='keyFigure';f.innerHTML=captureKeys()+'<figcaption>'+button('캡처할 부분 예시 보기','captureView(13)','link')+'</figcaption>'}
 if(steps[id])sizeShot(id,main)
}

// 013: 캡처에 쓰는 세 키가 키보드 왼쪽 아래 어디에 있는지 그린다.
function captureKeys(){
 const rows=[[['Tab',84],'Qㅂ','Wㅈ','Eㄷ','Rㄱ','Tㅅ'],[['Caps',100],'Aㅁ','Sㄴ','Dㅇ','Fㄹ','Gㅎ'],[['Shift',130],'Zㅋ','Xㅌ','Cㅊ','Vㅍ','Bㅠ'],[['Ctrl',80],['Fn',56],['Win',64],['Alt',64],['',180]]]
 const on={Win:1,Shift:2,S:3};let out=''
 rows.forEach((row,r)=>{let x=8
  for(const k of row){const [name,w]=Array.isArray(k)?k:[k[0],56],y=10+r*64,n=on[name]
   out+='<g class="'+(n?'on':'')+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="56" rx="9"/>'
   if(name==='Win')out+='<path d="M'+(x+23)+' '+(y+12)+'h8v8h-8zm10 0h8v8h-8zm-10 10h8v8h-8zm10 0h8v8h-8z"/><text x="'+(x+32)+'" y="'+(y+47)+'" font-size="14">Win</text>'
   else out+='<text x="'+(x+w/2)+'" y="'+(y+35)+'" font-size="'+(name.length>1?17:21)+'">'+name+(Array.isArray(k)?'':'<tspan dx="5" font-size="13">'+k[1]+'</tspan>')+'</text>'
   if(n)out+='<circle cx="'+(x+5)+'" cy="'+(y+3)+'" r="12"/><text class="num" x="'+(x+5)+'" y="'+(y+8)+'" font-size="15">'+n+'</text>'
   out+='</g>';x+=w+7}})
 return '<div class="keyGuide"><svg viewBox="0 0 480 268" role="img" aria-label="키보드 왼쪽 아래: 1 Win은 Ctrl과 Alt 사이, 2 Shift는 왼쪽 Ctrl 위, 3 S는 A 오른쪽">'+out+'</svg>'+
 '<ul><li><b>1　Win</b>맨 아랫줄<br>Ctrl과 Alt 사이</li><li><b>2　Shift</b>왼쪽 Ctrl 위의<br>긴 키</li><li><b>3　S</b>A 바로 오른쪽<br>(한글 ㄴ)</li></ul>'+
 '<p><strong>아무 변화가 없어 보여도 복사된 상태예요</strong>끌고 손을 떼면 화면이 원래대로 돌아옵니다. 다음 장에서 Ctrl + V를 누르면 나타납니다.</p></div>'
}

// 만든 스킬을 맞춤설정에서 열어 내용을 확인하는 순서
const skillPath=[
 ['reply','답변에서 저장 확인','완료 문구와 스킬 이름이 보이면 다음 장으로 넘어가세요.'],
 ['personalize','맞춤설정 누르기','Gemini 왼쪽 메뉴에서 ‘맞춤설정’을 누릅니다.',[12,236,338,40,1460,655]],
 ['skills','스킬 탭 열기','위쪽 탭에서 ‘스킬’을 선택합니다.',[878,13,85,51,1620,480]],
 ['create','내 스킬 열기','목록에서 ‘flow-storyboard’를 찾아 누릅니다.',[45,340,870,80,960,450],'예시 화면입니다. 내 목록에서는 flow-storyboard를 찾으세요.'],

]
function captureHelp(key){
 const [file,label,,rect]=skillPath.find(s=>s[0]===key)
 show(label,markedCapture(file,label,rect));box.className='big'
}
function skillStep(i){
 const [key,label,,rect,note]=skillPath[i]
 document.querySelectorAll('.skillPath button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 const picture=$('.skillPicture')
 if(key==='reply'){
  delete picture.dataset.shot
  picture.innerHTML='<div class="skillReply"><small>Gemini 답변 예시 · 일부 발췌</small><p>‘flow-storyboard’ 스킬이 <strong>저장되어 활성화되었습니다.</strong></p><div><b>flow-storyboard</b><br>더보기</div><p>이제 스킬을 쓸 수 있어요.</p></div>'
  return
 }
 picture.dataset.shot=key
 $('.skillPicture').innerHTML='<button aria-label="'+label+' 확대" onclick="captureHelp(&quot;'+key+'&quot;)">'+markedCapture(key,label,rect)+'</button><small>'+(note||'사진을 누르면 확대됩니다.')+'</small>'
}
function checkSkill(st){
 $('.panel').hidden=true
 if(!$('.actions').textContent.includes('Gemini'))$('.actions').insertAdjacentHTML('afterbegin',link('Gemini'))
 st.className='stage skillGuide'
 st.innerHTML='<div><h1>스킬 저장을 확인해요</h1><div class="skillPath">'+skillPath.map((s,i)=>'<button onclick="skillStep('+i+')"><b>'+(i+1)+'　'+s[1]+'</b>'+s[2]+'</button>').join('')+'</div><p>'+cur[7]+'</p></div><div class="skillPicture"></div>'
 skillStep(0)
}
function markedCapture(key,label,rect){
 const [x,y,a,b,w,h]=rect
 return '<div class="captureOverview"><img class="whole" alt="'+label+'" src="'+screens[key]+'"><span class="clickTarget" style="left:'+100*x/w+'%;top:'+100*y/h+'%;width:'+100*a/w+'%;height:'+100*b/h+'%"></span></div>'
}

// 실습 링크와 도입부의 역할 그림. 제목과 링크 이름은 그대로 읽히도록 한다.
function workshopIcon(key) {
 const src=workshopMarks[key==='리믹스 스토리보드'?'clapperboard':key]
 return src?'<img class="workshopIcon" alt="" src="'+src+'">':''
}
function illustrateWorkshop(id){
 if(id===1)showCinemaCover()
 if(id===69)showPreparation()
 if(id===86)showCinemaEnd()
 if(id===88)showMovieSlide()
 setupPhoneNavigation()
 const keys={
  76:['speech','film','school'],
  77:['pen-line','clapperboard','drama','video','scissors'],
  78:['Gemini','Flow','Flow Music'],
  59:which
 }[id]
 if(!keys)return
 const selector=id===59?'.pick b':'.rows .entry b'
 main.querySelectorAll('.stage '+selector).forEach((heading,i)=>{
   heading.classList.add('withMark')
   heading.insertAdjacentHTML('afterbegin',workshopIcon(keys[i]))
 })
}

// 접힌 메뉴에서도 차시별 작업을 알아볼 수 있게 같은 굵기의 선으로 표시한다.
function sectionIcon(i){
 const symbols={
  0:'<circle cx="12" cy="12" r="9"/><path fill="currentColor" stroke="none" d="M9 7.5v9l7.5-4.5z"/>',
  1:'<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-6M7 8h3m-3 4h1m2 5 1-4L20 4l2 2-9 10z"/>',
  2:'<rect x="2" y="6" width="13" height="12" rx="3"/><path d="m15 10 7-4v12l-7-4z"/>',
  3:'<path d="M9 17V6l12-3v12M9 10l12-3"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="18" cy="16" rx="3" ry="2.5"/>',
  4:'<path d="M2 8V6q0-2 2-2h5l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2zM2 10h20"/>',
  6:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 5 2.2c-1 .8-2 1.1-2 2.8m0 3h.01"/>',
  7:'<path d="M4 18V5a2 2 0 0 1 2-2h14v14H7a2 2 0 0 0 0 4h13M18 17v4M10 3v8l3-2 3 2V3"/>'
 }
 return '<svg class="sectionIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+symbols[i===5?4:i]+'</svg>'
}
document.querySelector('.logo.brand').insertAdjacentHTML('afterbegin',workshopIcon('cinema'))
const cinemaTab=document.createElement('link')
cinemaTab.rel='icon'
cinemaTab.href=workshopMarks.cinema
document.head.append(cinemaTab)

function showCinemaCover(){
 const cover=main.querySelector('.stage.cover')
 const speaker=cover.querySelector('.speaker')?.outerHTML||''
 cover.innerHTML=`<div class="filmScene art"></div><div class="filmShade"></div>
 <div class="filmHead"><button title="강사 소개" aria-label="교원 연수 강사 소개">${workshopIcon('cinema')}교원 연수</button><small>AI FILM WORKSHOP</small></div>
 <div class="filmTitle"><h1>상상을 장면으로,<br><strong>장면을 영화로</strong></h1><p>${cur[4]}</p><button onclick="go(75)"><span aria-hidden="true">▶　</span>연수 시작</button><p class="filmSpeaker"><span>강사</span><b>윤서희</b><i>서울잠동초등학교 교사 · 서울특별시교육청 제2호 교사 개발자</i></p></div>
 <div class="filmFoot">서울특별시교육청<i></i>3차시　·　150분</div>`
 cover.querySelector('.filmHead button').onclick=()=>show('강사 소개',speaker+'<p>'+cur[7]+'</p>')
}

function showPreparation(){
 const stage=main.querySelector('.stage')
 const wifi=stage.querySelector('.wifi')
 stage.classList.add('preparing')
 
document.querySelector('.stage').innerHTML='<h1>연수 시작 전 <em>세 가지를 준비해 주세요</em></h1><div class="prep">'+[
['<path d="M2 8q10-9 20 0M5 12q7-6.5 14 0M8 16q4-4 8 0"/><circle cx="12" cy="19" r="1"/>','와이파이 연결',''],
['<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2q5 4.5 5 10t-5 10q-5-4.5-5-10t5-10"/>','크롬으로 연수 홈페이지 열기','<strong class="mustChrome">반드시 크롬(Chrome)으로 여세요</strong><p>크롬 주소창에 아래 주소를 입력하세요.</p><a class="siteUrl" href="https://cinema-ppt.vercel.app" target="_blank" rel="noopener noreferrer">cinema-ppt.vercel.app</a><p class="otherBrowser">엣지나 웨일로 열었다면 창을 닫고 크롬에서 다시 열어 주세요.</p>'],
['<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2Z"/>','구글 로그인 후 제미나이 채팅창 켜 놓기','<p>Chrome에서 개인 구글 계정으로 로그인하고 아래 주소를 여세요.</p><a class="siteUrl" href="https://gemini.google.com/app?hl=ko" target="_blank" rel="noopener noreferrer">gemini.google.com</a>']
].map(([icon,title,copy],i)=>'<article><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">'+icon+'</svg><h2>0'+(i+1)+'　'+title+'</h2>'+copy+'</article>').join('')+'</div>'

 stage.querySelector('article').append(wifi)
}
function showCinemaEnd(){
 const stage=main.querySelector('.stage')
 stage.className='stage cover cinemaEnd'
 stage.innerHTML=`<div class="filmScene art"></div><div class="filmShade"></div>
 <div class="filmHead"><button onclick="step(-1)" title="앞 장으로" aria-label="교원 연수 이전 장">${workshopIcon('cinema')}교원 연수</button><small>END CREDITS</small></div>
 <div class="filmTitle"><h1>${cur[3].replace('~','<br><strong>')}</strong></h1><p>${cur[4]}</p></div>
 <figure class="surveyQr"><img src="data:image/png;base64,${surveyQr}" alt="사후 설문 QR 코드"><figcaption><b>사후 설문</b>휴대폰 카메라로 찍어 참여해 주세요</figcaption></figure>
 <div class="filmFoot">서울특별시교육청<i></i><button title="연수 자료 열기" onclick="step(1)">상상을 장면으로, 장면을 영화로</button></div>`
}


// 휴대폰에서는 화면을 스크롤한 뒤에도 목차와 번호 이동을 사용할 수 있다.
const phoneLayout=matchMedia('(max-width:932px),(max-width:1024px) and (orientation:portrait)')
function setupPhoneNavigation(){
 const dock=document.createElement('div')
 dock.className='phoneDock'
 dock.setAttribute('role','navigation')
 dock.setAttribute('aria-label','슬라이드 이동')
 dock.innerHTML=`<button aria-label="목차 열기" onclick="menu()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
 <button onclick="step(-1)" ${idx===0?'disabled':''}>‹ 이전</button>
 <button aria-label="현재 ${idx+1}장, 전체 ${S.length}장. 번호 이동 및 검색" onclick="search()"><b>${idx+1}</b> / ${S.length}</button>
 <button onclick="step(1)" ${idx===S.length-1?'disabled':''}>다음 ›</button>`
 main.append(dock)
}
{
 let gesture=null
 const cancel=()=>{gesture=null}
 main.addEventListener('touchstart',e=>{
  cancel()
  if(!phoneLayout.matches||e.touches.length!==1||box.open||app.classList.contains('open')||window.visualViewport?.scale>1.01)return
  if(e.target.closest('a,button,input,select,textarea,label,video,iframe,.preview,.shot,[contenteditable]'))return
  const t=e.touches[0]
  if(t.clientX<30||t.clientX>innerWidth-30)return
  gesture={x:t.clientX,y:t.clientY,start:performance.now(),pos:scrollY,page:idx}
 },{passive:true})
 main.addEventListener('touchmove',e=>{
  if(gesture&&(e.touches.length!==1||Math.abs(e.touches[0].clientY-gesture.y)>44))cancel()
 },{passive:true})
 main.addEventListener('touchcancel',cancel,{passive:true})
 main.addEventListener('touchend',e=>{
  const g=gesture
  cancel()
  if(!g||g.page!==idx||box.open||app.classList.contains('open')||performance.now()-g.start>700||Math.abs(scrollY-g.pos)>6||!getSelection().isCollapsed)return
  const t=e.changedTouches[0],dx=t.clientX-g.x,dy=t.clientY-g.y
  if(Math.abs(dx)>Math.max(swipeThreshold(),Math.abs(dy)*2.5))step(dx<0?1:-1)
 },{passive:true})
 function swipeThreshold(){return Math.min(100,Math.max(60,innerWidth*.16))}
 phoneLayout.addEventListener('change',()=>app.classList.remove('open'))
 // 가상 키보드가 실제로 화면을 가릴 때만 하단 도구를 접는다.
 function syncKeyboard(){
  const viewport=window.visualViewport
  const editing=document.activeElement?.matches('input,textarea')
  const occupied=editing&&viewport&&viewport.scale===1&&innerHeight-viewport.height>120
  app.classList.toggle('typingOnPhone',!!occupied&&phoneLayout.matches)
  if(box.open&&viewport&&viewport.scale===1){
   box.style.setProperty('--visible-height',viewport.height+'px')
  }else box.style.removeProperty('--visible-height')
 }
 window.visualViewport?.addEventListener('resize',syncKeyboard)
 document.addEventListener('focusin',syncKeyboard)
 document.addEventListener('focusout',()=>requestAnimationFrame(syncKeyboard))
}
