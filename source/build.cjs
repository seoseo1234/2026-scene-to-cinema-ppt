// 저장소 최상위 폴더에서 실행: node source/build.cjs
const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
const img=f=>'data:image/png;base64,'+fs.readFileSync(f).toString('base64')
const slides=read('source/slides.txt').trim().split(/\r?\n/).map(s=>s.split('|'))
if(slides.some(s=>s.length!==10||!Number.isInteger(+s[0])||+s[0]<1)||new Set(slides.map(s=>+s[0])).size!==slides.length)throw Error('번호 또는 필드 확인')
const prompts=JSON.parse(read('source/prompts.json'))
if(prompts.length!==6)throw Error('프롬프트 확인')
const data={slides,prompts,studentGuide:fs.readFileSync('source/student-guide.pdf').toString('base64'),scene:img('source/scene.png')}
// 교안에 쓰는 캡처는 계정 이름과 브라우저 탭을 잘라 낸 source/captures/ 파일만 쓴다(원본 '자료 캡쳐/'는 저장소에 올리지 않는다).
async function build(){
 data.middleVideo=fs.readFileSync('middle.mp4').toString('base64')
 data.captures={'chapterArt':img('source/chapters.png')}
 for(const key of ['personalize','skills','create','manual','form','chat','templates','remixtool','request'])data.captures[key]=img('source/captures/'+key+'.png')
 fs.writeFileSync('상상을 장면으로, 장면을 영화로.html',require('./guide.cjs')(data,read('source/template.html')))
}
build().catch(error=>{console.error(error);process.exitCode=1})
