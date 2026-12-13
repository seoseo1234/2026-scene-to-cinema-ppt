// 따라하기 장(steps.txt)을 본 슬라이드 뒤에 끼워 넣고, 화면 캡처와 함께 템플릿에 담는다.
const fs=require('fs'),read=f=>fs.readFileSync('source/'+f,'utf8')
const remix='https://flow.google.com/shared/tool/5ecee390-9031-416a-a65f-662950c9d429'
const urls=require('./ko.json'),web={web1:'https://gemini.google.com/app?hl=ko',web2:'https://labs.google/fx/tools/flow',web3:'https://notebooklm.google.com/',remix}
// steps.txt 열: 앞 슬라이드|번호|태그|제목|1단계|2단계|3단계|도움말|도구|화면 키|확대 영역(x,y,w,h)
module.exports=(data,template)=>{
const screens={},steps={},rows=read('steps.txt').trim().split(/\r?\n/).map(r=>r.split('|'))
for(const row of rows){
  if(row.length!==11)throw Error('steps.txt 필드 수 확인: '+row[1])
  const [after,id,,,a,b,c,hint,tool,key,area]=row,src=key.match(/^k(\d+)-/)?.[1]
  const url=key.startsWith('seo')?remix:src?urls[src]:web[key]
  if(url&&!screens[key]){
    const file=['png','jpg'].map(e=>'source/screens/'+key+'.'+e).find(f=>fs.existsSync(f))
    if(!file)throw Error('화면 파일 없음: '+key)
    screens[key]='data:image/'+(file.endsWith('png')?'png':'jpeg')+';base64,'+fs.readFileSync(file).toString('base64')
  }
  steps[id]={key,tool,url,lines:[a,b,c],hint,after,area:area?area.split(',').map(Number):undefined}
}
data.slides=data.slides.flatMap(s=>[s,...rows.filter(r=>r[0]===s[0]).map(([,id,tag,h,a,b,c,d,tool])=>[id,s[1],tag,h,[a,b,c].join(' '),'walk','확인하기',d,tool,'같은 실습 시간 안에서 한 줄씩 함께 진행합니다. '+d])])
// 화면에 보이는 순서와 번호가 같아야 본문의 '000번' 안내가 맞는다.
const order=Array.from({length:68},(_,i)=>i+1).filter(n=>![6,23,24,25,26].includes(n))
if(data.slides.length!==order.length||data.slides.some((s,i)=>+s[0]!==order[i]))throw Error('슬라이드 순서를 확인하세요.')
for(const key of ['welcome','studio'])screens[key]='data:image/png;base64,'+fs.readFileSync('source/captures/'+key+'.png').toString('base64')
Object.assign(screens,data.captures)
delete data.captures
Object.assign(data,{screens,steps,remix})
// 연수 보조 장(069, 073, 074)과 강사 메모·도움말을 더한다. 이 장들은 화면 순서와 별개인 고유 번호를 쓴다.
require('./workshop.cjs')(data)
require('./compact.cjs')(data)
// 스킬은 Gemini에게 부탁해 만든다: 014 영상 찾기 → 016 스킬이란 → 017 Gemini로 만들기 열기 → 015 프롬프트1 붙여 넣기(초안 생성·저장)
{const at=n=>data.slides.find(s=>+s[0]===n),move=(n,after)=>{const s=at(n);data.slides.splice(data.slides.indexOf(s),1);data.slides.splice(data.slides.indexOf(at(after))+1,0,s)}
 move(16,14);move(17,16);move(15,17)
 Object.assign(at(17),{3:'Gemini에게 스킬~만들기 부탁하기',4:'맞춤설정 → 스킬 → 만들기 → Gemini로 만들기 순서로 엽니다.',9:'맞춤설정, 스킬, 만들기, Gemini로 만들기를 순서대로 시연합니다. 대화창이 열리면 다음 장의 프롬프트1을 붙여 넣습니다.'})
 // 018(초안 확인·저장)은 뺀다. 예전 018 책갈피는 015로 연결한다.
 data.slides.splice(data.slides.indexOf(at(18)),1);data.merge[18]=15
 // 022(대본 보관)도 뺀다. 세 차시를 이어 하므로 029에서 Gemini 답변을 바로 복사한다.
 data.slides.splice(data.slides.indexOf(at(22)),1);data.merge[22]=29
 // 019는 새 대화 화면 캡처(계정 이름·브라우저 탭 제외)로 바꾸고 ＋ 버튼을 표시한다.
 // 강사 리믹스는 Chrome + Google 로그인 상태에서 연다.
 data.steps[29].lines[0]='Chrome에서 Google 계정에 로그인한 상태로 상단의 ‘강사 리믹스’를 열고 ‘1단계: 대본 & 씬 분할’을 선택합니다.';at(29)[4]=data.steps[29].lines.join(' ')
 Object.assign(data.steps[63],{lines:['Chrome에서 Google 계정에 로그인한 뒤 오른쪽 위 ‘강사 리믹스’를 누릅니다.','열리면 029번으로 이동해 대본을 붙여 넣습니다.','아래와 같은 오류가 뜨면 로그인 상태를 확인하고 링크를 다시 여세요.']});at(63)[4]=data.steps[63].lines.join(' ')
 // 부록: 강사 리믹스 도구를 만든 과정(나중에 선생님들이 직접 만들 때 참고)
 const flow='https://labs.google/fx/tools/flow',G=7
 const walk=(id,tag,title,lines,hint,note,key,area,focus)=>{data.slides.push([String(id),String(G),tag,title,lines.join(' '),'walk','확인하기',hint,'Flow',note]);data.steps[id]={key,tool:'Flow',url:flow,lines,hint,area,focus,caption:title.replace('~',' ')}}
 data.slides.push(['81',String(G),'부록 · 리믹스 도구','강사 리믹스는~이렇게 만들었어요','Flow의 Storyboard Studio 템플릿을 프롬프트 한 번으로 고쳐 3단계 제작 도구로 만들었습니다.','사용 환경=Chrome에서 Google 계정에 로그인한 상태로 엽니다. 다른 브라우저나 로그아웃 상태에서는 열리지 않을 수 있어요.;출발점=Flow → 도구 → 템플릿 → Storyboard Studio;고치는 방법=도구 위쪽 ‘수정’을 누르거나, 왼쪽 ‘도구’ 목록에서 내 리믹스 도구를 누른 뒤 프롬프트를 입력합니다.;바꾼 내용=한국어 화면, 씬별 화자·대사(75자), 길이 자동 추천, 인물 유지, 장면 연결','참고','다음 장에서 실제 화면으로 따라가 봅니다.','','연수 뒤 선생님들이 직접 도구를 만들어 보실 때 참고하는 부록입니다. 연수 시간에는 소개만 하고 넘어가도 됩니다.'])
 walk(82,'부록 · 리믹스 도구','템플릿에서~Storyboard Studio 열기',['Chrome에서 Google 계정으로 로그인하고 Flow 프로젝트를 엽니다.','왼쪽 ‘도구’를 누르고 위쪽 ‘템플릿’ 탭을 고릅니다.','‘Storyboard Studio’를 눌러 엽니다.'],'처음 열면 영어 화면입니다. 다음 장에서 프롬프트로 한국어 3단계 도구로 바꿉니다.','템플릿 원본을 그대로 쓰지 않고, 열어서 수정하면 내 도구 목록에 리믹스로 저장됩니다.','templates',[300,20,1620,700],[1370,545,500,125])
 walk(83,'부록 · 리믹스 도구','‘수정’을 눌러~프롬프트 입력하기',['도구 화면 위쪽의 ‘수정’을 누릅니다.','프롬프트 입력칸에 아래 ‘제작 프롬프트’를 붙여 넣고 보냅니다.','완성되면 ‘도구’ 탭에서 화면을 확인하고 오른쪽 위 ‘완료’를 누릅니다.'],'이미 만든 도구는 왼쪽 ‘도구’ 목록에서 눌러 같은 방법으로 다시 고칠 수 있습니다.','고치고 싶은 점이 생기면 같은 자리에 한국어로 짧게 요청해도 됩니다. 예: “3단계 카드에 씬 번호를 크게 보여 줘.”','remixtool',[0,0,1920,760],[945,22,115,50])
 data.remixPrompt=fs.readFileSync('source/remix-prompt.txt','utf8').trim()
 // 원문 검증은 영상 제작 전에 한다: 021에서 스크립트를 완성하면 바로 NotebookLM 원문과 대조한다(055 → 074).
 {const moved=[55,74].map(at);for(const m of moved){data.slides.splice(data.slides.indexOf(m),1);m[1]='1'}
 data.slides.splice(data.slides.indexOf(at(21))+1,0,...moved)}
 Object.assign(at(55),{2:'④ 원문 검증',3:'완성한 스크립트를~원문과 대조해요',4:'영상을 만들기 전에, 011번의 NotebookLM 노트북에서 스크립트를 원문과 맞춰 봅니다.',5:'① 노트북 열기=가이드라인 PDF가 출처로 있는 노트북의 채팅창을 엽니다.;② 스크립트 넣기=프롬프트4 아래에 021번 스크립트 전체를 붙여 넣어 보냅니다.;③ 판정 보기=장면마다 판정과 원문 근거(쪽·항목)를 확인합니다.',6:'프롬프트4',7:'근거 번호를 눌러 원문 문장을 직접 읽어 보세요.',8:'4',9:'영상은 한 번 만들면 고치기 어렵습니다. 대본 단계에서 원문과 맞춰 보면 2차시 제작 시간을 아낄 수 있습니다. 같은 노트북에서 대조하면 근거 번호가 PDF의 실제 문장으로 연결됩니다.'})
 Object.assign(at(74),{2:'④ 원문 검증',3:'맞지 않으면 다시,~맞으면 출처를 적어요',4:'NotebookLM의 판정에 따라 둘 중 하나를 합니다.',5:'불일치·원문에 없음=021번 Gemini 대화로 돌아가 “장면 2는 원문과 달라. 원문 내용대로 고쳐 줘.”처럼 보내고, 고친 스크립트를 다시 대조합니다.;모두 일치=근거로 나온 원문의 자료명·쪽·항목을 스크립트 맨 아래에 ‘출처:’ 줄로 적어 둡니다.;출처 예시=출처: 학생을 위한 AI·에듀테크 활용 가이드라인, ○쪽 ‘AI 활용 전-중-후 3단계’;교사의 확인=AI 판정은 참고용입니다. 근거 문장을 직접 읽고 최종 판단합니다.',6:'기록',7:'출처 줄은 3차시 엔딩 화면에 그대로 씁니다. 2차시 리믹스에는 출처 줄을 빼고 붙여 넣으세요.',8:'',9:'연습이므로 일부러 한 장면을 원문과 다르게 고쳐 보내 보고, NotebookLM이 불일치로 잡아내는지 확인해 보아도 좋습니다.'})
 at(50)[4]='1차시 원문 검증에서 적어 둔 출처 줄을 확인하고 실제 자료의 제목과 발행 기관을 씁니다.'
 at(60)[7]=at(60)[7].replace('검증 스킬','원문 대조표')
 data.steps[53].hint='파일을 내보낼 수 없다면 자막과 시간대별 행동을 메모해 최종 확인에 사용합니다.';at(53)[7]=data.steps[53].hint
 // 021: 이미지·스킬·한 줄 요청이 함께 들어간 입력칸 캡처(계정 이름·대화 주소 제외)
 {const lines=['019에서 이미지와 flow-storyboard를 넣어 둔 입력칸을 그대로 씁니다.','아래 프롬프트2 한 줄을 직접 입력하거나 붙여 넣습니다.','이미지, 스킬, 한 줄 요청이 모두 보이면 전송합니다.']
 data.steps[21]={key:'request',tool:'Gemini',url:'https://gemini.google.com/app?hl=ko',lines,hint:at(21)[7],area:[0,0,900,360],focus:[55,170,690,90],caption:'이미지·스킬·한 줄 요청을 함께 보내기'}
 Object.assign(at(21),{4:lines.join(' '),5:'walk'})}
 Object.assign(data.steps[19],{key:'chat',caption:'한 컷 첨부 후 스킬 호출하기',area:[360,180,1260,400],focus:[742,430,50,50]})}
// NotebookLM으로 만든 슬라이드 예시(「학생을 위한 AI·에듀테크 활용 가이드라인」 13장). 013번에는 그중 한 컷을 보여 준다.
data.examples=Array.from({length:13},(_,i)=>'data:image/jpeg;base64,'+fs.readFileSync('source/notebooklm/slide-'+String(i+1).padStart(2,'0')+'.jpg').toString('base64'))
data.screens.nlm=data.examples[4]
Object.assign(data.steps[13],{key:'nlm',url:'https://notebooklm.google.com/',caption:'NotebookLM 슬라이드 예시 5번째 장'});delete data.steps[13].area;delete data.steps[13].focus
const ids=new Set(data.slides.map(s=>+s[0]))
for(const s of data.slides)for(const f of s)for(const [,n] of String(f).matchAll(/(\d{3})번/g))if(!ids.has(+n))throw Error('없는 슬라이드 참조: '+n+'번')
const out=template.replace('/*DATA*/',()=>JSON.stringify(data))
  .replace('</style>',()=>read('guide.css')+read('composition.css')+'</style>')
  .replace('window.onpopstate=load;load()',()=>read('guide.js')+'\n'+read('support.js')+'\n'+read('composition.js')+'\nwindow.onpopstate=load;load()')
  .replace(/function note\(\)\{show\('강사 메모　'\+pad\(cur\[0\]\),.*\r?\n/,'')
  .replace('studentGuide,remix}=','studentGuide,remix,examples,remixPrompt}=')
  .replace('enhance(+id);let bs=','enhance(+id);support(+id);composeSlide(+id);exampleLinks(+id);let bs=')
  // 연수명은 PRD의 정식 명칭을 쓴다(사이드바 로고 이미지 대신 글자).
  .replace('<button class="logo" onclick="go(1)" aria-label="AI 영상 제작 워크숍 처음으로"></button>','<button class="logo brand" onclick="go(S[0][0])" aria-label="상상을 장면으로, 장면을 영화로 처음으로"><b>상상을 장면으로,<br>장면을 영화로</b><small>AI 스킬 제작부터 시네마틱 영상·음악 완성까지</small></button>')
  .replace('<button onclick="go(1)">처음으로</button>','<button onclick="go(S[0][0])">처음으로</button>')
  .replace("get('slide')||1","get('slide')||S[0][0]")
for(const t of ['class="logo brand"','go(S[0][0])">처음으로',"get('slide')||S[0][0]",'support(+id)','read(\'support.js\')'])if(!out.includes(t.startsWith('read(')?'function support(':t))throw Error('템플릿 연결 실패: '+t)
if(out.includes('function note(){show(\'강사 메모　\'+pad(cur[0]),'))throw Error('기존 note() 제거 실패')
return out
}
