(()=>{
const el=id=>document.getElementById(id);
let source,doc,pageNo=1,viewport,mode='text',marks=[],draft=null,pending=null,renderTask=null,busy=false;
const overlay=el('overlay'),ctx=overlay.getContext('2d');
function message(s){el('editorstatus').textContent=s;}
function choose(m){mode=m;document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('selected',b.dataset.mode===m));el('editorhint').textContent=m==='text'?'Click on the page to add text.':m==='highlight'?'Drag across an area to highlight it.':'Draw directly on the page.';}
function paintMark(m){
ctx.save();ctx.strokeStyle=m.color;ctx.fillStyle=m.color;ctx.lineCap='round';ctx.lineJoin='round';
if(m.type==='text'){ctx.font=m.size+'px Helvetica, Arial, sans-serif';ctx.fillText(m.text,m.x,m.y);}
if(m.type==='highlight'){ctx.globalAlpha=.32;ctx.fillRect(m.x,m.y,m.w,m.h);}
if(m.type==='pen'&&m.points.length){ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(...m.points[0]);for(const pt of m.points.slice(1))ctx.lineTo(...pt);if(m.points.length===1)ctx.lineTo(m.points[0][0]+.1,m.points[0][1]);ctx.stroke();}
ctx.restore();
}
function redraw(){ctx.setTransform(overlay.width/viewport.width,0,0,overlay.height/viewport.height,0,0);ctx.clearRect(0,0,viewport.width,viewport.height);marks.filter(m=>m.page===pageNo).forEach(paintMark);if(draft)paintMark(draft);}
async function showPage(){
busy=true;el('prevpage').disabled=el('nextpage').disabled=true;
try{
if(renderTask){try{await renderTask.promise;}catch{}renderTask=null;}
const page=await doc.getPage(pageNo);viewport=page.getViewport({scale:1});
const scale=Math.min(1.7,2200/Math.max(viewport.width,viewport.height));
const view=page.getViewport({scale});const canvas=el('pagecanvas');canvas.width=Math.ceil(view.width);canvas.height=Math.ceil(view.height);
overlay.width=canvas.width;overlay.height=canvas.height;el('pagewrap').style.width=viewport.width+'px';
renderTask=page.render({canvasContext:canvas.getContext('2d'),viewport:view});await renderTask.promise;renderTask=null;draft=null;redraw();
el('pagenum').textContent=pageNo+' / '+doc.numPages;
}catch(e){message('Unable to render page: '+e.message);}
finally{busy=false;el('prevpage').disabled=pageNo<=1;el('nextpage').disabled=pageNo>=doc.numPages;}
}
window.launchEditor=async function(file){
source=await file.arrayBuffer();doc=await pdfjsLib.getDocument({data:source.slice(0),useSystemFonts:true}).promise;
pageNo=1;marks=[];draft=null;message('');choose('text');el('editor').showModal();await showPage();
};
function point(e){const r=overlay.getBoundingClientRect();return [Math.max(0,Math.min(viewport.width,(e.clientX-r.left)*viewport.width/r.width)),Math.max(0,Math.min(viewport.height,(e.clientY-r.top)*viewport.height/r.height))];}
overlay.addEventListener('pointerdown',e=>{
if(busy||!viewport)return;const [x,y]=point(e),color=el('ink').value;
if(mode==='text'){pending={x,y};el('textvalue').value='';el('textdialog').showModal();el('textvalue').focus();return;}
overlay.setPointerCapture(e.pointerId);
draft=mode==='pen'?{type:'pen',page:pageNo,color,points:[[x,y]]}:{type:'highlight',page:pageNo,color,x,y,w:0,h:0};
draft.start=[x,y];redraw();
});
overlay.addEventListener('pointermove',e=>{
if(!draft)return;const [x,y]=point(e);
if(draft.type==='pen')draft.points.push([x,y]);else{const [sx,sy]=draft.start;draft.x=Math.min(x,sx);draft.y=Math.min(y,sy);draft.w=Math.abs(x-sx);draft.h=Math.abs(y-sy);}redraw();
});
function finish(){if(draft){marks.push(draft);draft=null;redraw();}}
overlay.addEventListener('pointerup',finish);overlay.addEventListener('pointercancel',finish);
el('textcancel').onclick=()=>{pending=null;el('textdialog').close();};
el('textapply').onclick=()=>{
const text=el('textvalue').value.trim(),size=Number(el('textsize').value);
if(!text||size<8||size>72)return;
if(pending){marks.push({type:'text',page:pageNo,color:el('ink').value,text,size,x:pending.x,y:Math.min(viewport.height-2,pending.y+size)});redraw();}
pending=null;el('textdialog').close();
};
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>choose(b.dataset.mode));
el('undo').onclick=()=>{if(marks.length){marks.pop();redraw();}};
el('prevpage').onclick=async()=>{if(!busy&&pageNo>1){pageNo--;await showPage();}};
el('nextpage').onclick=async()=>{if(!busy&&pageNo<doc.numPages){pageNo++;await showPage();}};
el('editorclose').onclick=()=>el('editor').close();
el('editor').addEventListener('close',()=>{if(doc){doc.destroy();doc=null;}viewport=null;});
el('saveedit').onclick=async()=>{
if(busy)return;el('saveedit').disabled=true;message('Preparing PDF…');
try{
const {PDFDocument,rgb,degrees,StandardFonts}=PDFLib;
const pdf=await PDFDocument.load(source),font=await pdf.embedFont(StandardFonts.Helvetica);
for(const m of marks){
const p=pdf.getPage(m.page-1),v=(await doc.getPage(m.page)).getViewport({scale:1});
const color=rgb(parseInt(m.color.slice(1,3),16)/255,parseInt(m.color.slice(3,5),16)/255,parseInt(m.color.slice(5,7),16)/255);
const pt=(x,y)=>v.convertToPdfPoint(x,y);
if(m.type==='text'){const [x,y]=pt(m.x,m.y);p.drawText(m.text,{x,y,size:m.size,font,color,rotate:degrees(p.getRotation().angle)});}
if(m.type==='highlight'){const a=pt(m.x,m.y),b=pt(m.x+m.w,m.y+m.h);p.drawRectangle({x:Math.min(a[0],b[0]),y:Math.min(a[1],b[1]),width:Math.abs(a[0]-b[0]),height:Math.abs(a[1]-b[1]),color,opacity:.32});}
if(m.type==='pen'){for(let i=1;i<m.points.length;i++){let a=pt(...m.points[i-1]),b=pt(...m.points[i]);p.drawLine({start:{x:a[0],y:a[1]},end:{x:b[0],y:b[1]},thickness:2,color});}}
}
const bytes=await pdf.save(),url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));const a=document.createElement('a');a.href=url;a.download='edited-cimith.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);message('PDF downloaded.');
}catch(e){message('Export failed: '+e.message+' (Standard font supports Latin text.)');}
finally{el('saveedit').disabled=false;}
};
})();
