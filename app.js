'use strict'
const {seed,transact,offer,ledger,balance,active,refund,available,rating,reason,people,cats,levels,hour,week}=Skills
const currentAccount=()=>shared?s?.me||null:Accounts.current()
const createAccount=(username,password,portrait)=>shared?memberCall('register',{username,password,portrait}):Accounts.create(username,password,portrait)
const signIn=(username,password,portrait)=>shared?memberCall('login',{username,password,portrait}):Accounts.signIn(username,password,portrait)
const $=sel=>document.querySelector(sel), main=$('main'), dlg=$('dialog')
const key='skillswap.v1'
let s, u=0, page='market', mode='All', filter={}, timer, calendar=false, day='', view='All', tutorHistory=[], tutorBusy=false
const esc=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const icon=(name,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`
const btn=(label,act,id='',cls='',attrs='')=>`<button type="button" class="${cls}" data-do="${act}" data-id="${id}" ${attrs}>${label}</button>`
const opts=(values,selected)=>values.map(v=>`<option ${v===selected?'selected':''}>${v}</option>`).join('')
const dt=t=>new Date(t).toLocaleString('en-GB',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
const inputDate=t=>new Date(t-new Date(t).getTimezoneOffset()*60000).toISOString().slice(0,16)
const dateKey=t=>inputDate(t).slice(0,10)
const tz=Intl.DateTimeFormat().resolvedOptions().timeZone
const credits=n=>n+' credit'+(Math.abs(n)===1?'':'s')
const initial=i=>people[i].split(' ').map(x=>x[0]).join('')
const avatar=i=>`<i class="avatar c${i%6}">${initial(i)}</i>`
const own=()=>s.sessions.filter(b=>b.user===u)
const teaching=()=>s.sessions.filter(b=>b.mentor===u)
const saved=id=>s.saved.includes(u+'-'+id)
const categoryIcon=['CodeXml','PenTool','Guitar','Languages','Atom','Camera']
const empty=msg=>`<div class="empty">${icon('Orbit',34)}<p>${msg}</p></div>`
function message(msg,error=false){
  clearTimeout(timer)
  const el=dlg.open?$('#error'):$('aside')
  el.hidden=false;el.textContent=msg;el.className=error?'error':''
  if(dlg.open)el.scrollIntoView({block:'nearest'})
  if(el===$('aside'))timer=setTimeout(()=>el.hidden=true,5000)
}
function modal(html){
  delete dlg.dataset.manage
  delete dlg.dataset.profile
  $('aside').hidden=true
  dlg.innerHTML=btn(icon('X'),'close','','close','aria-label="Close"')+html+'<div id="error" role="alert" hidden></div>'
  if(!dlg.open)dlg.showModal()
  dlg.scrollTop=0
  dlg.setAttribute('aria-label',dlg.querySelector('h2')?.textContent||'SkillSwap')
}
function read(){
  const raw=localStorage.getItem(key)
  if(!raw){localStorage.setItem(key,JSON.stringify(seed()))}
  const data=JSON.parse(localStorage.getItem(key))
  if(!data?.entries||!data?.sessions||!data?.offers)throw Error('Could not read saved demo. Check browser storage.')
  return Skills.labelExamples(data)
}
let saving=false,ledgerMode='All'
async function update(action,data,after){
  if(saving)return
  saving=true
  const who=u, generation=s.generation
  const commit=()=>{
    if(who!==u)throw Error('Member changed. Try again.')
    const copy=read()
    if(generation!==copy.generation)throw Error('The demo was reset. Refresh to load the new schedule.')
    const result=transact(copy,u,action,data)
    localStorage.setItem(key,JSON.stringify(copy))
    s=copy
    dlg.close();after(result)
  }
  try{
    if(shared){
      const response=await request({u:who,action,data,generation:generation||0,revision:s.revision})
      s=response.state;setNames(s)
      dlg.close()
      if(u===who)after(response.result)
      else refresh()
    }else if(navigator.locks)await navigator.locks.request(key,commit);else commit()}
  catch(e){message(e.message,true)}
  finally{saving=false;sync()}
}
function go(next,reset=true){
  if(page==="stream")releasePlayer()
  page=next
  document.body.dataset.page=page
  $('aside').hidden=true
  if(reset&&!reduced.matches&&localStorage.motion!=='off'&&main.animate)main.animate([{opacity:.5,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'})
  if(reset){
    if(location.hash!=='#'+page&&location.protocol!=='file:')history.replaceState(null,'','#'+page)
    ledgerMode='All'
  }
  if(reset){mode='All';filter={};calendar=false;day='';view='All'}
  const links=[['market','Compass','Marketplace'],['sessions','CalendarDays','My Sessions'],['mentor','GraduationCap','Mentor Desk'],['wallet','Coins','Wallet']]
  $('header').innerHTML=`<div class="bar">
    ${btn('<img width="36" alt="" src="assets/mark.svg">SkillSwap','nav','home','brand')}
    <nav>${links.map(([v,i,label])=>btn(icon(i)+label,'nav',v,v===page?'on':'',v===page?'aria-current="page"':'')).join('')}</nav>
    <div class="tools">
    ${btn(icon('BookOpen')+'<span>Tutor</span>','nav','tutor','square tutorLink','aria-label="AI Tutor" title="AI Tutor"')}
    ${btn((currentAccount()?portrait(currentAccount().portrait):icon('Users'))+'<span>'+(currentAccount()?esc(currentAccount().username):'Sign in')+'</span>','nav','account','square accountLink','aria-label="'+(currentAccount()?esc(currentAccount().username):'Sign in')+' · Account" title="Account dashboard"')}
    ${btn(icon('Coins')+balance(s,u)+' <span>'+(balance(s,u)===1?'credit':'credits')+'</span>','nav','wallet','wallet','aria-label="Credit balance, '+credits(balance(s,u))+'" title="Credit wallet"')}
    ${btn(icon(document.body.classList.contains('light')?'Moon':'Sun'),'theme','','square','aria-label="Change colour theme" title="Change colour theme"')}
    ${s.live?btn(avatar(u)+people[u],"nav","account","member liveMember"):`<label class="member">${avatar(u)}<span>${people[u]}</span>${icon('ChevronDown',15)}<select id="member" aria-label="Switch demo member">${opts(people,people[u])}</select></label>`}</div></div>`
  $('footer').innerHTML=`<span>SkillSwap · Roll no. 2601010037 · ${esc(tz)}</span><div>${btn('How it works','help')}${s.live?btn('Sign out','signout'):btn('Reset demo','reset')}</div>`
  ;({home,dashboard,lab,stream,market,sessions:()=>sessions(false),mentor:()=>sessions(true),wallet,account,tutor})[page]()
  decorate();if(reset)window.scrollTo({top:0,behavior:'instant'})
}
let marketDay
function market(){
  marketDay=dateKey(clock())
  main.innerHTML=`<section class="hero" id="marketScene">
    <div class="intro"><div class="eyebrow"><b>✦</b> PEER LEARNING  /  ROLL NO. 2601010037</div>
    <h1>Learn a skill. <em>Share yours.</em></h1>
    <p>Book a session with time credits. Earn them back by teaching.</p>
    <div class="row">${btn(icon('Plus')+'Offer a skill','create','','primary')}${btn(icon('Trophy')+'Top mentors','leaders','','ghost')}</div></div>
    </section>
    <div class="sectionhead"><h2>Skill marketplace <small id="total"></small></h2>
    <div class="tabs">${['All','For you','Saved'].map(v=>btn((v==='Saved'?icon('Bookmark',15):v==='For you'?icon('Sparkles',15):'')+v,'mode',v,mode===v?'on':'')).join('')}</div></div>
    <div class="filters"><label class="search">${icon('Search')}<input id="q" type="search" aria-label="Search by skill or mentor" placeholder="Search skills or mentors" value="${esc(filter.q||'')}"></label>
    ${[['category','All categories',cats,'LayoutGrid'],['level','All levels',levels,'SlidersHorizontal'],['sort','Sort by',['Lowest cost','Highest cost','Top rated','Soonest'],'ArrowUpDown']].map(([k,label,items,i])=>`<label>${icon(i,16)}<select id="${k}" aria-label="${label}">${opts([label,...items],filter[k])}</select></label>`).join('')}</div>
    <div class="shortcuts"><label><input id="fits" type="checkbox" ${filter.fits?'checked':''}> Fits my schedule &amp; credits</label>
    <select id="when" aria-label="Filter by day">${['Any day',...Array.from({length:8},(_,i)=>{const d=new Date(clock());d.setDate(d.getDate()+i);return d})].map((d,i)=>i?'<option value="'+dateKey(d)+'" '+(dateKey(d)===filter.when?'selected':'')+'>'+d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})+'</option>':'<option value="">Any day</option>').join('')}</select>
    ${btn('Clear filters','clear','','link','id="clear"')}${upcoming()}<small id="sync" class="${connected?'online':''}">${statusLabel()}</small></div>
    <div id="results"></div>`
  sky($('.hero'));results()
}
function results(){
  const now=clock(), counts={}
  for(const b of own()){
    if(b.status==='Cancelled')continue
    const c=offer(s,b.offer).category
    counts[c]=(counts[c]||0)+1
  }
  const score=o=>counts[o.category]||0
  let list=s.offers.filter(o=>!o.archived&&(o.title+' '+people[o.mentor]).toLowerCase().includes((filter.q||'').trim().toLowerCase())&&
    (!filter.category||filter.category===o.category)&&(!filter.level||filter.level===o.level)&&
    ((!filter.fits&&!filter.when)||available(s,o,now).some(t=>(!filter.when||dateKey(t)===filter.when)&&(!filter.fits||!reason(s,u,o,t,now))))&&
    (mode!=='Saved'||saved(o.id))&&(mode!=='For you'||(u!==o.mentor&&available(s,o,now).length&&(!Object.keys(counts).length||score(o)))))
  const next=o=>matchingTimes(o,now)[0]||Infinity
  $('#clear').hidden=!Object.values(filter).some(Boolean)
  const sorters={'Lowest cost':(a,b)=>a.cost-b.cost,'Highest cost':(a,b)=>b.cost-a.cost,'Top rated':(a,b)=>rating(s,b)-rating(s,a),'Soonest':(a,b)=>next(a)-next(b)}
  if(sorters[filter.sort])list.sort(sorters[filter.sort]);else if(mode==='For you')list.sort((a,b)=>score(b)-score(a)||rating(s,b)-rating(s,a))
  $('#total').textContent=list.length
  $('#results').innerHTML=(mode==='For you'?'<p>'+(Object.keys(counts).length?'Based on categories you’ve booked.':'Top-rated open skills until you book a session.')+'</p>':'')+
    (s.live&&!s.offers.some(o=>!o.archived)?empty('No member offers yet. Publish the first skill to start the exchange.'+btn('Offer a skill','create','','primary')):list.length?'<div class="grid">'+list.map(o=>card(o,now)).join('')+'</div>':empty((mode==='Saved'?'Bookmark a skill or change your filters.':'No matching skills. Try a different search.')+btn('Show all skills','nav','market','ghost')))
  revealBelowFold()
}
function matchingTimes(o,now){
  return available(s,o,now).filter(t=>(!filter.when||dateKey(t)===filter.when)&&(!filter.fits||!reason(s,u,o,t,now)))
}
function card(o,now){
  const next=matchingTimes(o,now)[0]
  const count=available(s,o,now).length, r=rating(s,o), ci=cats.indexOf(o.category), mine=o.mentor===u
  return `<article class="card c${ci}"><div class="row"><i class="tile">${icon(categoryIcon[ci],26)}</i>
  <div class="category">${o.category}</div>${btn(icon('Bookmark',19),'save',o.id,'save','aria-label="Save '+esc(o.title)+'" aria-pressed="'+saved(o.id)+'"')}</div>
  <h3>${esc(o.title)}</h3><div class="row mentor">${btn(avatar(o.mentor)+people[o.mentor],'profile',o.mentor,'person','title="View mentor profile"')} ${btn(icon('Star',14)+' '+(r?r.toFixed(1):'New')+' ('+(s.reviews||s.sessions).filter(b=>b.offer===o.id&&b.stars).length+')','reviews',o.id,'rating','title="Reviews for '+esc(o.title)+'"')}</div>
  <div class="meta">${o.level} <b>·</b> ${icon('Clock',14)} ${o.duration} min <b>·</b> <span>${count?count+' open slot'+(count===1?'':'s'):'Fully Booked'}</span></div>
  <div class="nextTime">${icon('CalendarDays',15)} ${next?dt(next):'No open times'}</div>
  <div class="bottom">${icon('Coins')} ${o.cost} credit${o.cost===1?'':'s'}
  ${btn(!count?'Fully Booked':mine?'Your offer':'Book '+icon('ArrowRight',16),'book',o.id,'book',!count?'disabled':mine?'aria-disabled="true" title="You cannot book your own offer"':'')}</div>${mine&&page==='mentor'?btn('Manage times','manage',o.id,'ghost')+((s.live||o.id>=16)?btn('Remove offer','archive',o.id,'ghost'):''):''}</article>`
}
function book(o){
  if(o.mentor===u)return message('You cannot book your own offer.',true)
  const now=clock()
  if(!available(s,o,now).length){dlg.close();if(page==='market')results();return message('Slot unavailable. No future slots remain.',true)}
  modal(`<div class="eyebrow">BOOK A SESSION</div><h2>${esc(o.title)}</h2><p>${people[o.mentor]} · ${o.duration} min · ${o.cost} credit${o.cost===1?'':'s'}</p>
  ${goalFor(o)?'<p class="outcome">'+esc(goalFor(o))+'</p>':''}
  <form id="booking"  data-offer="${o.id}"><fieldset><legend>Choose a slot · ${esc(tz)}</legend>
  ${o.slots.filter(t=>t>now).map(t=>{const err=reason(s,u,o,t,now);return `<label class="slot"><input required type="radio" name="start" value="${t}" ${err?'disabled':''}><span>${dt(t)}${filter.when&&dateKey(t)===filter.when?' · Selected day':''}${err?'<small>'+err+'</small>':''}</span></label>`}).join('')}
  </fieldset><output hidden aria-live="polite" id="quote"></output><p>${credits(balance(s,u))} available · ${active(s,u).length}/3 active bookings</p><p>Cancel at least 2 hours before start for a full refund. Later refunds are half, rounded down.</p>
  <button class="primary" ${o.slots.some(t=>!reason(s,u,o,t,now))?'':'disabled'}>Confirm booking · ${o.cost} credit${o.cost===1?'':'s'}</button></form>`)
}
function newSlot(){
  const now=clock()
  return `<div class="row"><input type="datetime-local" name="slot" aria-label="Slot start" required min="${inputDate(now+60000)}" max="${inputDate(now+week)}">${btn(icon('X')+' Remove','remove','','','aria-label="Remove time slot"')}</div>`
}
function create(){
  modal(`<div class="eyebrow">MENTOR DESK</div><h2>Offer a skill</h2><p>Teaching as ${people[u]}</p><form id="new">
  <label>Skill title<input required name="title" maxlength="72" placeholder="e.g. Basics of animation"></label>
  <label>Learning outcome (optional)<input name="goal" maxlength="160" placeholder="What will the learner be able to do?"></label>
  <div class="pair">${[['Category',cats],['Level',levels],['Duration (min)',[30,60]],['Credits',[1,2,3,4,5]]].map(([l,vs])=>`<label>${l}<select name="${l.split(' ')[0]}">${opts(vs)}</select></label>`).join('')}</div>
  <fieldset><legend>Next 7 days · ${esc(tz)}</legend><div id="slots">${newSlot()}</div>${btn('+ Add time slot','add','','link')}</fieldset>
  <button class="primary">Publish offer</button></form>`)
}
function sessions(teach){
  const all=(teach?teaching():own()).sort((a,b)=>a.start-b.start)
  const list=all.filter(b=>calendar?(b.status==='Booked'&&b.start>clock()&&dateKey(b.start)===day):view==='All'||b.status===view)
  const today=new Date(clock())
  const days=Array.from({length:8},(_,i)=>{const d=new Date(today);d.setDate(d.getDate()+i);return d})
  main.innerHTML=`<div class="sectionhead"><h1>${teach?'Mentor desk':'My sessions'}</h1>
    <div class="row">${teach?btn(icon('Plus')+'Offer a skill','create','','primary'):''}${btn(icon(calendar?'List':'CalendarDays')+(calendar?'List':'Calendar'),'calendar','','ghost')}</div></div>
    ${activityBanner(teach,all)}
    <div class="timeline"><span>${tz} · Local time</span><small id="sync" class="${connected?'online':''}">${statusLabel()}</small></div>
    ${calendar?'<div class="days">'+days.map(d=>btn(d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric'})+'<small>'+all.filter(b=>b.status==='Booked'&&b.start>clock()&&dateKey(b.start)===dateKey(d)).length+' booked</small>','day',dateKey(d),dateKey(d)===day?'primary':'ghost')).join('')+'</div>':
    '<div class="tabs">'+['All','Booked','Completed','Cancelled'].map(v=>btn(v,'view',v,v===view?'on':'')).join('')+'</div>'}
    <section class="listing"><h2 class="srOnly">Session list</h2>${list.map(b=>sessionRow(b,teach)).join('')||empty('No sessions here yet.'+btn('Explore marketplace','nav','market','ghost'))}</section>
    ${teach?'<h2>My offers</h2><div class="grid">'+(s.offers.filter(o=>!o.archived&&o.mentor===u).map(o=>card(o,clock())).join('')||empty('Create your first offer above.'))+'</div>':''}`
  revealBelowFold()
}
function sessionRow(b,teach){
  const o=offer(s,b.offer), late=clock()>b.start
  let action=''
  if(b.status==='Booked')action=teach?btn(late?'Mark completed':'Complete after start','complete',b.id,'ghost',late?'':'aria-disabled="true"'):btn('Cancel session','cancel',b.id,'ghost')
  if(!teach&&b.status==='Booked'&&b.start-clock()>=2*hour)action=btn('Reschedule','move',b.id,'ghost')+action
  if(b.status==='Completed')action=b.stars?btn('★ '+b.stars+'/5 · Reviews','reviews',b.offer,'ghost'):teach?'Awaiting review':btn('Rate session','rate',b.id,'primary')
  return `<article class="item session ${b.status}"><div><small>${b.id} · ${b.status}</small><h3>${esc(o.title)}</h3><span>${teach?'Learner':'Mentor'} · ${people[teach?b.user:b.mentor]}</span></div><div>${dt(b.start)}<p>${o.duration} min · ${b.cost} credit${b.cost===1?'':'s'} ${b.status==='Cancelled'?' · '+b.refund+' refunded':''}</p></div><div>${action}${b.status==='Booked'&&b.start>clock()?btn(icon('CalendarPlus'),'ics',b.id,'','title="Download calendar event" aria-label="Download calendar event"'):''}</div></article>`
}
function wallet(){
  let running=10
  const entries=ledger(s,u).map(e=>({...e,after:running+=e.amount})).reverse()
  const filtered=entries.filter(e=>ledgerMode==='All'||e.type===ledgerMode)
  const pending=s.sessions.filter(b=>b.status==='Booked').reduce((a,b)=>a+b.cost,0)
  main.innerHTML=`<div class="sectionhead"><h1>Credit wallet</h1>${btn(icon('Download')+'Export CSV','csv','','ghost')}</div>
    <section class="panel journey account">${pixelBadge("wallet")}<div class="eyebrow">${people[u]} · AVAILABLE</div><h1>${credits(balance(s,u))}</h1>
    <p>10 starting credits + ${entries.reduce((n,e)=>n+Math.max(e.amount,0),0)} received − ${entries.reduce((n,e)=>n-Math.min(0,e.amount),0)} spent</p>
    <details><summary>Where are the community credits?</summary><p>${s.total??people.reduce((n,_,i)=>n+balance(s,i),0)} in wallets + ${s.held??pending} held for bookings + ${s.retained} in the late cancellation reserve = ${10*people.length} issued. Mentors earn only on completion.</p></details></section>
    <div class="sectionhead"><h2>Transaction history</h2><label class="ledgerFilter">Show <select id="ledgerType" aria-label="Transaction type">${opts(['All','Booking','Refund','Earning'],ledgerMode)}</select></label></div>
    <div class="listing">${filtered.map(e=>`<div class="item"><div><strong>${e.type} · ${esc(offer(s,e.offer).title)}</strong><p>${dt(e.at)} · ${e.id}</p></div><div class="amount"><b class="${e.amount<0?'debit':''}">${e.amount>0?'+':''}${credits(e.amount)}</b><span>Balance ${e.after}</span></div></div>`).join('')||empty(entries.length?'No matching transactions. Choose All to see your history.':'No transactions yet. Book a skill to start your history.'+btn('Find a skill','nav','market','ghost'))}</div>`
  revealBelowFold()
}
function account(){
  const identity=currentAccount()
  if(identity){
    const completed=own().filter(b=>b.status==='Completed').length
    main.innerHTML=`<div class="sectionhead"><h1>Your dashboard</h1>${btn('Sign out','signout','','ghost')}</div>
      <section class="journey accountDash"><div class="eyebrow">${s.live?'MEMBER ACCOUNT':'SIGNED IN · THIS BROWSER'}</div><h2>${portrait(identity.portrait)} ${esc(identity.username)}</h2>
      ${s.live?`<p>${esc(s.users[u].bio||'Tell learners what you teach and what you want to learn.')}</p>${btn('Edit profile','editBio','','ghost')}`:'<p>This local profile uses the selected demo member.</p>'}
      <div class="stats"><div><strong>${people[u]}</strong><span>${s.live?'Member':'Demo profile'}</span></div><div><strong>${balance(s,u)}</strong><span>Available credits</span></div><div><strong>${active(s,u).length} / 3</strong><span>Active bookings</span></div><div><strong>${completed}</strong><span>Completed sessions</span></div></div></section>
      <div class="sectionhead"><h2>Pick up where you left off</h2></div><div class="row">${btn(icon('Compass')+'Explore skills','nav','market','primary')}${btn(icon('CalendarDays')+'My sessions','nav','sessions','ghost')}${btn(icon('Coins')+'Wallet','nav','wallet','ghost')}${btn(icon('GraduationCap')+'Mentor desk','nav','mentor','ghost')}</div>
      <p class="privacyNote">${s.live?'Your username, bio, offers and submitted reviews are visible to members. Your wallet, bookmarks and notes are private to your account.':'Your profile stays on this browser.'}</p>`
  }else{
    main.innerHTML=`<div class="sectionhead"><h1>Account dashboard</h1><small>Optional · marketplace stays public</small></div>
      <p>${shared?'Create an account to join the member marketplace with 10 credits. Sign in here to return to your offers, bookings and study notes.':'Create a local profile for this browser demo.'}</p>
      <div class="authGrid">        <section class="panel authCard"><div class="eyebrow">01 / NEW HERE</div><h2>Create account</h2>
        <form id="registerForm">${portraitPicker("register")}<label>Username<input name="username" autocomplete="username" minlength="3" maxlength="20" pattern="[A-Za-z][A-Za-z0-9_\\-]{2,19}" title="3–20 letters, numbers, _ or -, starting with a letter" required></label>
        <label>Password<input type="password" name="password" autocomplete="new-password" minlength="10" maxlength="64" pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9\\s])\\S{10,64}" title="10+ characters with uppercase, lowercase, number and symbol; no spaces" required></label>
        <small class="passwordRule">Use 10+ characters: uppercase + lowercase + number + symbol. No spaces.</small>
        <label>Confirm password<input type="password" name="confirm" autocomplete="new-password" required></label><button class="primary">Create account</button></form></section><section class="panel authCard"><div class="eyebrow">02 / WELCOME BACK</div><h2>Sign in</h2>
        <form id="loginForm">${portraitPicker("login")}<label>Username<input name="username" autocomplete="username" minlength="3" maxlength="20" pattern="[A-Za-z][A-Za-z0-9_\\-]{2,19}" required></label>
        <label>Password<input type="password" name="password" autocomplete="current-password" required></label><button class="primary">Sign in</button></form></section>
</div>
      <p class="privacyNote">${shared?'Use a nickname. The public demo and member exchange use separate records. Existing browser-only profiles require new registration here.':'Demo accounts are saved on this browser only.'}</p>`
  }
}
function tutor(){
  main.innerHTML=`<div class="sectionhead"><div><div class="eyebrow">SKILLSWAP GUIDE</div><h1>NEXUS AI Tutor</h1></div><small>Ask about skills, credits or the exchange</small></div>
    <section class="tutorPanel"><div id="tutorLog" class="tutorLog" role="log" aria-live="polite" aria-relevant="additions text">
      <div class="tutorBubble tutorReply"><strong>SkillSwap Tutor</strong><p>Ask me about learning a skill, booking, credit rules or any study question. I’ll keep answers clear and quick.</p></div>
      ${tutorHistory.map(item=>`<div class="tutorBubble ${item.role==='user'?'tutorQuestion':'tutorReply'}"><strong>${item.role==='user'?'You':'SkillSwap Tutor'}</strong><p>${esc(item.text)}</p></div>`).join('')}
      <div id="tutorTyping" class="tutorBubble tutorReply" ${tutorBusy?"":"hidden"}><strong>SkillSwap Tutor</strong><p>Thinking…</p></div>
    </div>
    <div class="quickPrompts"><span>Try:</span>${['My balance','My next session','What should I study?','How do credits work?','How do I book a session?','What if I cancel?','How do I earn credits?'].map(question=>btn(esc(question),'prompt','','ghost','data-question="'+esc(question)+'"')).join('')}</div>
    <form id="tutorForm" class="tutorComposer"><label class="srOnly" for="tutorQuestion">Your question</label><textarea id="tutorQuestion" name="question" maxlength="1400" required placeholder="Ask a question…"></textarea><button class="primary" ${tutorBusy?'disabled':''}>${icon('ArrowRight')}Send</button><small>Don’t share passwords or private information.</small></form></section>`
  const log=$('#tutorLog');log.scrollTop=log.scrollHeight
}
function localTutorAnswer(question){
  const q=question.toLowerCase()
  const note=' (Quick guide mode)'
  if(/^help me understand this lesson:/i.test(q))return 'Quick guide · Use active recall. Hide your notes and explain this idea in your own words: '+question.split(':').slice(1).join(':').slice(0,220)+' Then check your explanation against the video. Use Make flashcard in SkillStream to practise it tomorrow.'
  if(/python/.test(q))return 'Python is a programming language. Try print(sum([2, 3, 5])) to add three numbers. It prints 10. Change a value and predict the result before running it. Find Python Essentials in Marketplace.'
  if(/javascript/.test(q))return 'Open SkillLab → Playground. Try console.log([1, 2, 3].map(x => x * 2)). Each number doubles, giving 2, 4, 6.'
  if(/flashcard|skilllab/.test(q))return 'Open SkillLab → Create deck → Add card. Study shows due cards. Again schedules a one-minute retry. Got it doubles the interval from one day up to sixty.'
  if(/ऋण|[ऀ-ॿ]|kaise|kitne|kya/.test(q))return /cancel|refund|रद्द/.test(q)?'शुरू होने से कम से कम दो घंटे पहले रद्द करने पर पूरे क्रेडिट वापस मिलते हैं। उसके बाद शुरू होने से पहले आधे क्रेडिट मिलते हैं, नीचे के पूर्णांक तक।':'आप 10 क्रेडिट से शुरू करते हैं। Marketplace में स्किल और समय चुनें, फिर बुकिंग पक्की करें। एक समय पर तीन बुकिंग रख सकते हैं। पढ़ाने के बाद Mentor Desk में सत्र पूरा करें।'
  if(/refund|cancel|cancell/.test(q))return 'Cancel from My Sessions. At least 2 hours before the start, you get all credits back. Later, half the cost returns, rounded down. The slot opens again if it is still in the future.'+note
  if(/credit|wallet|balance|\bearn|teach|mentor/.test(q))return 'Everyone starts with 10 credits. Booking spends credits right away; teaching earns them only after the mentor marks the session complete. Open Wallet to see the dated ledger.'+note
  if(/book|slot|session|reserve/.test(q))return 'In Marketplace, choose a skill, pick an available future time, then confirm. You can hold at most 3 active bookings. Self-booking, overlapping times, taken slots and bookings without enough credits are blocked.'+note
  if(/rate|rating|review|star/.test(q))return 'After a session is marked complete, the learner can leave one rating from 1 to 5 stars. It updates that offer’s average.'+note
  if(/limit|three|3 active/.test(q))return 'A learner can have up to 3 active bookings at once. Cancel or complete one to free a place.'+note
  if(shared&&/password|login|sign in|account|register/.test(q))return 'Create a member account, then sign in with your username and password. Members start with 10 credits. The public demo is separate.'
  if(/password|login|sign in|account|register/.test(q))return 'The account page is optional. Create a username and a 10+ character password with uppercase, lowercase, a number and a symbol. This demo stores the password hash in this browser only; don’t reuse a real password.'+note
  if(/reset|demo/.test(q))return 'Reset demo in the footer restores the fictional exchange schedule and clears its bookings, ratings and saved skills for everyone using that demo data. Your optional local account is separate.'+note
  if(/^(hi|hello|hey|namaste)\b/.test(q))return 'Hi! I can help with learning questions and SkillSwap. Try asking about booking a session, credits, cancellations or ratings.'+note
  return 'I can explain a topic step by step, and I know the SkillSwap booking and credit rules. Try a question like “How do I book?” or choose a subject in the marketplace. Open-ended tutoring is offline.'
}
async function askTutor(question){
  if(tutorBusy)return
  const clean=String(question||'').trim().slice(0,1400)
  if(!clean)return
  tutorHistory.push({role:'user',text:clean});tutorHistory=tutorHistory.slice(-12)
  const requester=u; tutorBusy=true;tutor();decorate()
  const input=$('#tutorQuestion'),typing=$('#tutorTyping')
  input.disabled=true;typing.hidden=false;$('#tutorLog').scrollTop=$('#tutorLog').scrollHeight
  let answer=memberAnswer(clean)
  if(!answer)try{
    const config=await fetch('/api/config',{signal:AbortSignal.timeout(3500)}).then(r=>r.json()).catch(()=>({}))
    if(config.tutor===false)throw Error('Quick guide')
    const response=await fetch('/api/tutor',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:clean,history:tutorHistory.slice(0,-1).slice(-4).map(m=>({...m,text:m.text.slice(0,480)}))}),signal:AbortSignal.timeout(20000)})
    let data={};try{data=await response.json()}catch{}
    if(response.ok&&typeof data.answer==='string')answer=data.answer
    else if(response.status===404||data.configured===false)answer=localTutorAnswer(clean)
    else answer=data.error||localTutorAnswer(clean)
  }catch{answer=localTutorAnswer(clean)}
  tutorBusy=false;if(requester!==u){if(page==='tutor'){tutor();decorate()}return}
  tutorHistory.push({role:'assistant',text:answer});tutorHistory=tutorHistory.slice(-12)
  if(page!=='tutor')return;tutor();decorate();$('#tutorQuestion').focus({preventScroll:true})
}
function csv(){
  const rows=[['Date (UTC)','Session','Type','Skill','Change','Balance']]
  let n=10
  for(const e of ledger(s,u)){
    const title=offer(s,e.offer).title.replace(/^[=+@-]/,"'$&")
    rows.push([new Date(e.at).toISOString(),e.id,e.type,title,e.amount,n+=e.amount])
  }
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv'}))
  a.download='SkillSwap-'+initial(u)+'-ledger.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function leaders(){
  const rank=people.map((name,i)=>({name,i,n:s.counts?.[i]??s.sessions.filter(b=>b.mentor===i&&b.status==='Completed').length})).sort((a,b)=>b.n-a.n)
  modal('<h2>Top mentors</h2><p>Ranked by completed sessions</p>'+rank.map(({name,i,n},j)=>`<div class="rank">${j+1} ${avatar(i)} ${name} <b>${n} taught</b></div>`).join(''))
}
function refresh(msg){go(page,false);if(msg)message(msg)}
function command(action,p,after){
  update(action,p,after)
}
document.addEventListener('click',event=>{
  const el=event.target.closest('[data-do]')
  if(!el||saving)return
  const {do:action,id}=el.dataset
  switch(action){
    case 'close':dlg.close();break
    case 'nav':{
      const jump=el.classList.contains('soon')
      dlg.close();go(id)
      if(jump){view='Booked';sessions(id==='mentor');decorate()}
      break
    }
    case 'theme':themes();break
    case 'signout':leaveMember();break
    case 'prompt':go('tutor');$('#tutorQuestion').value=el.dataset.question||'';askTutor($('#tutorQuestion').value);break
    case 'ics':exportSession(s.sessions.find(b=>b.id===id));break
    case 'leaders':leaders();break
    case 'csv':csv();break
    case 'mode':mode=id;market();decorate();break
    case 'view':view=id;refresh();break
    case 'calendar':calendar=!calendar;day=dateKey((page==='mentor'?teaching():own()).filter(b=>b.status==='Booked'&&b.start>clock()).sort((a,b)=>a.start-b.start)[0]?.start||clock());refresh();break
    case 'day':day=id;refresh();break
    case 'clear':filter={};market();decorate();$('#q').focus({preventScroll:true});break
    case 'manage':manageTimes(offer(s,+id));break
    case 'withdraw':{
      const start=+el.dataset.start
      modal('<h2>Remove this time?</h2><p>'+esc(offer(s,+id).title)+' · '+dt(start)+'</p>'+btn('Keep time','manage',id,'ghost')+btn('Remove time','confirmWithdraw',id,'primary','data-start="'+start+'"'))
      break
    }
    case 'confirmWithdraw':command('withdraw',{offer:+id,start:+el.dataset.start},()=>refresh('Time removed.'));break
    case 'profile':profile(+id);break
    case 'extend':extend(offer(s,+id));break
    case 'move':move(s.sessions.find(b=>b.id===id));break
    case 'save':command('save',{offer:+id,value:!saved(+id)},()=>refresh(saved(id)?'Skill saved.':'Removed from saved.'));break
    case 'book':book(offer(s,+id));break
    case 'archive':modal('<h2>Remove '+esc(offer(s,+id).title)+'?</h2><p>The offer will leave the marketplace. Past sessions and reviews stay in your history.</p>'+btn('Keep offer','close','','ghost')+btn('Remove offer','confirmArchive',id,'primary'));break
    case 'confirmArchive':command('archive',{offer:+id},()=>refresh('Offer removed.'));break
    case 'create':create();break
    case 'remove':el.parentElement.remove();break
    case 'add':$('#error').hidden=true;$('#slots').insertAdjacentHTML('beforeend',newSlot());break
    case 'cancel':{
      const b=s.sessions.find(b=>b.id===id), amount=refund(b,clock())
      modal(`<h2>Cancel session?</h2><p>${esc(offer(s,b.offer).title)} · ${id}</p><p>Refund now: <strong>${amount} of ${b.cost} credit${b.cost===1?'':'s'}</strong>. At least 2 hours before start, all credits return. Later, half returns, rounded down.</p>${btn('Confirm cancellation','confirmCancel',id,'primary','data-amount="'+amount+'"')}`);break
    }
    case 'confirmCancel':command('cancel',{id,expected:+el.dataset.amount},b=>refresh('Cancelled · '+b.refund+(b.refund===1?' credit':' credits')+' refunded.'));break
    case 'complete':
      if(clock()<=s.sessions.find(b=>b.id===id).start)return message('Only the mentor can complete this booking after its start time.',true)
      command('complete',{id},b=>refresh('Completed · '+b.cost+(b.cost===1?' credit':' credits')+' earned.'));break
    case 'reviews':showReviews(+id);break
    case 'rate':reviewForm(id);break
    case 'editBio':modal('<h2>About you</h2><form id="bioForm"><label>Skills and learning goals<textarea maxlength="250" name="bio" rows="5">'+esc(s.users[u].bio)+'</textarea></label><button class="primary">Save profile</button></form>');break
    case 'help':if(s.live){modal('<h2>Member exchange</h2><p>Share an offer in Mentor Desk. Each member starts with 10 credits. Book up to three sessions, then leave one review per completed booking. Only the mentor can pay out a session after it starts.</p>');break}modal('<h2>How SkillSwap works</h2><p>Use the member menu to switch between fictional learners and mentors. Everyone starts with 10 credits. Your profile shares the fictional exchange data.</p><p>Choose Book on a skill. You can hold three active bookings. A slot can only be used once. Open My Sessions to cancel or review.</p><p>Switch to the mentor to finish a started booking in Mentor Desk. Try Mira Roy for a session already in progress, then switch to Tara Jain to rate it.</p><p>Tap the credit balance for your wallet. '+(shared?'All browsers connected to this server share the same schedule.':'Data stays in this browser.')+' Reset demo creates fresh times.</p>');break
    case 'reset':modal('<h2>Reset all demo data?</h2><p>This replaces bookings, ratings, saved skills and offers for all demo members '+(shared?'on this server, including other connected browsers':'in this browser')+'.</p>'+btn('Reset everything','confirmReset','','primary'));break
    case 'confirmReset':command('reset',{},()=>{u=0;sessionStorage.setItem(key+'user','0');localStorage.setItem(key+'user','0');go('market');message('Demo restored.')});break
  }
})
document.addEventListener('input',e=>{if(e.target.id==='q'){filter.q=e.target.value;results()}})
document.addEventListener('change',e=>{
  const el=e.target
  if(el.id==='when'){filter.when=el.value;results()}
  if(el.id==='ledgerType'){ledgerMode=el.value;wallet();$('#ledgerType').focus({preventScroll:true})}
  if(el.closest('#booking'))quoteBooking()
  if(el.id==='fits'){filter.fits=el.checked;results()}
  if(el.id==='member'){window.speechSynthesis?.cancel();tutorHistory=[];u=el.selectedIndex;sessionStorage.setItem(key+'user',u);localStorage.setItem(key+'user',u);go(page);message('Viewing as '+people[u])}
  if(['category','level','sort'].includes(el.id)){filter[el.id]=el.selectedIndex?el.value:'';results()}
})
document.addEventListener('submit',e=>{
  e.preventDefault()
  const f=e.target, data=new FormData(f)
  if(f.id==='bioForm')return command('profile',{bio:data.get('bio')},()=>refresh('Profile saved.'))
  if(f.id==='reviewForm')return command('rate',{id:f.dataset.id,stars:Number(data.get('stars')),review:data.get('review')},()=>refresh('Review saved.'))
  if(f.id==='loginForm'||f.id==='registerForm'){
    const submit=f.querySelector('button[type="submit"],button:not([type])')
    if(submit)submit.disabled=true
    ;(async()=>{
      try{
        const username=data.get('username'),password=data.get('password')
        if(f.id==='registerForm'){
          if(password!==data.get('confirm'))throw Error('The passwords do not match.')
          await createAccount(username,password,f.dataset.portrait||'0')
          go('account')
          $('#loginForm [name=username]').value=username
          $('#loginForm [name=password]').focus({preventScroll:true})
          $('#loginForm').closest('section').scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'})
          message('Account created. Enter your password to sign in.')
        }else{
          await signIn(username,password,f.dataset.portrait)
          if(shared){localStorage.setItem('ss.auth.event',String(Date.now()));history.replaceState(null,'','#account');location.reload();return}
          go('account');message('Welcome back, '+currentAccount().username+'.')
        }
      }catch(error){message(error.message,true);if(submit)submit.disabled=false}
    })()
    return
  }
  if(f.id==='tutorForm'){
    const question=data.get('question')
    f.reset();askTutor(question)
    return
  }
  if(f.id==='booking')command('book',{offer:+f.dataset.offer,start:+data.get('start')},b=>{
    refresh();modal(`<div class="eyebrow">BOOKING CONFIRMED</div><h2>${b.id}</h2><p>${esc(offer(s,b.offer).title)} · ${dt(b.start)}</p><p>${b.cost} credit${b.cost===1?'':'s'} deducted · ${balance(s,u)} left</p>${btn('My sessions','nav','sessions','primary')}`)
  })
  if(f.id==='extend')command('extend',{offer:+f.dataset.offer,slots:data.getAll('slot').map(v=>new Date(v).getTime())},()=>refresh('New times published.'))
  if(f.id==='move')command('move',{id:f.dataset.booking,previous:+f.dataset.previous,start:+data.get('start')},b=>{day=dateKey(b.start);refresh('Moved '+b.id+' to '+dt(b.start)+'. Credits unchanged.')})
  if(f.id==='new')command('create',{title:data.get('title'),goal:data.get('goal'),category:data.get('Category'),level:data.get('Level'),duration:+data.get('Duration'),cost:+data.get('Credits'),slots:data.getAll('slot').map(v=>new Date(v).getTime())},()=>{go('mentor');message('Skill published to the marketplace.')})
})
window.addEventListener('storage',e=>{
  if(e.key===key+'theme'){
    document.body.classList.toggle('light',e.newValue==='light')
    $('[data-do="theme"]').innerHTML=icon(e.newValue==='light'?'Moon':'Sun')
  }
  if(shared||e.key!==key)return
  receive(read())
})
// Only redraw at a time boundary, so keyboard focus and filters stay intact.
let lastTick=clock()
function tick(){
  const now=clock()
  updateTime()
  if(dlg.open){
    const confirm=dlg.querySelector('[data-do="confirmCancel"]')
    if(confirm&&!confirm.disabled){
      const b=s.sessions.find(item=>item.id===confirm.dataset.id)
      if(b&&refund(b,now)!==Number(confirm.dataset.amount)){
        confirm.disabled=true
        dlg.querySelector('strong').textContent=refund(b,now)+' of '+credits(b.cost)
        message('The refund window changed. Close and reopen to confirm the new amount.',true)
      }
    }
    const moving=$('#move')
    if(moving&&Number(moving.dataset.previous)-now<2*hour&&!moving.querySelector('button').disabled){
      moving.querySelector('button').disabled=true
      message('The two-hour rescheduling window has closed.',true)
    }
    const form=$('#booking')
    if(form){
      const o=offer(s,+form.dataset.offer)
      for(const input of form.querySelectorAll('input:not(:disabled)')){
        if(+input.value<=now){
          input.disabled=true;input.checked=false
          input.nextElementSibling.textContent=dt(+input.value)+' · This slot has started.'
        }
      }
      quoteBooking()
      form.querySelector('button').disabled=!o.slots.some(t=>!reason(s,u,o,t,now))
    }
    return
  }
  const crossed=t=>t>=lastTick&&t<=now
  const changed=s.sessions.some(b=>b.status==='Booked'&&(crossed(b.start-2*hour)||crossed(b.start+b.duration*60000)))||now<lastTick||dateKey(now)!==dateKey(lastTick)||s.offers.some(o=>o.slots.some(t=>t>=lastTick&&t<=now))
  lastTick=now
  if(!changed)return
  if(['dashboard','home','account'].includes(page)&&$('.numbers')){const wrap=$('.numbers').parentNode;const plot=wrap.querySelector('.weekplot');plot.previousElementSibling.remove();plot.remove();$('.numbers').outerHTML=metrics()}
  if(page==='market'){
    if(dateKey(now)!==marketDay){filter.when='';market();decorate()}
    else{results();const soon=$('.soon');if(soon)soon.outerHTML=upcoming()}
  }
  if(page==='mentor'||page==='sessions'){
    if(calendar&&day<dateKey(now))day=dateKey(now)
    sessions(page==='mentor');decorate()
  }
}
dlg.addEventListener('close',()=>{if(s)tick()})
async function boot(){
try{
  s=shared?await startExchange():read();setNames(s)
  if(shared)subscribe()
  setInterval(tick,1000)
  const selected=Number(sessionStorage.getItem(key+'user')??localStorage.getItem(key+'user'))
  u=s.live?s.owner:people[selected]?selected:0
  if(!s.live)sessionStorage.setItem(key+'user',u)
  document.body.classList.toggle('light',localStorage.getItem(key+'theme')==='light')
  const route=location.hash.slice(1)
  applyTheme(localStorage.universeTheme||'aurora');go(['market','mentor','sessions','wallet','account','tutor','dashboard','lab','stream'].includes(route)?route:'home')
}catch(err){main.textContent='SkillSwap could not start. '+err.message+' Check the server and browser storage, then refresh.'}
}
boot()
