const sample='연수용 가상 자료 「발표 전에 확인하기」\n1항. AI의 답변을 수업 자료와 비교해 봅시다.\n2항. 다른 내용이 있으면 수업 자료에서 근거를 찾고 발표문을 고칩니다.\n연습 사례. 수업 자료에는 씨앗이 5일 만에 싹텄다고 적혀 있지만 AI 답변에는 3일이라고 쓰여 있습니다.'
const vals={'학교급':'초등학교','대상':'초등학교 5학년 학생','활용 장면':'과학 발표 수업 도입','주제':'AI 답변을 수업 자료와 비교하고 근거를 확인하기','씬 개수':'4개, 각 8초 안팎','3D 애니메이션 / 2D 만화 / 실사 시네마틱':'3D 애니메이션','분위기':'궁금증에서 시작해 차분하게 마무리','길이':'37초 (본편 32초와 엔딩 5초)','악기':'잔잔한 피아노와 가벼운 현악기','실제 사용한 자료 목록':'연수용 가상 자료 「발표 전에 확인하기」 1항과 2항. 별도 발행 기관이나 연도 없음','음악 정보':'연습용 예시. 실제 사용 음원은 교사가 확인 후 기록'}
const fillPrompt=(t,v)=>t.replace(/{{(.*?)}}/g,(_,k)=>v[k]||k),filled=P.map(t=>fillPrompt(t,vals))
const where=['Gemini 새 대화','이미지와 스킬을 선택한 대화','가이드라인 PDF를 첨부한 Gemini 새 대화','Gemini 새 대화','Storyboard Studio ‘수정’ → 도구 빌더 입력칸','Flow Music의 ‘Message Producer’ 칸']
const revise='이전 장면의 인물과 배경, 목소리, 한국어 대사를 유지해 주세요. 민준이 연필을 쥔 오른손으로 활동지에 밑줄을 긋는 동작만 자연스럽게 이어 주세요.'
const people='민준은 짧은 검은 머리에 회색 후드티를 입고 차분한 목소리로 말한다. 서윤은 단발머리에 노란 스웨터를 입고 밝고 또렷한 목소리로 말한다.'
const script4="Scene 1 (8s)\nLate afternoon in a quiet elementary school classroom, golden sunlight falling across empty wooden desks. The camera glides slowly toward Minjun, a student with short black hair and a gray hoodie, sitting at a laptop beside a tiny green sprout in a glass jar. He reads the screen, smiles, and stretches his arms with relief. He says cheerfully, “오, 씨앗은 3일이면 싹이 난대. 발표 준비 끝!” Only the soft ticking of a wall clock is heard.\n\nScene 2 (8s)\nAt the same desk, Seoyun, a student with bobbed black hair and a yellow sweater, leans in and looks at the sprout, then at the screen. She tilts her head and asks, “3일? 우리 건 더 걸리지 않았어?” The camera moves in slowly on Minjun in his gray hoodie as his smile fades. He looks at the glass jar and says, “어? AI가 그랬는데…. 활동지 보러 가자.” He gently closes the laptop.\n\nScene 3 (8s)\nA little later in the school library, warm orange light between tall bookshelves. Minjun in his gray hoodie and Seoyun in her yellow sweater sit side by side at a reading table with an open science worksheet. The camera moves in as Minjun's finger slides along a line and stops at the number 5. He lets out a small breath and says quietly, “5일이네. 그대로 발표할 뻔했다.” The library is calm and still.\n\nScene 4 (8s)\nAt the same library table, the sky outside has turned deep blue and a small desk lamp glows. Minjun in his gray hoodie crosses out the number 3 in his notebook and writes 5 beside it. Seoyun in her yellow sweater smiles and says, “발표 전에 알아서 다행이다.” Minjun looks up, smiles back and says, “응, 다음엔 먼저 확인해야겠어.” The camera pulls back slowly, leaving the two friends in a warm circle of lamplight."
const script4ko="장면 1 (8초) · 시작\n늦은 오후, 조용한 교실. 빈 책상 위로 금빛 햇살이 비친다. 카메라가 천천히 민준에게 다가간다. 민준은 유리병 속 작은 새싹 옆에서 노트북을 보다가, 웃으며 기지개를 켠다.\n민준: “오, 씨앗은 3일이면 싹이 난대. 발표 준비 끝!”\n\n장면 2 (8초) · 갈등\n서윤이 다가와 새싹과 화면을 번갈아 보고 고개를 갸웃한다.\n서윤: “3일? 우리 건 더 걸리지 않았어?”\n민준의 얼굴에서 웃음이 사라진다. 유리병을 바라보다가 노트북을 살며시 덮는다.\n민준: “어? AI가 그랬는데…. 활동지 보러 가자.”\n\n장면 3 (8초) · 위기\n잠시 뒤 도서관. 높은 책장 사이로 주황빛이 비친다. 두 사람이 나란히 앉아 과학 활동지를 펼친다. 글줄을 따라가던 민준의 손가락이 숫자 5에서 멈춘다.\n민준: “5일이네. 그대로 발표할 뻔했다.”\n\n장면 4 (8초) · 깨달음\n창밖은 짙은 파란색, 작은 스탠드가 켜져 있다. 민준이 공책의 숫자 3을 지우고 옆에 5를 쓴다.\n서윤: “발표 전에 알아서 다행이다.”\n민준: “응, 다음엔 먼저 확인해야겠어.”\n카메라가 천천히 물러나고, 두 친구가 따뜻한 불빛 속에 남는다."
const styleSample=['Warm Afternoon Storybook','Soft hand-painted 2D animation with gentle brush textures and clean, rounded shapes. Warm golden afternoon light falls through windows, creating soft shadows and a light glow around the edges. The palette mixes cream, honey yellow and muted sky blue with low contrast. Compositions are simple and spacious, with steady eye-level framing and slow, calm camera movement. The overall mood is quiet, hopeful and friendly.']
function styleView(){show('예시 스타일','<p>Gemini가 영상을 분석하지 못했을 때 쓰세요. 부드러운 손그림 느낌에 따뜻한 오후 햇살을 더한 스타일입니다.</p><div class="askPair"><section><b>Style Name</b><p>'+styleSample[0]+'</p>'+copyBtn('이름 복사','styleSample[0]')+'</section><section><b>Style Description</b><p>'+styleSample[1]+'</p>'+copyBtn('설명 복사','styleSample[1]')+'</section></div>')}
function reviewScript(){show('예시 영어 스크립트 (4장면, 32초)','<p>발표를 앞둔 민준이 AI의 답을 믿었다가, 수업 자료를 다시 확인하며 깨닫는 이야기입니다.</p><div class="askPair scriptPair"><section><b>한국어 뜻</b><p></p></section><section><b>Flow에 넣을 영어</b><textarea aria-label="대본 수정"></textarea>'+copyBtn('대본 복사',"$('#box textarea').value")+'</section></div>');$('#box textarea').value=script4;$('.scriptPair p').textContent=script4ko;box.className='big'}
function fullShot(id){show((steps[id].caption||title(find(id))),'<img class="whole" src="'+screens[steps[id].key]+'" alt="리믹스 스토리보드 전체 화면">');box.className='big'}
const ids=[107,21,55,15,101,47],drafts={},copyBtn=(label,expr)=>button(label,'copy('+expr+',this)','gold')
function edit(n,raw=draftKeys[n-1]??false){
let i=n-1
if(n===5){
 show('프롬프트5 · 도구 수정 요청','<p>Flow 도구 빌더에 하나씩 보내세요. 수정이 끝나면 다음 요청을 복사하세요.</p><div class="askList">'+toolAsks.map((a,k)=>'<div class="row"><b>'+a.title+'</b>'+button('한국어 뜻 보기','askView('+k+')','link')+copyBtn('영어 복사','toolAsks['+k+'].en')+'</div>').join('')+'</div>')
 return
}
if(n===4){
 show('프롬프트4　'+names[3],'<p id="urlState" role="status"></p><textarea aria-label="전체 프롬프트"></textarea><div class="row">'+copyBtn('프롬프트 복사','currentText(3)')+link('Gemini')+button('실습으로','go(15)','link')+'</div>')
 {const area=$('#box textarea');area.value=currentText(3);const update=()=>{const ok=!!blankValue(area.value,3);$('#urlState').textContent=ok?'영상 주소가 들어갔습니다. 프롬프트를 복사해 Gemini 새 대화에 붙여 넣으세요.':'첫 줄의 괄호 부분을 유튜브 영상 주소로 바꿔 주세요.';box.querySelector('.gold').disabled=!ok};area.oninput=()=>{setPrompt(4,area.value);update()};update()}
 return
}
show('프롬프트'+n+'　'+names[i],'<p class="guideTo">붙여 넣을 곳　'+where[i]+'</p><div class="row">'+button(custom?'내 수업':'연습 예시','edit('+n+',false)',raw?'':'selected')+button('교안 원문','edit('+n+',true)',raw?'selected':'')+button('해당 단계로','go('+ids[i]+')','link')+'</div><p>'+(raw?'중괄호 안의 항목을 내 수업 내용으로 바꾸세요.':'아래 내용을 직접 수정할 수 있습니다.')+' ‘적용 후 복사’를 누르면 이 탭의 복사 버튼에도 반영됩니다. 새로고침하면 초기화됩니다.</p><p id="editWarn" role="alert"></p><textarea aria-label="전체 프롬프트"></textarea><div class="row">'+button('적용 후 복사','useEdit('+n+','+raw+',this)','gold')+link(which[i])+button('수정 초기화','resetDraft('+n+','+raw+')','link')+'</div>')
let key=n+'-'+raw,area=$('#box textarea');area.value=drafts[key]??(raw?P[i]:filled[i]);area.oninput=()=>drafts[key]=area.value
}
function resetDraft(n,raw){delete drafts[n+'-'+raw];delete accepted[n-1];delete draftKeys[n-1];refreshLabels();edit(n,raw)}
function savePrompts(){save('연수 실습 프롬프트','1차시 준비물　「에듀테크 공교육 도입 가이드라인」 전체 PDF와 참고 유튜브 주소\n\n스킬 만들기　Gemini 새 대화에 프롬프트1(flow-storyboard)을 붙여 넣습니다. 2차시 도구 수정 요청(프롬프트5)은 요청 ①, ②, ③으로 나눠 Flow 도구 빌더에 하나씩 보냅니다.\n\n예시 스타일\nStyle Name　'+styleSample[0]+'\nStyle Description　'+styleSample[1]+'\n\n예시 영어 스크립트\n'+script4+'\n\n예시 스크립트의 한국어 뜻\n'+script4ko+'\n\n'+P.map((p,i)=>i===4?toolAsks.map(a=>'프롬프트5 '+a.title+'\n\n영어\n'+a.en+'\n\n한국어 뜻\n'+a.ko).join('\n\n'):'프롬프트'+(i+1)+' '+names[i]+'　'+where[i]+'\n\n현재 적용본\n'+currentText(i)+'\n\n교안 원문\n'+p).join('\n\n'))}
function practice(){show('붙여넣기 연습','<p>아래 칸을 누르고 Ctrl + V를 눌러 보세요.</p><textarea placeholder="이곳에 붙여 넣기" aria-label="연습 칸"></textarea><p id="result" role="status"></p>'+copyBtn('다시 복사','sample'));$('#box textarea').oninput=e=>$('#result').textContent=e.target.value.trim()===sample?'✓ 성공했습니다. 창을 닫고 다음 장으로 이동하세요.':'교안의 연습 원문을 복사해 다시 붙여 넣으세요.'}
function screen(id){
let {key,area}=steps[id]
if(!screens[key])return ''
let mark=''
if(steps[id].focus){
 const [x,y,w,h]=area,[l,t,a,b]=steps[id].focus
 mark='<span class="clickTarget" aria-hidden="true" style="left:'+100*(l-x)/w+'%;top:'+100*(t-y)/h+'%;width:'+100*a/w+'%;height:'+100*b/h+'%"></span>'
}
return '<div class="shot">'+mark+'<img alt="'+(steps[id].caption||title(find(id)))+' 한국어 화면" src="'+screens[key]+'"></div>'
}
function sizeShot(id,root){
let img=root.querySelector('.shot img');if(!img)return
function fit(){let [x,y,w,h]=steps[id].area||[0,0,img.naturalWidth,img.naturalHeight],r=img.parentElement,frame=r.parentElement,fig=frame.closest("figure"),compact=fig&&fig.closest(".reverse,.journal,.spotlight,.panorama");
if(fig)frame.style.height="";
let scale=Math.min(frame.clientWidth/w,frame.clientHeight/h);
if(frame.classList.contains('magnified')&&getComputedStyle(frame).overflow==='auto')scale*=2.5;
if(compact||(fig&&getComputedStyle(fig).display==="flex"))frame.style.height=Math.min(frame.clientHeight,h*scale+(fig.closest(".spotlight")?40:0))+"px";
r.style.width=w*scale+'px';r.style.height=h*scale+'px';img.style.width=img.naturalWidth*scale+'px';img.style.left=-x*scale+'px';img.style.top=-y*scale+'px'}
img.onload=fit;if(img.naturalWidth)fit()
}
function zoom(id){let s=steps[id];box.dataset.shot=id;show((steps[id].caption||title(find(id))),'<div class="zoomed">'+screen(id)+'</div><button class="phoneZoom" aria-pressed="false" onclick="phoneZoom(this)">더 크게 보기</button><p>'+s.lines.join(' ')+'</p><a class="link" target="_blank" rel="noopener noreferrer" href="'+s.url+'">'+(s.key.startsWith('seo')?'리믹스 스토리보드 열기':'한국어 화면 출처 열기')+' ↗</a>');if(!s.url)box.querySelector('a').remove();else if(s.focus)box.querySelector('a').textContent=s.tool+' 열기 ↗';box.className='big';sizeShot(id,box)}
window.addEventListener('resize',()=>{if(steps[cur[0]])sizeShot(cur[0],main);if(box.open&&box.dataset.shot)sizeShot(box.dataset.shot,box)})
function enhance(id){
let guide=steps[id],stage=$('.stage'),buttons=$('.buttons'),act=$('.actions'),label=$('.label'),pr=ids.indexOf(id)+1
const isPrompt=!!pr
main.classList.toggle('has-prompt',isPrompt)
$('.panel').classList.add(isPrompt?'prompt-strip':'note-strip')
if(!isPrompt&&guide)label.textContent='확인'
if(pr){buttons.innerHTML=copyBtn('프롬프트 복사','currentText('+(pr-1)+')')+button('전체 보기 · 수정','edit('+pr+')','link');label.textContent='프롬프트'+pr+'　연습 예시';$('.panel p').title=filled[pr-1]}

if([28,31].includes(id)){act.insertAdjacentHTML('afterbegin',link('리믹스 스토리보드'));if([28,31].includes(id))buttons.innerHTML='<a target="_blank" rel="noopener noreferrer" class="gold" href="'+remix+'">리믹스 열기 ↗</a>'}
if(id===59){$('.grid').classList.add('promptGrid');$('.grid').innerHTML=names.map((t,i)=>i===4?'<div class="pick">'+button('<b>프롬프트5</b>도구 수정 요청','edit(5)')+button('3단계 보기','edit(5)','gold')+'</div>':'<div class="pick">'+button('<b>프롬프트'+(i+1)+'</b>'+t,'edit('+(i+1)+')')+copyBtn('복사','currentText('+i+')')+'</div>').join('')}
if(id==59)act.insertAdjacentHTML('afterbegin',button('예시 스크립트','reviewScript()'))
if(!guide)return
let {key,lines,tool,url}=guide
stage.className='stage lesson'
if(tools[tool])act.insertAdjacentHTML('afterbegin',link(tool))
let media=screens[key]?'<figure><button class="photo" onclick="zoom('+id+')" aria-label="화면 확대">'+screen(id)+'</button><figcaption>'+button('화면 확대','zoom('+id+')','link')+'</figcaption></figure>':key==='practice'?'<div class="sample"><b>복사할 연습 원문</b><p>'+sample.replaceAll('\n','<br>')+'</p></div>':'<div class="sample"><b>음악 설정 예시</b><p>길이　37초 (본편 32초 + 엔딩 5초)<br>보컬　가사 없는 연주<br>악기　피아노와 현악기</p><small>음악이 너무 크면 학생의 마지막 말이 또렷하게 들릴 때까지 낮추세요.</small></div>'
stage.innerHTML='<div><h1>'+title(cur)+'</h1><ol>'+lines.map(t=>'<li>'+t+'</li>').join('')+'</ol></div>'+media
buttons.innerHTML=''
if(id===63)buttons.innerHTML=button('영상 저장으로','go(42)','gold')+copyBtn('예시 스크립트 복사','script4')
if(guide.focus){
 $('figcaption').innerHTML=button('화면 확대','zoom('+id+')','link')+button('전체 위치 보기','captureView('+id+')','link')
}
if(key.startsWith('seo')){
$('figcaption').innerHTML=button('부분 확대','zoom('+id+')','link')+button('전체 화면 보기','fullShot('+id+')','link')
}
sizeShot(id,main)
}

function captureView(id,img=main.querySelector('.shot img')){
 const s=steps[id]
 if(!img){const pre=new Image();pre.onload=()=>captureView(id,pre);pre.src=screens[s.key];return}
 const w=img.naturalWidth,h=img.naturalHeight
 if(!w)return
 const [x,y,a,b]=s.focus
 show(s.caption,'<div class="captureOverview"><img class="whole" alt="'+s.caption+' 전체 화면" src="'+screens[s.key]+'"><span class="clickTarget" style="left:'+100*x/w+'%;top:'+100*y/h+'%;width:'+100*a/w+'%;height:'+100*b/h+'%"></span></div>')
 box.className='big'
}

function phoneZoom(el){
 const frame=box.querySelector('.zoomed')
 const large=frame.classList.toggle('magnified')
 el.setAttribute('aria-pressed',String(large))
 el.textContent=large?'화면에 맞추기':'더 크게 보기'
 sizeShot(box.dataset.shot,box)
 if(large){
 const marker=frame.querySelector('.clickTarget')||frame.querySelector('.shot')
 const r=marker.getBoundingClientRect(),v=frame.getBoundingClientRect()
 frame.scrollLeft+=r.left-v.left+(r.width-v.width)/2
 frame.scrollTop+=r.top-v.top+(r.height-v.height)/2
 }
}
