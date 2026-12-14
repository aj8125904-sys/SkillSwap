function sky(hero){
  const W=540,H=124
  let seed=28314
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  function layer(){
    const el=document.createElement('canvas')
    el.setAttribute('aria-hidden','true');el.width=W; el.height=H; hero.prepend(el)
    return el.getContext('2d')
  }
  const fg=layer(), mid=layer(), back=layer()
  let ctx=back
  function fill(col,x,y,w=1,h=1){ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
  function disc(col,x,y,r){
    for(let i=-r;i<=r;i++){
      const m=Math.floor(Math.sqrt(r*r-i*i))
      fill(col,x-m,y+i,m*2+1)
    }
  }
  function line(col,x,y,a,b){
    const l=Math.max(Math.abs(a-x),Math.abs(b-y))
    for(let i=0;i<=l;i++)fill(col,x+(a-x)*i/l,y+(b-y)*i/l)
  }
  for(let i=0;i<245;i++){
    let x=rand()*W,y=rand()*98
    fill(['#5374b6','#769ee0','#fcfab4'][i%3],x,y)
    if(i%13===0){fill('#a2d9ff',x-1,y,3);fill('#fffde3',x,y-2,1,5)}
  }
  for(let i=0;i<24;i++){
    let x=260+rand()*280,y=40+rand()*60
    for(let j=0;j<4;j++)fill('#7881fb44',x+rand()*12,y+j*2,Math.floor(rand()*27)+4,2)
  }
  for(let j=0;j<3;j++){
    for(let x=130;x<540;x++){
      let y=92+j*12+Math.sin(x*.07+j*3)*6+Math.sin(x*.15)*2+rand()*3
      fill(['#6973da','#394eaa','#203779'][j],x,y,1,60)
    }
  }
  function tree(x,y,h){
    fill('#182648',x-1,y-h,2,h)
    for(let k=0;k<3;k++)for(let i=0;i<h*.35;i++){
      let w=Math.floor(i*.67)
      fill('#173965',x-w,y-h+k*h*.24+i,w*2+1,1)
      fill(k===0?'#85e3ba':'#4cbf9c',x-w,y-h+k*h*.24+i,w+1,1)
    }
  }
  function isle(x,y,r){
    for(let j=-r;j<=r;j++){
      const l=1-Math.abs(j/r), h=Math.floor(l*r*(.35+rand()*.23)+rand()*3)
      const t=y+Math.floor(l*4)
      fill(['#152649','#202d62','#293e84','#101e48'][Math.abs(Math.floor(j/4))%4],x+j,t,1,h)
      fill('#367395',x+j,t,1,Math.floor(rand()*5)+3)
      fill('#67cea7',x+j,t-2,1,Math.floor(rand()*4)+2)
      fill('#bef587',x+j,t-3,1,2)
    }
  }
  ctx=mid
  disc('#7d6bd2',332,31,14);disc('#c8afff',329,29,11)
  for(let j=-23;j<=23;j++)if(Math.abs(j)>13||j<10)fill('#eddbff',332+j,34-j*.31,1,2)
  for(let j=-21;j<=21;j++)fill('#a68ee6',332+j,37-j*.31)
  isle(493,58,22);tree(493,58,23);tree(504,58,14)
  isle(287,84,18);tree(284,84,18);tree(293,84,11)
  ctx=fg
  isle(400,83,64)
  for(const [x,h] of [[351,19],[362,30],[369,17],[438,31],[452,18]])tree(x,83,h)
  function tower(x,y,w,h){
    fill('#101e49',x-w-1,y-h,w*2+3,h+1)
    fill('#7998d6',x-w,y-h,w*2,h)
    fill('#d3e5e9',x-w,y-h,w+3,h)
    for(let j=0;j<w*1.5;j++){
      const r=Math.ceil((w+3)*(1-j/(w*1.5)))
      fill('#192656',x-r-1,y-h-j,2*r+3,1)
      fill('#3957ad',x-r,y-h-j,2*r,1)
      fill('#71bcf2',x-r,y-h-j,r,1)
      if(j%4===0)fill('#233c83',x-r,y-h-j,2*r,1)
    }
    const tip=y-h-Math.ceil(w*1.5)
    fill('#ffe69f',x,tip-8,1,9);fill('#b4f57e',x+1,tip-8,8,3);fill('#9cd968',x+1,tip-5,5,1)
    for(let j=y-h+4;j<y-5;j+=10)for(let k=x-w+3;k<x+w-1;k+=6){
      fill('#293663',k,j,3,6);fill('#ffdc86',k,j+1,2,4)
    }
  }
  const base=ctx.getImageData(0,0,W,H)
  function paint(angle){
    ctx.putImageData(base,0,0)
    const towers=[[0,0,13,43],[22,0,10,33],[-22,0,9,29],[0,-21,8,26]]
      .map(([x,z,w,h])=>({x:401+x*Math.cos(angle)-z*Math.sin(angle),z:x*Math.sin(angle)+z*Math.cos(angle),w,h}))
      .sort((a,b)=>a.z-b.z)
    for(const t of towers)tower(Math.round(t.x),Math.round(81+t.z*.15),t.w,t.h)
    const gate=Math.round(401-19*Math.sin(angle))
    if(Math.cos(angle)>0.45){
      fill('#bcd4ee',gate-12,68,24,16);fill('#334878',gate-13,66,26,3)
      disc('#172950',gate,77,5);fill('#172950',gate-5,77,11,8)
      for(let j=0;j<4;j++)fill('#e3dcaf',gate-5-j*2,84+2*j,11+j*4,2)
    }
  }
  paint(0)
  let last=0,angle=0
  function orbit(t){
    if(!hero.isConnected)return
    if(!reduced.matches&&document.body.dataset.motion!=='off'&&!document.hidden&&t-last>=40){
      const r=hero.getBoundingClientRect()
      if(r.bottom>0&&r.top<innerHeight){
        angle+=Math.min(t-last,80)*Math.PI/11000
        paint(angle)
      }
      last=t
    }
    requestAnimationFrame(orbit)
  }
  requestAnimationFrame(orbit)
  hero.insertAdjacentHTML('beforeend','<i aria-hidden="true" class="meteor"></i><i aria-hidden="true" class="glint"></i><i aria-hidden="true" class="glint second"></i>')
}
