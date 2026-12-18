import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import vm from 'node:vm'
import { webcrypto } from 'node:crypto'
const script=readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
class Element{
  style={}
  children=[]
  append(e){this.children.push(e)}
  replaceChildren(){this.children=[]}
}
const elements={}
const context=vm.createContext({
  document:{getElementById:id=>elements[id]??=new Element(),createElement:()=>new Element()},
  crypto:webcrypto,TextEncoder, localStorage:{getItem:()=>null,setItem(){}}
})
const run=code=>vm.runInContext(code,context)
await run(script)
test('import sample and undo a swipe',async()=>{
  context.source=readFileSync('example.json','utf8')
  await run('openList(source,"Sample")')
  assert.equal(run('rows.length'),3)
  run('choose("mark")')
  assert.equal(run('current().id'),'sample-2')
  elements.undo.onclick()
  assert.equal(run('current().id'),'sample-1')
  run('choose("keep");choose("skip")')
  elements.filter.value='skip'
  assert.equal(run('current().id'),'sample-2')
})
test('text, TSV, duplicate IDs',()=>{
  assert.equal(run('parse("a\\nb").length'),2)
  assert.equal(run('parse("id2\\tFox")[0].name'),'Fox')
  assert.throws(()=>run('parse("1\\ta\\n1\\tb")'))
})
