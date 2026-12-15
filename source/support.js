const personal={},accepted={},draftKeys={}
const pageOf=id=>S.indexOf(find(id))+1
function note(){
show('강사 메모　'+(idx+1)+'　'+title(cur),'<p>'+cur[9]+'</p><p class="guideTo">다음 화면　'+(S[idx+1]?(idx+2)+'　'+title(S[idx+1]):'마지막 화면')+'</p>'+button('전체 강사 메모 저장','saveNotes()','gold'))
}
function saveNotes(){
save('강사 진행 메모','상상을 장면으로, 장면을 영화로\n\n목차와 같은 번호 순서로 진행하세요.\n'+pageOf(86)+'번에서 본 수업을 마치고 이후 자료는 필요할 때만 사용합니다.\n\n'+S.map((s,i)=>(i===0||S[i-1][1]!==s[1]?'\n'+groups[+s[1]]+'\n\n':'')+(i+1)+'　'+title(s)+'\n'+s[9]).join('\n\n'))
}
let custom=false
// Gemini가 만든 스킬 초안에 필요한 규칙이 빠졌을 때 같은 대화에 보내는 문장
const scriptFormat='이 스킬로 대본을 생성하거나 수정할 때마다 다음 두 부분을 순서대로 출력한다. 먼저 ‘Flow용 영어 스크립트’라는 제목 아래에 첫 장면부터 마지막 장면까지 한 번에 복사할 수 있도록 마크다운 코드 블록 하나에 모두 넣는다. 장면마다 블록을 나누지 않는다. 코드 블록 안에는 각 장면의 번호와 길이(예시 Scene 1 (8s)), 영어로 쓴 장면 묘사와 실제 대사만 넣는다. 인물 이름은 로마자로 쓰고 따옴표 안의 대사는 한국어로 유지한다. 장면 사이는 빈 줄로 구분한다. 마지막 장면 뒤에서 코드 블록을 닫는다. 제목, 한글 번역, 출처, 해설은 블록 안에 넣지 않는다. 이어서 ‘한글 번역 (이해용)’이라는 제목 아래 모든 장면을 같은 순서와 길이로 한국어로 번역한다. 장면 번호를 맞추고 대사는 그대로 둔다. 이 부분은 참고용이므로 코드 블록 없이 일반 문단으로만 쓴다.'
const skillFix='방금 만든 스킬의 지침에 다음 규칙이 빠져 있다면 넣어서 다시 보여 줘. 장면마다 첫 줄에 장면 번호와 길이(5초, 8초, 10초 중 하나)를 쓰고, 그 아래는 항목을 나누지 않고 영화 시나리오의 지문처럼 줄글로 쓴다. 인물의 이름, 나이, 옷차림과 외모는 모든 장면에서 동일하게 유지한다. 이야기 속 행동이 바뀌는 지점에서 장소를 정확히 한 번 바꾼다. 앞 장면의 행동이나 소품으로 이동 이유를 보여 주고, 다음 장면 첫 문장에 새 장소를 명시한다. 이후 마지막 장면까지 두 번째 장소를 유지한다. 카메라 각도만 바꾸는 것은 장소 전환으로 세지 않는다. '+scriptFormat
const ruleExample='너는 짧은 교육 영화의 스토리보드 작가다. 사용자가 첨부한 자료 한 장에서만 전할 내용을 가져오고 원문의 사실과 조건은 바꾸지 마라. 이미지가 흐리면 다시 요청하라. 자료의 핵심을 한 학생이 겪는 작은 사건으로 바꿔, 처음에는 망설이거나 실수하고 중간에 갈등을 겪다가 마지막에 스스로 깨닫는 흐름으로 만든다. 연출은 잔잔한 성장 드라마로 한다. 창으로 들어오는 오후 햇살과 부드러운 색감을 쓰고, 넓은 샷으로 공간을 먼저 보여 준 뒤 인물의 손과 표정으로 천천히 다가간다. 감정이 바뀌는 순간에는 클로즈업으로, 깨닫는 순간에는 카메라를 멈추고 잠시 정적을 둔다. 컷은 차분하게 넘기고 연필 소리, 의자 끄는 소리, 바람 소리처럼 교실의 작은 소리를 살린다. 장면마다 첫 줄에 장면 번호와 길이(5초, 8초, 10초 중 하나)를 쓰고, 그 아래는 항목을 나누지 않고 영화 시나리오의 지문처럼 줄글로 쓴다. 장소와 시간, 빛, 카메라가 보여 주는 것, 인물의 행동과 표정, 들리는 소리를 이어서 묘사한다. 인물의 이름, 나이, 옷차림과 외모는 모든 장면에서 동일하게 유지한다. 이야기 속 행동이 바뀌는 지점에서 장소를 정확히 한 번 바꾼다. 앞 장면의 행동이나 소품으로 이동 이유를 보여 주고, 다음 장면 첫 문장에 새 장소를 명시한다. 이후 마지막 장면까지 두 번째 장소를 유지한다. 카메라 각도만 바꾸는 것은 장소 전환으로 세지 않는다. '+scriptFormat
const settings=['학교급','대상','활용 장면','주제','실제 사용한 자료 목록','음악 정보']
function currentText(i){return accepted[i]??filled[i]}
function setting(){
show('내 수업에 맞추기','<p>학교급과 대상, 활용 장면을 적으세요. 학생 이름은 쓰지 마세요.</p><form id="setup">'+settings.map((k,i)=>'<label>'+k+'<input '+(i<3?'required':'')+' placeholder="'+['중학교','2학년','역사 수업 도입','두 사료의 작성 시기 비교','자료명, 기관, 연도, 쪽수','사용한 음악의 제목 또는 제작 방식'][i]+'"></label>').join('')+'<p>적용하면 연습 자료와 이전 개별 수정본을 빼고 프롬프트를 다시 만듭니다. 새로고침하면 초기화됩니다.</p><button class="gold" type="submit">내 수업 적용</button></form>'+button('연습 예시로 돌아가기','applySettings(false)','link'))
let form=$('#setup')
settings.forEach((k,i)=>form.elements[i].value=personal[k]||'')
form.onsubmit=e=>{e.preventDefault();if(settings.slice(0,3).some((k,i)=>!form.elements[i].value.trim())){form.querySelector('p').textContent='학교급, 대상, 활용 장면을 모두 입력하세요.';return}settings.forEach((k,i)=>personal[k]=form.elements[i].value.trim());applySettings(true)}
}
const originalExamples=filled.slice()
function applySettings(use){
custom=use
for(let d of [drafts,accepted,draftKeys])for(let k in d)delete d[k]
let v={...vals,...personal}
v['주제']=v['주제']||'선택한 슬라이드의 핵심 행동'
for(let k of settings.slice(4))if(!v[k])v[k]='아직 입력하지 않음. 필요하면 먼저 질문하세요.'
P.forEach((t,i)=>{filled[i]=use?fillPrompt(t,v):originalExamples[i]})
go(cur[0],false);toast(use?'내 수업에 맞춰 프롬프트를 바꿨습니다.':'연습 예시로 돌아왔습니다.')
}
function useEdit(n,raw,el){
let text=$('#box textarea').value.trim()
if(!text||/{{.*?}}/.test(text)){ $('#editWarn').textContent='빈칸과 {{ }} 표시를 실제 내용으로 바꾼 뒤 복사하세요.';return }
accepted[n-1]=text;draftKeys[n-1]=raw
copy(text,el);refreshLabels()
}
function refreshLabels(){
let id=+cur[0],n=ids.indexOf(id)+1||({48:3})[id]
if(n){
let tag=accepted[n-1]?'수정본':n<=2?'실습':custom?'내 수업':'연습 예시'
$('.panel .label').textContent='프롬프트'+n+'　'+tag
let src=$('.panel .src');if(src)src.textContent=currentText(n-1);else $('.panel p').title=currentText(n-1)
}
if(id===59)document.querySelectorAll('.pick b').forEach((b,i)=>b.textContent='프롬프트'+(i+1)+(accepted[i]?' 수정':''))
}
function useSample(){show('연수용 가상 원문','<p class="excerpt"></p>'+copyBtn('원문 복사','sample')+button('원문 파일 저장','save("발표 전에 확인하기",sample)','link'));$('.excerpt').textContent=sample}
function rule(){show('연출 스킬 지침 예시','<p>'+ruleExample+'</p>'+copyBtn('지침 복사','ruleExample')+link('Gemini'))}
function record(){
show('스크립트 검증 기록 작성하기','<p>NotebookLM 판정을 보고 장면 하나씩 적으세요. 아래 회색 글씨는 가상 예시입니다.</p><form id="record">'+['장면 번호','원문 근거','원문과 다른 점','고친 내용 또는 출처 줄','교사 확인'].map((k,i)=>'<label>'+k+'<input required placeholder="'+['장면 2','가이드라인, ○쪽, AI 활용 전-중-후 3단계','원문은 ‘검증 후 제출’인데 스크립트는 바로 제출','Gemini에 다시 요청해 원문대로 고침','근거 문장을 직접 읽고 일치 확인'][i]+'"></label>').join('')+'<label>첫 판정　<select><option>일치</option><option selected>불일치</option><option>원문에 없음</option></select></label><p>창을 닫기 전에 기록을 저장하세요.</p><button type="submit" class="gold">검증 기록 저장</button></form>')
$('#record').onsubmit=e=>{e.preventDefault();save('검증기록',Array.from(e.target.querySelectorAll('label')).map(l=>l.firstChild.textContent+'　'+l.lastElementChild.value).join('\n'))}
}
const helpSets=[
[[69,1,75,76,77,78,79,80],'원하는 슬라이드를 어떻게 찾나요?','메뉴에서 차시를 열고 화면 하단과 같은 번호를 찾으세요. 번호로 찾기에 숫자를 입력해도 됩니다.',7,'1차시 시작'],
[[7,8,9,10,11],'슬라이드가 아직 생성 중이에요','생성을 한 번 시작했다면 바로 유튜브에서 참고 영상을 찾으세요. 스킬을 저장한 후 다시 돌아옵니다.',14,'유튜브 참고 영상 찾기'],
[[12,13],'이미지 파일이 없어요','선택한 한 장을 크게 열고 캡처합니다. Windows에서는 캡처 알림을 누른 뒤 Ctrl + S로 저장할 폴더를 고르세요.',13,'한 컷 저장'],
[[16],'스킬을 언제 다시 쓰나요?','다른 수업의 슬라이드로 같은 연출을 쓰고 싶을 때 새 대화에서 저장한 스킬을 선택하세요. 지금은 ‘Gemini로 만들기’에서 스킬을 만들 차례입니다.',17,'스킬 만들기'],
[[14,15,17],'영상이 분석되지 않아요','직접 영상을 보며 카메라 높이와 거리, 움직임, 분위기와 말투를 적고 같은 대화로 보내세요. 같은 대화에서 스킬 작성을 마치세요.',14,'참고 영상 찾기'],
[[18],'저장한 스킬이 보이지 않아요','스킬을 만든 Google 계정으로 로그인했는지 확인하세요. 만들던 대화를 다시 열어 저장을 마친 뒤 새 채팅에서 @를 입력하세요.',17,'스킬 메뉴 찾기'],
[[51,85],'출처가 틀리거나 읽기 어려워요','수정 전 영상을 열고 텍스트 상자로 직접 입력하세요. 마지막 두 초를 재생하며 배지와 겹치지 않는지 봅니다.',85,'출처 직접 넣기'],
[[55,74],'원문과 다른 장면이 있어요','수정 요청문에 장면 번호와 원문 근거를 넣고 대본을 만든 Gemini 대화에 보내세요. 수정된 전체 대본은 프롬프트4로 다시 대조하세요.',74,'대본 수정하기'],
[[19,20,21,22],'스킬이 보이지 않아요','입력칸에 / 또는 @를 입력하세요. 스킬을 사용할 수 없다면 저장해 둔 지침을 이미지와 함께 넣고 프롬프트2를 이어 붙인 뒤 전송하세요.',19,'이미지 첨부'],
[[28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,73],'리믹스 도구가 열리지 않거나 생성이 멈췄어요','공유 링크 오류는 '+pageOf(63)+'번을 확인하세요. 열렸다면 1단계에 장면이 있는지, 2단계에 인물과 배경이 있는지 확인합니다. 생성 중에는 버튼을 반복해서 누르지 마세요.',63,'접속 오류 해결'],
[[64,65,66,67,68,63],'일반 Flow에서는 어떻게 이어 가나요?','한 번에 한 장면씩 만듭니다. 첫 번째는 '+pageOf(66)+'번에서 복사하고 나머지는 '+pageOf(67)+'번에서 따로 복사하세요. 파일은 장면 순서대로 저장합니다.',67,'장면별 설명 열기'],
[[44,45,46,47,48,49,50,51,52,53],'음악 메뉴가 보이지 않아요','사용 권한이 있는 음원이 있으면 업로드로 넣으세요. 없으면 대사를 유지한 채 엔딩부터 만드세요. 원본 영상은 별도로 보관하세요.',50,'엔딩부터 만들기'],
[[54,55,56,74,58,57],'영상 파일을 첨부할 수 없어요','시간과 대사, 화면 속 행동을 메모해 원문과 함께 보냅니다. 실제로 보지 못한 화면은 교사가 재생해 확인하세요. 수정했다면 최종본 링크를 다시 확인하세요.',74,'검증 기록 작성']]
function help(){
let [_,q,a,n,t]=helpSets.find(g=>g[0].includes(+cur[0]))||helpSets[0]
show('지금 단계에서 막혔나요?','<h3>'+q+'</h3><p>'+a+'</p>'+button(t,'go('+n+')','gold')+'<h3>다시 합류하기</h3><div class="row">'+button('번호로 찾기','search()','link')+button('PDF 등록','go(9)','link')+button('예시 지침','rule()','link')+button('4장면 대본','reviewScript()','link')+button('내 수업 설정','setting()','link')+'</div><p>원래 화면으로 돌아가려면 창을 닫으세요. 다른 장으로 이동했다면 브라우저의 뒤로 가기를 누르세요.</p>')
}
const trailer='57AGOY2StAo'
const trailerUrl='https://www.youtube.com/watch?v='+trailer
// 복사 버튼이 있는 장: 어떤 상황에 쓰는지(위)와 복사되는 원문(아래)을 패널에 함께 보여 준다.
const promptOf=id=>{let n=ids.indexOf(id)+1||({48:3})[id];if(n)return{text:()=>currentText(n-1),where:where[n-1]};return({29:{text:()=>savedScript.trim()?savedScript:script4,where:'리믹스 스토리보드 1단계 대본 입력칸'},37:{text:()=>people,where:'리믹스 스토리보드 인물 설명 입력칸'},41:{text:()=>revise,where:'연결이 어색한 장면의 영상 수정 요청'},66:{text:()=>clips[0],where:'일반 Flow 동영상 입력칸'}})[id]}
function promptPanel(id){let q=promptOf(id),p=$('.panel p');if(!q||!p)return
let use=p.textContent;p.className='preview';p.removeAttribute('title');p.innerHTML='<span class="use"><b>붙여 넣을 곳</b>　'+q.where+'　·　'+use+'</span><span class="src" tabindex="0" aria-label="복사되는 프롬프트 원문"></span>';p.querySelector('.src').textContent=q.text()}
// 와이파이 정보는 강사가 연수 당일 교안에서 직접 입력한다. 이 브라우저에만 저장되고 서버로 보내지 않는다.
function wifiForm(){let e=$('.stage .entry');if(!e)return;let w=JSON.parse(localStorage.getItem('wifi')||'{}')
e.innerHTML='<b>1. 와이파이 연결하기</b><div class="wifi"><label>네트워크 이름<input name="ssid" placeholder="앞의 화면에서 표시" autocomplete="off"></label><label>비밀번호<input name="pass" placeholder="앞의 화면에서 표시" autocomplete="off"></label></div>'
e.querySelectorAll('input').forEach(i=>{i.value=w[i.name]||'';i.oninput=()=>{w[i.name]=i.value;localStorage.setItem('wifi',JSON.stringify(w))}})}
// 화면 구성: 내용 성격에 따라 장마다 다른 배치를 쓴다(따라 하기 장은 같은 틀 유지).
const layouts={center:[75],compare:[76,33,36,41,49,52],grid:[77,34,61,62,84],flow:[78],paper:[28,50],check:[69,42,73],record:[74,56],quote:[79],media:[80],flip:[39,47,57]}
const full=['center','compare','grid','flow','timeline','story']
function layout(id){let st=$('.stage');if(!st)return;for(const [k,list] of Object.entries(layouts))if(list.includes(id)){st.classList.add('L-'+k);if(full.includes(k))st.classList.add('full')}}
function trimNotes(id){
const strip=$('.note-strip')
if(!strip)return
const hide=()=>{strip.replaceChildren();strip.hidden=true}
if([69,75,76,77,79,30,31,34,42,46,64].includes(id)){hide();return}
if(steps[id]&&!strip.querySelector('button,a')){
 const hint=strip.querySelector('p').textContent
 const line=document.createElement('p')
 line.className='step-hint'
 line.textContent=hint
 $('.lesson ol').after(line)
 hide()
 sizeShot(id,main)
 return
}
if([36,39,44,73,80].includes(id)){
 const text=$('.stage .desc')
 if(id===36)text.textContent='첫 장면에서 정한 외모와 목소리를 다음 장면에서도 비교하세요.'
 else if(text){const line=document.createElement('p');line.className='step-hint';line.textContent=strip.querySelector('p').textContent;text.after(line)}
 if(id===44)$('.actions').insertAdjacentHTML('afterbegin',link('Vids'))
 hide()
}
}
// NotebookLM 슬라이드 예시 13장: 목록에서 고르면 크게 보고 앞뒤로 넘긴다.
function exampleSlides(n){
 if(!n)return show('NotebookLM 슬라이드 예시 13장','<p class="exNote">「학생을 위한 AI·에듀테크 활용 가이드라인」 PDF를 NotebookLM에 넣고 ‘슬라이드 자료’로 만든 결과입니다. 앞뒤 설명 없이도 핵심이 읽히는 한 장을 골라 보세요.</p><div class="exGrid">'+examples.map((src,i)=>'<button class="'+(i===4?'pick':'')+'" onclick="exampleSlides('+(i+1)+')" aria-label="'+(i+1)+'번째 슬라이드 크게 보기"><img alt="" src="'+src+'"><b>'+(i+1)+(i===4?'　013번 예시 컷':'')+'</b></button>').join('')+'</div>')
 show('NotebookLM 슬라이드 예시　'+n+' / 13','<div class="exBig"><img alt="NotebookLM으로 만든 '+n+'번째 슬라이드" src="'+examples[n-1]+'"></div><div class="exNav">'+button('← 이전','exampleSlides('+(n>1?n-1:13)+')','link')+button('13장 목록','exampleSlides()','link')+button('다음 →','exampleSlides('+(n<13?n+1:1)+')','link')+'</div>')
}
// 화면 재구성(composeSlide) 뒤에 예시 보기 버튼을 단다.
function exampleLinks(id){if(id!==11&&id!==13)return;const cap=$('.stage figcaption');if(cap&&!cap.querySelector('.exLink'))cap.insertAdjacentHTML('afterbegin',button(id===11?'완성 예시 13장 보기':'다른 예시 컷 보기','exampleSlides()','link exLink'))}
function support(id){
layout(id)
if(id>=7&&id<=22)lessonOne(id)
if([81,83,84].includes(id)){
 const strip=$('.panel')
 strip.classList.remove('note-strip')
 strip.classList.add('prompt-strip','remixPair')
 $('.label').textContent='Flow 수정'
 $('.panel p').textContent='①이 끝나면 같은 도구에 ②를 보내세요.'
 $('.buttons').innerHTML=copyBtn('① 대본·에셋 복사','remixPrompt[0]')+copyBtn('② 영상 생성 복사','remixPrompt[1]')+button('내용 보기','remixPromptView()','link')
}
let buttons=$('.buttons')
$('.actions').insertAdjacentHTML('afterbegin',button('도움말','help()','link'))
if(id===1)buttons.innerHTML=button('연수 시작','go(75)','gold')
if(id===1)$('.stage .desc')?.insertAdjacentHTML('afterend','<div class="speaker"><span class="speakerTag">강사</span><div><b>윤서희</b><small>서울잠동초등학교 교사</small><small>서울특별시교육청 제2호 교사 개발자</small></div></div>')
for(const [n,next,label] of [[75,76,'다음'],[76,77,'다음'],[77,78,'다음'],[78,79,'다음'],[79,80,'예고편 보기']])if(id===n)buttons.innerHTML=button(label,'go('+next+')','gold')
if(id===80){$('.stage').insertAdjacentHTML('beforeend','<figure class="trailer"><a class="poster" href="'+trailerUrl+'" target="_blank" rel="noopener noreferrer" aria-label="라파엘 메인 예고편 YouTube 새 탭에서 보기" style="background-image:url(https://i.ytimg.com/vi/'+trailer+'/maxresdefault.jpg)"><span>▶</span></a><figcaption><span>출처　Mateo AI Studio 공식 채널</span><a target="_blank" rel="noopener noreferrer" href="'+trailerUrl+'">YouTube 새 탭에서 보기 ↗</a><a target="_blank" rel="noopener noreferrer" href="https://www.hankookilbo.com/news/article/A2026111016360000753">근거: 한국일보 2026.11.16 ↗</a></figcaption></figure>');buttons.innerHTML=button('연수 시작','go(7)','gold')}
if(id===69){wifiForm();$('.stage .desc')?.remove()}
if(id===73)buttons.innerHTML=button('편집 시작','go(44)','gold')
if(id===74)buttons.innerHTML=button('수정 요청문','fixScene()','selected')+button('검증 기록 작성','record()','gold')
if(id===29)$('.actions').insertAdjacentHTML('afterbegin',button('복사 범위 보기','copyRange()','link'))
if(id===15)buttons.insertAdjacentHTML('beforeend',button('예고편 주소 복사','movieRefs()','link'))
if(id===87)buttons.innerHTML=button('대본 넣으러 가기','go(29)','gold')
if(id===85)buttons.innerHTML=button('출처 문구 복사','sourceLine()','gold')+button('내보내기로','go(53)','link')
if(id===51)$('.actions').insertAdjacentHTML('afterbegin',button('출처 직접 넣기','go(85)','link'))
if(id===54)buttons.innerHTML=button('원문 등록 안내','go(9)','link')
if(id===59||ids.slice(1).includes(id))$('.actions').insertAdjacentHTML('afterbegin',button('내 수업','setting()','link'))

if(id===60)$('.grid')?.insertAdjacentHTML('beforeend',button('NotebookLM 슬라이드 예시','exampleSlides()'))
promptPanel(id)
// 3차시: 교육청 AI 표시 배지 내려받기, Vids 음악 화면, Omni로 장면 고치기
if(id===50){const bx=$('.buttons');if(bx)bx.innerHTML=button('AI 표시 배지 내려받기','downloadBadge()','gold')+button('넣은 모습 보기','badgeDone()','link')}
if(id===51){const bx=$('.buttons');if(bx)bx.innerHTML=copyBtn('프롬프트 복사','currentText(4)')+button('전체 보기 · 수정','edit(5)','link')+button('구간 선택 화면','vidsSegment()','link')}
if(id===60)$('.grid')?.insertAdjacentHTML('beforeend',button('AI 표시 배지 내려받기 (서울특별시교육청)','downloadBadge()'))
if(id===47){const bx=$('.buttons');if(bx)bx.insertAdjacentHTML('beforeend',button('음악 화면 보기','vidsMusic()','link'))}
if(id===45){const bx=$('.buttons');if(bx)bx.insertAdjacentHTML('beforeend',button('처음 접속하기','vidsStart()','link')+button('AI로 장면 고치기','vidsEdit()','link'))}
if(id===84)$('.stage').classList.add('remixGain')
if(id===41){const bx=$('.buttons');if(bx)bx.insertAdjacentHTML('beforeend',button('리믹스 화면 보기','remixShift()','link'))}
// 021은 캡처 장이 되었으므로 프롬프트2 복사 버튼을 다시 달고, 겹친 도구 링크는 하나만 남긴다.
if(id===21){const bx=$('.buttons');if(bx)bx.innerHTML=copyBtn('프롬프트 복사','currentText(1)')+button('전체 보기 · 수정','edit(2)','link')}
{const seen=new Set();document.querySelectorAll('.actions a').forEach(x=>{if(seen.has(x.href))x.remove();else seen.add(x.href)})}
refreshLabels()
trimNotes(id)
const extra={13:[12,'전체 화면'],19:[20,'스킬 목록'],40:[38,'영상 설정'],45:[46,'재생 위치'],65:[64,'프로젝트']}
if(extra[id]){
 const [n,name]=extra[id]
 const caption=$('.stage figcaption')
 const control=button(name+' 보기','zoom('+n+')','link')
 if(caption)caption.insertAdjacentHTML('afterbegin',control)
 else $('.stage .desc').insertAdjacentHTML('afterend',control)
}
if(id===11)$('figcaption').innerHTML=button('화면 확대','zoom(11)','link')+button('전체 위치 보기','notebookView(11)','link')
if(id===58)$('.actions').insertAdjacentHTML('afterbegin',button('최종 검수표','check()','gold'))
}


let savedScript=''
function scriptSave(){show('Flow 스크립트 보관','<p>Gemini가 쓴 장면 전체를 붙여 넣으세요. 새로고침하기 전에 파일로 저장하세요.</p><textarea aria-label="완성 스크립트"></textarea><div class="row">'+copyBtn('전체 복사','savedScript')+button('텍스트 파일 저장','saveScriptFile()','selected')+link('리믹스 스토리보드')+'</div>')
let a=$('#box textarea');a.value=savedScript;a.oninput=()=>{savedScript=a.value;box.querySelectorAll('.row button').forEach(b=>b.disabled=!savedScript.trim())};a.oninput()}
function saveScriptFile(){if(savedScript.trim())save('Flow_스크립트',savedScript)}

function remixShift(){show('장면 전환 방식과 영상 수정 요청',markedCapture('seo9','장면 전환 방식과 영상 수정 요청',[435,612,1335,170,1920,905]));box.className='big'}
function remixPromptView(i=0){
 show('Flow 수정 요청 '+(i+1)+' / 2','<div class="row">'+['① 대본·에셋','② 영상 생성'].map((t,n)=>button(t,'remixPromptView('+n+')',n===i?'selected':'')).join('')+'</div><p>'+(i?'①의 수정이 끝난 같은 도구에서 보내세요. 기존 대본과 인물 설정을 유지하면서 영상 생성을 연결합니다.':'Storyboard Studio의 수정 입력칸에 보내세요. 대본 입력칸과 캐릭터·배경 탭이 만들어지면 ②로 넘어갑니다.')+'</p><textarea readonly aria-label="수정 요청 내용"></textarea>'+copyBtn((i?'②':'①')+' 복사','remixPrompt['+i+']'))
 $('#box textarea').value=remixPrompt[i]
}
function lessonOne(id){
 const st=$('.stage'),strip=$('.panel')
 if([7,14,22].includes(id))strip.hidden=true
 if(id===9)st.querySelector('h1').insertAdjacentHTML('afterend','<div class="guideDownload"><button type="button" onclick="downloadGuide()"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg><span>학생용 가이드라인 PDF 다운로드<small>30쪽　·　1.48 MB</small></span></button></div>')
 if(id===17)manualSkill(st,id)
 if(id===7){
 st.classList.add('route')
 st.querySelectorAll('.entry').forEach((e,i)=>{
 let b=document.createElement('button');b.innerHTML=e.innerHTML;b.onclick=()=>go([8,14,13][i]);e.replaceWith(b)})
 }
 if(id===15){
 const desc=st.querySelector('.desc')
 desc.innerHTML='<span>바꾸기 전</span>참고할 유튜브 영상: <mark>(유튜브 주소)</mark><span>바꾼 후 예시</span>참고할 유튜브 영상: <strong>https://youtu.be/…</strong>'
 desc.classList.add('addressExample')
 }
 if(id===16)$('.buttons').innerHTML=button('스킬 만들기','go(17)','gold')
 if(id===22){
 $('.rows').innerHTML='<label for="scriptText">Gemini가 작성한 대본</label><textarea id="scriptText" placeholder="장면 1부터 마지막 장면까지 붙여 넣으세요."></textarea><div class="row">'+copyBtn('대본 전체 복사','savedScript')+button('파일 저장','saveScriptFile()','link')+link('리믹스 스토리보드')+'</div><small>새로고침하면 사라집니다. 파일로 저장해 두세요.</small>'
 let a=$('#scriptText');a.value=savedScript;a.oninput=()=>{savedScript=a.value;st.querySelectorAll('.row button').forEach(b=>b.disabled=!savedScript.trim())};a.oninput()
 }
}

function downloadGuide(){
 const file=new Blob([Uint8Array.from(atob(studentGuide),ch=>ch.charCodeAt(0))],{type:'application/pdf'})
 const a=document.createElement('a')
 a.href=URL.createObjectURL(file)
 a.download='별책_(학생용)AI 에듀테크 공교육 도입 및 활용 가이드라인(낱장-배부용).pdf'
 document.body.appendChild(a)
 a.click()
 a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}

function downloadBadge(){
 const a=document.createElement('a')
 a.href='data:image/png;base64,'+badge
 a.download='서울특별시교육청_AI_생성_영상_배지.png'
 document.body.appendChild(a);a.click();a.remove()
}
function vidsMusic(){show('노래 생성: 전체 길이 · 연주곡',markedCapture('vids-music','노래 생성 설정',[1440,325,345,275,1919,908]));box.className='big'}
function vidsEdit(){show('AI로 장면 고치기 (Vids 동영상 수정)','<p>오른쪽 ‘AI 생성 동영상’ → ‘수정’ → ‘동영상 추가’에서 고칠 10초 구간을 고르고, 바꿀 내용을 적어 보냅니다. 그 구간만 새로 만들어집니다.</p>'+markedCapture('vids-edit','수정 탭',[1290,510,104,46,1919,910])+markedCapture('vids-segment','10초 구간 선택',[377,703,325,93,1919,899]));box.className='big'}
// 088·017: 유튜브 검색 시간을 줄이는 예고편 모음. 모두 국내 전체관람가(KOBIS 확인), 배급사 등 공식 채널 영상이다.
// [영상 ID, 제목, 참고할 점, 배경으로 쓸 예고편 장면(0은 대표 이미지), 배경 위치]
const movieGroups=[['디즈니·픽사',[
 ['zKIN_aZM1Qc','모아나 2','넓은 바다와 모험',0,'50% 20%'],
 ['eSEs4B4H-EA','겨울왕국 2','신비로운 숲과 마법',3,'50% 25%'],
 ['DJs_ihmMZfg','엔칸토: 마법의 세계','화려한 색과 노래',0,'50% 30%'],
 ['LyMbgsFGQ6I','주토피아 2','빠른 사건과 유머',1,'50% 30%'],
 ['EiCmnIaj4u8','인사이드 아웃 2','마음속 감정 표현',0,'50% 35%']]],
['지브리',[
 ['8LLmvVSnYiw','이웃집 토토로','따뜻한 시골 풍경',3,'50% 90%'],
 ['mqJH1UJmsVk','마녀배달부 키키','하늘에서 본 마을',2,'50% 45%'],
 ['UQe88okxkd4','천공의 성 라퓨타','구름 위의 모험',1,'50% 40%'],
 ['xgsz7XpC2oU','마루 밑 아리에티','작은 인물의 눈높이',1,'50% 30%'],
 ['h6XP82TyFWw','벼랑 위의 포뇨','바다와 살아 있는 파도',0,'50% 45%','영어 예고편']]],
['실사 영화',[
 ['Bldf9SWRPFM','웡카','동화 같은 거리와 색',2,'50% 30%'],
 ['Ca9IwNKqtSI','패딩턴: 페루에 가다!','유쾌한 정글 모험',2,'50% 35%'],
 ['KrM3vS5sy2w','알라딘','화려한 시장과 궁전',1,'50% 30%'],
 ['F7hsumH0ZXg','드래곤 길들이기','용을 타고 나는 장면',0,'50% 45%'],
 ['BNQMx5gy5Xg','인어공주','바닷속 빛과 색',0,'50% 30%']]]]
const movieUrl=v=>'https://www.youtube.com/watch?v='+v
const movieStill=(m,big)=>'https://i.ytimg.com/vi/'+m[0]+'/'+(big?(m[3]?'maxres'+m[3]:'maxresdefault'):(m[3]?'mq'+m[3]:'mqdefault'))+'.jpg'
let moviePick=[0,0]
function movieShow(g=moviePick[0],n=moviePick[1]){
 const host=(box.open?box:document).querySelector('.movieShow')
 if(!host)return
 const sameGroup=host.dataset.group===String(g),m=movieGroups[g][1][n]
 moviePick=[g,n]
 if(!sameGroup){
  host.dataset.group=g
  host.querySelector('.movieTabs').innerHTML=movieGroups.map(([name],i)=>'<button aria-pressed="'+(i===g)+'" onclick="movieShow('+i+',0)">'+name+'</button>').join('')
  host.querySelector('.movieReel').innerHTML=movieGroups[g][1].map((x,i)=>'<button onclick="movieShow('+g+','+i+')"><i style="background-image:url('+movieStill(x)+')"></i><span>'+x[1]+'</span></button>').join('')
 }
 host.querySelectorAll('.movieReel button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
 host.querySelector('.movieInfo').innerHTML='<strong>'+m[1]+'</strong><p>'+m[2]+'<small>전체관람가'+(m[5]?' · '+m[5]:'')+'</small></p><div><a target="_blank" rel="noopener noreferrer" href="'+movieUrl(m[0])+'">▶　예고편 보기</a>'+button('주소 복사',"copy('"+movieUrl(m[0])+"',this)")+'</div>'
 // 새 장면을 다 받은 뒤에 겹쳐서 바꾼다. 그사이 다른 영화를 고르면 먼저 고른 장면은 버린다.
 const src=movieStill(m,true),img=new Image()
 host.dataset.src=src
 img.onload=()=>{
  if(host.dataset.src!==src)return
  const scenes=host.querySelector('.movieScenes'),s=document.createElement('i')
  s.style.cssText='background-image:url('+src+');background-position:'+m[4]
  scenes.append(s)
  while(scenes.children.length>2)scenes.firstChild.remove()
 }
 img.src=src
}
const movieFrame=head=>'<div class="movieShow"><div class="movieScenes" aria-hidden="true"></div><div class="movieTop">'+head+'<div class="movieTabs"></div></div><div class="movieInfo" aria-live="polite"></div><div class="movieReel"></div></div>'
function showMovieSlide(){
 $('.stage').className='stage movieSlide'
 $('.stage').innerHTML=movieFrame('<h1>'+cur[3]+'</h1>')
 movieShow()
}
function movieRefs(){
 show('예고편 주소 복사',movieFrame('<p>복사한 주소를 프롬프트1의 (유튜브 주소) 자리에 붙여 넣으세요.</p>'))
 box.className='big'
 movieShow()
}
function vidsStart(){show('Vids 처음 접속하기','<p>① Google에서 ‘구글 비즈’를 검색해 docs.google.com의 ‘Google Vids’를 엽니다. 위쪽 ‘Vids ↗’ 링크를 눌러도 됩니다.</p>'+markedCapture('vids-search','Google Vids 검색 결과',[18,455,410,92,860,800])+'<p>② 시작 화면에서 ‘가로 모드’를 확인하고 ‘업로드’로 저장한 영상을 엽니다.</p>'+markedCapture('vids-start','Vids 시작 화면',[390,0,150,50,1245,660]));box.className='big'}
function badgeDone(){show('배지를 넣은 모습',markedCapture('vids-badge','오른쪽 아래 배지와 끝까지 늘린 배지 줄',[860,468,176,66,1400,885]));box.className='big'}
function vidsSegment(){show('마지막 10초 구간 고르기','<p>‘동영상 추가’를 누르면 열리는 창에서 파란 틀을 맨 끝으로 옮긴 뒤 ‘선택’을 누릅니다.</p>'+markedCapture('vids-segment','10초 구간 선택',[377,703,325,93,1919,899]));box.className='big'}

function fixScene(){
 show('원문에 맞게 대본 수정하기','<p>아래 두 칸을 채운 뒤 요청문을 복사해 대본을 만든 Gemini 대화에 붙여 넣으세요.</p><label>고칠 장면<input id="repairScene" placeholder="예) 장면 2"></label><label>원문 근거와 고칠 점<textarea id="repairReason" style="height:6em" placeholder="원문 문장과 잘못된 내용을 적으세요. 근거가 없으면 삭제할 내용을 적으세요."></textarea></label><p id="repairPreview" style="white-space:pre-wrap"></p>'+copyBtn('수정 요청문 복사','document.getElementById(&quot;repairPreview&quot;).textContent')+button('다시 검증하기','go(55)','link'))
 const scene=$('#repairScene'),reason=$('#repairReason'),preview=$('#repairPreview')
 function fill(){
 preview.textContent='앞서 만든 대본에서 '+(scene.value.trim()||'[장면 번호]')+'만 수정해 줘.\n원문 근거와 고칠 점: '+(reason.value.trim()||'[원문과 다른 부분]')+'\n원문에 없는 주장은 빼고, 수정한 장면의 영어 묘사와 한글 번역, 한국어 대사가 서로 일치하게 해 줘. 나머지 장면과 순서, 연출 방식은 유지해 줘. 수정한 모든 장면의 영어 스크립트를 코드 블록 하나에 모아 줘. 한국어 대사는 그대로 두고 한글 번역은 블록 아래에 참고용으로 따로 써 줘.'
 box.querySelector('.gold').disabled=!scene.value.trim()||!reason.value.trim()
 }
 scene.oninput=reason.oninput=fill;fill()
}
function copyRange(){
 show('영어 스크립트 한 번에 복사하기','<p>Gemini 답변에서 ‘Flow용 영어 스크립트’ 코드 블록의 복사 버튼을 누르세요. 모든 장면이 함께 복사됩니다.</p><section class="rangeKeep"><b>Flow용 영어 스크립트</b><p>Scene 1 (8s)<br>Minjun points at the laptop and asks, “이 답을 그대로 써도 될까?”<br><br>Scene 2 (8s)<br>Seoyun opens the worksheet and says, “자료랑 비교해 보자.”</p></section><section class="rangeSkip"><b>한글 번역 (이해용)</b><p>장면 1 (8초)　민준이 노트북을 가리키며 묻는다. “이 답을 그대로 써도 될까?”</p><p>장면 2 (8초)　서윤이 활동지를 펼치며 말한다. “자료랑 비교해 보자.”</p></section>')
}
function sourceLine(){
 show('출처 문구 만들기','<p>검증할 때 기록한 내용으로 바꿔 주세요. 복사한 문구를 Vids 텍스트 상자에 붙여 넣으세요.</p><label>자료명<input id="refTitle" value="AI·에듀테크 공교육 도입 및 활용 가이드라인(학생용)"></label><label>발행 기관<input id="refOrg" value="서울특별시교육청"></label><label>발행 연도<input id="refYear" placeholder="원문에 적힌 발행 연도"></label><p id="refLine"></p>'+copyBtn('출처 복사','document.getElementById(&quot;refLine&quot;).textContent'))
 const fields=[...box.querySelectorAll('input')]
 function fill(){const parts=fields.map(f=>f.value.trim());$('#refLine').textContent='출처: '+parts.join(' · ');box.querySelector('.gold').disabled=parts.some(t=>!t)}
 fields.forEach(f=>f.oninput=fill);fill()
}
