const fs=require('fs'),read=f=>fs.readFileSync('source/'+f,'utf8')
module.exports=(data,template)=>{
const screens={},steps={},urls=require('./ko.json'),remix='https://flow.google.com/shared/tool/5ecee390-9031-416a-a65f-662950c9d429'
const base=data.slides
const blocks=read('steps.txt').trim().split(/\r?\n/).map(r=>r.split('|'))
blocks.unshift(['13','57','강사 리믹스','공유 도구 열기','오른쪽 위 ‘강사 리믹스’를 누릅니다.','열리면 대본의 첫 장면을 준비하고 014번으로 이동합니다.','아래와 같은 오류가 뜨면 Google 계정으로 로그인한 뒤 링크를 다시 여세요.','계속 열리지 않으면 다음 장의 일반 Flow 경로로 실습하세요. 강사에게 공유 범위 확인을 요청하세요.','강사 리믹스','remix'])
const crop={'k2-3':[12,15,315,270],'k2-4':[68,209,396,153],'k2-5':[251,308,436,104],'k2-8':[8,10,449,77],'k5-3':[278,150,371,306],'k5-4':[1398,357,51,205],'k5-6':[22,669,902,244],'k9-0':[296,12,726,300],'k9-1':[307,0,692,313],remix:[475,345,490,205],web3:[0,0,1366,644],web2:[0,0,1366,670],web1:[455,208,755,292]}
for(let row of blocks)if([45,46,47,48,49,57].includes(+row[1])){row[0]='32';row[2]=row[1]==57?'접속 문제':'일반 Flow 대체 실습'}
blocks.find(r=>r[1]==57)[5]='열리면 058번으로 이동해 대본을 붙여 넣습니다.'
blocks.find(r=>r[1]==46)[6]='다음 장에서 장면 설명을 복사해 입력칸에 붙여 넣습니다.'
blocks.push(...read('seo.txt').trim().split(/\r?\n/).map(r=>r.split('|')))
for(let row of blocks){
let [after,id,tag,h,a,b,c,d,tool,key]=row,src=key.match(/^k(\d+)-/)?.[1],url=src?urls[src]:({web1:'https://gemini.google.com/app?hl=ko',web2:'https://labs.google/fx/tools/flow',web3:'https://notebooklm.google.com/',remix})[key]
let area=crop[key]
if(key.startsWith('seo')){
url=remix
screens[key]='data:image/png;base64,'+fs.readFileSync('source/screens/'+key+'.png').toString('base64')
area=({58:[337,377,622,388],59:[338,652,621,224],60:[963,368,906,280],61:[795,498,616,236],62:[815,651,1065,219],63:[350,337,936,77],64:[1450,236,403,108]})[id]
}
if(id==54)area=[15,0,583,92];if(id==56)area=[1120,0,284,66];if(id==36)area=[75,222,381,133]
if(url&&!screens[key])screens[key]='data:image/jpeg;base64,'+fs.readFileSync('source/screens/'+key+'.jpg').toString('base64')
steps[id]={key,tool,area,url,lines:[a,b,c],hint:d,after}
}
data.slides=base.flatMap(s=>[s,...blocks.filter(r=>r[0]===s[0]).map(([after,id,tag,h,a,b,c,d,tool,key])=>[id,s[1],tag,h,[a,b,c].join(' '),'walk','확인하기',d,tool,'같은 실습 시간 안에서 한 줄씩 함께 진행합니다. '+d])])
if(new Set(data.slides.map(s=>+s[0])).size!==data.slides.length||data.slides.length!==64)throw Error('번호 확인')
Object.assign(data,{screens,steps,remix})
function change(n,fields){Object.assign(base[n-1],fields)}
change(3,{8:'연습 시작'})
change(4,{7:'채팅창에 붙여 넣으세요. 답변에서 핵심 문장과 원문 위치를 함께 확인합니다.'})
change(6,{7:'같은 채팅에 붙여 넣어 세 장의 구성안을 받으세요. 다음 단계에서 슬라이드로 만듭니다.'})
change(7,{7:'Gemini 입력창에 붙여 넣으세요. 교실 장면 예시가 들어 있습니다.'})
change(9,{7:'연출 메모가 담긴 요청을 Gemini에 보낸 뒤, 답변으로 받은 지침을 복사하세요.'})
change(10,{7:'슬라이드 구성안과 함께 보내세요. 연습용 구성안과 원문도 담았습니다.'})
change(13,{4:'1차시에서 확인한 대본 전체를 복사한 뒤 강사 리믹스 도구를 여세요.',3:'대본을 열고~첫 장면 준비하기',7:'강사 리믹스 링크를 먼저 여세요. 접속이 어렵다면 057번에서 해결 방법을 확인하세요.',8:'강사 리믹스'})
change(14,{4:'두 사람이 말할 때는 대사가 각 화자에게 맞게 나뉘었는지 확인합니다.',6:'리믹스 실습 예시',8:'강사 리믹스'})
change(18,{3:'첫 장면에서~확인할 내용',4:'영상이 나오면 첫 장면에서 민준의 모습과 대사를 확인하세요.',6:'콘티와 비교하기',7:'회색 후드티를 입은 민준이 노트북을 가리키며 “이 답을 그대로 써도 될까?”라고 묻습니다.',8:'강사 리믹스'})
change(15,{4:'대사는 공백 포함 75자 이내로 써 보세요. 도구가 추천한 5초, 8초, 10초에 맞춰 읽어 봅니다.'})
change(19,{7:'앞 장면은 보관하고, 연결이 어색한 장면의 영상 수정 요청에 바꿀 동작을 적으세요.',9:'강사 리믹스에서는 각 장면의 영상 수정 요청을 확인하세요. 연장과 장소 전환은 연출 예시입니다.'})
change(20,{7:'완성본을 저장하세요. 클립이 따로 나오면 순서대로 번호를 붙여 Vids에서 연결합니다.'})
for(let n of [16,17,19,20])change(n,{8:'강사 리믹스'})
change(14,{9:'분할한 장면에서 대사와 화자가 맞는지 확인합니다. 한 사람의 말이 길어지면 두 장면으로 나눕니다.'})
change(29,{7:'실습 프롬프트 8개와 원문, 리믹스 대본, 일반 Flow 장면 설명 4개를 저장합니다.'})
change(32,{7:'다음 장은 리믹스 접속 오류 해결 방법입니다. 일반 Flow로 실습하려면 045번을 여세요.'})
change(22,{7:'음악 설명 입력칸에 붙여 넣으세요. 짧은 피아노 연주로 대사가 잘 들리게 합니다.'})
change(24,{7:'Gemini에 붙여 넣고 출처를 확인한 뒤 Vids의 마지막 장면에 옮기세요.'})
change(26,{7:'원문과 영상 파일을 첨부한 대화에 붙여 넣고, 검토표의 근거를 직접 확인하세요.'})
change(29,{7:'수업 예시를 채운 프롬프트와 원문 8개, 장면별 Flow 프롬프트 4개를 저장합니다.'})
change(30,{7:'강사 가이드 원문, 스킬 예시 파일, 교육청 로고, AI 스티커, 예비 클립과 음원은 준비 중입니다.'})
return template.replace('/*DATA*/',()=>JSON.stringify(data)).replace('slides:S,prompts:P,scene,ref','slides:S,prompts:P,scene,ref,screens,steps,remix').replace("Vids:'https://workspace.google.com/products/vids/'","Vids:'https://docs.google.com/videos/', '강사 리믹스':remix").replace('https://gemini.google.com/\'','https://gemini.google.com/app?hl=ko\'')
.replace('</style>',()=>read('guide.css')+'</style>').replace('window.onpopstate=load;load()',()=>read('guide.js')+'\nwindow.onpopstate=load;load()')
.replace('box.close();app.classList','box.close();box.className="";app.classList')
.replace('function show(t,b){','function show(t,b){box.className="";')
.replace('let bs=main.querySelectorAll','enhance(+id);let bs=main.querySelectorAll')
.replace('let art=isFinite','let art=v==="walk"?"":isFinite')
.replace('let list=S.filter(s=>+s[1]===i);','let list=S.filter(s=>+s[1]===i);let start=Math.max(0,Math.min(list.indexOf(cur)-3,list.length-8));')
.replace('list.map(s=>button','list.slice(start,start+8).map(s=>button')
.replace("+'<span>'+title(s)","+'<span>'+title(s)")
.replace("'<strong>SLIDE '","'<strong>슬라이드 '")
.replace("+' / 전체 '","+' / 전체 '")
.replace("+(idx+1)+", "+(idx+1)+")
.replace("+'<strong>슬라이드 '+num+'</strong> / 전체 '+S.length+'장 '","+'<strong>슬라이드 '+num+'</strong>　'+(idx+1)+' / '+S.length+'장 '")
.replace("button('목차','search()')","button('전체 목차','search()')")
.replace("button('콘티와 검증 기록 양식','saveForm()')+","")
.replace(/function edit\(n\).*\n/,'').replace(/function savePrompts\(\).*\n/,'')
.replace("setTimeout(()=>el.textContent='복사하기',1700)","setTimeout(()=>el.textContent=el.dataset.label||'복사하기',1700)")
.replace("if(el){el.textContent=","if(el){el.dataset.label||=el.textContent;el.textContent=")
.replace("if(box.open)return;if((e.ctrlKey","if(box.open||e.target.matches('input,textarea'))return;if((e.ctrlKey")
}
