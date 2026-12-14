'use strict'
const shared=document.documentElement.dataset.shared==='true'
let offset=0,connected=false,revisionWanted=0,fetching=false,retry
const clock=()=>Date.now()+offset
function statusLabel(){return shared?(connected?'Live updates':'Reconnecting…'):'Browser storage'}
function connection(ok){
  connected=ok
  const badge=$('#sync')
  if(badge){badge.textContent=statusLabel();badge.classList.toggle('online',ok)}
}
async function request(payload){
  if(s?.live)return memberCall(payload?'change':'state',payload?{...payload,owner:u}:undefined)
  const res=await fetch(payload?'/change':'/state',payload?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}:{cache:'no-store'})
  const data=await res.json()
  if(!res.ok)throw Error(data.error||'Please refresh and retry.')
  offset=data.now-Date.now()
  return data
}
function receive(next){
  const earlier=s
  if(shared&&earlier.revision>=next.revision)return
  s=next;setNames(s)
  if(earlier.generation!==s.generation){
    u=0;sessionStorage.setItem(key+'user','0');dlg.close();go('market')
    return message('The shared schedule was reset.')
  }
  const before=new Map(earlier.sessions.map(b=>[b.id,b]))
  const changed=s.sessions.find(b=>(b.user===u||b.mentor===u)&&JSON.stringify(before.get(b.id))!==JSON.stringify(b))
  const notice=changed?offer(s,changed.offer).title+' · '+changed.status+' · '+dt(changed.start):''
  const dialogOpen=dlg.open
  const booking=$('#booking'),moving=$('#move')
  const target=booking?+booking.dataset.offer:moving?s.sessions.find(b=>b.id===moving.dataset.booking)?.offer:null
  const affected=target!=null&&(
    changed||JSON.stringify(offer(earlier,target))!==JSON.stringify(offer(s,target))||
    JSON.stringify(available(earlier,offer(earlier,target),clock()))!==JSON.stringify(available(s,offer(s,target),clock())))
  const stale=changed&&dlg.querySelector('[data-do="confirmCancel"],#reviewForm')
  const reset=dlg.querySelector('[data-do="confirmReset"]')
  const mentor=dlg.dataset.profile
  const focus=document.activeElement?.id
  const keepDetails=$('.account details')?.open
  const cursor=focus==='q'?$('#q').selectionStart:null
  if(dialogOpen&&(stale||reset))dlg.close()
  if(['lab','stream','tutor'].includes(page)){
    const wallet=$('.wallet')
    wallet.innerHTML=icon('Coins')+balance(s,u)+' <span>credits</span>'
    wallet.setAttribute('aria-label','Credit balance, '+credits(balance(s,u)))
    if(notice&&!dlg.open)message(notice)
    return
  }
  refresh(dlg.open?'':notice||'Schedule updated.')
  if(keepDetails&&$('.account details'))$('.account details').open=true
  if(dialogOpen&&affected){
    if(booking&&available(s,offer(s,target),clock()).length)book(offer(s,target))
    else if(moving&&s.sessions.some(b=>b.id===moving.dataset.booking&&b.status==='Booked'))move(s.sessions.find(b=>b.id===moving.dataset.booking))
    else dlg.close()
    message('Availability changed. Check the latest times before confirming.',true)
  }else if(dialogOpen&&mentor)profile(+mentor)
  if(dialogOpen&&dlg.open&&dlg.dataset.manage)manageTimes(offer(s,+dlg.dataset.manage))
  if(focus==='q'&&$('#q')){$('#q').focus({preventScroll:true});$('#q').setSelectionRange(cursor,cursor)}
}
async function sync(){
  if(!shared||fetching||saving||revisionWanted<=s.revision)return
  fetching=true
  try{
    const data=await request()
    if(!saving){receive(data.state);connection(true)}
  }catch{
    connection(false)
    clearTimeout(retry)
    retry=setTimeout(sync,3000)
  }finally{
    fetching=false
    if(connected&&!saving&&revisionWanted>s.revision)queueMicrotask(sync)
  }
}
function subscribe(){
  if(s.live)return pollMembers()
  let stream
  function connect(){
    stream=new EventSource('/events')
  stream.onmessage=e=>{connection(true);revisionWanted=Number(e.data);sync()}
    stream.onerror=()=>connection(false)
  }
  connect()
  addEventListener('pagehide',()=>stream.close())
  addEventListener('pageshow',e=>{if(e.persisted)connect()})
}
function upcoming(){
  const next=s.sessions.filter(b=>b.status==='Booked'&&(b.mentor===u||b.user===u)&&b.start+b.duration*60000>clock()).sort((a,b)=>a.start-b.start)[0]
  if(!next)return ''
  const teach=next.mentor===u
  return btn('<span>'+ (teach?'Teaching':'Learning')+' · '+esc(offer(s,next.offer).title)+' · '+dt(next.start)+'</span>'+icon('ArrowRight',14),'nav',teach?'mentor':'sessions','soon')
}
function profile(i){
  const done=s.sessions.filter(b=>b.mentor===i&&b.status==='Completed')
  const votes=s.reviews?s.reviews.filter(b=>b.mentor===i):done.filter(b=>b.stars)
  const score=votes.length?(votes.reduce((sum,b)=>sum+b.stars,0)/votes.length).toFixed(1)+' ★ from '+votes.length+' ratings':'No ratings yet'
  modal('<div class="eyebrow">MENTOR PROFILE</div><h2>'+avatar(i)+' '+people[i]+'</h2>'+(s.live?'<p>'+esc(s.users[i].bio||'')+'</p>':'')+'<p>'+(s.counts?.[i]??done.length)+' completed · '+score+'</p>'+s.offers.filter(o=>!o.archived&&o.mentor===i).map(o=>{
    const slots=available(s,o,clock())
    return '<div class="profileRow"><strong>'+esc(o.title)+'</strong><p>'+o.level+' · '+o.duration+' min · '+credits(o.cost)+'</p>'+(i===u?btn('Add availability','extend',o.id,'ghost'):slots.length?btn('Choose time · '+dt(slots[0]),'book',o.id,'primary'):'Fully Booked')+'</div>'
  }).join(''))
  dlg.insertAdjacentHTML('beforeend',reviewList(votes))
  dlg.dataset.profile=String(i)
}
function extend(o){
  modal('<h2>Add availability</h2><p>'+esc(o.title)+' · '+o.duration+' min</p><form id="extend" data-offer="'+o.id+'"><fieldset><legend>Next 7 days · '+esc(tz)+'</legend><div id="slots">'+newSlot()+'</div>'+btn('+ Add time slot','add','','link')+'</fieldset><button class="primary">Save availability</button></form>')
}
function move(b){
  const o=offer(s,b.offer),now=clock()
  const slots=o.slots.filter(t=>t>now&&t!==b.start&&!reason(Skills.withoutBooking(s,b),u,o,t,now))
  modal('<h2>Reschedule</h2><p>'+esc(o.title)+' · '+dt(b.start)+'</p><p>Keep the same booking ID and credits. Changes close two hours before the current session. Refunds follow the new time.</p>'+
    (slots.length?'<form id="move" data-booking="'+b.id+'" data-previous="'+b.start+'"><fieldset><legend>Choose another time · '+esc(tz)+'</legend>'+slots.map(t=>'<label class="slot"><input required name="start" type="radio" value="'+t+'">'+dt(t)+'</label>').join('')+'</fieldset><button class="primary">Confirm new time</button></form>':empty('No alternative times fit your schedule. Your original booking is unchanged.')))
}

// Teaching outcomes for the original fictional catalogue. User offers supply their own.
const outcomes=[
  'Write a Python function that turns a list of scores into a class average.',
  'Build a reusable button with hover and pressed variants in Figma.',
  'Switch between three open chords while keeping a steady beat.',
  'Order food and ask for directions in a short Spanish conversation.',
  'Compare queues and stacks by tracing a sequence of operations.',
  'Frame a street scene using leading lines and natural light.',
  'Find the slope of a curve and explain what the derivative measures.',
  'Play a ii–V–I progression with seventh chords in two keys.',
  'Turn a rough sketch into a layered illustration with clean shadows.',
  'Introduce yourself and ask follow-up questions in French.',
  'Draft an opening scene with a clear character goal and conflict.',
  'Read a velocity graph and calculate distance travelled.',
  'Build a reusable React component and pass it data through props.',
  'Use spacing, scale and weight to create a readable type hierarchy.',
  'Shape an original verse and chorus around a short melodic hook.',
  'Deliver a one-minute introduction with a strong opening and close.'
]
const goalFor=o=>o.goal||outcomes[o.id]||''
const timeLabel=t=>new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})
function manageTimes(o){
  const future=o.slots.filter(t=>t>clock())
  modal('<div class="eyebrow">Mentor desk</div><h2>'+esc(o.title)+'</h2><p>Remove an unused time without affecting booked learners. Times are shown in '+esc(tz)+'.</p>'+
    (future.map(t=>{
      const held=s.sessions.some(b=>b.offer===o.id&&b.start===t&&b.status!=='Cancelled')
      return '<div class="rank">'+dt(t)+(held?'<b>Booked</b>':btn('Remove','withdraw',o.id,'ghost','data-start="'+t+'" aria-label="Remove '+dt(t)+'"'))+'</div>'
    }).join('')||'<p>No future slots.</p>')+btn('+ Add availability','extend',o.id,'primary'))
  dlg.dataset.manage=String(o.id)
}
function quoteBooking(){
  const field=$('#booking input:checked'),out=$('#quote')
  if(!field||!out){if(out)out.hidden=true;return}
  const start=+field.value,o=offer(s,+$('#booking').dataset.offer),now=clock()
  const text='Ends '+(dateKey(start)===dateKey(start+o.duration*60000)?timeLabel(start+o.duration*60000):dt(start+o.duration*60000))+' · '+credits(balance(s,u)-o.cost)+' left after booking. '+
    (start-now>=2*hour?'Full refund through '+dt(start-2*hour)+'.':'Late cancellation would return '+credits(Math.floor(o.cost/2))+'.')
  if(out.textContent!==text)out.textContent=text
  out.hidden=false
}
function activityBanner(teach,all){
  const finished=all.filter(b=>b.status==='Completed')
  const bookings=all.filter(b=>b.status==='Booked')
  const sum=list=>list.reduce((n,b)=>n+b.cost,0)
  const metrics=teach?
    [['Booked',bookings.length],['Taught',finished.length],['Credits earned',sum(finished)]]:
    [['Booked',bookings.length+' / 3'],['Completed',finished.length],['Credits held',sum(bookings)]]
  return '<section class="journey '+(teach?'teaching':'learning')+'"><div class="eyebrow">'+people[u]+' · '+(teach?'Teaching':'Learning')+'</div><div class="stats">'+metrics.map(([label,n])=>'<div><strong>'+n+'</strong><span>'+label+'</span></div>').join('')+'</div>'+pixelBadge(teach?'mentor':'sessions')+'</section>'
}
function pixelBadge(kind){
  const goods={
    wallet:['    dddddd    ','  ddyyyyyydd  ',' dywwyyyyyyyd ','dywyyyyyyyyyyd','dyyyywwwwyyyod','dyyywwyywyyyod','dyyywwyyyyyyod','dyyywwyywyyyod','dyyyywwwwyyyod','doyyyyyyyyyood',' doyyyyyyyood ','  ddoooooodd  ','    dddddd    '],
    sessions:['  dd      dd  ',' dwadd  ddawd ','dwwwwaddawwwwd','dwaaaawwaaaawd','dwwwwwawwwwwwd','dwaaawawwaaawd','dwwwwwawwwwwwd','dwaaaawwaaaawd','dwwwwwawwwwwwd','dbbbbaaaabbbbd',' dbbbbaabbbbd ','  ddddbbdddd  ','      dd      '],
    mentor:['      dd      ','    ddvvdd    ','  ddvvwwvvdd  ','ddvvwwwwwwvvdd','dbbvvvvvvvvbbd',' ddbaavvaabdd ','  ydbaaaabd   ','  ydbbbbbbd   ','  ydbbvvbbd   ',' yyyddbbdd    ',' yyy  dd      ']
  }
  const ink={d:'#121a41',w:'#fffde1',v:'#bfacff',y:'#ffdc73',o:'#e88948',a:'#87d6f8',b:'#5276ca'}
  let pixels=''
  goods[kind].forEach((row,y)=>[...row].forEach((k,x)=>{if(ink[k])pixels+='<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+ink[k]+'"/>'}))
  return '<div class="emblem" aria-hidden="true"><svg viewBox="0 0 14 13" shape-rendering="crispEdges">'+pixels+'</svg></div>'
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const reveal='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(isIntersecting){
    reveal.unobserve(target)
    if(!reduced.matches&&localStorage.motion!=='off')target.animate([{transform:'translateY(12px)'},{transform:'translateY(0)'}],{duration:320,easing:'ease-out'})
  }
}):null
function revealBelowFold(){
  if(!reveal)return
  reveal.disconnect()
  if(!reduced.matches)for(const el of main.querySelectorAll('.card,.item')){
    if(el.getBoundingClientRect().top>=innerHeight)reveal.observe(el)
  }
}

function setNames(state){
 if(state.live)people.splice(0,people.length,...state.names)
}
async function memberCall(path,body,headers={}){
 const res=await fetch('/members/'+path,{cache:'no-store',headers:{...headers,...(body?{'Content-Type':'application/json'}:{})},...(body?{method:'POST',body:JSON.stringify(body)}:{})})
 if(res.status===304)return null
 const data=await res.json()
 if(!res.ok){
  const err=Error(data.error||'Could not connect to the member exchange.')
  err.status=res.status;throw err
 }
 if(data.now)offset=data.now-Date.now()
 return data
}
let privateStudy=null,studyVersion=0,dirty=false,writing=null,studyTimer
async function startExchange(){
 const response=await memberCall('bootstrap')
 if(!response.state)return (await request()).state
 const saved=await memberCall('study')
 if(saved.owner!==response.state.owner)throw Error('Account changed. Reload this page.')
 privateStudy=saved.value;studyVersion=saved.version
 return response.state
}
function studyStatus(label){
 const el=$('#studyStatus')
 if(el)el.textContent=label
}
function queueStudy(){
 privateStudy=study;dirty=true
 studyStatus('Saving…')
 clearTimeout(studyTimer);studyTimer=setTimeout(()=>commitStudy().catch(e=>message(e.message,true)),350)
}
async function commitStudy(){
 if(writing)await writing
 if(!dirty)return
 dirty=false
 writing=memberCall('study',{owner:u,version:studyVersion,value:privateStudy}).then(r=>{
  studyVersion=r.version;studyStatus(dirty?'Saving…':'Study work saved')
 }).catch(err=>{dirty=true;studyStatus('Unsaved changes');throw err}).finally(()=>{writing=null})
 await writing
 if(dirty)return commitStudy()
}
addEventListener('beforeunload',e=>{if(dirty||writing){e.preventDefault();e.returnValue=true}})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)commitStudy().catch(()=>{})})
async function leaveMember(){
 if(!shared){Accounts.signOut();go('account');return}
 try{
  if(page==='stream')releasePlayer()
  await commitStudy()
  await memberCall('logout',{})
  localStorage.setItem('ss.auth.event',String(Date.now()))
  history.replaceState(null,'','#account');location.reload()
 }catch(e){message(e.message,true)}
}
addEventListener('storage',e=>{if(shared&&e.key==='ss.auth.event')location.reload()})
function pollMembers(){
 let pending=false
 async function poll(){
  if(document.hidden||saving||pending)return
  pending=true
  try{
   const result=await memberCall('state',undefined,{'If-None-Match':'"'+u+'-'+s.revision+'"'})
   connection(true)
   if(result&&result.state.owner!==u)return location.reload()
   if(result&&!saving)receive(result.state)
  }catch(e){connection(false);if(e.status===401)location.reload()}
  finally{pending=false}
 }
 connection(true);setInterval(poll,4000);addEventListener('focus',poll)
}

