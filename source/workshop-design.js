
// Section breaks are optional overlays. Direct slide links always lead to the lesson.
const chapters={
 7:[1,'오늘은','작가','가 됩니다','Gemini 스킬로 수업 자료를 대본으로 바꿔요.'],
 91:[2,'이제는','감독','이 됩니다','Google Flow로 대본 속 장면을 영상으로 만들어요.'],
 45:[3,'마지막은','편집','입니다','장면을 잇고 음악을 더해 한 편의 영화를 완성해요.']
}
function openChapter(id){
 if(!chapters[id])return
 const [n,lead,role,tail,subtitle]=chapters[id]
 box.className='chapterFilm'
 box.style.setProperty('--frame',({1:'0.3%',2:'50%',3:'99.7%'})[n])
 box.innerHTML='<div class="filmCopy"><b>CHAPTER 0'+n+'　/　'+n+'차시</b><h2>'+lead+'<br><span>'+role+'</span>'+tail+'</h2><p>'+subtitle+'</p>'+button('▶　'+n+'차시 시작','box.close()','gold')+'</div>'
 if(!box.open)box.showModal()
 box.scrollTop=0
}
box.addEventListener('keydown',e=>{
 if(box.classList.contains('chapterFilm')&&['ArrowRight','PageDown','ArrowLeft'].includes(e.key)){
  e.preventDefault();e.stopPropagation();box.close()
 }
})
const filmArt=document.createElement('style')
filmArt.textContent='.chapterFilm .filmCopy:before{background-image:url('+screens['chapterArt']+')}'
document.head.append(filmArt)
const topicNames={7:'연수 흐름',120:'스킬 만들기',121:'스크립트 작성과 검증',90:'Flow 체험',91:'도구 만들기',14:'스타일 정하기',93:'장면 제작',114:'연장과 저장',45:'영상과 음악',123:'AI 표시 배지',53:'완성과 공유'}
function groupTopics(nav,g){
 const list=S.filter(s=>+s[1]===+g)
 nav.querySelectorAll('.children .child').forEach((el,i)=>{
  const key=list[i]?.[0],topic=topicNames[key]
  if(topic)el.insertAdjacentHTML('beforebegin','<div class="navTopic">'+topic+'</div>')
 })
}
function stepTrack(id){
 const build=[116,117,118], flow=[93,94,95,113,40]
 const group=build.includes(id)?build:flow
 const index=group.indexOf(id)
 if(index<0)return
 const names=group===build?['한국어 화면','단계 추가','영상 설정']:['대본','에셋','장면','선택','영상']
 const tag=$('header .tag')
 tag.classList.add('withTrack')
 tag.innerHTML='<span>2차시</span><span class="stepTrack">'+names.map((name,i)=>'<button class="'+(i===index?'on':i<index?'past':'')+'" '+(i===index?'aria-current="step"':'')+' onclick="go('+group[i]+')"><b>'+(i+1)+'</b>'+name+'</button>').join('')+'</span>'
}
const shotNumbers={90:2,91:3,100:2,108:3,92:2,106:2,93:3,94:2,95:2,113:2,40:3,114:2,45:1,105:1,50:2,53:2}
function focusShot(id){
 const q=steps[id], [x,y,w,h]=q.focus
 const img=$('.shot img')
 if(!img.naturalWidth){img.decode().then(()=>{if(img.isConnected)focusShot(id)}).catch(()=>toast('캡처를 불러오지 못했어요.'));return}
 const scale=Math.max(w/2,h),W=Math.min(img.naturalWidth,Math.max(410,scale*3.5)),H=Math.min(img.naturalHeight,Math.max(200,scale*1.85))
 const X=Math.max(0,Math.min(img.naturalWidth-W,x+(w-W)/2)),Y=Math.max(0,Math.min(img.naturalHeight-H,y+(h-H)/2))
 show('클릭 위치 · '+shotNumbers[id]+'번','<div class="detailShot"><img alt="클릭할 곳 확대"><i></i></div><p></p>'+button('전체 위치 보기','captureView('+id+')','link'))
 const frame=$('.detailShot')
 frame.style.aspectRatio=W+'/'+H
 Object.assign(frame.querySelector('img').style,{width:100*img.naturalWidth/W+'%',left:-100*X/W+'%',top:-100*Y/H+'%'})
 frame.querySelector('img').src=img.src
 Object.assign(frame.querySelector('i').style,{left:100*(x-X)/W+'%',top:100*(y-Y)/H+'%',width:100*w/W+'%',height:100*h/H+'%'})
 box.querySelector('p').textContent=q.lines[shotNumbers[id]-1]
}
function lessonShot(id,st){
 const q=steps[id],fig=st.querySelector('figure'),list=st.querySelector('ol')
 if(!fig||!list||!shotNumbers[id])return
 const [, ,w,h]=q.area,wide=w/h>1.68
 const title=st.querySelector('h1'),hint=st.querySelector('.step-hint')
 const cap=document.createElement('div');cap.className='lessonHead';cap.append(title)
 if(hint)cap.append(hint)
 st.className='stage demoView '+(wide?'broad':'portraitShot')
 st.replaceChildren(cap,fig,list)
 const mark=fig.querySelector('.clickTarget'),num=shotNumbers[id]
 if(mark){
  mark.dataset.target=num
  if((q.focus[1]-q.area[1])/h<.1)mark.classList.add('lowPin')
  list.children[num-1]?.classList.add('pinStep')
  fig.querySelector('figcaption').insertAdjacentHTML('afterbegin',button(num+'번 위치 확대','focusShot('+id+')','zoomTarget'))
 }
 sizeShot(id,main)
}
function designSlide(id){
 const st=$('.stage'),panel=$('.panel')
 main.dataset.slide=id
 if(chapters[id])$('.actions').insertAdjacentHTML('afterbegin',button('차시 표지','openChapter('+id+')','link replayChapter'))
 if(id===7)st.querySelectorAll('.rows button').forEach((b,i)=>b.addEventListener('click',()=>openChapter([7,91,45][i])))
 stepTrack(id)
 if(shotNumbers[id])lessonShot(id,st)
 if(panel.classList.contains('tipPanel')&&![116,117,118].includes(id)){
  panel.classList.remove('prompt-strip');panel.classList.add('plainTip')
 }
 if(id===69)$('.mustChrome').innerHTML='<i class="chromeLogo"></i>Chrome으로 열어 주세요'
 if(id===78)st.querySelectorAll('.roles span').forEach((e,i)=>e.insertAdjacentHTML('afterbegin',workshopIcon(['pen-line','clapperboard','drama','video','scissors'][i])))
 if(id===124){
  const v=st.querySelector('video'),wrap=document.createElement('div')
  wrap.className='videoPoster';v.before(wrap);wrap.append(v)
  wrap.insertAdjacentHTML('beforeend','<button aria-label="완성작 재생"><b>▶</b><span>완성작 감상　·　00:40</span></button>')
  const play=wrap.querySelector('button')
  v.controls=false;v.addEventListener('play',()=>v.controls=true);v.addEventListener('ended',()=>v.controls=false)
  play.onclick=()=>v.play().catch(()=>{play.hidden=true;v.controls=true})
  v.onplay=()=>play.hidden=true
  v.onended=()=>play.hidden=false
  v.addEventListener('error',()=>play.hidden=true)
 }
 if(id===121){
  const b=panel.querySelector('button')
  if(b){b.className='gold';b.textContent='PDF 받으러 가기 →'}
  panel.classList.add('guideNext')
 }
 if(id===55){
  const p=st.querySelector('.whyLine')
  if(p)p.innerHTML='<b>왜?</b> AI는 틀린 정보를 더해서 생성할 수 있어요.'
 }
 if(id===74){
  st.classList.add('saveGuide')
  panel.hidden=true
 }
 if(id===47)st.querySelector('h1').insertAdjacentHTML('afterbegin','<span class="waveMark" aria-hidden="true">'+[8,16,29,17,8,22,34,16,9].map(v=>'<i style="height:'+v/34+'em"></i>').join('')+'</span>')
 if(id===59){
  const grid=st.querySelector('.promptGrid'),cards=[...grid.children]
  grid.replaceChildren()
  ;['스크립트','스타일과 도구','음악'].forEach((t,i)=>{
   const col=document.createElement('section');col.innerHTML='<h2>'+(i+1)+'차시　'+t+'</h2>'
   col.append(...cards.slice([0,3,5][i],[3,5,6][i]))
   grid.append(col)
  })
 }
}
