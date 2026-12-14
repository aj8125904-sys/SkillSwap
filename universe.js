'use strict'
const palettes={aurora:'Obsidian Aurora',arctic:'Arctic Glass',emerald:'Emerald Intelligence',gold:'Midnight Gold'}
function applyTheme(t){
 document.body.dataset.theme=localStorage.universeTheme=palettes[t]?t:'aurora'
 document.body.classList.toggle('light',t==='arctic')
 document.body.dataset.motion=localStorage.motion||'on'
}
const navTo=(label,id,cls='ghost')=>btn(label,'nav',id,cls)
const action=(label,id,cls='ghost')=>btn(label,'extra',id,cls)
const model=name=>`<canvas class="model" role="img" aria-label="Interactive ${name} sculpture" data-scene="${name}" style="background-image:url(assets/${name}.webp)"></canvas>`
function themes(){modal('<h2>Appearance</h2><p>Choose a palette for your universe.</p>'+rail(Object.entries(palettes).map(([id,label])=>action(label,'palette-'+id,'palette '+id)))+action(localStorage.motion==='off'?'Standard motion':'Reduce motion','motion'));rails(dlg)}
function rail(items){if(!items.length)return '<p>Be the first to teach a skill here.</p>';return `<div class="rail"><div class="strip" tabindex="0" aria-label="Carousel, use arrow keys">${items.join('')}</div><div class="paging"><button aria-label="Previous" data-step="-1">←</button><small>1 / ${items.length}</small><button aria-label="Next" data-step="1">→</button></div></div>`}
function rails(scope){
 for(const track of scope.querySelectorAll('.strip')){
 const step=()=>track.firstElementChild?.offsetWidth+16||1
 const move=d=>track.scrollBy({left:d*step(),behavior:reduced.matches||localStorage.motion==='off'?'instant':'smooth'})
 track.parentNode.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>move(+b.dataset.step))
 track.onkeydown=e=>{dragged=false;if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}}
 track.onscroll=()=>track.parentNode.querySelector('small').textContent=(1+Math.round(track.scrollLeft/step()))+' / '+track.children.length
 let start,x,dragged
 track.onpointerdown=e=>{dragged=false;if(e.pointerType==='mouse'){start=e.clientX;x=track.scrollLeft}}
 track.onpointermove=e=>{if(start==null||!e.buttons)return;if(Math.abs(e.clientX-start)>6){dragged=true;track.setPointerCapture(e.pointerId);track.style.scrollSnapType='none';track.scrollLeft=x+start-e.clientX}}
 track.onpointerup=track.onpointercancel=()=>{start=null;track.style.scrollSnapType=''}
 track.addEventListener('click',e=>{if(dragged){e.stopPropagation();dragged=false}},true)
 }}
const pages={home:'Home',market:'Marketplace',dashboard:'Dashboard',sessions:'My Sessions',mentor:'Mentor Desk',wallet:'Wallet',tutor:'NEXUS AI',stream:'SkillStream',lab:'SkillLab',account:'Account'}
function menu(){modal('<h2>Go to</h2><input id="findPage" placeholder="Find a page" aria-label="Find a page"><div class="dest">'+Object.entries(pages).map(([id,n])=>navTo(n,id)).join('')+action('Calendar','schedule')+btn('Leaderboard','leaders')+btn('Appearance','theme')+'</div>');$('#findPage').focus();$('#findPage').oninput=e=>dlg.querySelectorAll('.dest button').forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(e.target.value.toLowerCase()))}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();menu()}})
let watch
function decorate(){
 watch?.disconnect()
 if(page==='home'){
 $('header').innerHTML=`<div class="topline">${navTo('<img src="assets/mark.svg" width="41" alt="">SkillSwap','home','brand')}<div class="links">${navTo('Marketplace','market','')}${navTo('Dashboard','dashboard','')}${navTo('NEXUS AI','tutor','')}${navTo('SkillLab','lab','')}</div><div>${btn(icon('Sun'),'theme','','','aria-label="Appearance"')}${navTo(currentAccount()?portrait(currentAccount().portrait)+' Account':'Sign in','account','frame')}${action('☰','menu','menu')}</div></div>`
 $('footer').innerHTML=`<div>SkillSwap · Beyond Learning. · Roll no. 2601010037 · SDG 4 — Quality Education</div><div>${Object.entries(pages).map(([id,n])=>navTo(n,id,'')).join('')}${action('Calendar','schedule')}${btn('Leaderboard','leaders')}${btn('Help','help')}${btn('Accessibility','theme')}${action('Privacy & credit policy','faq')}${action('Project information','info')}</div>`
 }else{
 main.insertAdjacentHTML('afterbegin','<div class="jump">'+action('☰  Menu','menu','')+['dashboard','lab','stream','tutor'].map(k=>navTo(pages[k],k,page===k?'on':'')).join('')+'</div>')
 if(page==='account'){main.insertAdjacentHTML('afterbegin','<div class="vista"><h2>Beyond Learning.</h2>One ecosystem. Infinite knowledge.</div>');if(currentAccount())main.insertAdjacentHTML('beforeend',metrics())}
 if(page==='tutor')$('.tutorPanel').insertAdjacentHTML('beforebegin','<div class="mini">'+model('core')+action('Read answer','voice')+action('Clear chat','clearChat')+action('Save to notebook','saveChat')+'</div>')
 }
 if(page==='home'){
 const rings=$('.chapter.rings'),chips=rings.querySelector('.chips')
 const orbit=document.createElement('div');orbit.className='orbitZone';rings.append(orbit);orbit.append(rings.querySelector('canvas'),chips)
 }
 if(page!=='home')$('.jump').insertAdjacentHTML('beforeend','<div class="localtime">'+icon('Clock',15)+'<time data-live></time></div>')
 else $('.base').insertAdjacentHTML('afterbegin','<time data-live></time>')
 updateTime()
 if(s.live&&['lab','stream'].includes(page))$('.jump').insertAdjacentHTML('afterend','<small id="studyStatus" role="status">'+(dirty?'Unsaved changes':'Study sync on')+'</small>')
 if(page!=='home')$('.jump').insertAdjacentHTML('beforeend','<small class="scopeTag">'+(s.live?'Member exchange':'Public demo')+'</small>')
 rails(main)
 if(!reduced.matches&&localStorage.motion!=='off'){
 watch=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(!e.isIntersecting||localStorage.motion==='off'||reduced.matches)return
   const dir=e.boundingClientRect.top<0?-1:1
   const items=e.target.matches('.chapter,.meadow')?[...e.target.children]:[e.target]
   items.forEach((item,i)=>item.animate([{opacity:.24,transform:`perspective(1050px) translate3d(${i?50:0}px,${dir*54}px,-110px) rotateX(${dir*7}deg)`},{opacity:1,transform:'perspective(1050px) translate3d(0,0,0) rotateX(0deg)'}],{duration:e.target.matches('article')?360:720,delay:70*i,easing:'cubic-bezier(.18,.74,.22,1)'}))
 }),{rootMargin:'-3% 0px'})
 document.querySelectorAll('.chapter,.meadow,.deck').forEach(el=>watch.observe(el))
 }}
const faq=[
 ['How do I start?','In the demo, pick a fictional member. For the member exchange, create an account and sign in. Find an offer and select an available time. You can hold three active bookings.'],
 ['Where do credits go?','Start with 10 credits. A booking deducts its full price immediately. The mentor earns the price only when they mark the session complete after it starts.'],
 ['Can I cancel?','Cancel two hours or more before the start for a full refund. Later cancellations while still booked return half, rounded down.'],
 ['Who can rate a session?','The learner can leave one rating from 1 to 5 after completion.'],
 ['What can NEXUS do?','Ask study questions in English or Hindi. Without a connected AI service, the guide covers common exchange questions.'],
 ['Where is my work saved?','Signed-in member study work saves on the Node server. Demo study data stays in this browser unless you choose cloud backup. Local server bookings are shared across its connected browsers. Hosted static demos use browser storage. Connected AI receives questions and recent chat. YouTube loads when you open a lesson.']]
const subjects=['Programming','Artificial Intelligence','Creative Design','Mathematics','Languages','Science','Communication','Skill Exchange']
function metrics(){
 const done=own().filter(x=>x.status==='Completed'),taught=teaching().filter(x=>x.status==='Completed')
 return `<div class="numbers">${[[balance(s,u),'Available credits'],[active(s,u).filter(x=>x.start>clock()).length,'Upcoming sessions'],[new Set(done.map(x=>x.offer)).size,'Skills learned'],[(taught.reduce((n,x)=>n+x.duration,0)/60)+'h','Teaching hours']].map(([n,l],i)=>`<div>${icon(['Coins','CalendarDays','GraduationCap','Clock'][i],22)}<small>${l}</small><strong>${n}</strong></div>`).join('')}</div><h2 class="minor">Learning activity · past 7 days</h2><div class="weekplot">${Array.from({length:7},(_,i)=>{let d=new Date(clock());d.setDate(d.getDate()-6+i);let n=done.filter(x=>dateKey(x.start)===dateKey(d.getTime())).length;return `<div>${n}<i style="height:${3+Math.min(90,n*22)}px"></i>${d.toLocaleDateString('en',{weekday:'short'})}</div>`}).join('')}</div>`}
function dashboard(){main.innerHTML='<div class="vista"><h1>Your learning universe</h1>'+people[u]+' · <span data-today></span></div>'+metrics()+nextLesson()+navTo('View sessions','sessions','primary')+action('Weekly calendar','schedule')+btn('Top mentors','leaders')+milestones()+cloudUI()}
function milestones(){return rail([['First booking',own().length],['First lesson',own().filter(x=>x.status==='Completed').length],['First class taught',teaching().filter(x=>x.status==='Completed').length],['First review',own().filter(x=>x.stars).length]].map(([l,n])=>`<div class="badge">${l}<p>${n?'Unlocked · '+n:'In progress'}</p></div>`))}
function home(){
 const block=(title,body,scene='',label='')=>`<section class="chapter ${scene?'split':''} ${scene}"><div><small>${label}</small><h2>${title}</h2>${body}</div>${scene?model(scene):''}</section>`
 const posters=s.offers.filter(o=>!o.archived).slice(0,10).map((o,i)=>`<div class="poster"><svg viewBox="0 0 200 120" aria-hidden="true">${Array.from({length:12},(_,j)=>`<rect x="51" y="12" width="96" height="96" rx="${i*4}" fill="none" stroke="currentColor" transform="rotate(${j*(i+3)} 100 60) scale(${1-j*.035}) translate(${j*4} ${j*2})"/>`).join('')}</svg><small>${esc(o.category)} · ${credits(o.cost)}</small><h3>${esc(o.title)}</h3>${action('Explore →','skill-'+o.id)}</div>`)
 main.innerHTML=`<section class="opening"><div class="view"></div><div class="showcase" hidden>${model('infinity')}</div><div class="skytext"><div class="pre">✦　 A new era of learning　 ✦</div><h1>SkillSwap</h1><strong>The world is your classroom.</strong><span>Knowledge is your currency.</span><div class="cta">${navTo('Enter the Universe','dashboard','launch')}${navTo('Explore Skills →','market','frame')}</div></div><div class="base">ROLL NO. 2601010037 ${action('Scroll to discover ↓','discover','')} ${action('3D view ↗','toggle3d','frame')}</div></section>
 ${block('Everything begins with curiosity.',`<p>Exchange skills with your peers, unlock your potential with AI, and build a future where learning has no financial barriers.</p><div class="chips">${subjects.map((l,i)=>action(l,'subject-'+i)).join('')}</div>`,'rings','01 / The Knowledge Universe')}
 ${block('Discover your next superpower.',rail(posters))}
 ${block('Teach what you know. Learn what you love.',rail(['Discover','Book','Learn','Teach','Earn','Repeat'].map((l,i)=>navTo('0'+(i+1)+'　'+l+' →',['market','market','sessions','mentor','wallet','market'][i],'badge'))),'infinity','02 / Learning journey')}
 ${block('Your knowledge has value.',faq.slice(1,3).map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')+navTo('Open wallet','wallet','primary'),'token','03 / Time credits')}
 ${block('Intelligence that learns with you.','<p>Get a step-by-step explanation or ask for a practice problem.</p>'+navTo('Ask NEXUS AI','tutor','primary'),'core','04 / NEXUS AI')}
 ${block('Watch. Understand. Master.','<p>Follow a video lesson, take notes and return to your saved progress.</p>'+navTo('Open SkillStream','stream','launch'),'cluster','05 / SkillStream')}
 ${block('Find your perfect learning connection.','<p>See open offers matched to your booking history and mentor ratings.</p>'+action('See my matches','match'),'bridge','06 / SkillMatch')}
 <section class="meadow"><div><small>07 / SKILLLAB</small><h2>Turn knowledge<br>into action.</h2>${navTo('Study flashcards','lab','launch')}${action('Open whiteboard','board','frame')}</div></section>
 ${block('Your learning universe.',metrics()+navTo('Dashboard','dashboard','primary'))}
 ${block("Your expertise can change someone’s future.",rail([...new Set(s.offers.filter(o=>!o.archived).map(o=>o.mentor))].map(i=>btn(avatar(i)+people[i],'profile',i,'badge')))+navTo('Mentor Desk','mentor','primary')+btn('Offer a skill','create','', 'ghost'))}
 ${block('This week.',weekly()+action('View day by day','schedule'))}
 ${block('Milestones.',milestones()+btn('Mentor leaderboard','leaders','','primary'))}
 ${block('Curiosity deserves answers.',faq.map(([q,a],i)=>`<details><summary>0${i+1}　${q}</summary><p>${a}</p></details>`).join(''),'','FAQ')}
 ${block('Your next chapter starts here.',navTo('Enter SkillSwap','market','launch'),'portal','Learn. Teach. Exchange. Evolve.')}`
}
function weekly(){return rail(Array.from({length:7},(_,i)=>{let d=new Date(clock());d.setDate(d.getDate()+i);let k=dateKey(+d);return action(d.toLocaleDateString('en',{weekday:'short',day:'numeric'})+' · '+active(s,u).filter(b=>dateKey(b.start)===k).length+' booked','date-'+k,'badge')}))}
addEventListener('scroll',()=>{if(!reduced.matches&&localStorage.motion!=='off'&&$('.view')&&scrollY<innerHeight*1.3)$('.view').style.transform='scale('+(1+scrollY/innerHeight*.13)+') translateY('+scrollY*.16+'px)'},{passive:true})
let tabName='Decks',study,deckIndex=0,cardIndex=0
function studyKey(){return 'universe.study.'+u}
function loadStudy(){
 study=(s.live?privateStudy:JSON.parse(localStorage.getItem(studyKey())||'null'))||{notes:'',videos:{},decks:[
 ['Python',['What creates a function?','def'],['Which type stores key-value pairs?','dict']],
 ['Design',['What does RGB stand for?','Red, green, blue'],['What is kerning?','Spacing between two letters']],
 ['Mathematics',['Derivative of x²?','2x'],['Slope of a horizontal line?','0']]].map(([title,...pairs])=>({title,cards:pairs.map(([q,a])=>({q,a}))}))}
}
function saveStudy(){if(s.live)return queueStudy();try{localStorage.setItem(studyKey(),JSON.stringify(study))}catch{message('Browser storage is full. Changes could not be saved.',true)}}
function lab(){
 loadStudy()
 const tabs=['Decks','Quiz','Notebook','Playground','Whiteboard']
 main.innerHTML='<div class="vista"><h1>SkillLab</h1>'+people[u]+'</div><div class="chips">'+tabs.map(t=>action(t,'tab-'+t,t===tabName?'primary':'ghost')).join('')+'</div><section id="studio"></section>'
 const area=$('#studio')
 if(tabName==='Decks'){
 const cards=study.decks.flatMap(d=>d.cards)
 area.innerHTML=`<p>${cards.length} cards · ${cards.filter(c=>!c.due||c.due<=Date.now()).length} due · ${cards.reduce((n,c)=>n+(c.reviews||0),0)} reviews</p>${action('+ Create deck','newdeck','primary')}<div class="decks">${study.decks.map((d,i)=>{
 const n=d.cards.filter(c=>c.due>Date.now()).length,pct=Math.round(n*100/(d.cards.length||1))
 return `<article class="deck"><div style="--pct:${pct}%" class="meter"><b>${pct}%</b></div><h2 class="minor">${esc(d.title)}</h2><p>${d.cards.length} cards · ${d.cards.length-n} due</p>${action('Study','study-'+i,'primary')}${action('Manage','manage-'+i)}</article>`}).join('')}</div>`
 }else if(tabName==='Quiz'){
 const cards=study.decks.flatMap(d=>d.cards)
 study.quiz??={right:0,total:0}
 if(!cards.length){area.innerHTML=empty('Add cards to start a quiz.');return}
 const c=cards[study.quiz.total%cards.length]
 area.innerHTML=`<p id="score">Score · ${study.quiz.right} / ${study.quiz.total}</p><h2>${esc(c.q)}</h2><label>Your answer<input id="guess"></label>${action('Check answer','check','primary')}<p role="status" id="verdict"></p>${action('Next question','tab-Quiz')}`
 $('[data-id="check"]').onclick=e=>{
 const guess=$('#guess').value.trim()
 if(!guess)return message('Type your answer first.',true)
 const correct=guess.toLowerCase()===c.a.trim().toLowerCase()
 study.quiz.total++;if(correct)study.quiz.right++
 saveStudy();e.currentTarget.disabled=true;$('#guess').disabled=true
 $('#score').textContent='Score · '+study.quiz.right+' / '+study.quiz.total
 $('#verdict').textContent=correct?'Correct!':'Compare your answer with '+c.a
 }
 }else if(tabName==='Notebook'){
 area.innerHTML='<label>Notes · saved automatically<textarea id="notes" rows="12">'+esc(study.notes)+'</textarea></label>'
 $('#notes').oninput=e=>{study.notes=e.target.value;saveStudy()}
 }else if(tabName==='Playground'){
 area.innerHTML=`<label>JavaScript<textarea id="code" rows="8">${esc(study.code??'console.log([1, 2, 3].map(n => n ** 2))')}</textarea></label><button id="execute" class="primary">Run code</button><pre id="result" role="status"></pre>`
 $('#execute').onclick=()=>{
 study.code=$('#code').value;saveStudy()
 const output=$('#result');output.textContent='Running…'
 const frame=document.createElement('iframe');frame.sandbox='allow-scripts';frame.hidden=true
 frame.srcdoc=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; worker-src blob:"><script>onmessage=e=>{let worker=new Worker(URL.createObjectURL(new Blob(["onmessage=e=>{const out=[];console.log=(...a)=>out.push(a.join(' '));try{eval(e.data);postMessage(out.join(String.fromCharCode(10))||'Done')}catch(err){postMessage(String(err))}}"],{type:"text/javascript"})));worker.onmessage=r=>{parent.postMessage(String(r.data).slice(0,4000),'*');worker.terminate()};worker.postMessage(e.data);setTimeout(()=>worker.terminate(),1200)}</script>`
 function done(value){output.textContent=value;frame.remove();removeEventListener('message',listen);clearTimeout(timer)}
 function listen(e){if(e.source===frame.contentWindow)done(String(e.data).slice(0,4000))}
 addEventListener('message',listen);const timer=setTimeout(()=>done('Execution time exceeded.'),1800)
 frame.onload=()=>frame.contentWindow.postMessage(study.code,'*');area.append(frame)
 }
 }else{
 area.innerHTML='<canvas width="1000" height="450" id="board" aria-label="Drawing board"></canvas><button id="erase" class="ghost">Clear drawing</button>'
 const board=$('#board'),ctx=board.getContext('2d')
 if(study.drawing){const pic=new Image();pic.onload=()=>ctx.drawImage(pic,0,0);pic.src=study.drawing}
 const point=e=>[e.offsetX*1000/board.clientWidth,e.offsetY*450/board.clientHeight]
 board.onpointerdown=e=>{board.setPointerCapture(e.pointerId);ctx.strokeStyle='#393695';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(...point(e))}
 board.onpointermove=e=>{if(board.hasPointerCapture(e.pointerId)){ctx.lineTo(...point(e));ctx.stroke()}}
 board.onpointerup=()=>{study.drawing=board.toDataURL();saveStudy()}
 $('#erase').onclick=()=>{ctx.clearRect(0,0,1000,450);board.onpointerup()}
 }}
function manageDeck(){
 const d=study.decks[deckIndex]
 modal(`<h2>${esc(d.title)}</h2>${action('Rename','rename')}${action('Delete deck','deldeck')}<p>${d.cards.length} cards</p>${d.cards.map((c,i)=>`<div class="rank">${esc(c.q)} ${action('Edit','edit-'+i)}</div>`).join('')}${action('Add card','addcard','primary')}`)
}
function editor(type){
 const d=study.decks[deckIndex],card=type==='card',c=d?.cards[cardIndex]
 modal(`<h2>${card?'Flashcard':'Deck'}</h2><form id="editor"><label>${card?'Question':'Deck title'}<input required maxlength="120" value="${esc(card?c?.q||'':type==='rename'?d.title:'')}" id="front"></label>${card?`<label>Answer<textarea required maxlength="800" id="back">${esc(c?.a||'')}</textarea></label>`:''}<button class="primary">Save</button>${card&&c?action('Delete card','delcard'):''}</form>`)
 $('#editor').onsubmit=e=>{e.preventDefault();const q=$('#front').value.trim(),a=$('#back')?.value.trim();if(!q||card&&!a)return message('Complete all fields.',true)
 if(card)d.cards[cardIndex]={q,a};else if(type==='rename')d.title=q;else deckIndex=study.decks.push({title:q,cards:[]})-1
 saveStudy();go('lab');manageDeck()}
}
function review(){
 const d=study.decks[deckIndex];cardIndex=d.cards.findIndex(c=>!c.due||c.due<=Date.now())
 const c=d.cards[cardIndex]
 if(!c)return modal('<h2>No cards due</h2><p>New cards are ready immediately. Reviewed cards return on their next due date.</p>'+action('Manage cards','manage-'+deckIndex))
 modal(`<h2>${esc(c.q)}</h2>${action('Reveal answer','reveal','primary')}<div id="solution" hidden><p>${esc(c.a)}</p>${action('Again · 1 min','again')}${action('Got it · '+Math.min(60,(c.interval||.5)*2)+' days','got','primary')}</div>`)
}
const lessons=[['rfscVS0vtbw','Python for beginners'],['PkZNo7MFNFg','JavaScript essentials'],['HfTXHrWMGVY','Linear algebra'],['G3e-cpL7ofc','HTML and CSS']]
function stream(){
 loadStudy();const id=study.video||lessons[0][0],v=study.videos[id]??={notes:'',progress:0}
 main.innerHTML=`<h1>SkillStream</h1><p>${esc(lessons.find(x=>x[0]===id)?.[1]||'Your lesson')}</p><div class="watch"><div><iframe id="player" title="YouTube lesson" allowfullscreen src="https://www.youtube-nocookie.com/embed/${id}?enablejsapi=1&amp;origin=${encodeURIComponent(location.origin)}&amp;start=${Math.floor(Number(v.position)||0)}"></iframe><div class="transport"><div><button type="button" class="ghost" id="rewind" disabled aria-label="−10s · Back 10 seconds">−10s</button><output id="elapsed" aria-live="off">${stamp(v.position||0)} / --:--</output><button type="button" class="ghost" id="forward" disabled aria-label="+10s · Forward 10 seconds">+10s</button></div><input id="progress" type="range" min="0" max="1" value="0" disabled aria-label="Seek through video"><small id="watched">${v.progress}% complete</small></div><a class="external"  href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">Watch on YouTube ↗</a></div><div><label>Lesson notes<textarea id="videoNotes" rows="7">${esc(v.notes)}</textarea></label>${action('Ask about my notes','asknotes','primary')}${action('Make flashcard','clipcard')}${action('Mark complete','finishvideo')}</div></div><label>YouTube link<input id="yt" type="url" placeholder="Paste a video URL"></label>${action('Load lesson','loadvideo')}<h2>Lesson library</h2>${rail([...lessons,...Object.keys(study.videos).filter(k=>!lessons.some(l=>l[0]===k)).map(k=>[k,'Video '+k])].map(([k,t])=>action(esc(t)+' · <span data-pct="'+esc(k)+'">'+(study.videos[k]?.progress||0)+'%</span>','video-'+esc(k),'badge')))}`
 const player=$('#player')
 $('#yt').onkeydown=e=>{if(e.key==='Enter')$('[data-id=loadvideo]').click()}
 $('[data-id="finishvideo"]').onclick=()=>{v.progress=100;v.position=0;saveStudy();go('stream')}
 $('[data-id="clipcard"]').onclick=()=>{
 if(!v.notes.trim())return message('Add a lesson note first.',true)
 let i=study.decks.findIndex(d=>d.title==='Video notes')
 if(i<0)i=study.decks.push({title:'Video notes',cards:[]})-1
 deckIndex=i;cardIndex=study.decks[i].cards.length;tabName='Decks';editor('card');$('#back').value=v.notes.slice(0,800)
 }
 $('#videoNotes').oninput=e=>{v.notes=e.target.value;saveStudy()}
 bindTransport(player,v,id)
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do="extra"]');if(!el)return
 const id=el.dataset.id,k=id.slice(id.indexOf('-')+1),d=study?.decks[deckIndex]
 if(id==='toggle3d'){
 const on=$('.opening').classList.toggle('space')
 $('.showcase').hidden=!on;window.scrollTo({top:0,behavior:'instant'});document.dispatchEvent(new Event('scenechange'))
 el.textContent=on?'Valley view ↗':'3D view ↗'
 el.setAttribute('aria-pressed',String(on))
 }
 if(id==='menu')menu()
 if(id==='discover')$('.chapter').scrollIntoView({behavior:reduced.matches||localStorage.motion==='off'?'auto':'smooth'})
 if(id==='faq')document.querySelectorAll('.chapter details')[2].scrollIntoView()
 if(id==='info')modal('<h2>SkillSwap</h2><p>A peer learning exchange for SDG 4. Fictional members share time credits. Roll no. 2601010037.</p>')
 if(id.startsWith('palette-')){applyTheme(k);dlg.close()}
 if(id==='motion'){$('.view')?.style.removeProperty('transform');localStorage.motion=localStorage.motion==='off'?'on':'off';applyTheme(localStorage.universeTheme);dlg.close()}
 if(id.startsWith('subject-')||id.startsWith('skill-')||id==='match'){
 if(id==='subject-1')return go('tutor')
 go('market')
 if(id==='match')mode='For you'
 else if(id.startsWith('skill'))filter.q=offer(s,+k).title
 else if([0,2,4].includes(+k))filter.category=['Coding','','Design','','Languages'][k]
 else filter.q=({3:'Calculus',5:'Physics',6:'Public Speaking'})[k]||''
 market();decorate();$('.sectionhead').scrollIntoView()}
 if(id==='schedule'||id.startsWith('date-')){dlg.close();go('sessions');calendar=true;day=id==='schedule'?dateKey(clock()):k;go('sessions',false)}
 if(id==='clearChat'){window.speechSynthesis?.cancel();if(tutorBusy)return message('Wait for the reply first.');tutorHistory=[];go('tutor')}
 if(id==='saveChat'){
 const reply=tutorHistory.filter(m=>m.role==='assistant').at(-1)
 if(!reply)return message('Ask a question first.',true)
 loadStudy();study.notes+=(study.notes?'\n\n':'')+reply.text;saveStudy();tabName='Notebook';go('lab')
 }
 if(id==='voice'&&!window.speechSynthesis)return message('Speech is unavailable in this browser.',true)
 if(id==='voice'&&window.speechSynthesis){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance([...document.querySelectorAll('.tutorReply:not([hidden]) p')].at(-1)?.textContent||''))}
 if(id==='board'||id.startsWith('tab-')){tabName=id==='board'?'Whiteboard':k;go('lab')}
 if(id==='newdeck'||id==='rename')editor(id)
 if(id.startsWith('manage-')){deckIndex=+k;manageDeck()}
 if(id.startsWith('study-')){deckIndex=+k;review()}
 if(id==='addcard'||id.startsWith('edit-')){cardIndex=id==='addcard'?d.cards.length:+k;editor('card')}
 if(id==='deldeck')modal('<h2>Delete this deck and its cards?</h2>'+action('Delete','confirmdeck'))
 if(id==='confirmdeck'){study.decks.splice(deckIndex,1);saveStudy();dlg.close();go('lab')}
 if(id==='delcard'){d.cards.splice(cardIndex,1);saveStudy();go('lab');manageDeck()}
 if(id==='reveal'){el.hidden=true;$('#solution').hidden=false}
 if(id==='got'||id==='again'){const c=d.cards[cardIndex];c.reviews=(c.reviews||0)+1;c.interval=id==='got'?Math.min(60,(c.interval||.5)*2):0;c.due=Date.now()+(c.interval*86400000||60000);saveStudy();go('lab');review()}
 if(id==='loadvideo'||id.startsWith('video-')){
 const video=id==='loadvideo'?videoId($('#yt').value):k
 if(!video)return message('Enter a YouTube video link.',true)
 study.video=video;study.videos[video]??={notes:'',progress:0};const t=videoTime($('#yt').value);if(id==='loadvideo'&&t)study.videos[video].position=t;saveStudy();go('stream')}
 if(id==='asknotes'){const notes=$('#videoNotes').value;if(!notes.trim())return message('Add notes before asking.',true);go('tutor');$('#tutorQuestion').value='Help me understand this lesson: '+notes.slice(0,600);$('#tutorQuestion').focus()}
})
function cloudUI(){if(s.live)return '<h2 class="minor">Study sync</h2><p>Flashcards, notebook, whiteboard, quiz scores and lesson progress save to your account. Reload to see changes from another device.</p>';return '<h3>Study backup</h3><p>Save decks, notes and progress for this demo member with an anonymous Firebase ID on this browser.</p>'+action('Back up','backup')+action('Restore','restore')}
document.addEventListener('click',async e=>{
 const id=e.target.closest('button')?.dataset.id
 if(!['backup','restore','restorenow'].includes(id))return
 if(id==='restore')return modal('<h2>Replace this member’s local study data?</h2>'+action('Restore cloud copy','restorenow'))
 dlg.close()
 const member=u
 try{
 const config=await fetch('/api/config').then(r=>r.json())
 if(!config.apiKey)return message('Firebase backup is not connected. Local saving is active.',true)
 const [app,auth,db]=await Promise.all(['app','auth','firestore'].map(k=>import('https://www.gstatic.com/firebasejs/11.10.0/firebase-'+k+'.js')))
 const project=app.getApps()[0]||app.initializeApp(config),session=auth.getAuth(project)
 await session.authStateReady()
 const user=session.currentUser||(await auth.signInAnonymously(session)).user
 const ref=db.doc(db.getFirestore(project),'learners',user.uid,'studies',String(member))
 if(member!==u)return
 if(id==='backup'){loadStudy();await db.setDoc(ref,{payload:JSON.stringify(study)});message('Study backup saved.')}
 else{const snap=await db.getDoc(ref);if(member!==u)return;if(!snap.exists())return message('No backup yet.',true)
 const data=JSON.parse(snap.data().payload)
 if(!Array.isArray(data.decks)||data.decks.some(d=>!Array.isArray(d.cards)||d.cards.some(c=>typeof c.q!=='string'||typeof c.a!=='string'||['reviews','interval','due'].some(k=>k in c&&!Number.isFinite(c[k]))))||!data.videos||Object.values(data.videos).some(v=>!Number.isFinite(v.progress))||data.video&&!/^[\w-]{11}$/.test(data.video))throw Error()
 localStorage.setItem(studyKey(),JSON.stringify(data));message('Study data restored.')}
 }catch{message('Backup unavailable. Check Firebase settings or connection.',true)}
})

const clockFormat=new Intl.DateTimeFormat('en-IN',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true,timeZoneName:'short'})
function updateTime(){
 const now=new Date(clock())
 const live=$('[data-live]')
 if(live){live.textContent=clockFormat.format(now);live.dateTime=now.toISOString()}
 if($('[data-today]'))$('[data-today]').textContent=now.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})
 const up=$('#nextLesson')
 if(up){const html=nextLesson();if(html!==up.outerHTML)up.outerHTML=html}
}
function nextLesson(){
 const t=clock(),b=s.sessions.filter(b=>(b.user===u||b.mentor===u)&&b.status==='Booked'&&b.start+b.duration*60000>t).sort((a,b)=>a.start-b.start)[0]
 const mins=b?Math.ceil((b.start-t)/60000):0
 return `<section id="nextLesson">${b?`<small>${b.mentor===u?'Teaching':'Learning'} · ${mins>0?'Starts in '+Math.floor(mins/60)+'h '+mins%60+'m':'In progress'}</small><h2 class="minor">${esc(offer(s,b.offer).title)}</h2>${dt(b.start)}`:'No upcoming sessions. '+navTo('Explore skills','market')}</section>`
}
function reviewList(votes){
 if(!votes.length)return '<h3>Learner reviews</h3><p>No reviews yet. Only learners who completed a session can rate it.</p>'
 const sorted=[...votes].sort((a,b)=>(b.ratedAt||b.start)-(a.ratedAt||a.start))
 const bars=[5,4,3,2,1].map(n=>{
 const count=votes.filter(b=>b.stars===n).length
 return `<div class="distribution"><span>${n} ★</span><meter min="0" max="${votes.length}" value="${count}" aria-label="${n} stars"></meter>${count}</div>`}).join('')
 return '<h3>Learner reviews</h3>'+bars+sorted.map(b=>`<article class="review"><div class="row">${avatar(b.user)}<b>${people[b.user]}</b><small>${s.live?'Completed session':b.sample?'Sample review':'Demo session'}</small></div><strong aria-label="${b.stars} out of 5 stars">${'★'.repeat(b.stars)}${'☆'.repeat(5-b.stars)}</strong><small>${esc(offer(s,b.offer).title)} · ${new Date(b.ratedAt||b.start).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}</small>${b.review?'<p>'+esc(b.review)+'</p>':''}</article>`).join('')
}
function showReviews(id){
 const votes=(s.reviews||s.sessions).filter(b=>b.offer===id&&b.stars)
 modal('<h2>'+esc(offer(s,id).title)+'</h2><p>'+(votes.length?rating(s,{id}).toFixed(1)+' / 5 · '+votes.length+' ratings':'New offer')+'</p>'+reviewList(votes))
}
function reviewForm(id){
 const b=s.sessions.find(b=>b.id===id)
 modal(`<h2>Rate your session</h2><p>${esc(offer(s,b.offer).title)} · ${people[b.mentor]}</p><form id="reviewForm" data-id="${id}"><fieldset><legend>Choose one rating</legend><div class="stars">${[1,2,3,4,5].map(n=>`<label><input type="radio" required name="stars" value="${n}"><span>${n} ★</span></label>`).join('')}</div></fieldset><label>Review (optional)<textarea rows="4" maxlength="350" name="review" placeholder="What helped you learn?"></textarea></label><small>Your rating and review will be visible to others. You can submit once.</small><button class="primary">Submit review</button></form>`)
}

function videoId(value){
 try{
 const url=lessonUrl(value),host=url.hostname.replace(/^(www|m|music)\./,'')
 if(!['https:','http:'].includes(url.protocol))return
 const id=host==='youtu.be'?url.pathname.split('/')[1]:['youtube.com','youtube-nocookie.com'].includes(host)?url.searchParams.get('v')||url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1]:null
 if(id&&/^[\w-]{11}$/.test(id))return id
 }catch{}
}
function memberAnswer(question){
 const q=question.toLowerCase()
 if(/my balance|my credits|how many credits do i|mera balance|mere credit|मेरे क्रेडिट/.test(q))return people[u]+' · '+credits(balance(s,u))+' available. '+active(s,u).length+' of 3 active bookings. See Wallet for your full ledger.'
 if(/my next|my schedule|meri class|अगली क्लास/.test(q)){
 const b=[...own(),...teaching()].filter(b=>b.status==='Booked'&&b.start+b.duration*60000>clock()).sort((a,b)=>a.start-b.start)[0]
 return b?(b.user===u?'Learning':'Teaching')+' · '+offer(s,b.offer).title+' · '+dt(b.start)+' · '+tz+' · '+b.id:'No upcoming sessions for '+people[u]+'. Explore Skills to book one.'
 }
 if(/what should i study|recommend|suggest a skill/.test(q)){
 const now=clock(),seen=own().filter(b=>b.status!=='Cancelled').map(b=>offer(s,b.offer).category)
 const score=o=>Number(seen.includes(o.category))*6+rating(s,o)
 const options=s.offers.filter(o=>!o.archived&&o.slots.some(t=>!reason(s,u,o,t,now))).sort((a,b)=>score(b)-score(a))
 return options.length?'Available for your current schedule and balance · '+options.slice(0,3).map(o=>o.title+' ('+credits(o.cost)+')').join(', ')+'. Search by title in Marketplace.':'No matching sessions right now. Check your active bookings and wallet.'
 }
}

function portrait(value){
 if(/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(value))return `<img class="portrait" alt="" src="${value}">`
 const i=Number(value)||0
 const [bg,face,trim]=[['#392576','#eee0ff','#ad84ff'],['#183741','#aaffde','#28b58a'],['#55273c','#ffe8dd','#ff8565'],['#17357a','#ddeaff','#43bdff'],['#54371c','#fff4bb','#ffa735'],['#4c215d','#ffdcff','#ef81c7'],['#1d3752','#befaff','#41e0dd'],['#313557','#e4ffcf','#8acc54']][i]||[]
 const hat=['M4 11V4H7V7H17V4H20V11Z','M6 10V6H10V3H14V6H18V10Z','M4 11V6H7V4H16V6H19V9H22V11Z','M3 14V8H6V5H18V8H21V14H18V9H6V14Z','M5 10V4H8V7H11V3H13V7H16V4H19V10Z','M3 11V5H8V8H16V5H21V11Z','M5 11V6H11V2H13V6H19V11Z','M3 11V8H7V5H10V3H14V5H17V8H21V11Z'][i]
 return `<svg class="portrait" aria-hidden="true" viewBox="0 0 24 24" shape-rendering="crispEdges"><path fill="${bg}" d="M0 0h24v24H0z"/><path fill="${trim}" d="M5 24v-3h4v-3h6v3h4v3z"/><rect x="5" y="8" width="14" height="11" rx="3" fill="${face}"/><path fill="${trim}" d="${hat}"/><path fill="#181c35" d="M8 12h2v3H8zm6 0h2v3h-2zm-3 4h2v1h-2z"/></svg>`
}
function portraitPicker(kind){
 return `<fieldset class="portraits"><legend>Profile picture</legend><div class="choices">${Array.from({length:8},(_,i)=>`<button type="button" data-face="${i}" aria-label="Avatar ${i+1}" aria-pressed="${kind==='register'&&!i}">${portrait(i)}</button>`).join('')}</div><div class="uploadLine"><button class="ghost" type="button" data-upload>Upload photo</button><input hidden type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose profile photo"><span class="preview"></span></div><small>${kind==='login'?'Leave blank to keep your saved picture.':'Stored only on this device.'}</small></fieldset>`
}
function setPortrait(form,value){
 form.dataset.portrait=value
 form.querySelectorAll('[data-face]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.face===value)))
 form.querySelector('.preview').innerHTML=value.length>1?portrait(value):''
}
document.addEventListener('click',e=>{
 const pick=e.target.closest('[data-face],[data-upload]')
 if(!pick)return
 const file=pick.form.querySelector('[type=file]')
 if(pick.dataset.face!==undefined){file.value='';setPortrait(pick.form,pick.dataset.face)}
 else file.click()
})
document.addEventListener('change',async e=>{
 const file=e.target.files?.[0]
 if(!file||!e.target.closest('.portraits'))return
 const form=e.target.form,submit=form.querySelector('.primary')
 submit.disabled=true
 try{
 if(file.size>5*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error()
 const photo=await createImageBitmap(file)
 const c=document.createElement('canvas'),size=Math.min(photo.width,photo.height)
 c.width=c.height=160
 const ctx=c.getContext('2d');ctx.fillStyle='#252448';ctx.fillRect(0,0,160,160)
 ctx.drawImage(photo,(photo.width-size)/2,(photo.height-size)/2,size,size,0,0,160,160)
 photo.close()
 if(e.target.files[0]===file)setPortrait(form,c.toDataURL('image/jpeg',.85))
 }catch{message('Choose a valid JPG, PNG or WebP photo up to 5 MB.',true)}
 finally{submit.disabled=false}
})

function lessonUrl(raw){
 const value=raw.trim()
 return new URL(/^https?:\/\//i.test(value)?value:'https://'+value)
}
function videoTime(raw){
 try{
 const args=lessonUrl(raw).searchParams,t=args.get('t')||args.get('start')||''
 const parts=t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/)
 return parts?Math.min(86400,(+parts[1]||0)*3600+(+parts[2]||0)*60+(+parts[3]||0)):0
 }catch{return 0}
}
function stamp(t){
 t=Math.max(0,Math.floor(t))
 return [Math.floor(t/3600)||null,Math.floor(t/60)%60,t%60].filter(n=>n!==null).map(n=>String(n).padStart(2,'0')).join(':')
}
let releasePlayer=()=>{}
function bindTransport(player,v,id){
 const origin='https://www.youtube-nocookie.com',seek=$('#progress'),back=$('#rewind'),forward=$('#forward'),elapsed=$('#elapsed'),pct=$('#watched')
 let duration=0,time=v.position||0,lastSaved=time,editing=false,target=null,until=0
 const post=data=>player.contentWindow?.postMessage(JSON.stringify(data),origin)
 const listen=()=>post({event:'listening',id:1,channel:'widget'})
 player.onload=listen
 let attempts=0
 const retry=setInterval(()=>{if(duration||++attempts>8)clearInterval(retry);else listen()},750)
 function show(seconds){
 elapsed.textContent=stamp(seconds)+' / '+stamp(duration)
 seek.value=seconds
 seek.setAttribute('aria-valuetext',elapsed.textContent)
 }
 function record(seconds,ended=false,force=false){
 time=Math.min(duration,Math.max(0,seconds))
 show(time)
 v.position=ended?0:Math.floor(time)
 v.progress=ended?100:Math.max(v.progress,Math.floor(time*10000/duration)/100)
 pct.textContent=v.progress+'% complete'
 const label=$('[data-pct="'+id+'"]')
 if(label)label.textContent=v.progress+'%'
 if(force||ended||Math.abs(v.position-lastSaved)>=2){lastSaved=v.position;saveStudy()}
 }
 function jump(seconds){
 if(!duration)return
 target=Math.min(duration,Math.max(0,seconds));until=performance.now()+1600
 post({event:'command',func:'seekTo',args:[target,true],id:1,channel:'widget'})
 record(target,false,true)
 }
 back.onclick=()=>jump(time-10);forward.onclick=()=>jump(time+10)
 seek.oninput=()=>{editing=true;show(+seek.value)}
 seek.onchange=()=>{editing=false;jump(+seek.value)}
 seek.onpointercancel=()=>{editing=false}
 function receive(e){
 if(e.origin!==origin||e.source!==player.contentWindow)return
 let data
 try{data=JSON.parse(e.data)}catch{return}
 if(data.event==='onError'){pct.textContent='This video cannot play here. Try the YouTube link below.';return}
 const info=data.info
 if(Number.isFinite(info?.duration)&&info.duration>0){
 duration=info.duration;seek.max=Math.ceil(duration);seek.disabled=back.disabled=forward.disabled=false
 }
 if(!duration||editing||!Number.isFinite(info?.currentTime))return
 if(target!==null&&Math.abs(info.currentTime-target)>2&&performance.now()<until)return
 target=null
 if(data.event==='initialDelivery'&&time>1&&info.currentTime===0){show(Math.min(time,duration));return}
 record(info.currentTime,info.playerState===0)
 }
 window.addEventListener('message',receive)
 const flush=()=>{if(lastSaved!==v.position){saveStudy();lastSaved=v.position}}
 window.addEventListener('pagehide',flush)
 releasePlayer=()=>{flush();clearInterval(retry);window.removeEventListener('message',receive);window.removeEventListener('pagehide',flush);releasePlayer=()=>{}}
}
