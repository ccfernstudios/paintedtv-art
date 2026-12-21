import fs from 'node:fs'
import assert from 'node:assert/strict'
const read=key=>JSON.parse(fs.readFileSync('content/'+key+'.json','utf8'))
const videos=read('videos'), lists=read('playlists'), titles=read('playlist-titles'),labels=read('labels')
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const channel='https://www.youtube.com/@PaintedTVArt'
const watch='https://www.youtube.com/watch?v='
const byId=new Map(videos.map(v=>[v.id,v]))
assert(videos.length && videos.length===byId.size)
const time=v=>{
 const parts=v.duration.split(':').map(Number)
 const n=parts.reduce((n,x)=>n*60+x,0)
 return n>=3600&&n%3600<10?Math.floor(n/3600)+' hr':v.duration
}
const title=v=>esc(labels[v.id]?.[0]||v.title)
const info=v=>esc(labels[v.id]?.[1]||'Painted TV Art')
const svg=(paths,box='0 0 24 24')=>'<svg aria-hidden="true" viewBox="'+box+'" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+paths+'</svg>'
const play=svg('<path d="M6 3 21 12 6 21Z" fill="currentColor" stroke="none"/>')
const arrow=svg('<path d="M4 12h16m-7-7 7 7-7 7"/>')
const out=svg('<path d="M6 18 18 6M6 6h12v12"/>')
const logo=svg('<rect x="1" y="2" width="47" height="32" rx="2"/><path d="M5 27 18 14l8 8 5-5 13 11M6 30h37M5 23l8-8 2 2"/><circle cx="32" cy="10" r="3"/>','0 0 49 36')
const brand='<a class="brand" href="#top">'+logo+'Painted TV Art</a>'
const yt=svg('<rect x="1" y="5" width="22" height="14" rx="4" fill="currentColor" stroke="none"/><path d="M10 9 15 12 10 15Z" class="hole" stroke="none"/>')
const picture=(v,big=false)=>{
 assert(/^[A-Za-z0-9_-]{11}$/.test(v.id))
 const src='art/'+(big?'large-':'watch-')+v.id+'.webp'
 assert(fs.existsSync(src),src)
 return '<img src="'+src+'" alt="'+title(v)+'" '+(big?'':'loading="lazy"')+'>'
}
const card=(v,i)=>`<a class="work" data-duration="${time(v)}" href="${watch+v.id}" aria-label="Watch ${title(v)} on YouTube"><div class="canvas">${picture(v)}<span class="time">${time(v)}</span><span class="play">${play}</span></div><div class="line"><h3>${title(v)}</h3>${out}</div><p>${info(v)}</p></a>`
const featured=['YetzFe-Kv08','tTtq2Z704lM','6NI3XubLXYE','0VkcePanRkY'].map(id=>byId.get(id)).filter(Boolean)
if(!featured.length)featured.push(videos[0])
const slides=featured.map((v,i)=>`<figure ${i?'hidden':''}><a href="${watch+v.id}" aria-label="Watch ${title(v)}">${picture(v,fs.existsSync('art/large-'+v.id+'.webp'))}</a><figcaption>${title(v)} <span>${info(v)} · ${time(v)}</span></figcaption></figure>`).join('')
const playlists=Object.entries(lists).map(([k,items])=>{
 assert(/^PL[\w-]+$/.test(k)&&items.length&&items.every(v=>byId.has(v.id)))
 const pic='art/playlist-'+k+'.webp'
 return `<article><details><summary>${fs.existsSync(pic)?'<img src="'+pic+'" alt="" loading="lazy">':picture(items[0])}<span><small>${items.length} videos</small><strong>${esc(titles[k])}</strong><span class="open">Show videos</span><span class="close">Hide videos</span></span></summary><div class="grid">${items.map(card).join('')}</div></details><a class="pill" href="https://www.youtube.com/playlist?list=${k}">${play} Play playlist</a></article>`
}).join('')
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self'; script-src 'self'; base-uri 'none'; form-action 'none'"><title>Painted TV Art | Art for Your TV with Music</title><meta name="description" content="Explore framed paintings for your TV with gentle music. Browse snowy villages, Christmas landscapes and Nativity scenes, then watch on YouTube."><link rel="canonical" href="https://paintedtv.art/"><link rel="stylesheet" href="gallery.css"><script defer src="gallery.js"></script></head>
<body id="top"><header><div class="wrap">${brand}<nav><a href="#gallery">Gallery</a><a href="#playlists">Playlists</a><a href="#about">About</a></nav><a class="channel" href="${channel}">${yt} YouTube ${out}</a></div></header>
<main><section class="hero" aria-label="Featured paintings"><div class="slides" aria-live="polite">${slides}</div><div class="wrap"><div class="intro"><small>Featured collection</small><h1>Art for<br><em>your TV</em></h1><p>Framed paintings and gentle music for quiet moments at home.</p><a class="pill" id="watch" href="${watch+featured[0].id}">${play} Watch on YouTube</a></div>
<div class="controls"><button aria-label="Previous painting" id="prev">${arrow}</button><span id="count">01 <i></i> 0${featured.length}</span><button aria-label="Next painting" id="next">${arrow}</button></div></div></section>
<section class="wrap section" id="gallery"><div class="heading"><div><small>Gallery</small><h2>Latest paintings</h2></div><div class="filter" aria-label="Filter by playing time" role="group">${['All',...new Set(videos.map(time).filter(t=>t.endsWith('hr')).sort((a,b)=>parseInt(a)-parseInt(b)))].map((v,i)=>'<button aria-pressed="'+(!i)+'">'+v+'</button>').join('')}</div></div><div class="grid">${videos.map(card).join('')}</div></section>
<section class="wrap section" id="playlists"><small>On YouTube</small><h2>Playlists</h2>${playlists||'<a href="'+channel+'/playlists">Browse on YouTube</a>'}</section>
<section class="wrap section about" id="about"><div><small>About the channel</small><h2>Painted TV Art</h2></div><div><p>From a candlelit stable to a village street at dusk, each painting comes with a soundtrack you can leave on for hours.</p><p>Choose a painting and open it in YouTube. To enjoy it on a bigger screen, use the Cast button or find Painted TV Art in the YouTube app on your TV.</p><a href="${channel}">Visit the channel ${out}</a></div></section></main>
<footer class="wrap">${brand}<span>This site does not collect any information. Videos open on YouTube.</span><a href="#top">Back to top ↑</a></footer></body></html>`
fs.mkdirSync('dist',{recursive:true})
for(const file of ['gallery.css','gallery.js'])fs.copyFileSync(file,'dist/'+file)
for(const [,src] of html.matchAll(/src="(art\/[^"]+)"/g)){fs.mkdirSync('dist/art',{recursive:true});fs.copyFileSync(src,'dist/'+src)}
fs.writeFileSync('dist/index.html',html)
fs.writeFileSync('dist/_headers',"/*\n  Content-Security-Policy: default-src 'none'; style-src 'self'; img-src 'self'; script-src 'self'; base-uri 'none'; form-action 'none'\n  Referrer-Policy: no-referrer\n  Cache-Control: no-cache, no-transform\n")
console.log(videos.length,'videos,',Object.keys(lists).length,'playlists')

