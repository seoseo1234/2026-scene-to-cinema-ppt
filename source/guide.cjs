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
return template.replace('/*DATA*/',()=>JSON.stringify(data))
  .replace('</style>',()=>read('guide.css')+'</style>')
  .replace('window.onpopstate=load;load()',()=>read('guide.js')+'\nwindow.onpopstate=load;load()')
}
