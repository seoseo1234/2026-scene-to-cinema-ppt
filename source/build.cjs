// 저장소 최상위 폴더에서 실행: node source/build.cjs
const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
const img=f=>'data:image/png;base64,'+fs.readFileSync(f).toString('base64')
const slides=read('source/slides.txt').trim().split(/\r?\n/).map(s=>s.split('|'))
if(slides.some(s=>s.length!==10||!Number.isInteger(+s[0])||+s[0]<1)||new Set(slides.map(s=>+s[0])).size!==slides.length)throw Error('번호 또는 필드 확인')
const prompts=JSON.parse(read('source/prompts.json'))
if(prompts.length!==8)throw Error('프롬프트 확인')
const data={slides,prompts,scene:img('source/scene.png'),ref:img('NotebookLM으로 만드는 영상 대본.png')}
fs.writeFileSync('상상을 장면으로, 장면을 영화로.html',require('./guide.cjs')(data,read('source/template.html')))
