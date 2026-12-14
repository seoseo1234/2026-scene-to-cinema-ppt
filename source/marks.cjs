const fs = require('fs')
const read = name => fs.readFileSync(__dirname + '/marks/' + name)
const marks = {}
for (const file of fs.readdirSync(__dirname + '/marks')) {
  if (!/\.(png|svg)$/.test(file)) continue
  const svg = file.endsWith('.svg')
  const bytes = svg ? Buffer.from(read(file).toString().replaceAll('currentColor','#086aa8')) : read(file)
  marks[file.split('.')[0]] = 'data:image/' + (svg ? 'svg+xml' : 'png') + ';base64,' + bytes.toString('base64')
}
module.exports = '/*\n' + read('LICENSE.txt') + '\n*/\nconst workshopMarks=' + JSON.stringify(marks)
