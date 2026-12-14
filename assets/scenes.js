import * as T from './three.module.min.js'
const mobile=innerWidth<720, reduce=matchMedia('(prefers-reduced-motion: reduce)')
let renderer,scene,camera,env,root,activeName,light,frame=0,objects=[],last=0
function setup(){
 renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 renderer.setPixelRatio(1)
 renderer.setSize(mobile?560:900,mobile?350:562,false)
 renderer.toneMapping=T.ACESFilmicToneMapping
 scene=new T.Scene()
 camera=new T.PerspectiveCamera(34,1.6,.1,40);camera.position.z=7
 const sky=document.createElement('canvas');sky.width=1024;sky.height=512
 const c=sky.getContext('2d')
 c.fillStyle='#151038';c.fillRect(0,0,1024,512)
 for(const [x,y,w,h,color] of [[0,60,640,68,'white'],[0,190,82,270,'#42dbff'],[200,330,370,55,'#e566ff'],[690,100,45,380,'white'],[805,170,210,125,'#728aff'],[0,430,1024,18,'white']]){
 c.fillStyle=color;c.fillRect(x,y,w,h)}
 env=new T.CanvasTexture(sky);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;scene.environment=env;scene.environmentIntensity=2.4
 light=new T.PointLight(0x52eaff,65);light.position.set(3,2,3);scene.add(light)
 const rim=new T.PointLight(0xff71de,90);rim.position.set(-3,2,1);scene.add(rim)
 scene.add(new T.HemisphereLight(0xffffff,0x6855ff,1.3))
}
function build(name){
 if(root){scene.remove(root);root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}
 root=new T.Group();scene.add(root);objects=[]
 const style=getComputedStyle(document.body),a=style.getPropertyValue('--beam').trim(),b=style.getPropertyValue('--shine').trim()
 light.color.set(b)
 function mesh(g,color,props={},x=0,y=0,z=0){
 const m=new T.Mesh(g,new T.MeshPhysicalMaterial({color,roughness:.18,metalness:.77,clearcoat:1,...props}))
 m.position.set(x,y,z);root.add(m);return m}
 const ring=(r,t,col,z=0)=>mesh(new T.TorusGeometry(r,t,16,112),col,{},0,0,z)
 const orb=(r,col,x,y,z,p)=>mesh(new T.SphereGeometry(r,28,20),col,p,x,y,z)
 if(name==='infinity'||name==='bridge'){
 for(let i=0;i<5;i++){
 const pts=Array.from({length:200},(_,j)=>{const t=j*Math.PI/100,h=i*Math.PI/2+t*3,r=i?.205:0;return new T.Vector3(2.42*Math.sin(t),1.17*Math.sin(2*t)+r*Math.cos(h),.55*Math.cos(t)+r*Math.sin(h))})
 mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),240,i?.039:.328,24,true),[a,b,'#f795ff','#ecf6ff',a][i],i?{emissive:[a,b,'#f795ff',b,a][i],emissiveIntensity:.35}:{metalness:.36,transmission:.36,ior:1.51,iridescence:1,roughness:.09,thickness:.65})}
 if(name==='bridge')for(let i of [-1,1])orb(.48,b,i*2.37,0,.3)
 }else if(name==='cluster'){
 for(let i=0;i<106;i++){
 const t=i*2.39996,r=1.15+.4*Math.sin(i*7.52),y=Math.cos(i*7.52)*.46
 const m=orb(.135+.19*(.5+.5*Math.cos(i*13.8)),i%9===0?b:i%3?a:'#35237e',r*Math.cos(t),r*Math.sin(t),y,{metalness:.3,roughness:.25})
 objects.push([m,m.position.clone()])}
 orb(.53,b,0,0,0,{emissive:b,emissiveIntensity:1.3})
 }else if(name==='token'){
 mesh(new T.CylinderGeometry(1.42,1.42,.27,96),'#efad46').rotation.x=Math.PI/2
 for(let r of [1.2,1.39])ring(r,.04,'#fffac3',.15)
 for(let i of [-.42,.42])ring(.42,.095,'#ffefa1',.18).position.x=i
 }else{
 const core=name==='core',portal=name==='portal'
 orb(core?.63:.4,b,0,0,0,{emissive:b,emissiveIntensity:1.2})
 for(let i=0;i<5;i++){const m=ring(.8+.19*i,i%2?.043:.115,i%2?b:a)
 m.rotation.set(core||portal?.18*i:.71*i,core?.1*i:i*.85,i);objects.push([m])}
 for(let i=0;i<(core?48:8);i++){
 const t=i*2*Math.PI/(core?48:8),x=1.48*Math.cos(t),y=1.48*Math.sin(t)
 if(core)mesh(new T.BoxGeometry(.15,.39,.4),i%4?'#344360':b,{},x,y,.2).rotation.z=t+1.57
 else orb(.15,i%2?b:a,x,y,Math.sin(t*3))}
 }}
let drag=0,aim=0,prev
document.addEventListener('pointerdown',e=>{if(e.target.matches('.model')){prev=e.clientX;e.target.setPointerCapture(e.pointerId)}})
document.addEventListener('pointermove',e=>{if(prev!=null){aim+=(e.clientX-prev)*.012;prev=e.clientX}})
for(let k of ['pointerup','pointercancel'])document.addEventListener(k,()=>prev=null)
let pending=false
const visible=new Set()
function schedule(){if(!pending&&visible.size&&!document.hidden){pending=true;requestAnimationFrame(draw)}}
function draw(ms){
 pending=false
 const paused=reduce.matches||document.body.dataset.motion==='off'
 if(!paused)schedule()
 if(document.hidden||(!paused&&ms-last<(mobile?40:25)))return
 last=ms
 const still=reduce.matches||document.body.dataset.motion==='off'
 const targets=[...visible].filter(el=>el.isConnected)
 let best=Infinity,primary
 for(const el of targets){
 const r=el.getBoundingClientRect(),distance=Math.abs(r.top+r.height/2-innerHeight/2)
 if(r.width&&distance<best){best=distance;primary=el}
 }
 for(const el of targets){
 if(!paused&&el!==primary)continue
 const rect=el.getBoundingClientRect()
 if(rect.bottom<0||rect.top>innerHeight||!rect.width)continue
 const name=el.dataset.scene,id=name+document.body.dataset.theme
 if(still&&el.dataset.drawn===id)continue
 if(!renderer)setup()
 if(activeName!==id){build(name);activeName=id}
 const t=still?0:ms*.001,scroll=still?0:(rect.top+rect.height/2)/innerHeight-.5
 drag+=(aim-drag)*.09
 root.rotation.set(.16*Math.sin(t)+scroll*.35,(still?0:drag)+.32*Math.sin(t*.72)+scroll*.52,.07*Math.sin(t*.65))
 root.position.y=.068*Math.sin(t*1.5)
 if(name==='cluster'){root.rotation.z=t*.34;for(const [m,p] of objects)m.position.copy(p).multiplyScalar(1+.105*Math.sin(3*t+p.x*2+p.y))}
 else objects.forEach(([m],i)=>{m.rotation.z=t*(i%2?1:-1)*.5;if(name==='rings')m.rotation.y=t*.52+i*.85})
 if(name==='core')root.rotation.z=t*(document.querySelector('#tutorTyping:not([hidden])')?2:.28)
 renderer.render(scene,camera)
 if(!el.width||el.width!==renderer.domElement.width){el.width=renderer.domElement.width;el.height=renderer.domElement.height}
 const ctx=el.getContext('2d');ctx.clearRect(0,0,el.width,el.height);ctx.drawImage(renderer.domElement,0,0)
 el.dataset.drawn=id
 }}
if(document.createElement('canvas').getContext('webgl2')){
 const observer=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting&&e.target.isConnected)visible.add(e.target);else visible.delete(e.target)
 schedule()
 })
 function mount(){
 observer.disconnect();visible.clear()
 document.querySelectorAll('.model').forEach(el=>observer.observe(el))
 }
 mount()
 document.addEventListener('scenechange',mount)
 new MutationObserver(mount).observe(document.querySelector('main'),{childList:true})
 new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['data-theme','data-motion']})
 document.addEventListener('visibilitychange',schedule)
 reduce.addEventListener('change',schedule)
}
