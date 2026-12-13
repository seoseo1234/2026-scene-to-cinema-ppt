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
data.slides.forEach((s,i)=>{if(+s[0]!==i+1)throw Error('번호가 화면 순서와 다릅니다: '+s[0]+' (위치 '+(i+1)+')')})
for(const s of data.slides)for(const f of s)for(const [,n] of String(f).matchAll(/(\d{3})번/g))if(+n>data.slides.length)throw Error('없는 슬라이드 참조: '+n+'번')
Object.assign(data,{screens,steps,remix})
// 연수 보조 장(069~074)과 강사 메모·도움말을 더한다. 이 장들은 화면 순서와 별개인 고유 번호를 쓴다.
require('./workshop.cjs')(data)
const ids=new Set(data.slides.map(s=>+s[0]))
for(const s of data.slides)for(const f of s)for(const [,n] of String(f).matchAll(/(\d{3})번/g))if(!ids.has(+n))throw Error('없는 슬라이드 참조: '+n+'번')
const out=template.replace('/*DATA*/',()=>JSON.stringify(data))
  .replace('</style>',()=>read('guide.css')+'</style>')
  .replace('window.onpopstate=load;load()',()=>read('guide.js')+'\n'+read('support.js')+'\nwindow.onpopstate=load;load()')
  .replace(/function note\(\)\{show\('강사 메모　'\+pad\(cur\[0\]\),.*\r?\n/,'')
  .replace('enhance(+id);let bs=','enhance(+id);support(+id);let bs=')
  // 연수명은 PRD의 정식 명칭을 쓴다(사이드바 로고 이미지 대신 글자).
  .replace('<button class="logo" onclick="go(1)" aria-label="AI 영상 제작 워크숍 처음으로"></button>','<button class="logo brand" onclick="go(S[0][0])" aria-label="상상을 장면으로, 장면을 영화로 처음으로"><b>상상을 장면으로,<br>장면을 영화로</b><small>AI 스킬 제작부터 시네마틱 영상·음악 완성까지</small></button>')
  .replace('<button onclick="go(1)">처음으로</button>','<button onclick="go(S[0][0])">처음으로</button>')
  .replace("get('slide')||1","get('slide')||S[0][0]")
for(const t of ['class="logo brand"','go(S[0][0])">처음으로',"get('slide')||S[0][0]",'support(+id)','read(\'support.js\')'])if(!out.includes(t.startsWith('read(')?'function support(':t))throw Error('템플릿 연결 실패: '+t)
if(out.includes('function note(){show(\'강사 메모　\'+pad(cur[0]),'))throw Error('기존 note() 제거 실패')
return out
}
