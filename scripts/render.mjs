export function render(config, data) {
  const {username,accent:mint}=config, white='#f3f7ff',grey='#adbdda',lav='#ad9bff',W=1080
  const fmt=n=>n==null?'—':n.toLocaleString('en-US')
  const txt=(x,y,t,size=16,color=white,weight=500,align='start',mono=false)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-family="${mono?'Consolas, monospace':'Segoe UI, Arial, sans-serif'}" font-weight="${weight}" text-anchor="${align}">${t}</text>`
  const box=(x,y,w,h,fill,r=0,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}" ${extra}/>`
  const dot=(x,y,r,fill,inside='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}">${inside}</circle>`
  const line=(d,col,width=1,more='')=>`<path d="${d}" stroke="${col}" stroke-width="${width}" fill="none" ${more}/>`
  const grad=(id,start,end)=>`<linearGradient id="${id}" x2="1" y2="1"><stop stop-color="${start}"/><stop offset="1" stop-color="${end}"/></linearGradient>`
  const anim=(key,vals,dur,begin=0)=>`<animate attributeName="${key}" values="${vals}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>`
  const svg=(id,h,body,defs='',a='#17214a',b='#080f21')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 ${h}" width="1080" height="${h}" role="img" aria-label="${id}"><defs>${grad(id,a,b)}<clipPath id="${id}clip">${box(0,0,W,h,white,24)}</clipPath>${defs}</defs><g clip-path="url(#${id}clip)">${box(0,0,W,h,`url(#${id})`)}${body}</g>${box(1,1,W-2,h-2,'none',23,'stroke="#ffffff" stroke-opacity=".11"')}</svg>`
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const stars=(n,h,start=0)=>repeat(n,i=>dot(start+(i*241+37)%(1080-start),(i*i*107+i*71+11)%h,i%4===0?1.6:.85,white,anim('opacity','.14;.93;.14',3+i%6,-i%5)))
  const label=(x,y,t,col=mint)=>txt(x,y,t,16,col,600,'start',true)
  const halo='<radialGradient id="moonlight"><stop stop-color="#8af9ee" stop-opacity=".46"/><stop offset="1" stop-color="#9987ff" stop-opacity="0"/></radialGradient>'
  let skyline=stars(71,198,515)+dot(868,105,192,'url(#moonlight)')+dot(868,105,63,'url(#luna)')
  skyline+=repeat(9,i=>line(`M800 ${114+i*6}h136`,'#353766',.8+i*.33,'opacity=".46"'))
  skyline+=`<g>${line('M0 0l67 17','url(#trail)',2)}<animateTransform attributeName="transform" type="translate" values="470 -20;1030 125;1030 125" keyTimes="0;.27;1" dur="6s" repeatCount="indefinite"/></g>`
  for(let k=0;k<3;k++){
    skyline+=repeat(23,i=>{
      let x=535+i*25-k*11,h=14+Math.round((i+5)/27*(23+((i*67+k*23)%111))*(1-k*.32)),y=222-h
      return box(x,y,26,h,['#42417a','#222d55','#0b132b'][k])+line(`M${x} ${y}h25`,['#9893e0','#6971ac','#3d5580'][k],1.2)+(i%5===2?line(`M${x+12} ${y}v-13`,'#9594d0',1.4)+dot(x+12,y-14,1.9,mint,anim('opacity','1;.1;1',2.7)):'')+repeat(Math.floor(h/9),j=>box(x+5+(j%3)*5,y+5+j*9,3,3,(j+i)%3?lav:mint,0,'opacity=".65"'))
    })
  }
  const hero=svg('Skyline',222,skyline+label(42,51,'GITHUB   /   CONTRIBUTION JOURNAL')+
    txt(39,125,username,55,white,750)+dot(49,173,5,mint,anim('r','4;6;4',3))+txt(66,179,'A year of code, one day at a time.',22,grey),halo+grad('luna','#e4fff9','#92cce7')+grad('trail','#303666',white),'#0b162b','#353063')
  if(!data)return {hero}
  const days=data.days
  if(!Array.isArray(days)||days.length<350||days.length>373)throw Error('Incomplete contribution year')
  const start=Date.parse(days[0].date),offset=new Date(start).getUTCDay()
  let total=0,best=0,run=0,active=0,peak=0
  const cells=days.map(({date,count},i)=>{
    if(!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isSafeInteger(count)||count<0||Date.parse(date)!==start+i*86400000)throw Error('Invalid calendar')
    total+=count; run=count?run+1:0; if(count)active++;best=Math.max(best,run);peak=Math.max(peak,count)
    return {date,count,c:Math.floor((i+offset)/7),r:(i+offset)%7}
  })
  const weeks=cells.at(-1).c+1
  const colors=['#273957','#247582','#29afa8','#55e7bf',mint]
  const level=n=>!n?0:n<3?1:n<6?2:n<10?3:4
  const mark=days[0].date+'  —  '+days.at(-1).date
  let scene=stars(49,328)+label(38,45,'01   /   CONTRIBUTION CITY')+txt(1040,45,mark,16,grey,500,'end',true)
  scene+=txt(36,112,fmt(total),50,white,750)+txt(39,141,'contributions in the last year',19,grey)
  const X=130, Y=226, dx=632/weeks, dy=4.4
  const p=(c,r,z=0)=>[+(X+(c-r)*dx).toFixed(1),+(Y+(c+r)*dy-z).toFixed(1)]
  const poly=(points,color,opacity=1)=>`<polygon points="${points.join(' ')}" fill="${color}" opacity="${opacity}"/>`
  scene+=poly([p(0,0,-11),p(weeks,0,-11),p(weeks,7,-11),p(0,7,-11)],'#070d20')
  for(const {c,r,count,date} of [...cells].sort((a,b)=>a.c+a.r-b.c-b.r)){
    const h=count?7+81*(count/peak)**.72:3
    const a=p(c,r,h),b=p(c+1,r,h),d=p(c,r+1,h),e=p(c+1,r+1,h)
    const face=colors[level(count)]
    scene+=`<g><title>${date} · ${count}</title>`+
      poly([d,e,p(c+1,r+1),p(c,r+1)],count?['','#1b4964','#1d6173','#207d85','#24a092'][level(count)]:'#1b2945')+
      poly([b,e,p(c+1,r+1),p(c+1,r)],count?['','#192f52','#1b4263','#215177','#256482'][level(count)]:'#101c33')
    if(count){
      for(let j=6;j<h-3;j+=7)scene+=line(`M${d[0]+2} ${d[1]+j}l7 2.6`,face,1.8,'opacity=".65"')
      scene+=line(`M${e[0]} ${e[1]}v${h}`,face,1,'opacity=".65"')
    }
    scene+=poly([a,b,e,d],face)+(count?`<polygon points="${[a,b,e,d].join(' ')}" fill="#ffffff" opacity="0">${anim('opacity','0;.58;0;0;0;0;0;0;0;0;0;0;0;0;0',7,+(c*.09).toFixed(2))}</polygon>`:'')+'</g>'
  }
  const stats=[['Active days',active],['Best streak',best==null?null:best+'d'],['Peak day',peak],['Public repos',data.repos],['Stars',data.stars],['Forks',data.forks]]
  scene+=box(783,83,262,411,'#080e23',18,'opacity=".64"')
  stats.forEach(([k,v],i)=>{
    const y=128+i*65
    scene+=txt(805,y,k,18,grey)+txt(1022,y+1,fmt(v),25,i<3?mint:white,700,'end')
    if(i<5)scene+=line(`M805 ${y+22}h217`,'#253452')
  })
  scene+=txt(38,513,'Taller buildings mean more contributions.',18,grey)+repeat(5,i=>box(600+i*27,499,20,15,colors[i],3))
  const city=svg('City',545,scene,'','#1c2047','#081529')
  const gx=48,gy=91,s=984/weeks
  let tank=label(38,45,'02   /   FISH TANK')+txt(1040,45,'Only empty days feed the fish.',18,grey,500,'end')
  tank+=repeat(12,i=>dot(45+((i*149)%988),290,2+i%4,'none',anim('cy','290;-10',9+i%5,-i)).replace('fill="none"','fill="none" stroke="#84d9ed" opacity=".32"'))
  const empty=[]
  for(const {c,r,count} of cells){
    const x=+(gx+(c+.5)*s).toFixed(2),y=gy+r*19
    tank+=box(x-7.5,y-7.5,15,15,count?colors[level(count)]:'#213954',3)
    if(count===0)empty.push([x,y])
  }
  // Nearest food first. Only zero-count cells get food or a timed fade.
  const path=[[-8,147]],dist=[0]
  while(empty.length){
    const [x,y]=path.at(-1)
    let j=0,min=Infinity
    empty.forEach(([a,b],i)=>{const d=Math.hypot(a-x,b-y);if(d<min){j=i;min=d}})
    path.push(empty.splice(j,1)[0]);dist.push(dist.at(-1)+min)
  }
  const end=path.at(-1)
  path.push([1140,end[1]])
  const len=dist.at(-1)+1140-end[0],dur=(len/87+2).toFixed(3)
  for(let i=1;i<dist.length;i++){
    const t=dist[i]/87/dur
    tank+=dot(...path[i],2.45,'#bceeff',`<animate attributeName="opacity" values="1;0;1" calcMode="discrete" keyTimes="0;${t.toFixed(6)};${(1-1/dur).toFixed(6)}" dur="${dur}s" repeatCount="indefinite"/>`)
  }
  const motion=`<animateMotion path="M${path.join(' L')}" rotate="auto" keyPoints="0;1;1" keyTimes="0;${(len/87/dur).toFixed(6)};1" calcMode="linear" dur="${dur}s" repeatCount="indefinite"/>`
  tank+=`<g>${motion}<g transform="scale(1.35)"><g><polygon points="-21,0 -32,-10 -28,0 -32,10" fill="#ff8a3d"><animateTransform attributeName="transform" type="rotate" values="-14 -21 0;14 -21 0;-14 -21 0" dur=".7s" repeatCount="indefinite"/></polygon></g><path d="M-15 -6 Q-10 -15 -3 -6 Z M-15 6 Q-10 15 -3 6 Z" fill="#ff8a3d"/><ellipse cx="-10" cy="0" rx="12" ry="8" fill="url(#fb)"/><path d="M-15 -6 Q-12 0 -15 6" stroke="#ffffff" stroke-opacity=".45" stroke-width="1.4" fill="none"/><circle cx="-5" cy="0" r="2.6" fill="#ffffff"/><circle cx="-4.4" cy="0" r="1.3" fill="#0d1117"/><polygon points="-2,0 2.5,-1 2.5,1" fill="#0b1630"><animate attributeName="points" values="-2,0 2.5,-1 2.5,1;-3,0 2.5,-4.5 2.5,4.5;-2,0 2.5,-1 2.5,1" dur=".45s" repeatCount="indefinite"/></polygon></g></g>`
  tank+=dot(44,249,3,'#bceeff')+txt(58,255,'Empty day',17,grey)+box(193,242,13,13,mint,3)+txt(216,255,'Active day',17,grey)+txt(1040,255,`${days.length-active} empty days`,17,grey,500,'end')
  const fish=svg('Tank',283,tank,grad('fb','#ffcc6c','#ff624c'),'#151e45','#052633')
  return {hero,city,fish}
}
