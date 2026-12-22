'use strict'
const $=s=>document.querySelector(s), modal=$('dialog'), view=$('#view'), list=$('#list'), words=$('#words'), next=$('#next'), start=$('#start'), music=$('#music'), full=$('#full'), reader=$('#reader'), cover=$('#cover')
let pos=0,idx=0,timer,playing=false,reading=false,ctx
const src=id=>(id[0]<='j'?'set1/':'set2/')+id+'.webp'+(id[0]>'j'?'?v=rain2':''),chapters=book.map((p,i)=>p[3]?i:-1).filter(i=>i>=0),pics=[],seen=new Set()
book.forEach(([t,id,c],i)=>{if(!seen.has(id)&&!id.startsWith('o')){pics.push(i);seen.add(id)}})
try{let n=Number(localStorage.getItem('rainPage'));if(book[n])pos=n}catch{}
for(let i=0;i<(matchMedia("(max-width:800px)").matches?10:40);i++){let b=document.createElement('i');b.style.cssText='top:'+Math.random()*110+'%;left:'+Math.random()*95+'%;animation-delay:-'+Math.random()*13+'s';$('#dust').append(b)}
let scene=$('#scene'), pendingId='', warm=null, serial=0
const retry=document.createElement('button')
retry.id='retryScene'
retry.textContent='图片加载失败，点此重试'
retry.hidden=true
reader.append(retry)
retry.onclick=()=>go(pos)
function showScene(id,alt){
 if(pendingId===id)return
 const turn=++serial
 retry.hidden=true
 pendingId=''
 if(scene.dataset.id===id)return
 pendingId=id
 function load(attempt){
  const img=new Image()
  img.alt=alt
  img.fetchPriority='high'
  img.onerror=()=>{
   if(turn!==serial)return
   if(!attempt){
    setTimeout(()=>{if(turn===serial)load(1)},450)
   }else{
    pendingId=''
    retry.hidden=false
   }
  }
  img.onload=async()=>{
   try{if(img.decode)await img.decode()}catch{}
   if(turn!==serial)return
   if(!img.naturalWidth){img.onerror();return}
   img.id='scene'
   img.dataset.id=id
   scene.replaceWith(img)
   scene=img
   $('#back').style.backgroundImage='url("'+img.src+'")'
   pendingId=''
  }
  const url=src(id)
  img.src=url+(attempt?(url.includes('?')?'&':'?')+'retry=1':'')
 }
 load(0)
}
function warmNext(n,id){
 if(navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||''))return
 let i=n+1
 while(i<book.length&&book[i][1]===id)i++
 if(i===book.length||warm?.dataset.id===book[i][1])return
 warm=new Image()
 warm.dataset.id=book[i][1]
 warm.fetchPriority='low'
 warm.src=src(book[i][1])
}
function home(){stop();reading=false;document.body.classList.remove('clean');reader.hidden=$('#nav').hidden=true;cover.hidden=$('#logo').hidden=false;start.firstElementChild.textContent=pos?'继续阅读':'开始阅读';start.title=names[book[pos][2]]}
function go(n){
 if(n<0)return
 if(n>=book.length){stop();pos=0;try{localStorage.removeItem('rainPage')}catch{}home();return}
 if(modal.open)modal.close()
 reading=true;reader.hidden=$('#nav').hidden=false;cover.hidden=$('#logo').hidden=true
 let [t,id,c,label]=book[n];pos=n
 showScene(id,labels[id]||names[c])
 warmNext(n,id)
 $('#chapter').textContent=names[c]+' ⌄'
 const first=chapters[c],total=(chapters[c+1]||book.length)-first
 $('#speaker').textContent=label?'第 '+String(c+1).padStart(2,'0')+' 章  ·  '+names[c].split('　')[1]:(book[n][4]||'旁白')
 words.textContent=t;words.scrollTop=0
 $('#progress').textContent=(pos-first+1)+' / '+total
 $('#track').style.width=(pos-first+1)*100/total+'%'
 $('#prev').disabled=!pos
 const atEnd=pos===book.length-1
 if(next.atEnd!==atEnd){
  next.atEnd=atEnd
  next.innerHTML=atEnd?'完 · 返回':'<svg><use href="#arrow"/></svg>'
 }
 try{localStorage.setItem('rainPage',pos)}catch{}
 clearTimeout(timer);if(playing&&pos===book.length-1)stop()
 if(playing)timer=setTimeout(()=>go(pos+1),Math.max(2900,t.length*238+800))
}
function stop(){playing=false;clearTimeout(timer);$('#auto').textContent='▷ 自动';$('#auto').classList.remove('active')}
function clean(){stop();document.body.classList.toggle('clean')}
function panel(g){
 stop();list.replaceChildren();$('.bar button').classList.toggle('active',!g);$('.bar button:nth-child(2)').classList.toggle('active',!!g)
 ;(g?pics:chapters).forEach((n,i)=>{let id=book[n][1],b=document.createElement('button'),img=new Image(),s=document.createElement('span');if(g){img=document.createElement('div');img.className='thumb';img.style.backgroundPosition=(i%10*100/9)+'% '+(Math.floor(i/10)*100/16)+'%'}else{img.loading='lazy';img.decoding='async';img.src=src(id);img.alt=''};s.textContent=g?String(i+1).padStart(2,'0')+' · '+labels[id]:names[i];b.append(img,s);b.onclick=()=>{if(!g)go(n);else{modal.close();idx=i;slide(0)}};list.append(b)})
 if(!modal.open)modal.showModal();list.scrollTop=0
}
function slide(d){idx=(idx+d+pics.length)%pics.length;let n=pics[idx],id=book[n][1];view.hidden=false;view.firstElementChild.src=src(id);$('#jump').textContent=labels[id]+'　·　从这里读 →';$('#jump').onclick=()=>{view.hidden=true;go(n)}}
function closeView(){view.hidden=true;panel(1);list.children[idx].scrollIntoView({block:'center'})}
modal.onclick=e=>{if(e.target===modal&&e.clientY<modal.getBoundingClientRect().top)modal.close()}
start.onclick=()=>go(pos);$('#prev').onclick=()=>go(pos-1);next.onclick=()=>go(pos+1)
$('#auto').onclick=()=>{if(playing)return stop();playing=true;$('#auto').textContent='Ⅱ 暂停';$('#auto').classList.add('active');go(pos)}
reader.onclick=e=>{
 // The button can replace its icon while the click bubbles. Use the original event path.
 if(e.composedPath().some(node=>node.tagName==='BUTTON'))return
 if(document.body.classList.contains('clean'))clean()
 else go(pos+1)
}
document.addEventListener('keydown',e=>{if(modal.open)return
 let d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0
 if(!view.hidden){if(d)slide(d);if(e.key==='Escape')closeView();return}
 if(!reading)return
 if(e.key==='Escape'){if(document.body.classList.contains('clean'))clean();else home();return}
 if(e.code==='Space'&&!e.target.closest?.('button')){e.preventDefault();d=1}
 if(d)go(pos+d)
})
let touch
reader.ontouchstart=e=>{touch=e.touches.length===1&&!e.target.closest('button')?e.touches[0]:null}
reader.ontouchcancel=()=>touch=null
reader.ontouchend=e=>{if(!touch)return;let dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;touch=null;if(Math.abs(dx)>55&&Math.abs(dx)>1.4*Math.abs(dy)&&e.cancelable){e.preventDefault();go(pos+(dx<0?1:-1))}}
document.onvisibilitychange=()=>{if(document.hidden)stop()}
if(!document.fullscreenEnabled)full.hidden=true
full.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
music.onclick=async()=>{
 if(!ctx){
 ctx=new (window.AudioContext||window.webkitAudioContext)()
 const buf=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate),a=buf.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*.023
 let rain=ctx.createBufferSource(),f=ctx.createBiquadFilter();rain.buffer=buf;rain.loop=true;f.frequency.value=1500;rain.connect(f).connect(ctx.destination);rain.start()
 let beat=0;function play(){if(ctx.state==='suspended')return
 let notes=[[50,57,64,66,73,69,66,64],[47,54,62,69,73,74,69,66],[43,50,59,62,69,66,64,62],[45,52,61,64,71,69,64,61]][beat++%4]
 notes.forEach((m,i)=>{let t=ctx.currentTime+i*.68,o=ctx.createOscillator(),v=ctx.createGain();o.frequency.value=440*2**((m-69)/12);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(i===0?.045:.033,t+.022);v.gain.exponentialRampToValueAtTime(.0001,t+3.8);o.connect(v).connect(ctx.destination);o.start(t);o.stop(t+4)})}
 await ctx.resume();play();setInterval(play,5440)
 }else if(ctx.state==='running')await ctx.suspend();else await ctx.resume()
 music.setAttribute('aria-pressed',ctx.state==='running')
}
home()
