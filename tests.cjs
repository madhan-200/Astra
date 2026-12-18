const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const {predict}=require('./dist/model')
for(const [input,expected] of [
 ['I have a fever and my head hurts.',[0,2]],
 ['எனக்கு காய்ச்சல் மற்றும் தலைவலி.',[0,2]],
 ['enaku kaichal irumal',[0,1]],
 ['காய்ச்சலும் இருமலும்',[0,1]],
 ['தலை வலிக்கிறது',[2]],
 ['I am dizzy',[7]],
 ['sore throat',[5]],
 ['stomach ache',[4]],
 ['body pain',[6]],
 ['runny nose',[3]],
 ['No fever',[]],
 ['காய்ச்சல் இல்லை',[]],
 ['I feel fine',[]],
 ['',[]]
]) test('Demo suggestions for '+input,()=>assert.deepEqual(predict(input),expected))

test('Service worker falls back to packaged static files on network failure',async()=>{
 const hooks={},store=new Map(),scope='https://example.org/'
 const caches={open:async()=>({addAll:async paths=>{
  for(const path of paths){
   const url=new URL(path,scope)
   const file='dist'+(url.pathname==='/'?'/index.html':url.pathname)
   store.set(url.href,fs.readFileSync(file))
  }
 }}),match:async req=>store.get(req.url)}
 const self={registration:{scope},addEventListener:(name,f)=>hooks[name]=f,skipWaiting:()=>{}}
 vm.runInNewContext(fs.readFileSync('dist/sw.js','utf8'),{self,caches,URL,fetch:async()=>{throw Error('offline')}})
 let promise
 hooks.install({waitUntil:p=>promise=p})
 await promise
 for(const [url,bytes] of store){
  promise=null
  hooks.fetch({request:{method:'GET',url},respondWith:p=>promise=p})
  assert.ok(bytes.length>0)
  assert.equal(await promise,bytes)
 }
 assert.ok(store.has(scope))
 let intercepted=false
 hooks.fetch({request:{method:'POST',url:scope},respondWith:()=>intercepted=true})
 assert.equal(intercepted,false)
})

const {analyze,symptoms}=require('./dist/model')
const cases=require('./tests/negation.json')
for(const row of cases){
 test(row.language+' | '+row.input,()=>{
  const result=analyze(row.input)
  for(const key of ['present','negated','uncertain']){
   assert.deepEqual(result[key].map(i=>symptoms[i][0]).sort(),[...(row[key]||[])].sort(),key)
  }
  assert.deepEqual(predict(row.input),result.present)
 })
}

test('Common joined words, questions and negative lists',()=>{
 assert.deepEqual(analyze('காய்ச்சலில்லை, இருமலிருக்கிறது'),{present:[1],negated:[0],uncertain:[]})
 assert.deepEqual(analyze('kaichalum irumalum illai').negated,[0,1])
 assert.deepEqual(analyze('fever is not present').negated,[0])
 assert.deepEqual(analyze('fever?').uncertain,[0])
 assert.deepEqual(analyze('neither fever nor cough').negated,[0,1])
 assert.deepEqual(analyze('no fever with cough').present,[1])
})

// Exercise the application's actual event handlers without browser dependencies.
function demo(){
 const events={},nodes={}
 const element=key=>nodes[key]??={innerHTML:'',focus(){},close(){this.open=false},showModal(){this.open=true}}
 const env=vm.createContext({
  document:{querySelector:element,documentElement:{},addEventListener(k,fn){events[k]=fn}},
  navigator:{onLine:true},window:{scrollTo(){},addEventListener(){}},
  sessionStorage:{getItem(){},setItem(){}},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){}
 })
 for(const f of ['model','app'])vm.runInContext(fs.readFileSync('dist/'+f+'.js','utf8'),env)
 const click=a=>events.click({target:{closest:()=>({dataset:{a}})}})
 const tick=key=>events.input({target:{dataset:{key},checked:true}})
 const notes=value=>events.input({target:{id:'notes',value}})
 click('begin');click('patient:0');tick('consent');click('next')
 return {click,tick,notes,task:value=>events.input({target:{name:'task',dataset:{},value}}),
  html:()=>element('main').innerHTML,hints:()=>element('#suggestions').innerHTML,
  state:()=>JSON.parse(vm.runInContext('JSON.stringify(state)',env))}
}
test('Mixed input preserves original words, requires a tap, and keeps the ASHA view private',()=>{
 const {click,tick,notes,task,html,hints,state}=demo()
 const text='No fever but I have a cough'
 notes(text)
 assert.match(hints(),/data-a="tag:1"/)
 assert.doesNotMatch(hints(),/data-a="tag:0"/)
 assert.deepEqual(state().draft.tags,[])
 click('tag:1');click('next');click('duration:1');click('next')
 assert.ok(html().includes(text));assert.match(html(),/<dd>Cough<\/dd>/)
 click('submit');assert.equal(state().visits.length,0)
 tick('confirmed');click('submit');click('doctor');click('consult:1');task(1);click('finish');click('asha')
 assert.doesNotMatch(html(),/Meena|Cough|No fever/)
})
test('An edit that contradicts a confirmed choice needs explicit review',()=>{
 const {notes,click,tick,hints,state}=demo()
 notes('fever');click('tag:0');notes('No fever but I have a cough');click('tag:1')
 assert.match(hints(),/remove-conflicts/);click('next');assert.equal(state().draft.step,1)
 tick('reviewed');notes('no fever but cough');click('next');assert.equal(state().draft.step,1)
 click('remove-conflicts');assert.deepEqual(state().draft.tags,[1])
 click('next');assert.equal(state().draft.step,2)
})
test('Conflicting statements stay out of suggestions and allow a reviewed manual choice',()=>{
 const {notes,click,tick,hints,state}=demo()
 notes('fever but no fever')
 assert.match(hints(),/Do you have these symptoms/)
 assert.doesNotMatch(hints(),/data-a="tag:0"/)
 click('tag:0');tick('reviewed');click('next');assert.deepEqual(state().draft.tags,[0])
 assert.equal(state().draft.step,2)
})
test('Tamil hints and opt-in ASHA task through completion',()=>{
 const {notes,click,tick,task,html,hints,state}=demo()
 click('back');tick('share');click('next');click('ta');notes('காய்ச்சல் இல்லை, இருமல் இருக்கு')
 assert.match(hints(),/இல்லை எனப் புரிந்தவை/);assert.match(hints(),/இருமல்/)
 click('tag:1');click('en');click('next');click('duration:0');click('next')
 tick('confirmed');click('submit');click('doctor');click('consult:1');task(1);click('finish');click('asha')
 assert.match(html(),/Check access to a pharmacy/);assert.doesNotMatch(html(),/இருமல்|Cough/)
 click('done:1');assert.equal(state().visits[0].stage,2)
})
