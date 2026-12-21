const slides=[...document.querySelectorAll('figure')]
let index=0
function show(step){
 index=(index+step+slides.length)%slides.length
 slides.forEach((s,i)=>s.hidden=i!==index)
 document.querySelector('#watch').href=slides[index].querySelector('a').href
 document.querySelector('#count').firstChild.textContent=String(index+1).padStart(2,'0')+' '
}
document.querySelector('#prev').onclick=()=>show(-1)
document.querySelector('#next').onclick=()=>show(1)
if(slides.length<2) document.querySelector('.controls').hidden=true
const filters=document.querySelectorAll('.filter button')
for(const button of filters)button.onclick=()=>{
 for(const other of filters)other.setAttribute('aria-pressed',String(button===other))
 for(const work of document.querySelectorAll('#gallery .work'))work.hidden=button.textContent!=='All'&&work.dataset.duration!==button.textContent
}
