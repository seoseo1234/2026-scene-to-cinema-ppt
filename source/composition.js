// 캡처의 비율과 실습 동작에 따라 화면을 배치한다.
const compositions={
  skillIntro:[16],routeArt:[7],chapter:[14],sequence:[],glossary:[15],editor:[22],
  reverse:[9,29,35,45,51,66,68],panorama:[8,13,19,30,37,53,65],
  spotlight:[11,40,58,63],journal:[32,67],illustrated:[42,47,55],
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
   lead.querySelector('.desc').innerHTML=cur[4].replace('작업 설명서','<mark>작업 설명서</mark>')
 }
 if(id===7)stage.querySelectorAll('.rows button').forEach((b,i)=>still(b,[1,3,2][i]))
 if(id===14||type==='illustrated')still(lead,({14:3,42:5,47:4,55:1})[id])
 // 042: 영상 저장은 실제 Flow 다운로드 메뉴를 보여 준다.
 if(id===42){const art=lead.querySelector('.art.still');if(art){stage.classList.add('saveShot');art.style.background='none';art.removeAttribute('aria-hidden');art.innerHTML=markedCapture('flow-download','Flow 다운로드: 360p 원본 크기',[475,265,340,145,830,520])}}
 // 047: 배경음악은 실제 Vids 노래 생성 화면을 보여 준다.
 if(id===47){const art=lead.querySelector('.art.still');if(art){stage.classList.add('musicShot');art.style.background='none';art.removeAttribute('aria-hidden');art.innerHTML=markedCapture('vids-music-panel','Vids 노래 생성: 전체 · 연주곡',[718,227,352,280,1199,500]).replace('</div>','<span class="clickTarget" style="left:'+100*1118/1199+'%;top:'+100*232/500+'%;width:'+100*52/1199+'%;height:'+100*48/500+'%"></span></div>')}}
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
 if(steps[id])sizeShot(id,main)
}

const skillFields=['flow-storyboard','첨부한 자료 한 장을 짧은 영화의 스토리보드 스크립트로 바꿔 장면마다 줄글로 씁니다.',ruleExample]
const skillPath=[
 ['personalize','맞춤설정','왼쪽 메뉴에서 맞춤설정을 누릅니다.',[12,236,338,40,1460,655]],
 ['skills','스킬','위쪽 탭에서 스킬을 선택합니다.',[878,13,85,51,1620,480]],
 ['create','만들기','검색창 오른쪽 만들기 ▾를 누릅니다.',[779,150,121,50,960,450]],
 ['manual','Gemini로 만들기','펼친 메뉴에서 첫 번째 항목을 고릅니다.',[214,88,186,44,470,268]]
]
function markedCapture(key,label,rect){
 const [x,y,a,b,w,h]=rect
 return '<div class="notebookOverview"><img class="whole" alt="'+label+'" src="'+screens[key]+'"><span class="clickTarget" style="left:'+100*x/w+'%;top:'+100*y/h+'%;width:'+100*a/w+'%;height:'+100*b/h+'%"></span></div>'
}
function captureHelp(key){
 let [file,label,,rect]=skillPath.find(s=>s[0]===key)|| (key==='form'?['form','세 칸을 채우고 오른쪽 위 만들기',null,[813,9,82,45,912,830]]:['options','설명 칸은 비워 두고 기본 설정으로 생성하세요.',null,[1006,706,92,62,1124,800]])
 show(label,markedCapture(file,label,rect));box.className='big'
}
function skillStep(i){
 const [key,label,,rect]=skillPath[i]
 document.querySelectorAll('.skillPath button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 $('.skillPicture').innerHTML='<button aria-label="'+label+' 확대" onclick="captureHelp(&quot;'+key+'&quot;)">'+markedCapture(key,label,rect)+'</button><small>강사 제공 화면　·　사진을 누르면 확대됩니다.</small>'
}
function manualSkill(st,id){
 $('.panel').hidden=true
 $('.actions').insertAdjacentHTML('afterbegin',link('Gemini'))
 st.className='stage skillGuide'
 if(id===17){
 st.innerHTML='<div><h1>Gemini에게 스킬 만들기 부탁하기</h1><p>위쪽 Gemini 링크를 눌러 새 탭을 여세요. 네 번째 단계에서 ‘Gemini로 만들기’를 누르면 스킬을 만들어 주는 대화창이 열립니다.</p><div class="skillPath">'+skillPath.map((s,i)=>'<button onclick="skillStep('+i+')"><b>'+(i+1)+'　'+s[1]+'</b>'+s[2]+'</button>').join('')+'</div></div><div class="skillPicture"></div>'
 skillStep(0)
 }else{
 st.classList.add('skillForm')
 st.innerHTML='<div><h1>세 칸을 채우고 저장하세요</h1><p>한 칸씩 복사해 붙여 넣고, 마지막에 오른쪽 위 <b>만들기</b>를 누르세요.</p>'+['이름','설명','요청 사항'].map((label,i)=>'<div class="skillField"><div><b>'+label+'</b><p>'+(i===2?'프롬프트1 답변의 세 번째 블록을 복사하세요. 아래 예시는 영상 분석이 어려울 때만 사용합니다.':skillFields[i])+'</p></div>'+copyBtn(i===2?'예시 복사':label+' 복사','skillFields['+i+']')+'</div>').join('')+button('예시 요청 사항 보기','rule()','link')+'</div><div class="skillPicture"><button aria-label="스킬 양식 확대" onclick="captureHelp(&quot;form&quot;)">'+markedCapture('form','Gemini 수동 만들기 양식',[813,9,82,45,912,830])+'</button><small>양식을 눌러 확대하기　·　강사 제공</small></div>'
 }
}
