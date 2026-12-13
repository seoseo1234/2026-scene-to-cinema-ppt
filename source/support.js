const personal={},accepted={},draftKeys={}
function note(){
show('강사 메모　'+pad(cur[0])+'　'+title(cur),'<p>'+cur[9]+'</p><p class="guideTo">다음 화면　'+(S[idx+1]?pad(S[idx+1][0])+'　'+title(S[idx+1]):'마지막 화면')+'</p>'+button('전체 강사 메모 저장','saveNotes()','gold'))
}
function saveNotes(){
save('강사 진행 메모','상상을 장면으로, 장면을 영화로\n\n숫자는 슬라이드 주소입니다. 아래 순서대로 진행하세요.\n057번에서 본 수업을 마치고 이후 자료는 필요할 때만 사용합니다.\n\n'+S.map((s,i)=>(i===0||S[i-1][1]!==s[1]?'\n'+groups[+s[1]]+'\n\n':'')+pad(s[0])+'　'+title(s)+'\n'+s[9]).join('\n\n'))
}
let custom=false
const ruleExample='초등학교 5학년 학생이 보는 한국어 교육영상 대본을 작성하세요. 제공한 자료의 근거만 사용하세요. 8초 안팎의 네 장면으로 나누고 각 장면의 화자, 대사, 행동과 촬영 지시를 구분하세요. 한 장면의 대사는 공백 포함 75자 이내로 적으세요. 출처와 확인할 내용은 대본 아래에 따로 모으세요.'
const settings=['학교급','대상','활용 장면','주제','레퍼런스 URL','레퍼런스 분석 메모','실제 사용한 자료 목록','음악 정보']
function currentText(i){return accepted[i]??filled[i]}
function setting(){
show('내 수업에 맞추기','<p>처음 네 칸을 입력하세요. 참고 작품과 출처는 정해지면 아래에 추가하세요. 학생 이름은 쓰지 마세요.</p><form id="setup">'+settings.map((k,i)=>'<label>'+k+'<input '+(i<4?'required':'')+' placeholder="'+['중학교','2학년','역사 수업 도입','두 사료의 작성 시기 비교','선택','예) 창가에서 두 자료를 가까이 보여 주기','자료명, 기관, 연도, 쪽수','사용한 음악의 제목 또는 제작 방식'][i]+'"></label>').join('')+'<p>적용하면 연습 자료와 이전 개별 수정본을 빼고 프롬프트를 다시 만듭니다. 새로고침하면 초기화됩니다.</p><button class="gold" type="submit">내 수업 적용</button></form>'+button('연습 예시로 돌아가기','applySettings(false)','link'))
let form=$('#setup')
settings.forEach((k,i)=>form.elements[i].value=personal[k]||'')
form.onsubmit=e=>{e.preventDefault();if(settings.slice(0,4).some((k,i)=>!form.elements[i].value.trim())){form.querySelector('p').textContent='학교급, 대상, 활용 장면, 주제를 모두 입력하세요.';return}settings.forEach((k,i)=>personal[k]=form.elements[i].value.trim());applySettings(true)}
}
const originalExamples=filled.slice()
function applySettings(use){
custom=use
for(let d of [drafts,accepted,draftKeys])for(let k in d)delete d[k]
let v={...vals,...personal}
for(let k of settings.slice(4))if(!v[k])v[k]='아직 입력하지 않음. 필요하면 먼저 질문하세요.'
P.forEach((t,i)=>{filled[i]=use?t.replace(/{{(.*?)}}/g,(_,k)=>v[k]||k)+['','\n세 장으로 구성하세요.','\n관찰 메모\n'+v['레퍼런스 분석 메모'],'\n내가 제공하는 구성안과 근거를 사용하세요. 없으면 먼저 요청하세요.','\n주제는 '+v['주제']+'입니다. 첨부한 원문과 구성안이 없으면 먼저 요청하세요.','','',''][i]:originalExamples[i]})
go(cur[0],false);toast(use?'내 수업에 맞춰 프롬프트를 바꿨습니다.':'연습 예시로 돌아왔습니다.')
}
function useEdit(n,raw,el){
let text=$('#box textarea').value.trim()
if(!text||/{{.*?}}/.test(text)){ $('#editWarn').textContent='빈칸과 {{ }} 표시를 실제 내용으로 바꾼 뒤 복사하세요.';return }
accepted[n-1]=text;draftKeys[n-1]=raw
copy(text,el);refreshLabels()
}
function refreshLabels(){
let id=+cur[0],n=ids.indexOf(id)+1||({14:2,48:6})[id]
if(n){
let tag=accepted[n-1]?'수정본':custom?'내 수업':'연습 예시'
$('.panel .label').textContent='P0'+n+'　'+tag
let src=$('.panel .src');if(src)src.textContent=currentText(n-1);else $('.panel p').title=currentText(n-1)
}
if(id===59)document.querySelectorAll('.pick b').forEach((b,i)=>b.textContent='P0'+(i+1)+(accepted[i]?' 수정':''))
}
function useSample(){show('연수용 가상 원문','<p class="excerpt"></p>'+copyBtn('원문 복사','sample')+button('원문 파일 저장','save("발표 전에 확인하기",sample)','link'));$('.excerpt').textContent=sample}
function rule(){show('대본 작성 지침 예시','<p>'+ruleExample+'</p>'+copyBtn('지침 복사','ruleExample')+link('Gemini'))}
function record(){
show('검증 기록 한 건 작성하기','<p>실제 영상을 멈춘 시각과 원문 위치를 적으세요. 아래 회색 글씨는 가상 예시입니다.</p><form id="record">'+['영상 시간','원문 위치','대사와 화면의 차이','수정 내용','교사 재확인'].map((k,i)=>'<label>'+k+'<input required placeholder="'+['00:16~00:24','자료명, 1쪽, 두 번째 문단','대사 5일, 자막 3일','자막을 5일로 수정','다시 재생해 일치 확인 또는 보류'][i]+'"></label>').join('')+'<label>첫 판정　<select><option>일치</option><option selected>일부 불일치</option><option>불일치</option><option>확인 불가</option></select></label><p>창을 닫기 전에 기록을 저장하세요.</p><button type="submit" class="gold">검증 기록 저장</button></form>')
$('#record').onsubmit=e=>{e.preventDefault();save('검증기록',Array.from(e.target.querySelectorAll('label')).map(l=>l.firstChild.textContent+'　'+l.lastElementChild.value).join('\n'))}
}
const helpSets=[
[[69,1,75,76,77,78,79,80],'슬라이드 번호와 진행 순서가 달라요','슬라이드 번호는 강사가 불러 주는 주소입니다. 다음 장은 오른쪽 화살표로 넘기세요. 교안을 다시 찾으려면 브라우저에서 제목이 ‘상상을 장면으로’인 탭을 선택하세요.',5,'붙여 넣기 연습'],
[[7,8,9,10,11,12,70,13,14,15],'자료를 넣었는데 답이 나오지 않아요','왼쪽 출처 목록에 자료 이름과 체크 표시가 있는지 보세요. 가운데 채팅창에는 질문을 넣습니다. 쪽수가 없는 텍스트는 항목 제목과 문장을 근거로 남기세요.',9,'원문 넣기'],
[[16,17,18,19,20,71,21,22,23,24,25,26,72],'스킬 메뉴가 없거나 지침과 대본이 헷갈려요','P04의 답변은 글 쓰는 규칙입니다. 같은 채팅에 그 규칙과 자료를 두고 P05를 보내세요. P05 답변 중 인물, 대사, 행동을 Flow에 넣습니다.',23,'저장 없이 대본 쓰기'],
[[28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,73],'리믹스 도구가 열리지 않거나 생성이 멈췄어요','공유 링크 오류는 063번을 확인하세요. 열렸다면 1단계에 장면이 있는지, 2단계에 인물과 배경이 있는지 확인합니다. 생성 중에는 버튼을 반복해서 누르지 마세요.',63,'접속 오류 해결'],
[[64,65,66,67,68,63],'일반 Flow에서는 어떻게 이어 가나요?','한 번에 한 장면씩 만듭니다. 첫 번째는 066번에서 복사하고 나머지는 067번에서 따로 복사하세요. 파일은 장면 순서대로 저장합니다.',67,'장면별 설명 열기'],
[[44,45,46,47,48,49,50,51,52,53],'음악 메뉴가 보이지 않아요','사용 권한이 있는 음원이 있으면 업로드로 넣으세요. 없으면 대사를 유지한 채 엔딩부터 만드세요. 원본 영상은 별도로 보관하세요.',50,'엔딩부터 만들기'],
[[54,55,56,74,58,57],'영상 파일을 첨부할 수 없어요','시간과 대사, 화면 속 행동을 메모해 원문과 함께 보냅니다. 실제로 보지 못한 화면은 교사가 재생해 확인하세요. 수정했다면 최종본 링크를 다시 확인하세요.',74,'검증 기록 작성']]
function help(){
let [_,q,a,n,t]=helpSets.find(g=>g[0].includes(+cur[0]))||helpSets[0]
show('지금 단계에서 막혔나요?','<h3>'+q+'</h3><p>'+a+'</p>'+button(t,'go('+n+')','gold')+'<h3>다시 합류하기</h3><div class="row">'+button('번호로 찾기','search()','link')+button('원문 다시 받기','useSample()','link')+button('예시 지침','rule()','link')+button('4장면 대본','reviewScript()','link')+button('내 수업 설정','setting()','link')+'</div><p>원래 화면으로 돌아가려면 창을 닫으세요. 다른 장으로 이동했다면 브라우저의 뒤로 가기를 누르세요.</p>')
}
const trailer='57AGOY2StAo'
function playTrailer(el){el.outerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+trailer+'?autoplay=1&rel=0" title="라파엘 메인 예고편" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>'}
// 복사 버튼이 있는 장: 어떤 상황에 쓰는지(위)와 복사되는 원문(아래)을 패널에 함께 보여 준다.
const promptOf=id=>{let n=ids.indexOf(id)+1||({14:2,48:6})[id];if(n)return{text:()=>currentText(n-1),where:where[n-1]};return({29:{text:()=>script4,where:'강사 리믹스 1단계 대본 입력칸'},37:{text:()=>people,where:'강사 리믹스 인물 설명 입력칸'},41:{text:()=>revise,where:'연결이 어색한 장면의 영상 수정 요청'},66:{text:()=>clips[0],where:'일반 Flow 동영상 입력칸'}})[id]}
function promptPanel(id){let q=promptOf(id),p=$('.panel p');if(!q||!p)return
let use=p.textContent;p.className='preview';p.removeAttribute('title');p.innerHTML='<span class="use"><b>붙여 넣을 곳</b>　'+q.where+'　·　'+use+'</span><span class="src" tabindex="0" aria-label="복사되는 프롬프트 원문"></span>';p.querySelector('.src').textContent=q.text()}
// 와이파이 정보는 강사가 연수 당일 교안에서 직접 입력한다. 이 브라우저에만 저장되고 서버로 보내지 않는다.
function wifiForm(){let e=$('.stage .entry');if(!e)return;let w=JSON.parse(localStorage.getItem('wifi')||'{}')
e.innerHTML='<b>1. 와이파이 연결하기</b><div class="wifi"><label>네트워크 이름<input name="ssid" placeholder="강사가 입력" autocomplete="off"></label><label>비밀번호<input name="pass" placeholder="강사가 입력" autocomplete="off"></label></div>'
e.querySelectorAll('input').forEach(i=>{i.value=w[i.name]||'';i.oninput=()=>{w[i.name]=i.value;localStorage.setItem('wifi',JSON.stringify(w))}})}
// 화면 구성: 내용 성격에 따라 장마다 다른 배치를 쓴다(따라 하기 장은 같은 틀 유지).
const layouts={center:[75],compare:[76,70,71,12,19,26,33,36,41,49,52],grid:[77,34,61,62],flow:[78,13,20],story:[25],paper:[28,50,72],check:[69,42,73],record:[74,56],quote:[79],media:[80],flip:[11,24,39,47,57]}
const full=['center','compare','grid','flow','timeline','story']
function layout(id){let st=$('.stage');if(!st)return;for(const [k,list] of Object.entries(layouts))if(list.includes(id)){st.classList.add('L-'+k);if(full.includes(k))st.classList.add('full')}}
function support(id){
layout(id)
let buttons=$('.buttons')
$('.actions').insertAdjacentHTML('afterbegin',button('도움말','help()','link'))
if(id===1)buttons.innerHTML=button('연수 시작','go(75)','gold')
for(const [n,next,label] of [[75,76,'다음'],[76,77,'다음'],[77,78,'다음'],[78,79,'다음'],[79,80,'예고편 보기']])if(id===n)buttons.innerHTML=button(label,'go('+next+')','gold')
if(id===80){$('.stage').insertAdjacentHTML('beforeend','<figure class="trailer"><button class="poster" onclick="playTrailer(this)" aria-label="라파엘 메인 예고편 재생" style="background-image:url(https://i.ytimg.com/vi/'+trailer+'/maxresdefault.jpg)"><span>▶</span></button><figcaption><span>출처　Mateo AI Studio 공식 채널</span><a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v='+trailer+'">YouTube에서 보기 ↗</a><a target="_blank" rel="noopener noreferrer" href="https://www.hankookilbo.com/news/article/A2026111016360000753">근거: 한국일보 2026.11.16 ↗</a></figcaption></figure>');buttons.innerHTML=button('연수 시작','go(7)','gold')}
if(id===69){wifiForm();buttons.innerHTML=button('연수 시작','go(1)','gold')}
if(id===70||id===9)buttons.innerHTML=copyBtn('연습 원문 복사','sample')+button('원문 보기','useSample()','link')
if(id===71)buttons.innerHTML=button('예시 지침','rule()','gold')
if(id===72)buttons.innerHTML=button('대본 예시','reviewScript()','gold')
if(id===73)buttons.innerHTML=button('편집 시작','go(44)','gold')
if(id===74)buttons.innerHTML=button('기록 작성','record()','gold')
if(id===21)buttons.innerHTML=button('저장 없이 계속','go(23)','gold')
if(id===54)buttons.innerHTML=copyBtn('연습 원문 복사','sample')
if(id===59||ids.includes(id))$('.actions').insertAdjacentHTML('afterbegin',button('내 수업','setting()','link'))
if(id===16)buttons.innerHTML=button('P03 수정','edit(3)','gold')
if(custom){
let msg={11:'NotebookLM에 내 자료를 넣고 P01을 보내세요. 인용 문장을 원문과 비교합니다.',18:'작품을 설명한 메모를 추가한 후 Gemini에 보내세요.',24:'내 자료와 슬라이드 구성안을 첨부한 뒤 P05를 보내세요.',23:'자료 파일 또는 구성안과 원문을 넣은 다음 P05를 전송하세요.',17:'내가 저장한 P03을 확인하고 전송하세요. 연출 지침 한 줄을 골라 둡니다.'}
if(msg[id])$('.panel p').textContent=msg[id]
}
promptPanel(id)
refreshLabels()
}

