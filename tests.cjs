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
