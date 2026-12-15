// 따라하기 장(steps.txt)을 본 슬라이드 뒤에 끼워 넣고, 화면 캡처와 함께 템플릿에 담는다.
const fs=require('fs'),read=f=>fs.readFileSync('source/'+f,'utf8')
const remix='https://flow.google.com/shared/tool/c8c661d0-a538-41a8-b5bc-41f738bd35ef'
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
 // 리믹스 스토리보드는 Chrome + Google 로그인 상태에서 연다.
 Object.assign(data.steps[63],{lines:['Chrome에서 Google 계정에 로그인한 뒤 오른쪽 위 ‘리믹스 스토리보드’를 누릅니다.','열리면 029번으로 이동해 대본을 붙여 넣습니다.','아래와 같은 오류가 뜨면 로그인 상태를 확인하고 링크를 다시 여세요.']});at(63)[4]=data.steps[63].lines.join(' ')
 // 부록: 리믹스 스토리보드 도구를 만든 과정(나중에 선생님들이 직접 만들 때 참고)
 const flow='https://labs.google/fx/tools/flow',G=7
 const walk=(id,tag,title,lines,hint,note,key,area,focus)=>{data.slides.push([String(id),String(G),tag,title,lines.join(' '),'walk','확인하기',hint,'Flow',note]);data.steps[id]={key,tool:'Flow',url:flow,lines,hint,area,focus,caption:title.replace('~',' ')}}
 data.slides.push(['81',String(G),'부록 · 리믹스 도구','리믹스 스토리보드는~이렇게 만들었어요','Flow의 Storyboard Studio 템플릿을 두 번에 나눠 수정해 3단계 제작 도구로 만들었습니다.','사용 환경=Chrome에서 Google 계정에 로그인한 상태로 엽니다. 다른 브라우저나 로그아웃 상태에서는 열리지 않을 수 있어요.;출발점=Flow → 도구 → 템플릿 → Storyboard Studio;고치는 방법=도구 위쪽 ‘수정’을 누르거나, 왼쪽 ‘도구’ 목록에서 내 리믹스 도구를 누른 뒤 프롬프트를 입력합니다.;바꾼 내용=한국어 화면, 씬별 화자·대사(75자), 길이 자동 추천, 인물 유지, 장면 연결','참고','먼저 대본과 에셋을 설정하고, 다음으로 영상 생성을 연결합니다.','','연수 뒤 선생님들이 직접 도구를 만들어 보실 때 참고하는 부록입니다. 연수 시간에는 소개만 하고 넘어가도 됩니다.'])
 // 원본 Storyboard Studio에 요청해 더한 점(강사가 리믹스 때 요청한 내용 정리)
 data.slides.push(['84',String(G),'부록 · 리믹스 도구','원본보다 무엇이~좋아졌나요?','원본 Storyboard Studio를 수업용으로 고치며 요청한 내용입니다.','한국어로=화면·버튼·대본·대사가 모두 한국어;여러 명이 대화=한 씬에 대사 여러 줄, 화자는 따로 선택, 씬당 75자;길이 자동 추천=대사량에 맞춰 5·8·10초, 멈춘 화면 없이;같은 얼굴과 목소리=공식 캐릭터로 등록, 말하는 사람만 입이 움직임;에셋 보존=‘다시 생성’ 전까지 인물·배경이 그대로;자연스러운 연결=연장·장소 전환 선택, 이어붙일 영상 지정;한 씬만 수정=수정 요청을 적고 그 씬만 다시 생성;맑은 색감=노란끼 없는 자연광, 필요한 인물·배경만','제작 프롬프트','두 요청을 같은 도구의 ‘수정’ 입력칸에 차례로 보냅니다.','','원본 템플릿과 바뀐 점을 짚어 주면, 선생님들이 자기 수업에 맞게 다시 요청할 때 무엇을 바꿀 수 있는지 감을 잡습니다. 한국 인물 설정과 색감 보정은 화면에 보이지 않게 내부 규칙으로만 넣었습니다.'])
 walk(82,'부록 · 리믹스 도구','템플릿에서~Storyboard Studio 열기',['Chrome에서 Google 계정으로 로그인하고 Flow 프로젝트를 엽니다.','왼쪽 ‘도구’를 누르고 위쪽 ‘템플릿’ 탭을 고릅니다.','‘Storyboard Studio’를 눌러 엽니다.'],'처음 열면 영어 화면입니다. 다음 장에서 두 번에 나눠 한국어 3단계 도구로 바꿉니다.','템플릿 원본을 그대로 쓰지 않고, 열어서 수정하면 내 도구 목록에 리믹스로 저장됩니다.','templates',[300,20,1620,700],[1370,545,500,125])
 walk(83,'부록 · 리믹스 도구','‘수정’에서 두 번 나눠 보내기',['‘수정’을 열고 ①을 복사해 붙여 넣은 뒤 전송합니다.','작업이 끝나면 ‘도구’에서 대본 입력칸과 캐릭터·배경 탭을 확인합니다.','같은 도구의 ‘수정’에 ②를 보내세요. 3단계 영상 생성 화면이 생기면 ‘완료’를 누릅니다.'],'①의 수정이 끝난 뒤 같은 도구에 ②를 보내세요.','두 요청을 합치지 않습니다. 첫 결과에서 대본과 에셋 탭을 확인하고 같은 도구에 두 번째 요청을 보냅니다. 영상 생성은 기능 확인 후에 진행합니다.','remixtool',[0,0,1920,760],[945,22,115,50])
 data.remixPrompt=fs.readFileSync('source/remix-prompt.txt','utf8').trim().split(/\r?\n---\r?\n/)
 if(data.remixPrompt.length!==2||data.remixPrompt.some(s=>!s.trim()))throw Error('부록 프롬프트 두 개를 확인하세요.')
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
 // 새 리믹스 스토리보드(1단계 대본 및 대사 → 2단계 캐릭터 및 배경 → 3단계 영상 생성) 캡처로 2차시 따라 하기를 바꾼다.
 for(const k of ['seo5','seo7','seo9'])data.screens[k]='data:image/png;base64,'+fs.readFileSync('source/screens/'+k+'.png').toString('base64')
 const remixStep=(id,lines,hint,key,area,focus)=>{Object.assign(data.steps[id],{lines,hint,key,area,focus});Object.assign(at(id),{4:lines.join(' '),7:hint})}
 remixStep(29,['Chrome에서 Google 계정에 로그인한 상태로 상단의 ‘리믹스 스토리보드’를 열고 ‘1단계: 대본 및 대사’를 누릅니다.','‘비주얼 스타일 선택’은 Realistic 그대로 두거나 우리 반에 맞는 스타일로 바꿉니다.','1차시 Gemini 답변에서 장면 1부터 마지막 장면까지 복사해 ‘대본 입력’에 붙여 넣습니다.'],'출처 줄은 빼고 붙여 넣으세요. 대본이 없다면 아래 예시 대본을 복사해 연습하세요.','seo4',[0,0,1920,905],[425,340,1350,200])
 remixStep(30,['‘대본 입력’ 아래 ‘씬 개수 설정’에 내 대본의 장면 수를 입력합니다. 예시 대본은 4입니다.','오른쪽 ‘대본 분석 및 씬 구성’을 누릅니다.','아래 ‘씬별 대사 및 길이 구성’에 씬 카드가 생기면 다음 장으로 넘어갑니다.'],'씬 개수는 대본의 장면 번호 개수와 같게 맞추세요.','seo4',[0,0,1920,905],[1520,585,250,60])
 remixStep(32,['씬 카드마다 제목, 장면 묘사, 화자와 대사를 대본과 비교합니다.','대사 칸에는 말할 문장만 두고, 다른 인물이 말하면 ‘+ 대사 줄 추가’로 줄을 나눕니다.','오른쪽 글자 수(최대 75자)와 추천 길이(5·8·10초)를 확인하고 ‘2단계로 이동’을 누릅니다.'],'글자 수가 75자를 넘으면 대사를 줄이세요. 길이는 추천값 대신 직접 골라도 됩니다.','seo5',[400,110,1400,600],[1540,195,230,55])
 remixStep(35,['‘2단계: 캐릭터 및 배경’에서 적용 스타일이 맞는지 확인합니다.','오른쪽 ‘전체 이미지 에셋 일괄 생성’을 한 번 누릅니다.','대본에 나오는 인물과 배경 장소 이미지가 모두 만들어질 때까지 기다립니다.'],'생성된 에셋은 자동 보관됩니다. 생성 중에는 버튼을 반복해서 누르지 마세요.','seo6',[400,100,1400,800],[1515,125,260,55])
 remixStep(37,['인물이 빠졌을 때만 위쪽 ‘+ 새 캐릭터 직접 만들기’를 누릅니다.','마음에 들지 않는 인물이나 배경은 그 카드의 ‘다시 생성’만 누릅니다.','아래 ‘3단계: 영상 생성으로 이동’을 누릅니다.'],'다른 카드는 그대로 남습니다. 필요한 인물과 장소가 모두 있으면 바로 3단계로 넘어가세요.','seo7',[400,170,1400,700],[1505,798,290,62])
 Object.assign(data.steps[38],{area:[400,190,1400,110],lines:['위쪽 ‘3단계: 영상 생성’을 누릅니다.','화면 비율 16:9, 해상도 360p, 스타일을 확인합니다.','씬마다 고른 길이(5·8·10초)를 더해 전체 길이를 가늠합니다.']})
 remixStep(40,['‘3단계: 영상 생성’에서 화면 비율 16:9, 해상도 360p, 스타일을 확인합니다.','씬마다 길이(5·8·10초)를 확인하고 영상이 만들어질 때까지 기다립니다.','오래 멈춰 있으면 ‘상태 새로고침’을 누르고, 영상이 나오면 첫 장면부터 재생해 봅니다.'],'남은 크레딧을 먼저 확인하세요. 생성 중에는 같은 버튼을 반복해서 누르지 마세요.','seo8',[400,190,1400,520],[1615,333,155,55])
 at(41)[5]='연장=같은 장소에서 앞 영상의 마지막 장면을 이어 받습니다. 예: 교실에서 손을 뻗어 활동지를 편다.;장소 전환=옷차림과 분위기는 그대로, 배경만 바꿉니다. 예: 같은 옷을 입은 민준이 도서관으로 들어간다.'
 at(41)[7]='씬 카드의 ‘장면 전환 방식’에서 연장 또는 장소 전환을 고르고, ‘영상 수정 요청’에 바꿀 동작을 적은 뒤 ‘이 씬 영상 다시 생성’을 누르세요.'
 // 3차시 Vids 새 화면(시작 화면, 배지 올리기, 노래 생성, MP4 다운로드, Omni 수정)으로 바꾼다.
 for(const k of ['flow-download','vids-upload','vids-assets','vids-search','vids-music-panel','vids-start','vids-badge','vids-music','vids-export','vids-edit','vids-segment'])data.screens[k]='data:image/png;base64,'+fs.readFileSync('source/screens/'+k+'.png').toString('base64')
 data.badge=fs.readFileSync('source/badge.png').toString('base64')
 remixStep(45,['위쪽 Vids를 열고 시작 화면에서 ‘가로 모드’를 확인합니다.','‘업로드’를 눌러 저장한 영상을 엽니다. 클립이 여러 개면 ＋로 순서대로 추가합니다.','첫 장면을 선택해 재생하고 대사가 잘린 곳은 타이밍을 조정합니다.'],at(45)[7],'vids-start',[0,0,1245,660],[40,382,222,272])
 at(42)[4]='Flow 영상 오른쪽 위 점 세 개 → ‘다운로드’ → ‘360p 원본 크기’로 내려받아 다시 열어 보세요. 클립이 여러 개면 파일 이름 앞에 01, 02를 붙이세요.'
 at(47)[4]='Vids 오른쪽 ‘음악’ 탭을 눌러 ‘노래 생성’을 열고, 아래 요청문을 붙여 넣어 ‘전체 · 연주곡’으로 생성합니다.'
 data.slides.splice(data.slides.indexOf(at(41)),1);data.merge[41]=40 // 장면 연결 수정(041) 장은 뺀다.
 // 2차시 시작: 리믹스 스토리보드 없이 Flow를 바로 쓰면 불편한 점(Flow 쓰기 전에 보여 준다)
 data.slides.splice(data.slides.indexOf(at(29)),0,['87','2','Flow 쓰기 전에','스토리보드 없이~만들면 불편해요','Flow에 장면을 하나씩 바로 입력해 만들면 이런 문제가 생깁니다.','인물이 달라져요=씬마다 캐릭터의 얼굴과 목소리가 바뀌어 같은 인물로 유지되지 않습니다.;장면이 끊겨요=앞 장면과 이어지지 않고, 한 번에 최대 10초까지만 만들 수 있습니다.;복사가 많아요=모든 씬의 장면 묘사와 대사를 하나씩 복사해 붙여 넣어야 합니다.','그래서','강사 리믹스 스토리보드에 대본을 한 번 붙여 넣으면 인물·연결·대사를 씬마다 이어서 관리합니다.','','Flow를 열기 전에 세 가지 불편함을 먼저 짚고, 리믹스 스토리보드가 이를 어떻게 덜어 주는지 연결해 설명합니다.'])
 at(60)[1]='4' // 프롬프트 모음과 실습 도구를 ‘자료’ 하나로 합친다.
 // 050은 배지(애셋 이미지 삽입), 051은 출처(Vids ‘수정’)로 나눈다.
 data.steps[50]={...data.steps[51]}
 Object.assign(at(50),{3:'AI 표시 배지 넣기',5:'walk',8:'',9:'AI로 만든 영상임을 보는 사람이 바로 알 수 있도록 배지를 넣습니다. 배지 원본의 비율은 바꾸지 말고, 자막이나 얼굴을 가리지 않는지 확인하게 합니다. 출처는 다음 장에서 넣습니다.'})
 remixStep(50,['아래 ‘AI 표시 배지 내려받기’로 배지 PNG를 받습니다.','Vids 오른쪽 ‘애셋’ → ‘업로드’로 배지를 올리고, ‘이미지’에서 배지를 눌러 영상 위에 넣습니다.','모서리를 끌어 작게 줄여 오른쪽 아래로 옮기고, 아래 배지 줄을 영상 끝까지 늘립니다.'],'배지가 자막이나 얼굴을 가리지 않는지 처음부터 끝까지 재생해 보세요.','vids-assets',[0,0,1920,900],[1428,226,180,116])
 Object.assign(at(51),{3:'출처는 Vids 수정으로 넣기',8:'5'})
 remixStep(51,['오른쪽 ‘AI 생성 동영상’ → ‘수정’ → ‘동영상 추가’를 누르고 마지막 10초 구간을 고릅니다.','프롬프트5를 붙여 넣고 [ ] 안을 1차시에 적어 둔 출처로 바꿔 보냅니다.','새로 만든 구간을 재생해 마지막 2초에 출처가 또렷하게 나오는지 확인합니다.'],'출처 글자가 틀리게 나오면 한 번 더 생성하세요. 그래도 틀리면 마지막 장면 뒤 ＋와 ‘텍스트’로 직접 적습니다.','vids-edit',[0,0,1919,910],[1290,510,104,46])
 remixStep(53,['왼쪽 위 ‘파일’ 메뉴를 엽니다.','‘다운로드’에서 ‘MP4 동영상(.mp4)’을 누릅니다.','저장한 파일을 열고 음악, 배지, 엔딩이 모두 들어갔는지 봅니다.'],at(53)[7],'vids-export',[0,0,1919,894],[470,312,325,40])
 Object.assign(data.steps[19],{key:'chat',caption:'한 컷 첨부 후 스킬 호출하기',area:[360,180,1260,400],focus:[742,430,50,50]})}
// NotebookLM으로 만든 슬라이드 예시(「학생을 위한 AI·에듀테크 활용 가이드라인」 13장). 013번에는 그중 한 컷을 보여 준다.
data.examples=Array.from({length:13},(_,i)=>'data:image/jpeg;base64,'+fs.readFileSync('source/notebooklm/slide-'+String(i+1).padStart(2,'0')+'.jpg').toString('base64'))
data.screens.nlm=data.examples[4]
Object.assign(data.steps[13],{key:'nlm',url:'https://notebooklm.google.com/',caption:'NotebookLM 슬라이드 예시 5번째 장'});delete data.steps[13].area;delete data.steps[13].focus
const ids=new Set(data.slides.map(s=>+s[0]))
for(const s of data.slides)for(const f of s)for(const [,n] of String(f).matchAll(/(\d{3})번/g))if(!ids.has(+n))throw Error('없는 슬라이드 참조: '+n+'번')
require('./follow.cjs')(data)
const out=template.replace('/*DATA*/',()=>JSON.stringify(data))
  .replace('</style>',()=>read('guide.css')+read('composition.css')+read('motion.css')+read('mobile.css')+'</style>')
  .replace('window.onpopstate=load;load()',()=>require('./marks.cjs')+'\n'+read('guide.js')+'\n'+read('support.js')+'\n'+read('composition.js')+'\n'+read('motion.js')+'\nwindow.onpopstate=load;load()')
  .replace(/function note\(\)\{show\('강사 메모　'\+pad\(cur\[0\]\),.*\r?\n/,'')
  .replace('studentGuide,remix}=','studentGuide,remix,examples,remixPrompt,badge}=')
  .replace('enhance(+id);let bs=','enhance(+id);support(+id);composeSlide(+id);exampleLinks(+id);illustrateWorkshop(+id);let bs=')
  // 연수명은 PRD의 정식 명칭을 쓴다(사이드바 로고 이미지 대신 글자).
  .replace('<button class="logo" onclick="go(1)" aria-label="AI 영상 제작 워크숍 처음으로"></button>','<button class="logo brand" onclick="go(S[0][0])" aria-label="상상을 장면으로, 장면을 영화로 처음으로"><b>상상을 장면으로,<br>장면을 영화로</b><small>AI 스킬 제작부터 시네마틱 영상·음악 완성까지</small></button>')
  .replace('<button onclick="go(1)">처음으로</button>','<button onclick="go(S[0][0])">처음으로</button>')
  // 왼쪽 아래에 서울특별시교육청 로고
  .replace('Ctrl K</button></div>',()=>'Ctrl K</button></div><img class="eduLogo" alt="서울특별시교육청" src="data:image/png;base64,'+fs.readFileSync('source/seoul-logo.png').toString('base64')+'">')
  .replace("get('slide')||1","get('slide')||S[0][0]")
for(const t of ['class="logo brand"','go(S[0][0])">처음으로',"get('slide')||S[0][0]",'support(+id)','read(\'support.js\')'])if(!out.includes(t.startsWith('read(')?'function support(':t))throw Error('템플릿 연결 실패: '+t)
if(out.includes('function note(){show(\'강사 메모　\'+pad(cur[0]),'))throw Error('기존 note() 제거 실패')
return out
}
