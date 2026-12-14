'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const {createTutorHandler}=require('./tutor-handler.cjs')
const headers={'content-type':'application/json',host:'skillswap.example',origin:'https://skillswap.example'}
const payload=(question='How do credits work?',history=[])=>JSON.stringify({question,history})
test('tutor rejects malformed requests and foreign origins',async()=>{
  const run=createTutorHandler({env:{}})
  assert.equal((await run({method:'GET',headers})).status,405)
  assert.equal((await run({method:'POST',headers:{...headers,'content-type':'text/plain'},body:'{}'})).status,415)
  assert.equal((await run({method:'POST',headers,body:'not json'})).status,400)
  assert.equal((await run({method:'POST',headers,body:payload('')})).status,400)
  assert.equal((await run({method:'POST',headers:{...headers,origin:'https://other.example'},body:payload()})).status,403)
})
test('tutor gives a clear setup response when no server key is configured',async()=>{
  const run=createTutorHandler({env:{}})
  const result=await run({method:'POST',headers,body:payload()})
  assert.equal(result.status,503)
  assert.equal(result.body.configured,false)
  assert.match(result.body.error,/OPENAI_API_KEY/)
})
test('tutor sends bounded conversation to Responses API and returns its text',async()=>{
  let request
  const run=createTutorHandler({env:{OPENAI_API_KEY:'test-key',OPENAI_MODEL:'gpt-4.1-mini'},fetchImpl:async(url,options)=>{
    request={url,options}
    return{ok:true,status:200,json:async()=>({output:[{type:'message',content:[{type:'output_text',text:'Booking spends credits immediately.'}]}]})}
  }})
  const result=await run({method:'POST',headers,body:payload('How does booking work?',[{role:'user',text:'Hello'},{role:'assistant',text:'Hi there'}])})
  assert.equal(result.status,200)
  assert.equal(result.body.answer,'Booking spends credits immediately.')
  assert.equal(request.url,'https://api.openai.com/v1/responses')
  assert.equal(request.options.headers.Authorization,'Bearer test-key')
  const body=JSON.parse(request.options.body)
  assert.equal(body.model,'gpt-4.1-mini')
  assert.equal(body.max_output_tokens,360)
  assert.equal(body.store,false)
  assert.match(body.instructions,/2 hours/)
  assert.match(body.input,/Learner: Hello[\s\S]*Tutor: Hi there[\s\S]*Learner: How does booking work/)
})
test('tutor caps requests per client and resets the window',async()=>{
  let time=1000
  const run=createTutorHandler({env:{},limit:2,windowMs:10000,now:()=>time})
  assert.equal((await run({method:'POST',headers,body:payload(),ip:'client-1'})).status,503)
  assert.equal((await run({method:'POST',headers,body:payload(),ip:'client-1'})).status,503)
  assert.equal((await run({method:'POST',headers,body:payload(),ip:'client-1'})).status,429)
  time+=10001
  assert.equal((await run({method:'POST',headers,body:payload(),ip:'client-1'})).status,503)
})
test('Vercel function adapter returns the same JSON response contract',async()=>{
  const module=await import('./api/tutor.mjs')
  const request=new Request('https://skillswap.example/api/tutor',{method:'POST',headers:{'content-type':'application/json'},body:payload('What is a credit?')})
  const response=await module.default.fetch(request)
  assert.equal(response.status,503)
  assert.equal(response.headers.get('cache-control'),'no-store')
  assert.equal((await response.json()).configured,false)
})
