const personal={},accepted={},draftKeys={}
const pageOf=id=>S.indexOf(find(id))+1
function note(){
show('강사 메모　'+(idx+1)+'　'+title(cur),'<p>'+cur[9]+'</p><p class="guideTo">다음 화면　'+(S[idx+1]?(idx+2)+'　'+title(S[idx+1]):'마지막 화면')+'</p>'+button('전체 강사 메모 저장','saveNotes()','gold'))
}
function saveNotes(){
save('강사 진행 메모','상상을 장면으로, 장면을 영화로\n\n목차와 같은 번호 순서로 진행하세요.\n'+pageOf(86)+'번에서 본 수업을 마치고 이후 자료는 필요할 때만 사용합니다.\n\n'+S.map((s,i)=>(i===0||S[i-1][1]!==s[1]?'\n'+groups[+s[1]]+'\n\n':'')+(i+1)+'　'+title(s)+'\n'+s[9]).join('\n\n'))
}
let custom=false
const settings=['학교급','대상','활용 장면','주제','음악 정보']
// 직접 채우는 자리: 프롬프트 첫머리의 괄호를 노랗게 표시하고, 누르면 괄호 전체가 선택되어 붙여 넣기만 하면 된다.
const blanks={2:['(여기에 내 스크립트를 붙여 넣으세요)','스크립트를'],3:['(여기에 유튜브 주소를 붙여 넣으세요)','유튜브 주소를']}

function currentText(i){return accepted[i]??filled[i]}
function blankValue(text,i){
 if(text.includes(blanks[i][0]))return ''
 if(i===2)return (text.match(/###\s*검증할 스크립트\s*([\s\S]*?)\s*###\s*요청/)?.[1]||'').trim()
 const url=text.split('\n')[0].replace(/^참고할 유튜브 영상\s*[:：]\s*/,'').trim()
 try{const u=new URL(url);return /^https?:$/.test(u.protocol)&&(/^(?:www\.|m\.|music\.)?youtube\.com$/.test(u.hostname)?(u.searchParams.get('v')||/^\/(?:shorts|live|embed)\/[\w-]+/.test(u.pathname)):u.hostname==='youtu.be'&&u.pathname.length>1)?url:''}catch{return ''}
}
function markBlank(src,i){
const [blank,what]=blanks[i],back=src.previousElementSibling,hint=$('.panel .blankHint')
const sync=()=>{
if(!src.isConnected){observer.disconnect();return}
const c=getComputedStyle(src),at=src.value.indexOf(blank)
for(const k of ['fontFamily','fontSize','fontWeight','letterSpacing','lineHeight','paddingTop','paddingLeft','paddingRight','wordBreak','overflowWrap'])back.style[k]=c[k]
back.style.width=src.clientWidth+'px';back.style.height=src.clientHeight+'px'
back.textContent=at<0?'':src.value.slice(0,at)
if(at>=0){const m=document.createElement('mark');m.textContent=blank;back.append(m,src.value.slice(at+blank.length))}
back.scrollTop=src.scrollTop
const valid=!!blankValue(src.value,i)
hint.textContent=valid?'✓ '+what+' 넣었어요. 이제 복사하세요.':at>=0?'노란 괄호에 '+what+' 넣으세요.':i===2?'스크립트가 비어 있어요. 처음 내용으로 되돌린 뒤 붙여 넣으세요.':'첫 줄에 유튜브 영상 주소를 넣으세요.'
$('.panel .buttons .gold').disabled=!valid
hint.classList.toggle('ok',valid)
}
src.onclick=()=>{const at=src.value.indexOf(blank);if(at>=0&&src.selectionStart===src.selectionEnd&&src.selectionStart>=at&&src.selectionStart<=at+blank.length)src.setSelectionRange(at,at+blank.length)}
src.onscroll=()=>back.scrollTop=src.scrollTop
const observer=new ResizeObserver(sync);src.sync=sync;observer.observe(src);sync()
}
// 프롬프트가 없는 장 아래에, 다음에 쓸 것을 어디서 복사하는지 알려 준다.
function tipPanel(label,text,buttons=''){const p=$('.panel');p.hidden=false;p.className='panel prompt-strip tipPanel';p.innerHTML='<span class="label">'+label+'</span><p>'+text+'</p><div class="buttons">'+buttons+'</div>'}
function setting(){
show('내 수업에 맞추기','<p>학교급과 대상, 활용 장면을 적으세요. 학생 이름은 쓰지 마세요.</p><form id="setup">'+settings.map((k,i)=>'<label>'+k+'<input '+(i<3?'required':'')+' placeholder="'+['중학교','2학년','역사 수업 도입','두 사료의 작성 시기 비교','사용한 음악의 제목 또는 제작 방식'][i]+'"></label>').join('')+'<p>적용하면 연습 자료와 이전 개별 수정본을 빼고 프롬프트를 다시 만듭니다. 새로고침하면 초기화됩니다.</p><button class="gold" type="submit">내 수업 적용</button></form>'+button('연습 예시로 돌아가기','applySettings(false)','link'))
let form=$('#setup')
settings.forEach((k,i)=>form.elements[i].value=personal[k]||'')
form.onsubmit=e=>{e.preventDefault();if(settings.slice(0,3).some((k,i)=>!form.elements[i].value.trim())){form.querySelector('p').textContent='학교급, 대상, 활용 장면을 모두 입력하세요.';return}settings.forEach((k,i)=>personal[k]=form.elements[i].value.trim());applySettings(true)}
}
const originalExamples=filled.slice()
function applySettings(use){
custom=use
for(let d of [drafts,accepted,draftKeys])for(let k in d)delete d[k]
let v={...vals,...personal}
v['주제']=v['주제']||'선택한 자료의 핵심 행동'
for(let k of settings.slice(4))if(!v[k])v[k]='아직 입력하지 않음. 필요하면 먼저 질문하세요.'
P.forEach((t,i)=>{filled[i]=use?fillPrompt(t,v):originalExamples[i]})
go(cur[0],false);toast(use?'내 수업에 맞춰 프롬프트를 바꿨습니다.':'연습 예시로 돌아왔습니다.')
}
function useEdit(n,raw,el){
let text=$('#box textarea').value.trim()
if(n===3&&!blankValue(text,2)){ $('#editWarn').textContent='검증할 스크립트와 요청 사이에 대본을 붙여 넣으세요.';return }
if(!text||/{{.*?}}/.test(text)){ $('#editWarn').textContent='빈칸과 {{ }} 표시를 실제 내용으로 바꾼 뒤 복사하세요.';return }
accepted[n-1]=text;draftKeys[n-1]=raw
copy(text,el);refreshLabels()
}
function refreshLabels(){
let id=+cur[0],n=ids.indexOf(id)+1
if(n&&id!==21){
let tag=accepted[n-1]?'수정본':[1,2,4,5].includes(n)?'실습':custom?'내 수업':'연습 예시'
$('.panel .label').textContent='프롬프트'+n+'　'+tag
let src=$('.panel .src');if(src){if(src.value!==currentText(n-1)&&document.activeElement!==src)src.value=currentText(n-1);src.sync?.();showEdited(!!accepted[n-1])}
}
if(id===59)document.querySelectorAll('.pick:not(.ask) b').forEach((b,i)=>b.textContent='프롬프트'+(i+1)+(accepted[i]?' 수정':''))
}
function useSample(){show('연수용 가상 원문','<p class="excerpt"></p>'+copyBtn('원문 복사','sample')+button('원문 파일 저장','save("발표 전에 확인하기",sample)','link'));$('.excerpt').textContent=sample}
const helpSets=[
[[69,1,75,76,77,78,79,80],'원하는 슬라이드를 어떻게 찾나요?','메뉴에서 차시를 열고 화면 하단과 같은 번호를 찾으세요. 번호로 찾기에 숫자를 입력해도 됩니다.',7,'1차시 시작'],
[[14,88],'어떤 영상을 골라야 할지 모르겠어요','줄거리보다 그림체와 색감, 빛이 마음에 드는 영상을 고르세요. 고른 뒤 ‘주소 복사’를 누르면 됩니다.',88,'예고편 고르기'],
[[15],'영상이 분석되지 않아요','직접 본 그림체, 색감, 빛, 분위기를 적어 같은 대화로 보내세요. 그래도 안 되면 ‘예시 스타일’을 복사해 쓰면 됩니다.',88,'다른 예고편 고르기'],
[[7,16,107,18],'저장한 스킬이 보이지 않아요','스킬을 만든 개인 구글 계정으로 로그인했는지 확인하세요. 만들던 대화를 다시 열어 저장을 마친 뒤 ‘맞춤설정’ → ‘스킬’ 목록을 다시 보세요.',18,'확인하는 위치'],
[[13,19,21],'영어 스크립트가 한 번에 나오지 않아요','같은 대화에 “모든 장면을 코드 블록 하나에 넣어 다시 써 줘.”라고 보내세요. 이미지가 흐리다고 하면 다시 캡처해 올립니다.',13,'한 컷 다시 캡처'],
[[55,74],'원문과 다른 장면이 있어요','원문 대조를 한 Gemini 대화에 “불일치하는 부분 수정해줘” 한 문장만 보내세요.',74,'다시 쓰기로'],
[[90,91],'Storyboard Studio가 안 보여요','프로젝트 안에서 왼쪽 ‘도구’를 누르고 위쪽 ‘템플릿’ 탭인지 확인하세요. 아래로 내리면 ‘프롬프트 입력’ 묶음에 파란 책 아이콘이 있습니다.',91,'도구 찾는 위치'],
[[115],'차이점을 찾기 어려워요','위쪽 단계 이름부터 하나씩 비교해 보세요. 도구가 열리지 않으면 화면의 그림을 눌러 크게 보면 됩니다.',91,'기존 도구 다시 보기'],
[[108],'리믹스 스토리보드가 열리지 않아요','Chrome에서 개인 구글 계정으로 로그인했는지 확인하고 ‘리믹스 스토리보드 열기’를 다시 누르세요.',63,'접속 문제 해결'],
[[92,106],'시작 창이 사라졌어요','화면 오른쪽 위의 Style 메뉴를 확인하거나 Storyboard Studio를 다시 여세요. 시간이 부족하면 기본 스타일로 시작해도 됩니다.',92,'스타일 메뉴 위치'],
[[93,94,95],'그림이 만들어지지 않아요','‘Generating images’가 보이면 기다리세요. 멈췄다면 Stop을 누르고 Autofill을 다시 누릅니다. 남은 크레딧도 확인하세요.',95,'스토리보드 단계'],
[[112],'어떤 도구를 열어야 할지 모르겠어요','그림이 마음에 드는 도구를 하나만 골라 보세요. 영어가 어려우면 화면을 마우스 오른쪽 버튼으로 눌러 ‘한국어로 번역’을 고릅니다.',91,'Storyboard Studio 찾기'],
[[97,100,116,117,118,104],'도구 ‘수정’이나 리믹스가 안 돼요','도구 고치기는 Google AI PRO 이상의 유료 요금제 계정에서만 됩니다. PLUS 요금제에서는 되지 않습니다. 되지 않거나 여러 번 막히면 강사가 나눠 준 리믹스 스토리보드를 그대로 쓰세요.',108,'리믹스 스토리보드 열기'],
[[113],'고를 그림이 없어요','‘3. 스토리보드’에서 그림을 먼저 만들어야 합니다. 장면마다 한 장만 있어도 다음 단계로 갈 수 있어요.',95,'장면 그리기'],
[[40,114,42],'영상이 만들어지지 않아요','남은 크레딧을 확인하세요. 정책 안내가 나오면 위험한 행동이나 실제 인물 이름을 빼고 다시 보냅니다. 버튼이 움직이지 않으면 링크로 도구를 다시 여세요.',63,'리믹스 스토리보드 쓰기'],
[[63],'리믹스 스토리보드도 열리지 않아요','Chrome에서 개인 구글 계정으로 로그인했는지 확인하고 링크를 다시 여세요. 그래도 안 되면 강사가 준비한 예비 영상으로 3차시를 시작합니다.',45,'영상 합치기'],
[[47],'Flow Music이 열리지 않아요','개인 구글 계정으로 로그인했는지 확인하세요. 접속할 수 없다면 Vids의 ‘음악’에서 같은 프롬프트로 만들 수 있습니다.',105,'음악 넣기'],
[[45,105,50,53,58],'편집하다가 순서가 꼬였어요','Ctrl + Z로 되돌리세요. 원본 영상은 따로 남아 있으니 새 동영상에서 번호 순서대로 다시 넣어도 됩니다.',45,'영상 합치기'],
[[109],'패들렛에 영상이 올라가지 않아요','파일이 크면 올라가지 않을 수 있어요. Vids 오른쪽 위 ‘공유’에서 링크를 복사해 게시물에 붙여 넣으세요. 다른 사람도 볼 수 있는 링크인지 확인합니다.',58,'공유 링크 만들기']]
function help(){
let [_,q,a,n,t]=helpSets.find(g=>g[0].includes(+cur[0]))||helpSets[0]
show('지금 단계에서 막혔나요?','<h3>'+q+'</h3><p>'+a+'</p>'+button(t,'go('+n+')','gold')+'<h3>다시 합류하기</h3><div class="row">'+button('번호로 찾기','search()','link')+button('한 컷 캡처','go(13)','link')+button('예시 지침','rule()','link')+button('4장면 대본','reviewScript()','link')+button('내 수업 설정','setting()','link')+'</div><p>원래 화면으로 돌아가려면 창을 닫으세요. 다른 장으로 이동했다면 브라우저의 뒤로 가기를 누르세요.</p>')
}
const trailer='57AGOY2StAo'
const trailerUrl='https://www.youtube.com/watch?v='+trailer
// 복사 버튼이 있는 장: 어떤 상황에 쓰는지(위)와 복사되는 원문(아래)을 패널에 함께 보여 준다.
// 화면의 프롬프트 칸에서 고친 내용은 복사 버튼, 전체 보기, 프롬프트 모음에 바로 반영된다.
function setPrompt(n,v){const raw=draftKeys[n-1]??false,base=raw?P[n-1]:filled[n-1]
if(!v.trim()||v===filled[n-1]){delete accepted[n-1];delete draftKeys[n-1];delete drafts[n+'-'+raw]}else{accepted[n-1]=v;draftKeys[n-1]=raw;drafts[n+'-'+raw]=v}
refreshLabels()}
function showEdited(on){const b=$('.panel .undoEdit'),h=$('.panel .editHint');if(b)b.hidden=!on;if(h)h.hidden=on}
function undoEdit(){const q=promptOf(+cur[0]),src=$('.panel .src');q.set('');src.value=q.text();src.sync?.()}
const promptOf=id=>{let n=ids.indexOf(id)+1;if(n)return{text:()=>currentText(n-1),where:where[n-1],set:v=>setPrompt(n,v),edited:()=>!!accepted[n-1]}}
// 강사 시연: 도구 수정 요청을 세 번에 나눠 보낸다. 요청마다 영어를 복사하고 한국어 뜻을 본다.
function buildPanel(k){tipPanel(toolAsks[k].title,'',copyBtn('요청 '+'①②③'[k]+' 복사','toolAsks['+k+'].en')+button('한국어 뜻 보기','askView('+k+')','link'));const p=$('.tipPanel p');p.className='buildText';p.lang='en';p.textContent=toolAsks[k].en;p.tabIndex=0;p.setAttribute('aria-label','도구 빌더에 보낼 영어 요청 전체. 스크롤해서 끝까지 볼 수 있어요.');const end=()=>p.classList.toggle('end',p.scrollTop+p.clientHeight>=p.scrollHeight-2);end();p.addEventListener('scroll',end,{passive:true})}
function askView(k=0){const a=toolAsks[k];show(a.title,'<div class="askPair"><section><b>한국어 뜻</b><p></p></section><section lang="en"><b lang="ko">도구 빌더에 보낼 영어</b><p></p>'+copyBtn('영어 복사','toolAsks['+k+'].en')+'</section></div>');const [ko,en]=box.querySelectorAll('.askPair p');for(const [p,t] of [[ko,a.ko],[en,a.en]]){p.style.whiteSpace='pre-line';p.textContent=t}}
function promptPanel(id){let q=promptOf(id),p=$('.panel p');if(!q||!p)return
const n=ids.indexOf(id),blank=blanks[n];let use=p.textContent;p.className='preview';p.removeAttribute('title');p.innerHTML='<span class="use"><b>붙여 넣을 곳</b>　'+q.where+(use.trim()?'　·　'+use:'')+'　'+(blank?'<span class="blankHint" role="status"></span>':'<span class="editHint">✎ 바로 수정 가능</span>')+'<button type="button" class="undoEdit" onclick="undoEdit()" hidden>↺ 처음 내용으로</button></span>'+(blank?'<span class="srcWrap"><span class="srcBack" aria-hidden="true"></span>':'')+'<textarea class="src" spellcheck="false" aria-label="프롬프트 내용. 직접 고친 뒤 복사할 수 있습니다"></textarea>'+(blank?'</span>':'');const src=p.querySelector('.src');src.value=q.text();src.oninput=()=>{q.set(src.value);src.sync?.()};src.onblur=()=>{if(!src.value.trim()){src.value=q.text();src.sync?.()}};showEdited(q.edited());if(blank)markBlank(src,n)}
// 연수 장소 와이파이 기본값. 장소마다 달라 비워 둔다. 칸에서 고친 값은 이 브라우저에만 저장된다.
const wifiDefault={ssid:'',pass:''}
function wifiForm(){let e=$('.stage .entry');if(!e)return;let w=JSON.parse(localStorage.getItem('wifi')||'{}')
e.innerHTML='<b>1. 와이파이 연결하기</b><div class="wifi"><label>네트워크 이름<input name="ssid" placeholder="앞의 화면에서 표시" autocomplete="off"></label><label>비밀번호<input name="pass" placeholder="앞의 화면에서 표시" autocomplete="off"></label></div>'
e.querySelectorAll('input').forEach(i=>{i.value=w[i.name]||wifiDefault[i.name];i.oninput=()=>{w[i.name]=i.value;localStorage.setItem('wifi',JSON.stringify(w))}})}
// 화면 구성: 내용 성격에 따라 장마다 다른 배치를 쓴다(따라 하기 장은 같은 틀 유지).
const layouts={center:[75],compare:[76,97,99],grid:[77,34,61,62,84,87,96],flow:[78,104],paper:[28,50],check:[69,42,73],record:[74,56],quote:[79],media:[80],flip:[]}
const full=['center','compare','grid','flow','timeline','story']
function layout(id){let st=$('.stage');if(!st)return;for(const [k,list] of Object.entries(layouts))if(list.includes(id)){st.classList.add('L-'+k);if(full.includes(k))st.classList.add('full')}}
function trimNotes(id){
const strip=$('.note-strip')
if(!strip)return
const hide=()=>{strip.replaceChildren();strip.hidden=true}
if([69,75,76,77,79,80,30,31,34,42,46,64].includes(id)){hide();return}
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
let previewUrl
function showFilm(){
 const st=$('.stage')
 st.className='stage filmPreview'
 $('.panel').hidden=true
 st.innerHTML='<div class="filmHeading"><h1>오늘 만들 수업 영상</h1><span>00:40</span></div><video controls playsinline preload="auto" aria-label="완성작 미리보기"></video><div class="previewControls"><span>장면과 대사, 배경음악이 어떻게 어우러지는지 살펴보세요.</span>'+button('1차시 시작 →','go(7)','gold')+'</div>'
 if(!previewUrl){
  const parts=[]
  if(Uint8Array.fromBase64)parts.push(Uint8Array.fromBase64(middleVideo))
  else for(let i=0;i<middleVideo.length;i+=65536){
   const binary=atob(middleVideo.slice(i,i+65536)),bytes=new Uint8Array(binary.length)
   for(let j=0;j<bytes.length;j++)bytes[j]=binary.charCodeAt(j)
   parts.push(bytes)
  }
  previewUrl=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}))
 }
 const video=st.querySelector('video')
 video.onerror=()=>{st.querySelector('.previewControls span').innerHTML='재생이 어려우면 <a download="middle.mp4" href="'+previewUrl+'">영상 파일 내려받기</a>'}
 video.src=previewUrl
}
function support(id){
 if(id===124){showFilm();return}
 if(id===119){
  const stage=$('.stage')
  stage.className='stage programCompare'
  stage.innerHTML=[['「라파엘」 예고편','Kling','Kling'],['오늘 실습','Google Flow','Flow']].map(([label,name,key])=>'<div><span>'+label+'</span><img alt="" src="'+workshopMarks[key]+'"><strong>'+name+'</strong></div>').join('')
  $('.panel').className='panel compareNext'
  $('.panel').innerHTML='<div class="buttons">'+button('완성작 보기 →','go(124)','gold')+'</div>'
  return
 }
layout(id)
if(id>=7&&id<=22||[120,107,121,55].includes(id))lessonOne(id)
if([83,84].includes(id)){
 const strip=$('.panel')
 strip.classList.remove('note-strip')
 strip.classList.add('prompt-strip','remixPair')
 $('.label').textContent='강사 요청'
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
if(id===74){buttons.innerHTML='';fixOne(document.querySelector('.stage'))}
if(id===15)buttons.insertAdjacentHTML('beforeend',button('예고편 고르기','movieRefs()','link')+button('예시 스타일','styleView()','link'))
if(id===85)buttons.innerHTML=button('출처 문구 복사','sourceLine()','gold')+button('내보내기로','go(53)','link')
if(id===59||ids.filter(i=>i!==15&&i!==21).includes(id))$('.actions').insertAdjacentHTML('afterbegin',button('내 수업','setting()','link'))

if(id===60)$('.grid')?.insertAdjacentHTML('beforeend',button('학생용 가이드라인 PDF 내려받기','downloadGuide()'))
promptPanel(id)
// 3차시: 교육청 AI 표시 배지 내려받기, Vids 음악 화면, Omni로 장면 고치기
if(id===50){const bx=$('.buttons');if(bx)bx.innerHTML=button('AI 표시 배지 내려받기','downloadBadge()','gold')+button('넣은 모습 보기','badgeDone()','link')}
if(id===60)$('.grid')?.insertAdjacentHTML('beforeend',button('AI 표시 배지 내려받기 (서울특별시교육청)','downloadBadge()'))
if(id===47)musicView()
if(id===47){const bx=$('.buttons');if(bx)bx.insertAdjacentHTML('beforeend',button('Vids에서 만들기','vidsMusic()','link'))}
if(id===45){const bx=$('.buttons');if(bx)bx.insertAdjacentHTML('beforeend',button('처음 접속하기','vidsStart()','link')+button('AI로 장면 고치기','vidsEdit()','link'))}
if(id===84)$('.stage').classList.add('remixGain')
if(id===91)$('.buttons').innerHTML=button('도구·템플릿 위치 보기','flowView()','gold')
if(id===112){toolView();$('.buttons').insertAdjacentHTML('afterbegin',button('도구·템플릿 위치 보기','flowView()','gold'))}
if(id===115)diffView()
if(id===122)$('.actions').insertAdjacentHTML('afterbegin',link('Flow'))
if(id===122){$('.buttons').innerHTML='';flowTry($('.stage'))}
if(id===104)$('.buttons').innerHTML=''
if(id===112)$('.buttons').insertAdjacentHTML('afterbegin',button('쉬는 시간 시작','restStart(112)','gold'))
if(id===123){$('.buttons').innerHTML='';logoBadge($('.stage'));$('.actions').insertAdjacentHTML('afterbegin',link('Gemini'))}
if(demo.includes(id))$('header .tag').insertAdjacentHTML('afterend','<span class="lanes"><span><b>강사 시연</b>화면을 봐 주세요</span></span>')
if(id===109){$('.buttons').innerHTML='';$('.stage .desc').insertAdjacentHTML('afterend','<a target="_blank" rel="noopener noreferrer" class="gold shareWork" href="'+tools['결과물 공유']+'">작품 올리러 가기 ↗</a>')}
if(id===106)$('.buttons').innerHTML=button('예시 스타일 보기','styleView()','gold')
if(id===97)$('.buttons').innerHTML=button('시연 시작','go(100)','gold')
{const k=[116,117,118].indexOf(id);if(k>=0){buildPanel(k);$('.actions').insertAdjacentHTML('afterbegin',link('Flow'))}}
if(id===99)$('.actions').insertAdjacentHTML('afterbegin',link('Gemini'))
// 겹친 도구 링크는 하나만 남긴다.
{const seen=new Set();document.querySelectorAll('.actions a').forEach(x=>{if(seen.has(x.href))x.remove();else seen.add(x.href)})}
if(restPages.includes(id))restChip()
refreshLabels()
trimNotes(id)
if(id===21)tipPanel('복사할 곳','답변에서 ‘Flow용 영어 스크립트’ 상자의 복사 버튼을 누르세요. 다음 장에서 바로 붙여 넣습니다.',button('복사할 곳 보기','copyRange()','gold'))
if(id===93)tipPanel('파일이 없다면','Gemini 답변에서 ‘Flow용 영어 스크립트’를 복사하세요.',button('복사할 곳 보기','copyRange()','link')+button('예시 스크립트 보기','reviewScript()','link'))
if(id===14)$('.panel').hidden=true
if(id===88)tipPanel('다음에 쓸 곳','마음에 드는 영화에서 ‘주소 복사’를 누르세요. '+pageOf(15)+'번의 노란 괄호에 붙여 넣습니다.')
const extra={45:[46,'재생 위치']}
if(extra[id]){
 const [n,name]=extra[id]
 const caption=$('.stage figcaption')
 const control=button(name+' 보기','zoom('+n+')','link')
 if(caption)caption.insertAdjacentHTML('afterbegin',control)
 else $('.stage .desc').insertAdjacentHTML('afterend',control)
}
if(id===58)$('.actions').insertAdjacentHTML('afterbegin',button('최종 검수표','check()','gold'))
tidy(id)
}




// 강사만 하고 참여자는 보기만 하는 장.
const demo=[97,100,116,117,118]
// 쉬는 시간 타이머: 1·2차시 마지막 장 위쪽의 작은 버튼. 누르지 않으면 그냥 지나간다.
// 끝나는 시각을 저장해 두어 장을 옮기거나 새로고침해도 이어진다.
const BREAK=600,restPages=[112,42]
let rest={};try{rest=JSON.parse(sessionStorage.getItem('rest')||'{}')}catch{}
let chime,restTick
const restOf=id=>rest[id]??={left:BREAK}
const restLeft=t=>t.end?Math.max(0,Math.ceil((t.end-Date.now())/1000)):t.left
function restSave(){try{sessionStorage.setItem('rest',JSON.stringify(rest))}catch{}}
function restChip(){$('.actions').insertAdjacentHTML('afterbegin','<span class="rest"></span>');restDraw(true)}
function restDraw(all){
 const id=+cur[0],el=$('.rest');if(!el)return
 const t=restOf(id),left=restLeft(t),state=!left?'done':t.end?'run':left===BREAK?'idle':'stop'
 const time=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0')
 if(all||el.dataset.state!==state){
  el.dataset.state=state
  el.innerHTML=state==='idle'?button('쉬는 시간 10분','restStart('+id+')'):'<button aria-label="쉬는 시간 타이머 크게 보기" onclick="restOpen('+id+')"><b></b> '+(state==='done'?'다시 시작해요':'크게 보기')+'</button>'
 }
 const b=el.querySelector('b');if(b)b.textContent=time
 const big=box.open&&$('#box .restBig');if(!big)return
 big.dataset.state=state
 big.querySelector('strong').textContent=time
 big.querySelector('.go').style.strokeDasharray=Math.min(1,left/BREAK)+' 1'
 const say=big.querySelector('[role=status]'),text=state==='done'?'다시 시작할 시간이에요':state==='run'?new Date(t.end).toLocaleTimeString('ko-KR',{hour:'numeric',minute:'2-digit'})+'에 다시 시작해요':'잠시 멈췄어요'
 if(say.textContent!==text)say.textContent=text
 const p=big.querySelector('.gold');p.hidden=state==='done';p.textContent=state==='run'?'멈춤':'이어서'
}
function restStart(id){restToggle(id);restOpen(id)}
// 크게 보기: 창을 닫아도 시간은 계속 가고, 장 위쪽에 작은 시간이 남는다.
function restOpen(id){
 show('쉬는 시간','<div class="restBig"><div class="restClock"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="55"/><circle class="go" cx="60" cy="60" r="55" pathLength="1"/></svg><div><strong role="timer"></strong><span role="status"></span></div></div><div class="restButtons">'+button('멈춤','restToggle('+id+')','gold')+button('1분 더','restMore('+id+')')+button('작게 보기','box.close()')+button('끝내기','restReset('+id+')')+'</div></div>')
 box.className='restBox';restDraw()
}
function restRun(){clearInterval(restTick);restTick=setInterval(()=>{
 for(const t of Object.values(rest))if(t.end&&!restLeft(t)){t.end=0;t.left=0;restSave();restBell()}
 restDraw();if(!Object.values(rest).some(t=>t.end))clearInterval(restTick)},250)}
// 브라우저는 누른 뒤에만 소리를 허용하므로 시작할 때 소리 장치를 준비한다.
function restReady(){try{chime??=new AudioContext();chime.resume()}catch{}}
function restBell(){if(!chime)return;[659,784,1047].forEach((f,i)=>{const at=chime.currentTime+i*.35,o=chime.createOscillator(),g=chime.createGain();o.frequency.value=f;g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.3,at+.03);g.gain.exponentialRampToValueAtTime(.0001,at+1.2);o.connect(g).connect(chime.destination);o.start(at);o.stop(at+1.3)})}
function restToggle(id){const t=restOf(id),left=restLeft(t);restReady();if(t.end){t.left=left;t.end=0}else t.end=Date.now()+left*1000;restSave();restRun();restDraw()}
function restMore(id){const t=restOf(id);restReady();if(t.end)t.end+=60000;else if(t.left)t.left+=60;else t.end=Date.now()+60000;restSave();restRun();restDraw()}
function restReset(id){rest[id]={left:BREAK};restSave();if($('#box .restBig'))box.close();restDraw()}
addEventListener('pointerdown',()=>{if(Object.values(rest).some(t=>t.end))restReady()})
restRun()
function flowView(){show('도구와 템플릿 위치',markedCapture('flow-tools','왼쪽 도구와 위쪽 템플릿',[13,142,211,48,1916,943]).replace('</div>','<span class="clickTarget" style="left:52.2%;top:2%;width:4.8%;height:4.2%"></span></div>'));box.className='big'}
function remixPromptView(i=0){
 show('Flow 수정 요청 '+(i+1)+' / 2','<div class="row">'+['① 대본·에셋','② 영상 생성'].map((t,n)=>button(t,'remixPromptView('+n+')',n===i?'selected':'')).join('')+'</div><p>'+(i?'①의 수정이 끝난 같은 도구에서 보내세요. 기존 대본과 인물 설정을 유지하면서 영상 생성을 연결합니다.':'Storyboard Studio의 수정 입력칸에 보내세요. 대본 입력칸과 캐릭터·배경 탭이 만들어지면 ②로 넘어갑니다.')+'</p><textarea readonly aria-label="수정 요청 내용"></textarea>'+copyBtn((i?'②':'①')+' 복사','remixPrompt['+i+']'))
 $('#box textarea').value=remixPrompt[i]
}
function lessonOne(id){
 const st=$('.stage'),strip=$('.panel')
 if([7,22].includes(id))strip.hidden=true
 if(id===13)st.querySelector('h1').insertAdjacentHTML('afterend','<div class="guideDownload"><button type="button" onclick="downloadGuide()"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg><span>에듀테크 공교육 도입 활용가이드(학생용)<small>30쪽　·　1.48 MB</small></span></button></div>')
 if(id===18)checkSkill(st)
 if(id===21)sendCheck(st)
 if(id===7){
 st.classList.add('route')
 st.querySelectorAll('.entry').forEach((e,i)=>{
 let b=document.createElement('button');b.innerHTML=e.innerHTML;b.onclick=()=>go([120,91,45][i]);e.replaceWith(b)})
 }
 if(id===16)skillWhy(st)
 if(id===120)skillMean(st)
 if(id===107)st.querySelector('.desc').insertAdjacentHTML('afterend','<div class="ruleChips"><b>이 양식에 적힌 약속</b>'+[['🌐','장면 설명은 영어로'],['💬','대사는 한국어로'],['📖','시작 · 갈등 · 깨달음'],['🧑','인물은 늘 같은 모습']].map(([e,t])=>'<span><i aria-hidden="true">'+e+'</i>'+t+'</span>').join('')+'</div>')
 if(id===16)$('.buttons').innerHTML=button('스킬 만들기','go(107)','gold')
 if(id===120)$('.buttons').innerHTML=button('다음 장','go(107)','gold')
 if(id===121){const d=st.querySelector('.desc');d.insertAdjacentHTML('beforebegin','<button type="button" class="guideCover" onclick="go(13)" aria-label="표지: AI·에듀테크 공교육 도입 및 활용 가이드라인 학생용. 누르면 PDF 받는 장으로"><img alt="" src="'+screens['guide-cover']+'"></button>')}
 if(id===121)$('.buttons').innerHTML=button('PDF 받으러 가기','go(13)','gold')
 // 055: 원문 대조 순서와 이유를 그림으로 보여 준다.
 if(id===55)checkPics(st)

}

// 016: 무엇을 넣으면 무엇이 나오는지, 스킬이 있으면 무엇이 편한지 그림으로 보여 준다.
const skillArt={
 doc:'<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="30" y="6" width="60" height="78" rx="4" fill="#fff" stroke="#9cc3e4" stroke-width="2"/><rect x="38" y="14" width="44" height="22" rx="2" fill="#d8ecfb"/><path d="M40 34l10-11 8 8 6-5 16 8" fill="none" stroke="#5aa2d8" stroke-width="2.2" stroke-linejoin="round"/><circle cx="73" cy="20" r="3" fill="#ffd23f"/><path d="M38 44h44M38 51h44M38 58h34M38 65h40M38 72h26" stroke="#b9cde0" stroke-width="2.4" stroke-linecap="round"/><rect x="33" y="40" width="54" height="36" rx="3" fill="none" stroke="#f0b400" stroke-width="2.6" stroke-dasharray="5 4"/></svg>',
 writer:'<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="22" y="14" width="62" height="70" rx="5" fill="#fff8d6" stroke="#f2c938" stroke-width="2"/><rect x="40" y="8" width="26" height="12" rx="3" fill="#f2c938"/><path d="M32 34h42M32 44h42M32 54h30M32 64h36" stroke="#d9b54a" stroke-width="2.4" stroke-linecap="round"/><path d="M80 70l22-32 7 5-22 32-9 4z" fill="#1583cf"/><path d="M80 70l-2 9 9-4" fill="#ffe0a0"/><path d="M98 10c1 7 3 9 10 10-7 1-9 3-10 10-1-7-3-9-10-10 7-1 9-3 10-10z" fill="#4c8df6"/></svg>',
 script:'<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="8" y="22" width="32" height="44" rx="3" fill="#fff" stroke="#9cc3e4" stroke-width="2"/><rect x="44" y="22" width="32" height="44" rx="3" fill="#fff" stroke="#9cc3e4" stroke-width="2"/><rect x="80" y="22" width="32" height="44" rx="3" fill="#fff" stroke="#9cc3e4" stroke-width="2"/><g fill="#d8ecfb"><rect x="12" y="26" width="24" height="16" rx="2"/><rect x="48" y="26" width="24" height="16" rx="2"/><rect x="84" y="26" width="24" height="16" rx="2"/></g><g stroke="#b9cde0" stroke-width="2" stroke-linecap="round"><path d="M13 50h22M13 57h16M49 50h22M49 57h16M85 50h22M85 57h16"/></g><g font-family="sans-serif" font-size="9" font-weight="700" fill="#0066ad" text-anchor="middle"><text x="24" y="16">1</text><text x="60" y="16">2</text><text x="96" y="16">3</text></g><path d="M50 72h40a5 5 0 0 1 5 5v1a5 5 0 0 1-5 5H66l-6 5v-5h-10a5 5 0 0 1-5-5v-1a5 5 0 0 1 5-5z" fill="#ffe479"/></svg>',
 long:'<svg viewBox="0 0 90 90" aria-hidden="true"><rect x="22" y="2" width="46" height="86" rx="3" fill="#fff" stroke="#c3ccd8" stroke-width="2"/><path d="M29 11h32M29 18h32M29 25h26M29 32h32M29 39h30M29 46h32M29 53h24M29 60h32M29 67h28M29 74h32M29 81h20" stroke="#c3ccd8" stroke-width="2.4" stroke-linecap="round"/></svg>',
 short:'<svg viewBox="0 0 90 90" aria-hidden="true"><rect x="10" y="12" width="40" height="34" rx="3" fill="#d8ecfb" stroke="#9cc3e4" stroke-width="2"/><path d="M13 42l11-12 8 7 6-5 10 10" fill="none" stroke="#5aa2d8" stroke-width="2.2" stroke-linejoin="round"/><text x="60" y="36" font-family="sans-serif" font-size="22" font-weight="800" fill="#1583cf">+</text><path d="M14 56h62a6 6 0 0 1 6 6v6a6 6 0 0 1-6 6H40l-8 7v-7H14a6 6 0 0 1-6-6v-6a6 6 0 0 1 6-6z" fill="#ffe479"/><path d="M18 65h50" stroke="#a37a00" stroke-width="2.6" stroke-linecap="round"/></svg>'
}
// 120: 스킬을 가정통신문 양식에 빗대어 그림으로 보여 준다.
// 055 그림: ① 노란 괄호에 붙여 넣기 ② PDF와 함께 보내기 ③ 틀린 장면만 고치기, 아래에 왜 하는지
const checkArt={
 paste:'<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="10" y="10" width="44" height="58" rx="4" fill="#fff" stroke="#9cc3e4" stroke-width="2"/><path d="M18 24h28M18 33h28M18 42h20M18 51h26" stroke="#b9cde0" stroke-width="2.4" stroke-linecap="round"/><path d="M58 40h12" stroke="#1583cf" stroke-width="3" stroke-linecap="round"/><path d="M66 34l7 6-7 6" fill="none" stroke="#1583cf" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><rect x="76" y="26" width="38" height="28" rx="5" fill="#ffe479" stroke="#f0b400" stroke-width="2"/><text x="95" y="45" font-family="sans-serif" font-size="15" font-weight="800" fill="#7a5200" text-anchor="middle">( )</text></svg>',
 send:'<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="12" y="12" width="36" height="48" rx="4" fill="#fff" stroke="#e06c5c" stroke-width="2"/><rect x="12" y="44" width="36" height="16" rx="0" fill="#e06c5c"/><text x="30" y="56" font-family="sans-serif" font-size="10" font-weight="800" fill="#fff" text-anchor="middle">PDF</text><text x="58" y="44" font-family="sans-serif" font-size="18" font-weight="800" fill="#1583cf" text-anchor="middle">+</text><rect x="68" y="18" width="40" height="34" rx="4" fill="#fff" stroke="#9cc3e4" stroke-width="2"/><path d="M75 28h26M75 36h26M75 44h18" stroke="#b9cde0" stroke-width="2.2" stroke-linecap="round"/><path d="M60 70c1 6 3 8 9 9-6 1-8 3-9 9-1-6-3-8-9-9 6-1 8-3 9-9z" fill="#4c8df6"/></svg>',
 fix:'<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="16" y="8" width="88" height="22" rx="5" fill="#e6f5ea" stroke="#5bb27a" stroke-width="1.6"/><path d="M24 19l5 5 9-10" fill="none" stroke="#2f9a57" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M46 19h48" stroke="#9fd2b0" stroke-width="2.4" stroke-linecap="round"/><rect x="16" y="34" width="88" height="22" rx="5" fill="#e6f5ea" stroke="#5bb27a" stroke-width="1.6"/><path d="M24 45l5 5 9-10" fill="none" stroke="#2f9a57" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M46 45h48" stroke="#9fd2b0" stroke-width="2.4" stroke-linecap="round"/><rect x="16" y="60" width="88" height="22" rx="5" fill="#fde8e5" stroke="#e06c5c" stroke-width="1.6"/><path d="M25 66l10 10M35 66l-10 10" stroke="#d2483a" stroke-width="3" stroke-linecap="round"/><path d="M46 71h30" stroke="#f0b0a8" stroke-width="2.4" stroke-linecap="round"/><path d="M84 76l14-14 4 4-14 14-6 2z" fill="#1583cf"/></svg>',
 doc:'<svg viewBox="0 0 70 60" aria-hidden="true"><rect x="12" y="4" width="40" height="52" rx="3" fill="#fff" stroke="#9cc3e4" stroke-width="2"/><path d="M18 14h28M18 22h28M18 46h20" stroke="#b9cde0" stroke-width="2.2" stroke-linecap="round"/><rect x="16" y="28" width="32" height="12" rx="2" fill="#d8ecfb"/><text x="32" y="38" font-family="sans-serif" font-size="10" font-weight="800" fill="#0066ad" text-anchor="middle">5일</text></svg>',
 ai:'<svg viewBox="0 0 70 60" aria-hidden="true"><path d="M10 10h46a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H30l-10 9v-9H10a6 6 0 0 1-6-6V16a6 6 0 0 1 6-6z" fill="#fff" stroke="#e06c5c" stroke-width="2"/><text x="33" y="32" font-family="sans-serif" font-size="12" font-weight="800" fill="#d2483a" text-anchor="middle">3일</text><circle cx="58" cy="48" r="9" fill="#d2483a"/><path d="M54 44l8 8M62 44l-8 8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>'
}
function checkPics(st){
 st.classList.add('checkStage')
 const card=(art,n,t)=>'<div class="skillCard"><div class="pic">'+checkArt[art]+'</div><b><span>'+n+'</span>'+t+'</b></div>'
 st.innerHTML='<div class="skillHead"><h1>스크립트가 <em>자료와 맞는지</em> 확인해요</h1></div>'
  +'<div class="skillPics checkPics">'+card('paste','①','노란 괄호에 붙여 넣기')+'<i aria-hidden="true">→</i>'+card('send','②','PDF와 함께 보내기')+'<i aria-hidden="true">→</i>'+card('fix','③','불일치 장면만 고치기')+'</div>'
  +'<div class="whyPic"><b>왜?</b><span class="pair">'+checkArt.doc+'<small>자료</small></span><span class="vs">≠</span><span class="pair">'+checkArt.ai+'<small>AI</small></span><p>AI도 틀려요.<br>틀린 영상은 학생이 그대로 믿어요.</p></div>'
}
// 074: 불일치가 있으면 한 문장만 보낸다. 글은 최소로, 보낼 문장을 크게.
function fixOne(st){
 st.classList.add('checkStage','fixStage')
 st.innerHTML='<div class="skillHead"><h1><em>불일치</em>가 있으면 한 문장만 보내요</h1></div><div class="fixSay"><span class="bubble">불일치하는 부분 수정해줘</span>'+copyBtn('문장 복사',"'불일치하는 부분 수정해줘'")+'</div><p class="fixNext"><span>모두 일치하면 원본</span>을, 고쳤다면 수정본을 복사하세요.</p>'
}
// 123: Gemini에 배지와 학교 로고를 함께 올려 한 장으로 합친다.
const logoAsk='첫 번째 그림의 서울특별시교육청 로고 아래에, 두 번째 그림의 학교 로고와 학교 이름을 넣어줘. 나머지 글자와 모양은 그대로 둬.'
function logoBadge(st){
 st.classList.add('checkStage','logoStage')
 const logoIcon='<svg viewBox="30 10 60 60" aria-hidden="true"><circle cx="60" cy="40" r="26" fill="#eef5fc" stroke="#1583cf" stroke-width="3"/><path d="M60 22l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z" fill="#f2c938"/></svg>'
 st.innerHTML='<div class="skillHead"><h1>배지에 <em>우리 학교 로고</em>를 합쳐요</h1></div>'
  +'<div class="badgeFlow"><figure><img src="data:image/png;base64,'+badge+'" alt="서울특별시교육청 AI 생성 영상 배지"><figcaption>기존 교육청 배지</figcaption></figure><i aria-hidden="true">+</i><figure class="logoIcon">'+logoIcon+'<figcaption>우리 학교 로고</figcaption></figure><i aria-hidden="true">→</i><figure><img src="'+screens['badge-school']+'" alt="학교 로고를 합친 배지 예시"><figcaption>합친 배지 (예시)</figcaption></figure></div>'
  +'<ol class="badgeSteps"><li><b>①</b><span><strong>배지 내려받기</strong>교육청 ‘AI 생성 영상’ 배지 PNG를 저장해요.</span>'+button('배지 내려받기','downloadBadge()','gold')+'</li>'
  +'<li><b>②</b><span><strong>두 그림 올리기</strong>Gemini 새 대화에 배지와 학교 로고를 함께 올려요.</span></li>'
  +'<li><b>③</b><span><strong>이 문장 보내기</strong><q>'+logoAsk+'</q></span>'+copyBtn('문장 복사','logoAsk')+'</li></ol>'
}
// 122: 이미지 프롬프트와 영상 프롬프트를 카드로 보여 주고 따로 복사한다.
const tryAsks=['눈 내리는 운동장에서 눈사람을 만드는 아이들','아이들이 웃으며 눈사람에 모자를 씌우는 5초 길이의 360P 동영상 하나를 만들어줘']
function flowTry(st){
 st.classList.add('checkStage','tryStage')
 const card=(n,t,pre,i)=>'<div class="tryCard"><p class="cap">'+n+' '+t+'</p>'+(pre?'<small>'+pre+'</small>':'')+'<q>'+tryAsks[i]+'</q>'+copyBtn('복사','tryAsks['+i+']')+'</div>'
 st.innerHTML='<div class="skillHead"><h1>이미지를 먼저 만들고 <em>영상으로 움직여요</em></h1></div><div class="tryRow">'+card('①','이미지 프롬프트','',0)+'<i aria-hidden="true">→</i>'+card('②','영상 프롬프트','',1)+'</div><div class="credit"><b>크레딧이란?</b><span class="what">영상을 만들 때 쓰는 <mark>포인트</mark>예요.</span><div class="cost"><span><em>360P</em><i>1초 = <strong>1</strong>크레딧</i><small>5초 영상 = 5크레딧</small></span><span><em>720P</em><i>1초 = <strong>3</strong>크레딧</i><small>5초 영상 = 15크레딧</small></span><span class="free"><em>무료 계정</em><i>하루 <strong>50</strong>크레딧</i><small>매일 다시 채워져요</small></span></div></div>'
}
function skillMean(st){
 st.classList.add('letterStage')
 st.innerHTML='<div class="skillHead"><h1>스킬이란? <span>예: 가정통신문 쓰기 스킬</span></h1><p class="desc">쓰는 방법을 Gemini에게 <mark>한 번 적어 두는 것</mark>이에요.</p></div>'
  +'<div class="letterDemo">'
  +'<div class="skillDoc"><p class="cap">① 저장해 둔 스킬</p><ul><li><b>말투</b>학부모님께 공손하게</li><li><b>순서</b>인사 → 안내 → 준비물 → 문의</li><li><b>꼭 넣기</b>날짜, 학교 이름, 담임 이름</li><li><b>길이</b>A4 반 장</li></ul></div>'
  +'<i aria-hidden="true">+</i>'
  +'<div class="oneLine"><p class="cap">② 내가 보내는 한 줄</p><span class="bubble"><b class="skillCall">@가정통신문-양식</b>현장체험학습, 5월 10일, 도시락</span></div>'
  +'<i aria-hidden="true">→</i>'
  +'<div class="letterOut"><p class="cap">③ 완성된 가정통신문</p><div class="paper"><b>현장체험학습 안내</b><p>학부모님, 안녕하십니까?<br>5월 10일(금) 현장체험학습을 갑니다.</p><p>준비물: <mark>도시락</mark>, 물</p><small>서울○○초등학교 6학년 담임</small></div></div>'
  +'</div>'
  +'<div class="skillMatch"><b>오늘 만들 스킬</b><span><em>영상 스크립트 쓰기</em>스킬</span><i aria-hidden="true">+</i><span><em>자료 한 컷</em>내가 보내는 것</span><i aria-hidden="true">→</i><span><em>영상 스크립트</em>완성</span></div>'
}
function skillWhy(st){
 const card=(art,n,t,d)=>'<div class="skillCard"><div class="pic">'+skillArt[art]+'</div><b><span>'+n+'</span>'+t+'</b><small>'+d+'</small></div>'
 st.innerHTML='<div class="skillHead"><h1>어떤 스킬을, 왜 만들까요?</h1><p class="desc">스킬은 Gemini에게 미리 가르쳐 둔 <mark>우리 반 전용 작가</mark>예요.</p></div>'
  +'<div class="skillPics">'+card('doc','①','자료 한 장 캡처','교과서나 안내 자료의 한 부분')+'<i aria-hidden="true">→</i>'+card('writer','②','스킬이 대본을 써요','오늘 만들 작가 · flow-storyboard')+'<i aria-hidden="true">→</i>'+card('script','③','영상 스크립트 완성','장면과 대사 → Flow에서 영상으로')+'</div>'
  +'<div class="skillCompare"><div class="without">'+skillArt.long+'<p><b>스킬이 없으면</b>영상을 만들 때마다<br>긴 부탁 글을 처음부터 써요.</p></div><div class="with">'+skillArt.short+'<p><b>스킬이 있으면</b>사진 한 장과 한 줄이면 끝!<br><q>6학년용 30초 영상</q></p></div></div>'
}

// 전송 전에 이미지, 스킬, 짧은 설명이 모두 있는지 눌러 보며 확인하는 창
const sendParts=[['이미지','캡처한 한 컷',[[50,27,147,147]]],['스킬','flow-storyboard',[[64,184,187,31]]],['짧은 설명','대상, 길이, 활용 장면',[[254,184,470,31],[64,217,448,31]]]]
function sendCheck(st){
 const shot=st.querySelector('.shot'),cap=st.querySelector('figcaption')
 st.classList.add('sendStage')
 shot.querySelector('.clickTarget')?.remove()
 shot.insertAdjacentHTML('beforeend',sendParts.map(([,,boxes],i)=>boxes.map(([x,y,w,h],j)=>'<span class="sendMark" data-part="'+i+'" aria-hidden="true" style="left:'+100*x/900+'%;top:'+100*y/360+'%;width:'+100*w/900+'%;height:'+100*h/360+'%">'+(j?'':'<b>'+(i+1)+'</b>')+'</span>').join('')).join(''))
 cap.className='sendCheck'
 cap.innerHTML='<p><b>보내기 전 확인</b><span role="status">내 화면에 있으면 하나씩 누르세요.</span></p><div>'+sendParts.map(([name,what],i)=>'<button type="button" data-part="'+i+'" aria-pressed="false"><i aria-hidden="true">'+(i+1)+'</i><span><b>'+name+'</b>'+what+'</span></button>').join('')+'</div>'
 const all=[...cap.querySelectorAll('button')]
 all.forEach((b,i)=>b.onclick=()=>{
  const on=b.getAttribute('aria-pressed')!=='true'
  b.setAttribute('aria-pressed',String(on));b.querySelector('i').textContent=on?'✓':i+1
  shot.querySelectorAll('[data-part="'+i+'"]').forEach(m=>m.classList.toggle('done',on))
  const left=all.filter(x=>x.getAttribute('aria-pressed')!=='true').length
  cap.classList.toggle('ready',!left)
  cap.querySelector('[role=status]').textContent=left?left+'가지가 남았어요.':'모두 있어요. 이제 전송하세요!'
 })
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
// 배경음악 장: 실제 화면에서 누를 곳만 잘라 보여 주고, 누르면 전체 화면을 연다.
const musicShots=[
 ['music-home','시작하기 버튼',[1906,895],[560,230,900,450],[[868,590,165,70]]],
 ['music-input','프롬프트 입력칸',[1917,902],[510,410,980,490],[[552,746,900,65]]],
 ['music-download','곡 더보기에서 MP3 내려받기',[1917,906],[1070,320,800,400],[[1201,405,44,44],[1258,404,302,45],[1567,450,288,44]]]]
const musicShot=([key,label,[W,H],[x,y,w,h],marks])=>'<span class="musicWhole" style="width:'+100*W/w+'%;left:'+-100*x/w+'%;top:'+-100*y/h+'%"><img alt="'+label+'" src="'+screens[key]+'">'+marks.map(([a,b,c,d])=>'<i class="clickTarget" style="left:'+100*a/W+'%;top:'+100*b/H+'%;width:'+100*c/W+'%;height:'+100*d/H+'%"></i>').join('')+'</span>'
function musicView(){$('.stage').classList.add('musicStage');document.querySelectorAll('.stage .entry').forEach((e,i)=>e.insertAdjacentHTML('afterbegin','<button class="musicShot" onclick="musicZoom('+i+')">'+musicShot(musicShots[i])+'</button>'))}
// 도구 체험 장: 템플릿 화면에서 도구 네 개만 잘라 보여 준다.
const toolShots=[['Character X-Ray',244,215],['Style Writer',658,215],['Prompt Tree',1486,215],['Story Sketch',244,578]].map(([t,x,y])=>['flow-templates',t+' 위치',[1915,938],[x,y,390,218],[[x-8,y-8,406,332]]])
const cropOnly=s=>musicShot([...s.slice(0,4),[]])
function toolView(){$('.stage').classList.add('musicStage','toolStage');document.querySelectorAll('.stage .entry').forEach((e,i)=>e.insertAdjacentHTML('afterbegin','<button class="musicShot" onclick="musicZoom('+i+',toolShots)">'+cropOnly(toolShots[i])+'</button>'))}
// 차이점 찾기 장: 두 도구의 마지막 단계를 같은 비율로 나란히 보여 준다.
const diffShots=[['sb-board','기존 스토리보드 화면',[1915,933],[245,139,1646,735],[]],['step-video','리믹스 스토리보드 화면',[1578,704],[0,0,1578,704],[]]]
function diffView(){$('.stage').classList.add('musicStage','diffStage');document.querySelectorAll('.stage .entry').forEach((e,i)=>e.insertAdjacentHTML('afterbegin','<button class="musicShot" onclick="diffZoom('+i+')">'+musicShot(diffShots[i])+'</button>'));$('.buttons').insertAdjacentHTML('afterbegin',link('Flow'))}
function diffZoom(i){show(diffShots[i][1],'<div class="musicShot diffFull">'+musicShot(diffShots[i])+'</div><div class="row">'+button(i?'기존 화면 보기':'리믹스 화면 보기','diffZoom('+(1-i)+')','gold')+'</div>');box.className='big'}
function musicZoom(i,set=musicShots){const s=set[i];show(s[1],'<div class="musicShot full">'+musicShot([s[0],s[1],s[2],[0,0,...s[2]],s[4]])+'</div>');box.className='big'}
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
 show('예고편 주소 복사',movieFrame('<p>‘주소 복사’를 누르고 창을 닫은 뒤, 프롬프트의 노란 괄호에 붙여 넣으세요.</p>'))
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
 show('영어 스크립트 한 번에 복사하기','<p>Gemini 답변에서 ‘Flow용 영어 스크립트’ 코드 블록의 복사 버튼을 누르세요. 모든 장면이 함께 복사됩니다.</p><section class="rangeKeep"><b>Flow용 영어 스크립트</b><p>Scene 1 (8s)<br>Minjun smiles and says, “오, 씨앗은 3일이면 싹이 난대. 발표 준비 끝!”<br><br>Scene 2 (8s)<br>Seoyun tilts her head and asks, “3일? 우리 건 더 걸리지 않았어?”</p></section><section class="rangeSkip"><b>한글 번역 (이해용)</b><p>장면 1 (8초)　민준이 웃으며 기지개를 켠다. “오, 씨앗은 3일이면 싹이 난대. 발표 준비 끝!”</p><p>장면 2 (8초)　서윤이 고개를 갸웃하며 묻는다. “3일? 우리 건 더 걸리지 않았어?”</p></section>')
}
function sourceLine(){
 show('출처 문구 만들기','<p>검증할 때 기록한 내용으로 바꿔 주세요. 복사한 문구를 Vids 텍스트 상자에 붙여 넣으세요.</p><label>자료명<input id="refTitle" value="AI·에듀테크 공교육 도입 및 활용 가이드라인(학생용)"></label><label>발행 기관<input id="refOrg" value="서울특별시교육청"></label><label>발행 연도<input id="refYear" placeholder="원문에 적힌 발행 연도"></label><p id="refLine"></p>'+copyBtn('출처 복사','document.getElementById(&quot;refLine&quot;).textContent'))
 const fields=[...box.querySelectorAll('input')]
 function fill(){const parts=fields.map(f=>f.value.trim());$('#refLine').textContent='출처: '+parts.join(' · ');box.querySelector('.gold').disabled=parts.some(t=>!t)}
 fields.forEach(f=>f.oninput=fill);fill()
}

// 화면 정리: 글을 줄이고 한눈에 보이게 다시 그린다.
function tidy(id){
 const st=$('.stage');if(!st)return
 const steps=(list)=>'<ol class="tidySteps">'+list.map((t,i)=>'<li><b>'+(i+1)+'</b><span>'+t+'</span></li>').join('')+'</ol>'
 const ico=k=>'<img alt="" src="'+workshopMarks[k]+'">'
 // 16번 한 컷 캡처: 키보드 그림과 세 단계만 남긴다.
 if(id===13){
  st.classList.add('tidyCapture')
  st.querySelector('.keyGuide')?.remove()
  const ol=st.querySelector('ol');if(ol)ol.outerHTML=steps(['위 버튼으로 PDF를 열고 <mark>10쪽</mark>을 펼쳐요.','<kbd>Win</kbd> + <kbd>Shift</kbd> + <kbd>S</kbd>를 눌러요.','보여 줄 부분을 마우스로 끌고, 바로 다음 장으로!'])
  const h=st.querySelector('.step-hint');if(h)h.innerHTML='화면에 변화가 없어도 이미 복사됐어요.　<small>Mac: ⌘ + Control + Shift + 4</small>'
 }
 // 13번 스킬 만들기: 단계를 둘로 줄인다.
 if(id===107){
  st.classList.add('tidyTwo')
  const d=st.querySelector('.desc');if(d)d.textContent='프롬프트1을 보내면 Gemini에 스크립트 스킬이 저장돼요.'
  const r=st.querySelector('.rows');if(r)r.outerHTML=steps(['노란 <mark>프롬프트 복사</mark> → Gemini 새 대화에 붙여 넣고 보내요.','‘<mark>저장되어 활성화되었습니다</mark>’가 보이면 완료!'])
 }
 // 14번 스킬 확인: 확인 하나 + 안 보일 때의 경로 한 줄.
 if(id===18){
  const p=st.querySelector('.skillPath');if(!p)return
  const b=[...p.querySelectorAll('button')]
  b[0].innerHTML='<b>답변에서 확인</b>‘저장되어 활성화되었습니다’가 보이면 다음 장으로!'
  ;['맞춤설정','스킬 탭','flow-storyboard'].forEach((t,i)=>b[i+1].innerHTML=t)
  p.innerHTML='';p.append(b[0]);const row=document.createElement('div');row.className='pathRow';row.innerHTML='<small>안 보이면 이 순서로 찾아요</small>'
  const line=document.createElement('div');line.className='pathLine';b.slice(1).forEach((x,i)=>{if(i)line.insertAdjacentHTML('beforeend','<i aria-hidden="true">→</i>');line.append(x)});row.append(line);p.append(row)
  st.querySelector('.skillPath+p')?.remove();st.classList.add('tidyPath')
 }
 // 19번 원문 대조: ‘왜?’ 상자를 제목 아래 한 줄로.
 if(id===55){
  st.querySelector('.whyPic')?.remove()
  st.querySelector('.skillHead')?.insertAdjacentHTML('beforeend','<p class="whyLine"><b>왜?</b> AI도 틀려요. 틀린 영상은 학생이 그대로 믿어요.</p>')
 }
 // 27~29번 도구 빌더 요청: 글 목록 대신 바뀌는 모습.
 const req=[116,117,118].indexOf(id)
 if(req>=0){
  st.classList.add('tidyReq')
  const d=st.querySelector('.desc')
  const tab=(t,c='')=>'<span class="'+c+'">'+t+'</span>'
  let art=''
  if(req===0){d.textContent='영어로 된 도구 화면이 한국어로 바뀌어요.';art='<div class="reqTabs">'+['Script','Assets','Storyboard'].map(t=>tab(t,'old')).join('')+'</div><i class="reqDown" aria-hidden="true">↓</i><div class="reqTabs">'+['1. 대본','2. 에셋','3. 스토리보드'].map(t=>tab(t,'new')).join('')+'</div>'}
  if(req===1){d.textContent='그림을 고르고 영상을 만드는 단계가 생겨요.';art='<div class="reqTabs">'+['1. 대본','2. 에셋','3. 스토리보드'].map(t=>tab(t)).join('')+tab('＋ 4. 이미지 선택','add')+tab('＋ 5. 동영상 생성','add')+'</div>'}
  if(req===2){d.textContent='5단계 영상 만들기에 편한 기능을 더해요.';art='<div class="reqFeats">'+[['⏱','장면 길이','장면마다 길이 고르기'],['➕','장면 연장','끝에서 이어 만들기'],['📝','프롬프트 확인','만들기 전에 읽고 고치기'],['🛟','막힘 방지','걸리는 표현 순하게']].map(([e,t,s])=>'<span><i aria-hidden="true">'+e+'</i><b>'+t+'</b><small>'+s+'</small></span>').join('')+'</div>'}
  const r=st.querySelector('.rows');if(r)r.outerHTML='<div class="reqArt">'+art+'<p class="reqHow">복사해서 도구 빌더에 보내고 <b>1~2분</b> 뒤 미리보기에서 확인해요.</p></div>'
 }
 // 11번 스킬이란?: 같은 구조를 두 번 보여 주지 않는다.
 if(id===120){st.querySelector('.skillMatch')?.remove();st.classList.add('tidyLetter');st.querySelector('.letterDemo')?.insertAdjacentHTML('afterend','<div class="skillVs"><span><b>스킬이 없으면</b>매번 긴 규칙을 처음부터 다시 적어요.</span><span class="yes"><b>스킬이 있으면</b>자료 한 컷과 한 줄이면 돼요.</span></div>')}
 // 35번 스타일 묘사: 주소 → Gemini → 스타일 글 그림.
 if(id===15){
  st.classList.add('tidyStyle')
  const r=st.querySelector('.rows');if(r)r.outerHTML='<div class="styleFlow"><span>'+ico('YouTube')+'<b>유튜브 주소</b><small>노란 괄호에 붙여 넣기</small></span><i aria-hidden="true">→</i><span>'+ico('Gemini')+'<b>Gemini 새 대화</b><small>프롬프트 복사 → 보내기</small></span><i aria-hidden="true">→</i><span class="out"><b>스타일 글</b><small>Style Name</small><em>Warm School Animation</em><small>Style Description</small><em>soft light, gentle colors…</em></span></div>'
 }
 // 51번 최종 검수: 공유는 다음 장 패들렛에서 하므로 검수만 남긴다.
 // 6번 AI와 함께: 차시 안내는 11번에 있으므로 역할 그림 하나로.
 if(id===78){
  st.classList.add('tidyTeam')
  const r=st.querySelector('.rows');if(r)r.outerHTML='<div class="teamArt"><div class="roles">'+['작가','감독','배우','장소·장비','편집'].map(t=>'<span>'+t+'</span>').join('')+'</div><i aria-hidden="true">→</i><div class="oneMe"><b>교사 한 명</b><small>+ AI</small></div></div>'
 }
 if(id===58){
  st.classList.add('tidyShare')
  const ol=st.querySelector('ol');if(ol)ol.outerHTML=steps(['위쪽 <mark>최종 검수표</mark>를 열어요.','<mark>AI 표시</mark> · <mark>권리</mark> · <mark>내용 오류</mark>를 확인해요.','고칠 곳은 Vids에서 고치고 MP4로 다시 내보내요.'])
  st.querySelector('figure')?.remove();st.querySelector('.step-hint')?.remove()
  st.insertAdjacentHTML('beforeend','<div class="checkTiles">'+[['🏷️','AI 표시','배지가 보이나요?'],['©️','권리','음악·사진 출처가 괜찮나요?'],['✅','내용','자료와 맞나요?']].map(([e,t,s])=>'<span><i aria-hidden="true">'+e+'</i><b>'+t+'</b><small>'+s+'</small></span>').join('')+'</div>')
 }
}
