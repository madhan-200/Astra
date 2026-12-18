'use strict'
const $=s=>document.querySelector(s)
const paths={
 home:'M3 10L12 3l9 7v10H3z M9 20v-7h6v7',
 user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2',
 doc:'M5 3H3v6a5 5 0 0 0 10 0V3h-2M8 14v1a6 6 0 0 0 12 0v-2M22 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 bag:'M5 7h14q2 0 2 2v10q0 2-2 2H5q-2 0-2-2V9q0-2 2-2M8 7V5q0-2 2-2h4q2 0 2 2v2M12 11v6m-3-3h6',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 sound:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6M19 5q6 7 0 14',
 mic:'M9 5a3 3 0 1 1 6 0v7a3 3 0 1 1-6 0ZM5 11a7 7 0 1 0 14 0M12 18v4M9 22h6',
 video:'M4 5h10q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2M16 10l6-4v12l-6-4',
 time:'M3 12a9 9 0 1 0 2-6L3 9M3 4v5h5M12 7v6l3 2',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2q-2 1-2 3M12 17h.01',
 sos:'M5 17V12a7 7 0 0 1 14 0v5M3 17h18v4H3zM2 4l2 2M12 1v1m8 4 2-2M9 12q0-2 2-3',
 shield:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8 12l3 3 5-6',
 wifi:'M2 8q10-9 20 0M5 12q7-6 14 0M8 16q4-3 8 0M12 20h.01',
 check:'M4 12l5 5L20 6',x:'M6 6l12 12M6 18 18 6',
 print:'M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6z',
 finger:'M3 11a9 9 0 0 1 18 0v4M3 15v2M7 19q1-4 1-8a4 4 0 0 1 8 0q0 6-1 10M12 11q0 5-1 10M20 18l-1 2',
 spark:'M10 4q0 9 8 9-8 0-8 9 0-9-8-9 8 0 8-9M19 2v6m-3-3h6',
 book:'M6 4h12q2 0 2 2v14H6q-3 0-3-3V7q0-3 3-3M3 17q0-3 3-3h14M8 9h7',
 lang:'M2 5h12M8 2v3M4 8q2 5 7 7M12 5q-2 8-9 11M12 21l5-12 5 12M14 17h6'
}
const icon=k=>k?`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`:''
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(act,label,i='',cl='light',extra='')=>`<button data-a="${act}" class="${cl}" ${extra}>${icon(i)}${label}</button>`
const dbKey='nalam.kiosk.v1'
let state={lang:0,visits:[],draft:null}, durable=true
try{state=JSON.parse(sessionStorage.getItem(dbKey))||state}catch{durable=false}
const save=()=>{try{sessionStorage.setItem(dbKey,JSON.stringify(state))}catch{durable=false}}
const t=(e,a)=>state.lang?a:e
const tr=pair=>pair[state.lang]
const patients=[['Meena','மீனா',46],['Ravi','ரவி',58],['Kavya','காவ்யா',24]]
const durations=[['Today','இன்று'],['2–3 days','2–3 நாட்கள்'],['4–7 days','4–7 நாட்கள்'],['Over a week','ஒரு வாரத்திற்கு மேல்'],['Unsure','தெரியவில்லை']]
const tasks=[['Help arrange a clinic visit','மருத்துவமனை வருகைக்கு உதவவும்'],['Check access to a pharmacy','மருந்தகம் செல்ல உதவவும்'],['Arrange a follow-up call','மீண்டும் தொடர்பு கொள்ளவும்']]
const stages=[['Waiting for review','பரிசீலனைக்காகக் காத்திருக்கிறது'],['ASHA follow-up','ஆஷா பின்தொடர்வு'],['Visit complete','வருகை முடிந்தது']]
let page='home',selected,rec,stream,timer,activeSpeech,noticeTimeout
const modal=$('dialog')
const nameOf=v=>tr(patients[v.patient])
const info=v=>`${nameOf(v)} · ${patients[v.patient][2]} ${t('years','வயது')}`
const listen=()=>btn('listen',t('Listen','கேட்க'),'sound','listen')
function notify(msg){
 clearTimeout(noticeTimeout)
 const box=modal.open?$('#dialogMsg'):$('#toast')
 box.textContent=msg
 noticeTimeout=setTimeout(()=>box.textContent='',5000)
}
function stopAudio(){
 if(rec){let r=rec;rec=null;r.abort();const b=$('[data-a=speak]');if(b)b.innerHTML=icon('mic')+t('Speak','பேசவும்')}
 if(activeSpeech){activeSpeech=null;window.speechSynthesis?.cancel()}
}
function stopCamera(){
 stream?.getTracks().forEach(x=>x.stop());stream=null
}
function stop(){stopAudio();stopCamera();clearInterval(timer)}
function go(p,id){
 stop();$('#toast').textContent='';page=p;selected=id;render();$('main').focus({preventScroll:true});window.scrollTo(0,0)
}
function render(){
 const role=['doctor','consult'].includes(page)?'doctor':page==='asha'?'asha':'home'
 document.documentElement.lang=t('en','ta')
 $('header').innerHTML=`<div class="wrap bar"><button class="brand" data-a="home"><img src="mark.svg" alt="">Nalam</button>
 <nav>${[['home',t('Patient kiosk','நோயாளர்'),'home'],['doctor',t('Doctor','மருத்துவர்'),'doc'],['asha',t('ASHA worker','ஆஷா பணியாளர்'),'bag']].map(([a,label,i])=>btn(a,label,i,role===a?'on':'',role===a?'aria-current="page"':'')).join('')}</nav>
 <div class="switch" aria-label="Language">${btn('en','English','',t('on',''),'lang="en" aria-pressed="'+!state.lang+'"')}${btn('ta','தமிழ்','',t('','on'),'lang="ta" aria-pressed="'+!!state.lang+'"')}</div></div></header>`
 $('main').className='wrap'
 $('main').innerHTML=page==='home'?welcome():page==='intake'?intake():page==='consult'?consult():page==='detail'?detail():queue()
 $('footer').innerHTML=`<div class="wrap foot"><span>${icon('shield')}${t('Portfolio demo · Fictional data only','மாதிரி செயலி · கற்பனை விவரங்கள் மட்டும்')}</span>${page==='home'?'':btn('sos',t('Emergency help','அவசர உதவி'),'sos','link red')}<span class="net">${icon('wifi')}<b id="net"></b></span>${btn('about',t('About & privacy','தகவல் மற்றும் தனியுரிமை'),'','link')}</div>`
 network()
 if(page==='intake'&&state.draft.step===1)showSuggestions()
 if(page==='consult')clock()
 save()
 if(!durable)notify(t('Storage unavailable. Stay on this page.','சேமிக்க முடியவில்லை. பக்கத்தைப் புதுப்பிக்க வேண்டாம்.'))
}
function network(){if($('#net'))$('#net').textContent=navigator.onLine?t('Online','இணையம் உள்ளது'):t('Offline','இணையம் இல்லை')}
function welcome(){
 const quick=[
 ['visits','time',t('My visits','என் வருகைகள்'),t('View summaries and follow-ups','சுருக்கம், அடுத்த நடவடிக்கை')],
 ['how','book',t('How it works','செயல்முறை'),t('Learn how to use this kiosk','கியோஸ்க்கைப் பயன்படுத்தும் விதம்')],
 ['sos','sos',t('Emergency help','அவசர உதவி'),t('Get urgent help in India','இந்தியாவில் உடனடி உதவி')]]
 return `<section class="hero"><div class="art"></div><div class="intro">
 <div class="location">${icon('pin')} ${t('Cuddalore, Tamil Nadu','கடலூர், தமிழ்நாடு')}</div>
 <h1>${t('Vanakkam','வணக்கம்')}<em>!</em></h1>
 <p class="spoken">${t("I’m Nalam, your AI health assistant.<br>Let’s get you ready to talk to a doctor.","நான் நலம், உங்கள் AI உதவியாளர்.<br>மருத்துவரிடம் பேசத் தயாராகலாம்.")}</p>
 <div class="row">${btn('start',state.draft?t('Resume visit','தொடரவும்'):t('Start consultation','ஆலோசனையைத் தொடங்க'),'video','primary')}${listen()}</div>
 </div></section>
 <h2 class="quick">${t('Quick access','விரைவு அணுகல்')}</h2>
 <div class="cards">${quick.map(([act,i,title,desc])=>btn(act,`<span class="tile ${i}">${icon(i)}</span><span><strong>${title}</strong><small>${desc}</small></span>`,'','card')).join('')}</div>`
}
function panel(title,body,sub='',kicker='',actions=''){
 return `<section class="panel"><div class="topline"><span class="eyebrow">${kicker||t('Nalam kiosk','நலம் கியோஸ்க்')}</span>${listen()}</div><h1>${title}</h1><p class="spoken">${sub}</p>${body}${actions?'<div class="row bottom">'+actions+'</div>':''}</section>`
}
function choice(act,label,on){return btn(act,label,on?'check':'',on?'choice chosen':'choice','aria-pressed="'+on+'"')}
const homeBtn=()=>btn('home',t('Back to kiosk','முகப்புக்குச் செல்ல'),'home')
function intake(){
 const d=state.draft
 const progress=`${t('Patient intake','பதிவு')} · ${d.step+1} / 4`
 const bottom=btn(d.step?'back':'discard',d.step?t('Back','பின்'):t('Cancel','ரத்து'))+btn(d.step===3?'submit':'next',d.step===3?t('Join demo queue','மாதிரி வரிசையில் சேர'):t('Continue','தொடரவும்'),'','primary')
 if(!d.step)return panel(t('Choose a demo patient','ஒரு மாதிரி நோயாளியைத் தேர்ந்தெடுக்கவும்'),
 `<div class="row">${patients.map((p,i)=>choice('patient:'+i,info({patient:i}),d.patient===i)).join('')}</div>
 ${btn('scan',d.scan?t('Demo match confirmed','மாதிரி அடையாளம் உறுதியானது'):t('Simulate fingerprint scan','மாதிரி கைரேகை சோதனை'),d.scan?'check':'finger','link scan')}
 <div class="box">${check('consent',t('I agree to simulate a consultation with fictional details only.','கற்பனைத் தகவல்களுடன் மாதிரி ஆலோசனைக்கு ஒப்புக்கொள்கிறேன்.'))}
 ${check('share',t('Share the demo name and follow-up task with the ASHA role (optional).','மாதிரிப் பெயரையும் பணியையும் ஆஷா பணியாளருடன் பகிரவும் (விருப்பம்).'))}</div>`,
 t('This is a practice visit. No real doctor will join. Pick a profile or try a simulated scan.','இது ஒரு பயிற்சி. உண்மையான மருத்துவர் இணைய மாட்டார். ஒரு நபரைத் தேர்ந்தெடுக்கவும்.'),progress,bottom)
 if(d.step===1)return panel(t('What brings you here?','என்ன உடல்நலப் பிரச்சனை?'),
 `<textarea id="notes" maxlength="450" aria-label="${t('Symptoms','அறிகுறிகள்')}" placeholder="${t('Example: I have a fever and my head hurts.','உதாரணம்: எனக்கு காய்ச்சல் மற்றும் தலைவலி.')}">${esc(d.text)}</textarea>
 <div class="row tools">${btn('speak',t('Speak','பேசவும்'),'mic','outline')}${btn('example',t('Use example','உதாரணம்'),'spark','link')}</div>
 <div id="suggestions" aria-live="polite"></div>
 <h3>${t('Choose all that apply','பொருந்தும் அனைத்தையும் தேர்ந்தெடுக்கவும்')}</h3>
 <div class="row">${symptoms.map((s,i)=>choice('tag:'+i,tr(s),d.tags.includes(i))).join('')}</div>`,
 t('Describe fictional symptoms by voice, typing or tapping below.','கற்பனை அறிகுறிகளைப் பேசவும், எழுதவும் அல்லது தேர்ந்தெடுக்கவும்.'),progress,bottom)
 if(d.step===2)return panel(t('When did this start?','எப்போது தொடங்கியது?'),
 `<div class="row">${durations.map((p,i)=>choice('duration:'+i,tr(p),d.duration===i)).join('')}</div>
 <h3>${t('Sample readings','மாதிரி அளவீடுகள்')}</h3><p>${t('Optional simulation. No sensor is connected.','விருப்ப மாதிரி. சென்சார் இணைக்கப்படவில்லை.')}</p>
 ${check('vitals',t('Include simulated readings','மாதிரி அளவீடுகளைச் சேர்க்கவும்'))}${d.vitals?readings():''}`,t('Select the closest duration for your demo symptoms.','கால அளவைத் தேர்ந்தெடுக்கவும்.'),progress,bottom)
 return panel(t('Check your summary','சுருக்கத்தைச் சரிபார்க்கவும்'),summary(d)+
 check('confirmed',t('I checked the details above.','மேலே உள்ள தகவல்களைச் சரிபார்த்தேன்.')),
 t('Use Back to correct anything before joining the simulated doctor queue.','தவறுகள் இருந்தால் பின் சென்று சரிசெய்யவும்.'),progress,bottom)
}
function check(key,label){return `<label><input type="checkbox" data-key="${key}" ${state.draft[key]?'checked':''}>${label}</label>`}
function readings(){return `<div class="box values"><strong>37.6 °C</strong><strong>118/76 mmHg</strong><strong>SpO₂ 98%</strong></div>`}
function summary(v){
 const fields=[[t('Patient','நோயாளர்'),info(v)],[t('Patient’s words','நோயாளியின் வார்த்தைகள்'),v.text],[t('Confirmed symptoms','உறுதியான அறிகுறிகள்'),v.tags.map(i=>tr(symptoms[i])).join(', ')],[t('Duration','காலம்'),tr(durations[v.duration])],[t('ASHA consent','ஆஷா ஒப்புதல்'),v.share?t('Yes','ஆம்'):t('No','இல்லை')]]
 return `<dl>${fields.filter(p=>p[1]).map(([k,val])=>`<dt>${k}</dt><dd>${esc(val)}</dd>`).join('')}</dl>${v.vitals?`<small>${t('Simulated readings','மாதிரி அளவீடுகள்')}</small>${readings()}`:''}`
}
// Suggestions are provisional. Never infer a confirmed label from text alone.
function checkSelections(d,result){
 return d.tags.filter(id=>result.negated.includes(id)||result.uncertain.includes(id)||d.recheck?.includes(id))
}
function showSuggestions(){
 const d=state.draft,result=analyze(d.text)
 const list=result.present.filter(i=>!d.tags.includes(i))
 const names=ids=>ids.map(i=>tr(symptoms[i])).join(', ')
 const conflicts=checkSelections(d,result)
 const hints=[]
 if(list.length)hints.push(`<div class="box row">${icon('spark')}${t('AI suggestions · Tap to confirm','AI பரிந்துரை · உறுதிசெய்யத் தொடவும்')}${list.map(i=>btn('tag:'+i,tr(symptoms[i]))).join('')}</div>`)
 if(result.negated.length)hints.push(`<div class="interpretation">${t('Read as absent','இல்லை எனப் புரிந்தவை')} · <strong>${names(result.negated)}</strong></div>`)
 if(result.uncertain.length)hints.push(`<div class="interpretation">${t('Do you have these symptoms?','இந்த அறிகுறிகள் உள்ளனவா?')} <strong>${names(result.uncertain)}</strong>. ${t('Edit your words or select only what applies below.','விவரங்களைத் திருத்தவும் அல்லது பொருந்துவதை மட்டும் கீழே தேர்ந்தெடுக்கவும்.')}</div>`)
 if(conflicts.length)hints.push(`<div class="box review"><strong>${t('Check your selection','தேர்வைச் சரிபார்க்கவும்')} · ${names(conflicts)}</strong>
  <p>${t('Your selection may differ from your words. Edit the text, remove these choices or confirm you want to keep them.','உங்கள் தேர்வும் உரையும் வேறுபடலாம். உரையைத் திருத்தவும், தேர்வை நீக்கவும் அல்லது உறுதிப்படுத்தவும்.')}</p>
  ${btn('remove-conflicts',t('Remove these choices','இந்தத் தேர்வுகளை நீக்கவும்'),'','outline')}
  ${check('reviewed',t('Keep these choices. I checked them.','சரிபார்த்துவிட்டேன். இந்தத் தேர்வுகளை வைத்திருக்கவும்.'))}</div>`)
 $('#suggestions').innerHTML=hints.join('')
}
const visit=()=>state.visits.find(v=>v.id===selected)
const meta=v=>`#${String(v.id).padStart(3,'0')} · ${new Date(v.time).toLocaleString(t('en-IN','ta-IN'),{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'})}`
function queue(){
 const doctor=page==='doctor',asha=page==='asha'
 const list=state.visits.filter(v=>!asha||(v.share&&v.stage>0))
 const item=v=>`<article class="case"><div><small>${meta(v)}</small><h3>${asha?nameOf(v):info(v)}</h3>${asha?tr(tasks[v.task]):tr(stages[v.stage])}</div>
 ${asha?v.stage===1?btn('done:'+v.id,t('Mark complete','முடிக்கவும்'),'check','primary'):`<b>${t('Completed','முடிந்தது')}</b>`:
 doctor&&!v.stage?btn('consult:'+v.id,t('Review visit','பரிசீலிக்கவும்'),'doc','primary'):btn('detail:'+v.id,t('View visit','விவரம்'),'book')}</article>`
 const pending=list.filter(v=>v.stage===(asha?1:0)), sorted=doctor||asha?[...pending.reverse(),...list.filter(v=>!pending.includes(v))]:list
 const title=doctor?t('Doctor queue','மருத்துவர் வரிசை'):asha?t('ASHA follow-ups','ஆஷா பணிகள்'):t('My visits','என் வருகைகள்')
 return panel(title,sorted.length?sorted.map(item).join(''):`<div class="box"><h3>${t('Nothing here yet','இதுவரை பதிவுகள் இல்லை')}</h3>${t('Try a fictional visit or load a sample to explore this role.','மாதிரி வருகையைப் பதிவேற்றிப் பார்க்கவும்.')}</div>`,
 doctor?t('Review the confirmed intake and simulate a consultation.','உறுதிசெய்த விவரங்களைப் பார்த்து மாதிரி ஆலோசனை செய்யவும்.'):asha?t('Only consented tasks appear here. No messages are sent.','ஒப்புதல் பெற்ற பணிகள் மட்டும். செய்திகள் அனுப்பப்படாது.'):t('Visits from this browser tab only. Closing the tab usually clears them.','இந்தத் தாவலில் உள்ள மாதிரி வருகைகள் மட்டும்.'),
 t('Demo workspace','மாதிரி பணியிடம்'),homeBtn()+(sorted.length?'':btn('sample',t('Load sample visit','மாதிரி வருகை'),'spark','primary'))+(page==='visits'&&sorted.length?btn('reset',t('Clear demo data','அழிக்கவும்'),'','link red'):''))
}
function detail(){
 const v=visit()
 const body=summary(v)+`<div class="box"><h3>${tr(stages[v.stage])}</h3>${!v.stage?t('Simulated eSanjeevani handoff. Switch to the Doctor role to continue. No real appointment was booked.','மாதிரி eSanjeevani இணைப்பு. மருத்துவர் பகுதிக்குச் செல்லவும். உண்மையான முன்பதிவு இல்லை.'):t('Demo visit note','மாதிரி வருகைக் குறிப்பு')+' · '+tr(tasks[v.task])+'<p>'+(v.share?(v.stage===1?t('ASHA task pending','ஆஷா பணி நிலுவையில் உள்ளது'):t('ASHA task complete','ஆஷா பணி முடிந்தது')):t('No information shared with ASHA.','ஆஷாவுடன் தகவல் பகிரப்படவில்லை.'))+'</p>'}</div>`
 return panel(t('Visit summary','வருகைச் சுருக்கம்'),body,meta(v),t('Simulation only','மாதிரி மட்டும்'),btn('visits',t('My visits','என் வருகைகள்'),'time')+(!v.stage?btn('doctor',t('Open doctor queue','மருத்துவர் வரிசை'),'doc','primary'):v.stage===1?btn('asha',t('Open ASHA tasks','ஆஷா பணிகள்'),'bag','primary'):homeBtn())+btn('print',t('Print summary','அச்சிடவும்'),'print'))
}
function consult(){
 const v=visit()
 return panel(t('Simulated consultation','மாதிரி ஆலோசனை'),summary(v)+`<div class="call"><video playsinline muted autoplay hidden></video><div id="camLabel">${icon('video')}${t('Local camera preview only','உள்ளூர் கேமரா மட்டும்')}</div><div class="row">${btn('camera',t('Test camera','கேமரா சோதனை'),'video')}<span id="clock"></span></div></div>
 <h3>${t('Choose a demo follow-up','மாதிரி அடுத்த நடவடிக்கை')}</h3>
 ${tasks.map((p,i)=>`<label><input type="radio" name="task" value="${i}" ${v.task===i?'checked':''}>${tr(p)}</label>`).join('')}<p>${v.share?t('Finishing creates a task in the ASHA view.','முடித்த பின் ஆஷா பணி உருவாகும்.'):t('The patient declined ASHA sharing. The note stays in My visits.','ஆஷா பகிர்வுக்கு ஒப்புதல் இல்லை. குறிப்பு என் வருகைகளில் மட்டும் இருக்கும்.')}</p>`,
 t('Role-play the doctor. No video is transmitted and no prescription is issued.','மருத்துவர் போல் செயல்படவும். வீடியோ பகிரப்படாது. மருந்துச் சீட்டு வழங்கப்படாது.'),meta(v),btn('doctor',t('Back to queue','வரிசை'))+btn('finish',t('Finish consultation','முடிக்கவும்'),'check','primary'))
}
function clock(){
 clearInterval(timer)
 const start=Date.now()
 const update=()=>{const s=Math.floor((Date.now()-start)/1000);$('#clock').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
 update();timer=setInterval(update,1000)
}
async function camera(){
 const el=$('video'),button=$('[data-a="camera"]')
 if(stream){stopCamera();el.hidden=true;$('#camLabel').hidden=false;button.textContent=t('Test camera','கேமரா சோதனை');return}
 button.disabled=true
 try{
   const media=await navigator.mediaDevices.getUserMedia({audio:false,video:true})
   if(!el.isConnected||modal.open||document.hidden){media.getTracks().forEach(x=>x.stop());return}
   stream=media;el.srcObject=stream;el.hidden=false;$('#camLabel').hidden=true;button.textContent=t('Stop camera','நிறுத்து')
 }catch{notify(t('Camera unavailable. You can continue without video.','கேமரா கிடைக்கவில்லை. தொடரலாம்.'))}
 finally{button.disabled=false}
}
function show(act){
 stopAudio()
 if(stream)camera()
 const data={
 sos:[t('Emergency help','அவசர உதவி'),t('In India, call 112 now for a real emergency. Ask someone nearby for help. Do not wait here. This demo cannot call or alert anyone.','இந்தியாவில் அவசர நிலை என்றால் உடனே 112 ஐ அழைக்கவும். அருகில் இருப்பவரிடம் உதவி கேட்கவும். இங்கே காத்திருக்க வேண்டாம். இந்தச் செயலி யாரையும் அழைக்காது.')],
 how:[t('How it works','செயல்முறை'),t('1. Choose a fictional patient and consent to the demo.<br><br>2. Speak, type or tap symptoms. Check the summary and join the demo queue.<br><br>3. Switch to Doctor in this tab, review the visit and choose a follow-up.<br><br>4. If sharing was enabled, open ASHA worker and complete the task.','1. மாதிரி நோயாளியைத் தேர்ந்தெடுத்து ஒப்புதல் அளிக்கவும்.<br><br>2. அறிகுறிகளைப் பதிவு செய்து சுருக்கத்தைச் சரிபார்க்கவும்.<br><br>3. மருத்துவர் பகுதியில் அடுத்த நடவடிக்கையைத் தேர்வு செய்யவும்.<br><br>4. ஒப்புதல் இருந்தால் ஆஷா பகுதியில் பணியை முடிக்கவும்.'),btn('start',t('Start or resume','தொடங்கவும்'),'video','primary')],
 about:[t('About Nalam','நலம் பற்றி'),t('A portfolio demo for rural India. No real patients, medical advice, prescriptions, biometric scans or government connections. All roles share this tab. Use fictional details only.<br><br>A small local text classifier suggests labels and can make mistakes. It cannot assess emergencies. Browser voice services may process audio or text online. Camera preview stays on this device. Clear this tab’s demo records below.','இது ஒரு மாதிரி செயலி. மருத்துவ ஆலோசனை, மருந்துச் சீட்டு, உண்மை கைரேகைப் பதிவு அல்லது அரசு இணைப்பு இல்லை. கற்பனைத் தகவல் மட்டும் பயன்படுத்தவும்.<br><br>உள்ளூர் AI தவறு செய்யலாம். இது அவசர நிலையை மதிப்பிடாது. உலாவி குரல் சேவை ஒலியை அல்லது உரையை இணையத்தில் செயலாக்கலாம். கேமரா காட்சி இந்தக் கருவியில் மட்டுமே இருக்கும்.'),btn('reset',t('Clear demo data','தகவல்களை அழிக்கவும்'),'','light red')],
 reset:[t('Clear this demo?','அழிக்கவா?'),t('This removes all visits, tasks and unfinished intake in this tab.','இந்தத் தாவலின் எல்லா வருகைகள், பணிகள் மற்றும் பதிவுகளையும் அழிக்கும்.'),btn('clear',t('Clear all','அனைத்தையும் அழி'),'','primary')],
 speak:[t('Voice input','குரல் பதிவு'),t('Use a fictional example. Your browser may send audio to its speech service. Check the transcript before continuing.','கற்பனைத் தகவல் மட்டும் பேசவும். உலாவி ஒலியை இணைய சேவைக்கு அனுப்பலாம். உரையைச் சரிபார்க்கவும்.'),btn('record',t('Start speaking','பேசவும்'),'mic','primary')],
 gate:[t('Is this an emergency?','இது அவசர நிலையா?'),t('This demo cannot assess urgent symptoms or send help. Continue only for a fictional practice visit.','இது அவசர நிலையை மதிப்பிடவோ உதவி அனுப்பவோ முடியாது. மாதிரிப் பயிற்சிக்கு மட்டும் தொடரவும்.'),btn('sos',t('Yes or unsure','ஆம் அல்லது தெரியவில்லை'),'sos','light red')+btn('begin',t('No, try demo','இல்லை, தொடரவும்'),'','primary')]
 }
 const [title,desc,actions]=data[act]
 modal.innerHTML=`<div class="topline"><span class="eyebrow">Nalam</span>${btn('close','','x','light','aria-label="'+t('Close','மூடவும்')+'"')}</div><h2 id="modalTitle" class="${act==='sos'?'red':''}">${title}</h2><p>${desc}</p><div class="row">${actions||btn('close',t('Close','மூடவும்'))}</div><div id="dialogMsg" role="status"></div>`
 if(!modal.open)modal.showModal()
}
function read(){
 if(activeSpeech){stopAudio();return}
 if(rec)stopAudio()
 const synth=window.speechSynthesis
 const error=()=>notify(t('Audio unavailable. Read the on-screen text.','ஒலி கிடைக்கவில்லை. திரையில் படிக்கவும்.'))
 if(!synth||!window.SpeechSynthesisUtterance)return error()
 const extras=page==='intake'?Array.from(document.querySelectorAll('main .choice, main label, main dt, main dd')).map(el=>el.innerText).join('. '):''
 const msg=new SpeechSynthesisUtterance($('h1').innerText+'. '+$('.spoken').innerText+'. '+extras)
 msg.lang=t('en-IN','ta-IN');msg.rate=.9
 msg.onerror=()=>{if(activeSpeech===msg){activeSpeech=null;error()}}
 msg.onend=()=>{activeSpeech=null}
 activeSpeech=msg;synth.speak(msg)
}
function record(){
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 const error=()=>notify(t('Voice unavailable. Try typing or select symptoms.','குரல் சேவை இல்லை. தட்டச்சு செய்யவும் அல்லது தேர்ந்தெடுக்கவும்.'))
 if(!Speech)return error()
 const r=rec=new Speech(),button=$('[data-a="speak"]')
 r.lang=t('en-IN','ta-IN');r.interimResults=false
 button.textContent=t('Listening… Stop','கேட்கிறேன்… நிறுத்தவும்')
 r.onresult=e=>{if(rec===r){
   const el=$('#notes')
   el.value=(el.value+' '+e.results[0][0].transcript).trim().slice(0,450)
   el.dispatchEvent(new Event('input',{bubbles:true}))
 }}
 r.onerror=()=>{if(rec===r)error()}
 r.onend=()=>{if(rec===r)rec=null;button.innerHTML=icon('mic')+t('Speak','பேசவும்')}
 try{r.start()}catch{r.onend();error()}
}
document.addEventListener('input',e=>{
 const el=e.target,d=state.draft
 if(el.id==='notes'){
  const before=predict(d.text),after=predict(el.value)
  d.recheck=d.tags.filter(i=>!after.includes(i)&&(before.includes(i)||d.recheck?.includes(i)))
  d.text=el.value;d.reviewed=false;showSuggestions()
 }
 else if(el.dataset.key){d[el.dataset.key]=el.checked;if(el.dataset.key==='vitals')render()}
 else if(el.name==='task')visit().task=Number(el.value)
 save()
})
function fresh(){return {step:0,patient:null,consent:false,share:false,scan:false,tags:[],text:'',duration:null,vitals:false}}
function add(d,stage){
 const id=(state.visits[0]?.id||0)+1
 state.visits.unshift({...d,id,time:Date.now(),stage})
 save();return id
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]')
 if(!b)return
 const [a,num]=b.dataset.a.split(':'),i=Number(num),d=state.draft
 if(modal.open)modal.close()
 if(a==='speak'&&rec){rec.stop();return}
 if(a==='listen')return read()
 if(['about','how','sos','reset','speak'].includes(a))return show(a)
 if(['home','asha','doctor','visits','consult','detail'].includes(a))return go(a,i)
 if(a==='en'||a==='ta'){state.lang=Number(a==='ta');return go(page,selected)}
 switch(a){
 case 'close':return
 case 'record':return record()
 case 'camera':return camera()
 case 'print':return window.print()
 case 'clear':state.draft=null;state.visits=[];return go('home')
 case 'start':return show('gate')
 case 'begin':state.draft??=fresh();return go('intake')
 case 'discard':state.draft=null;return go('home')
 case 'patient':d.patient=i;d.scan=false;break
 case 'scan':d.patient??=0;d.scan=true;break
 case 'tag':
   d.tags=d.tags.includes(i)?d.tags.filter(x=>x!==i):[...d.tags,i]
   d.recheck=d.recheck?.filter(x=>x!==i);d.reviewed=false;break
 case 'remove-conflicts':{
   const conflicts=checkSelections(d,analyze(d.text))
   d.tags=d.tags.filter(i=>!conflicts.includes(i));d.recheck=[];d.reviewed=false;break
 }
 case 'example':d.text=t('I have a fever and my head hurts.','எனக்கு காய்ச்சல் மற்றும் தலைவலி.');d.tags=[];d.recheck=[];d.reviewed=false;break
 case 'duration':d.duration=i;break
 case 'back':d.confirmed=false;d.step--;return go('intake')
 case 'next':
   if(rec)return notify(t('Finish speaking first.','முதலில் பேசி முடிக்கவும்.'))
   if(!d.step&&(d.patient===null||!d.consent))return notify(t('Choose a demo patient and accept the first checkbox.','நோயாளியைத் தேர்வு செய்து முதல் பெட்டியில் ஒப்புதல் அளிக்கவும்.'))
   if(d.step===1&&!d.tags.length&&!d.text.trim())return notify(t('Add a symptom to continue.','ஒரு அறிகுறியைச் சேர்க்கவும்.'))
   if(d.step===1&&!d.reviewed&&checkSelections(d,analyze(d.text)).length){
    $('[data-key="reviewed"]').focus()
    return notify(t('Check the highlighted choices first.','முதலில் குறிக்கப்பட்ட தேர்வுகளைச் சரிபார்க்கவும்.'))
   }
   if(d.step===2&&d.duration===null)return notify(t('Choose a duration.','கால அளவைத் தேர்ந்தெடுக்கவும்.'))
   d.step++;return go('intake')
 case 'submit':
   if(!d.confirmed)return notify(t('Check the summary and tick the box.','சுருக்கத்தைச் சரிபார்த்து ஒப்புதல் அளிக்கவும்.'))
   state.draft=null;return go('detail',add(d,0))
 case 'sample':add({...fresh(),patient:0,consent:true,share:true,tags:[0,2],duration:1,confirmed:true,task:0},page==='asha'?1:0);break
 case 'finish':{
   const v=visit()
   if(v.task==null)return notify(t('Choose a follow-up.','அடுத்த நடவடிக்கையைத் தேர்ந்தெடுக்கவும்.'))
   v.stage=v.share?1:2;return go('detail',selected)}
 case 'done':state.visits.find(v=>v.id===i).stage=2;break
 default:return
 }
 stopAudio();render()
})
window.addEventListener('online',network);window.addEventListener('offline',network)
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(stream)camera();stopAudio()}})
window.addEventListener('pagehide',stop)
render()
if('serviceWorker' in navigator && location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{})

