const sample='연수용 가상 자료 「발표 전에 확인하기」\n1항. AI의 답변을 수업 자료와 비교해 봅시다.\n2항. 다른 내용이 있으면 수업 자료에서 근거를 찾고 발표문을 고칩니다.\n연습 사례. 수업 자료에는 씨앗이 5일 만에 싹텄다고 적혀 있지만 AI 답변에는 3일이라고 쓰여 있습니다.'
const memo='교실 창가에 앉은 두 학생을 함께 보여 준다. 부드러운 햇빛 아래에서 카메라가 연필 끝으로 다가간다. 두 학생이 자료를 비교하는 동안 화면 전환을 줄인다.'
const sampleDeck='연습용 슬라이드 구성안\n1장. “이 답을 그대로 써도 될까?”라는 질문으로 시작한다.\n2장. 두 자료에서 3일과 5일을 찾아 밑줄을 긋는다.\n3장. 발표문을 고치고 근거를 적는다.'
const vals={'학교급':'초등학교','대상':'초등학교 5학년 학생','활용 장면':'과학 발표 수업 도입','주제':'AI 답변을 수업 자료와 비교하고 근거를 확인하기','레퍼런스 URL':'교안 속 가상 장면 설명을 사용함. 외부 작품 주소 없음','레퍼런스 분석 메모':memo,'씬 개수':'4개, 각 8초 안팎','3D 애니메이션 / 2D 만화 / 실사 시네마틱':'3D 애니메이션','분위기':'궁금증에서 시작해 차분하게 마무리','길이':'37초 (본편 32초와 엔딩 5초)','악기':'잔잔한 피아노와 가벼운 현악기','실제 사용한 자료 목록':'연수용 가상 자료 「발표 전에 확인하기」 1항과 2항. 별도 발행 기관이나 연도 없음','음악 정보':'연습용 예시. 실제 사용 음원은 교사가 확인 후 기록'}
const filled=P.map((t,i)=>t.replace(/{{(.*?)}}/g,(_,k)=>vals[k]||k)+(['','\n세 장으로 구성하세요.','\n관찰한 장면 예시\n'+memo,'\n'+sampleDeck+'\n'+sample,'\n실제 구성안이 따로 없다면 아래 연습 자료를 사용하세요.\n'+sampleDeck+'\n'+sample,'','',''][i]))
const clips=['민준이 노트북을 가리키며 한국어로 “이 답을 그대로 써도 될까?”라고 묻는다. 두 학생을 함께 보여 준다.','서윤이 과학 활동지를 펴며 한국어로 “여기랑 비교해 보자.”라고 말한다. 카메라가 책상으로 다가간다.','민준이 종이에 적힌 숫자에 밑줄을 그으며 한국어로 “이 숫자가 다르네!”라고 말한다. 연필 끝을 가까이 보여 준다.','서윤이 발표 노트를 고치며 한국어로 “근거도 적어 두자.”라고 말한다. 두 학생이 미소 짓는 모습으로 마무리한다.'].map(t=>'3D 애니메이션, 가로 16:9. 햇빛이 드는 교실 창가에 짧은 검은 머리와 회색 후드티의 민준, 단발머리와 노란 스웨터의 서윤이 앉아 있다. '+t+' 자연스러운 한국어 대사만 들리고 배경음악과 자막은 없다.')
const where=['NotebookLM 채팅','NotebookLM 채팅 또는 슬라이드 맞춤 설정','Gemini 새 대화','Gemini 채팅','대본 지침을 적용한 Gemini 채팅','Vids 음악 설명','원문과 영상을 첨부한 Gemini 채팅','Gemini 채팅']
const revise='이전 장면의 인물과 배경, 목소리, 한국어 대사를 유지해 주세요. 민준이 연필을 쥔 오른손으로 활동지에 밑줄을 긋는 동작만 자연스럽게 이어 주세요.'
const people='민준은 짧은 검은 머리에 회색 후드티를 입고 차분한 목소리로 말한다. 서윤은 단발머리에 노란 스웨터를 입고 밝고 또렷한 목소리로 말한다.'
const script4='제목: 발표 전에 확인하기\n가로 16:9. 햇살이 드는 교실 창가. 민준은 짧은 검은 머리와 회색 후드티, 서윤은 단발머리와 노란 스웨터 차림이다. 인물과 목소리를 유지한다. 한국어 대사만 넣고 배경음악과 자막은 넣지 않는다.\n\n장면 1 (8초) 두 학생을 함께 비춘다. 민준이 노트북을 가리킨다.\n민준: 이 답을 그대로 써도 될까?\n\n장면 2 (8초) 서윤이 책상 위 과학 활동지를 펼친다.\n서윤: 여기랑 비교해 보자.\n\n장면 3 (8초) 민준이 활동지에 적힌 숫자에 밑줄을 긋는다. 연필 끝을 가까이 보여 준다.\n민준: 이 숫자가 다르네!\n\n장면 4 (8초) 서윤이 발표 노트를 고치고 두 사람이 미소 짓는다.\n서윤: 근거도 적어 두자.'
function reviewScript(){show('리믹스용 4장면 대본','<textarea aria-label="대본 수정"></textarea>'+copyBtn('대본 복사',"$('textarea').value")+link('강사 리믹스'));$('textarea').value=script4}
function fullShot(id){show('강사 제공 화면　'+title(find(id)),'<img class="whole" src="'+screens[steps[id].key]+'" alt="강사 리믹스 전체 화면">');box.className='big'}
const ids=[11,13,18,20,24,47,55,50],drafts={},copyBtn=(label,expr)=>button(label,'copy('+expr+',this)','gold')
function edit(n,raw=draftKeys[n-1]??false){
let i=n-1
show('P0'+n+'　'+names[i],'<p class="guideTo">붙여 넣을 곳　'+where[i]+'</p><div class="row">'+button(custom?'내 수업':'연습 예시','edit('+n+',false)',raw?'':'selected')+button('교안 원문','edit('+n+',true)',raw?'selected':'')+button('해당 단계로','go('+ids[i]+')','link')+'</div><p>'+(raw?'중괄호 안의 항목을 내 수업 내용으로 바꾸세요.':'아래 내용을 직접 수정할 수 있습니다.')+' ‘적용 후 복사’를 누르면 이 탭의 복사 버튼에도 반영됩니다. 새로고침하면 초기화됩니다.</p><p id="editWarn" role="alert"></p><textarea aria-label="전체 프롬프트"></textarea><div class="row">'+button('적용 후 복사','useEdit('+n+','+raw+',this)','gold')+link(which[i])+button('수정 초기화','resetDraft('+n+','+raw+')','link')+'</div>')
let key=n+'-'+raw,area=$('textarea');area.value=drafts[key]??(raw?P[i]:filled[i]);area.oninput=()=>drafts[key]=area.value
}
function resetDraft(n,raw){delete drafts[n+'-'+raw];delete accepted[n-1];delete draftKeys[n-1];refreshLabels();edit(n,raw)}
function savePrompts(){save('연수 실습 프롬프트',sample+'\n\n'+script4+'\n\n'+P.map((p,i)=>'P0'+(i+1)+' '+names[i]+'　'+where[i]+'\n\n현재 적용본\n'+currentText(i)+'\n\n교안 원문\n'+p).join('\n\n')+'\n\n'+clips.map((s,i)=>'Flow 장면 '+(i+1)+'\n'+s).join('\n\n'))}
function clipEdit(i){show('Flow 장면 '+(i+1),'<textarea aria-label="장면 설명"></textarea><div class="row">'+copyBtn('장면 복사',"$('textarea').value")+link('강사 리믹스')+link('Flow')+'</div>');$('textarea').value=clips[i]}
function practice(){show('붙여넣기 연습','<p>아래 칸을 누르고 Ctrl + V를 눌러 보세요.</p><textarea placeholder="이곳에 붙여 넣기" aria-label="연습 칸"></textarea><p id="result" role="status"></p>'+copyBtn('다시 복사','sample'));$('textarea').oninput=e=>$('#result').textContent=e.target.value.trim()===sample?'✓ 성공했습니다. 창을 닫고 다음 장으로 이동하세요.':'교안의 연습 원문을 복사해 다시 붙여 넣으세요.'}
function screen(id){
let {key,area}=steps[id]
if(!screens[key])return ''
return '<div class="shot"><img alt="'+title(find(id))+' 한국어 화면" src="'+screens[key]+'"></div>'
}
function sizeShot(id,root){
let img=root.querySelector('.shot img');if(!img)return
function fit(){let [x,y,w,h]=steps[id].area||[0,0,img.naturalWidth,img.naturalHeight],r=img.parentElement,scale=Math.min(r.parentElement.clientWidth/w,r.parentElement.clientHeight/h);r.style.width=w*scale+'px';r.style.height=h*scale+'px';img.style.width=img.naturalWidth*scale+'px';img.style.left=-x*scale+'px';img.style.top=-y*scale+'px'}
img.onload=fit;if(img.naturalWidth)fit()
}
function zoom(id){let s=steps[id];show(title(find(id)),'<div class="zoomed">'+screen(id)+'</div><p>'+s.lines.join(' ')+'</p><a class="link" target="_blank" rel="noopener noreferrer" href="'+s.url+'">'+(s.key.startsWith('seo')?'강사 리믹스 열기':'한국어 화면 출처 열기')+' ↗</a>');box.className='big';sizeShot(id,box)}
window.addEventListener('resize',()=>{if(steps[cur[0]]){sizeShot(cur[0],main);if(box.open)sizeShot(cur[0],box)}})
function enhance(id){
let guide=steps[id],stage=$('.stage'),buttons=$('.buttons'),act=$('.actions'),label=$('.label'),pr=ids.indexOf(id)+1
const isPrompt=!!pr||[41,14,66,48,37].includes(id)
main.classList.toggle('has-prompt',isPrompt)
$('.panel').classList.add(isPrompt?'prompt-strip':'note-strip')
if(!isPrompt&&guide)label.textContent='확인'
if(pr){buttons.innerHTML=copyBtn('프롬프트 복사','currentText('+(pr-1)+')')+button('전체 보기 · 수정','edit('+pr+')','link');label.textContent='P0'+pr+'　연습 예시';$('.panel p').title=filled[pr-1]}

if([28,31,34,36,39,41,42].includes(id)){act.insertAdjacentHTML('afterbegin',link('강사 리믹스'));if([28,31].includes(id))buttons.innerHTML='<a target="_blank" rel="noopener noreferrer" class="gold" href="'+remix+'">리믹스 열기 ↗</a>'}
if(id===59){$('.grid').innerHTML=names.map((t,i)=>'<div class="pick">'+button('<b>P0'+(i+1)+'</b>'+t,'edit('+(i+1)+')')+copyBtn('복사','currentText('+i+')')+'</div>').join('')}
if(id==28)buttons.innerHTML=button('대본 입력 안내','go(29)','gold')+button('접속이 안 돼요','go(63)','link')
if(id==39)buttons.innerHTML=button('생성 방법','go(40)','gold')
if(id===41){label.textContent='수정 프롬프트';buttons.innerHTML=copyBtn('수정 예시 복사','revise')}
if(id==59)act.insertAdjacentHTML('afterbegin',button('리믹스 대본','reviewScript()'))
if(!guide)return
let {key,lines,tool,url}=guide
stage.className='stage lesson'
if(tools[tool])act.insertAdjacentHTML('afterbegin',link(tool))
let media=screens[key]?'<figure><button class="photo" onclick="zoom('+id+')" aria-label="화면 확대">'+screen(id)+'</button><figcaption>'+button('화면 확대','zoom('+id+')','link')+'<a target="_blank" rel="noopener noreferrer" href="'+url+'">캡처 출처 ↗</a></figcaption></figure>':key==='practice'?'<div class="sample"><b>복사할 연습 원문</b><p>'+sample.replaceAll('\n','<br>')+'</p></div>':key==='observe'?'<div class="art" style="background-position:1% 50%"></div>':'<div class="sample"><b>음악 설정 예시</b><p>길이　37초 (본편 32초 + 엔딩 5초)<br>보컬　가사 없는 연주<br>악기　피아노와 현악기</p><small>음악이 너무 크면 학생의 마지막 말이 또렷하게 들릴 때까지 낮추세요.</small></div>'
stage.innerHTML='<div><h1>'+title(cur)+'</h1><ol>'+lines.map(t=>'<li>'+t+'</li>').join('')+'</ol></div>'+media
buttons.innerHTML=''
if(id===9)buttons.innerHTML=copyBtn('연습 원문 복사','sample')+button('원문 보기','practice()','link')
if(id===14||id===48){let n=id===14?2:6;buttons.innerHTML=copyBtn('P0'+n+' 복사','currentText('+(n-1)+')')+button('전체 보기 · 수정','edit('+n+')','link')}
if(id===67){buttons.innerHTML='<div class="cliprow">'+clips.map((_,i)=>button((i+1)+'장면','clipEdit('+i+')','gold')).join('')+'</div>';label.textContent='장면별 프롬프트'}
if(id===63)buttons.innerHTML=button('열렸어요　058','go(29)','gold')+button('일반 Flow 안내','go(64)','link')
if(id===66)buttons.innerHTML=copyBtn('첫 장면 복사','clips[0]')+button('전체 보기','clipEdit(0)','link')
if(id===68)buttons.innerHTML=button('편집 시작','go(44)','gold')
if(key.startsWith('seo')){
$('figcaption').innerHTML=button('부분 확대','zoom('+id+')','link')+button('전체 화면 보기','fullShot('+id+')','link')+'　강사 제공'
if(id===29)buttons.innerHTML=copyBtn('4장면 대본 복사','script4')+button('전체 보기 · 수정','reviewScript()','link')
if(id===37)buttons.innerHTML=copyBtn('인물 설명 복사','people')
}
if(id===16)buttons.innerHTML=button('P03 수정','edit(3,true)','gold')
if(id===64)label.textContent='일반 Flow 대체 경로'
if(id===48){label.textContent='P06  음악';act.insertAdjacentHTML('afterbegin','<a target="_blank" rel="noopener noreferrer" href="https://support.google.com/docs/answer/16855124">음악 도움말 ↗</a>')}
if(id===14)label.textContent='P02  슬라이드'
if(id===66)label.textContent='장면 프롬프트'
if(id===37)label.textContent='인물 프롬프트'
sizeShot(id,main)
}
