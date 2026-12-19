const paths={
merge:'<rect x="3" y="4" width="12" height="15" rx="2"/><path d="M8 8h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9"/><path d="M9 12h6m-3-3v6"/>',
split:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 3v4m0 3v4m0 3v4"/>',
rotate:'<path d="M20 8a8 8 0 1 0 1 7M20 3v5h-5"/>',
extract:'<path d="M5 3h10l4 4v14H5zM14 3v5h5M8 13h8m-4-4 4 4-4 4"/>',
delete:'<path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14M10 11v6m4-6v6"/>',
reorder:'<path d="M8 4v16m-4-4 4 4 4-4M16 20V4m-4 4 4-4 4 4"/>',
watermark:'<path d="M12 3c-2 4-7 8-7 12a7 7 0 0 0 14 0c0-4-5-8-7-12zM9 16a3 3 0 0 0 3 3"/>',
number:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M9 14l2-2v6m3-4h3m-3 3h3"/>',
image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m4 18 6-6 4 4 3-3 4 4"/>'
};
paths.editpdf='<path d="M5 3h10l4 4v5M5 3v18h8m1-18v5h5m-5 9 6-6 3 3-6 6-4 1z"/>';
paths.docscan='<path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8m-8 4h6"/>';
paths.scanpdf='<path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8m-8 4h8"/>';
paths.scan='<path d="M3 8V4h4m10 0h4v4m0 8v4h-4M7 20H3v-4M7 12h10M8 8h8m-8 8h8"/>';
const tools=[
['editpdf','PDF editor','Add text, highlights and drawings to a PDF.','Edit','#dcefff','#247fb8'],
['docscan','Document to scanned PDF','Convert DOCX or TXT text into scanned-style PDF pages.','Convert','#dcefff','#247fb8'],
['scanpdf','Scan-style PDF','Give an existing PDF a scanned-paper look.','Convert','#e0f1ff','#247fb8'],
['scan','Document scanner','Turn photos into clean, scanned PDFs.','Convert','#dcefff','#247fb8'],
['merge','Merge PDF','Combine multiple PDFs into one.','Organize','#dff1ff','#278acb'],
['split','Split PDF','Separate a PDF into individual pages.','Organize','#ffe8e6','#c75045'],
['rotate','Rotate PDF','Turn pages to the right orientation.','Organize','#e1efff','#3672c2'],
['extract','Extract pages','Save selected pages as a new PDF.','Organize','#e1f6ef','#238365'],
['delete','Delete pages','Remove unwanted PDF pages.','Organize','#ffeddd','#b56929'],
['reorder','Reorder pages','Arrange pages in your preferred order.','Organize','#e1f1ff','#367bb6'],
['watermark','Add watermark','Place text across your PDF pages.','Edit','#ffe4f0','#b83b79'],
['number','Page numbers','Number every page of your PDF.','Edit','#e2ebff','#4267bd'],
['image','Images to PDF','Turn JPG and PNG images into a PDF.','Convert','#dff5fa','#287f95']
];
const $=id=>document.getElementById(id);
function icon(t){return '<div class="icon" style="--bg:'+t[4]+';--fg:'+t[5]+'"><svg viewBox="0 0 24 24">'+paths[t[0]]+'</svg></div>'}
let category='All',active=null,files=[],url=null;
function render(){
$('filters').innerHTML=['All','Organize','Edit','Convert'].map(c=>'<button class="'+(category===c?'active':'')+'">'+c+'</button>').join('');
[...$('filters').children].forEach(b=>b.onclick=()=>{category=b.textContent;render()});
const q=$('search').value.toLowerCase();
const shown=tools.filter(t=>(category==='All'||t[3]===category)&&t[1].toLowerCase().includes(q));
$('count').textContent=shown.length+' tools';
$('grid').innerHTML=shown.map(t=>'<button class="card">'+icon(t)+'<span class="arrow">↗</span><h3>'+t[1]+'</h3><p>'+t[2]+'</p></button>').join('');
[...$('grid').children].forEach((b,i)=>b.onclick=()=>openTool(shown[i]));
}
function openTool(t){
active=t;files=[];$('files').value='';$('files').multiple=['merge','image','scan'].includes(t[0]);
$('files').accept=t[0]==='docscan'?'.docx,.txt':['image','scan'].includes(t[0])?'image/png,image/jpeg':'.pdf,application/pdf';
$('toolicon').innerHTML=icon(t);$('title').textContent=t[1];$('description').textContent=t[2];
$('settings').innerHTML= ['scan','scanpdf','docscan'].includes(t[0])?'<label>Scan style<select id="scanmode"><option value="clean">Clean grayscale</option><option value="bw">Black & white</option><option value="color">Color photo</option></select></label><label>Rotate all pages<select id="scanangle"><option value="0">No rotation</option><option value="90">90° clockwise</option><option value="180">180°</option><option value="270">90° counterclockwise</option></select></label><div id="scanpreview"></div>': ['extract','delete','reorder'].includes(t[0])?'<label>Page numbers in order (e.g. 3, 1, 2)<input id="pages" placeholder="1, 2, 3"></label>':t[0]==='watermark'?'<label>Watermark text<input id="mark" value="CONFIDENTIAL"></label>':t[0]==='rotate'?'<label>Rotation<select id="angle"><option value="90">90° clockwise</option><option value="180">180°</option><option value="270">90° counterclockwise</option></select></label>':'';
if(t[0]==='scan'){
const camera=document.createElement('label');camera.className='camera';camera.textContent='Take a photo';
const input=document.createElement('input');input.type='file';input.accept='image/*';input.setAttribute('capture','environment');input.hidden=true;camera.append(input);
input.onchange=()=>{if(input.files.length){files.push(...input.files);clearResult();updateFiles();input.value='';}};
$('settings').prepend(camera);
}
if(t[0]==='editpdf')$('run').textContent='Open editor';else $('run').textContent='Process files';
clearResult();updateFiles();$('dialog').showModal();
}
function clearResult(){if(url)URL.revokeObjectURL(url);url=null;$('download').hidden=true;$('status').textContent='';}
let previewUrls=[];
function updateFiles(){
previewUrls.forEach(u=>URL.revokeObjectURL(u));previewUrls=[];
if(active?.[0]==='scan' && $('scanpreview')){
const box=$('scanpreview');box.replaceChildren();
files.forEach((f,i)=>{const u=URL.createObjectURL(f);previewUrls.push(u);const item=document.createElement('div');const img=document.createElement('img');img.src=u;img.alt='Page '+(i+1);item.append(img);const label=document.createElement('span');label.textContent='Page '+(i+1);item.append(label);const remove=document.createElement('button');remove.type='button';remove.textContent='Remove';remove.onclick=()=>{files.splice(i,1);clearResult();updateFiles()};item.append(remove);box.append(item);});
}
$('filelist').textContent=files.map(f=>f.name).join(' · ');$('run').disabled=!files.length; }
function selectFiles(list){let arr=[...list];let image=['image','scan'].includes(active[0]);if(arr.some(f=>active[0]==='docscan'?!/\.(docx|txt)$/i.test(f.name):image?!/\.(png|jpe?g)$/i.test(f.name):!/\.pdf$/i.test(f.name))){$('status').textContent='Please select the supported file type.';return}files=active[0]==='scan'?[...files,...arr]:$('files').multiple?arr:arr.slice(0,1);clearResult();updateFiles();}
$('files').onchange=e=>selectFiles(e.target.files);
['dragenter','dragover'].forEach(ev=>$('drop').addEventListener(ev,e=>{e.preventDefault();$('drop').classList.add('over')}));
['dragleave','drop'].forEach(ev=>$('drop').addEventListener(ev,e=>{e.preventDefault();$('drop').classList.remove('over');if(ev==='drop')selectFiles(e.dataTransfer.files)}));
$('close').onclick=()=>$('dialog').close();
$('dialog').addEventListener('close',()=>{clearResult();previewUrls.forEach(u=>URL.revokeObjectURL(u));previewUrls=[];});
$('run').onclick=async()=>{
clearResult();$('run').disabled=true;$('status').textContent='Processing…';
try{
if(active[0]==='editpdf'){await launchEditor(files[0]);$('dialog').close();return;}
const {PDFDocument,degrees,rgb,StandardFonts}=PDFLib;
const kind=active[0],out=await PDFDocument.create();let result=out, blobs=[];
if(kind==='docscan'){
const f=files[0];let text;
if(/\.docx$/i.test(f.name)){text=(await mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()})).value;}else{text=await f.text();}
if(!text.trim())throw Error('This document has no text to convert.');
const mode=$('scanmode').value,angle=Number($('scanangle').value);
const canvas=document.createElement('canvas');canvas.width=1240;canvas.height=1754;let ctx=canvas.getContext('2d');
const lines=[];ctx.font='24px Arial';
for(const paragraph of text.replace(/\r/g,'').split('\n')){
let line='';for(const word of paragraph.split(/\s+/)){const next=line?line+' '+word:word;if(ctx.measureText(next).width>1040&&line){lines.push(line);line=word;}else line=next;}lines.push(line);
}
for(let start=0;start<lines.length;start+=42){
ctx.fillStyle='#fff';ctx.fillRect(0,0,1240,1754);ctx.fillStyle=mode==='bw'?'#000':'#303030';ctx.font='24px Arial';
lines.slice(start,start+42).forEach((line,i)=>ctx.fillText(line,100,110+i*36));
let target=canvas;
if(angle){target=document.createElement('canvas');target.width=angle%180?1754:1240;target.height=angle%180?1240:1754;let t=target.getContext('2d');t.translate(target.width/2,target.height/2);t.rotate(angle*Math.PI/180);t.drawImage(canvas,-620,-877);}
const blob=await new Promise(r=>target.toBlob(r,'image/jpeg',.92));if(!blob)throw Error('Could not create page.');
const img=await out.embedJpg(await blob.arrayBuffer());const w=angle%180?841.89:595.28,h=angle%180?595.28:841.89;const page=out.addPage([w,h]);page.drawImage(img,{x:0,y:0,width:w,height:h});
}
}else if(kind==='scanpdf'){ 
const input=await files[0].arrayBuffer();
const doc=await pdfjsLib.getDocument({data:input, useSystemFonts:true}).promise;
try{
for(let i=1;i<=doc.numPages;i++){
$('status').textContent='Scanning page '+i+' of '+doc.numPages+'…';
const page=await doc.getPage(i),base=page.getViewport({scale:1}),angle=Number($('scanangle').value),mode=$('scanmode').value;
const scale=Math.min(1.8,2400/Math.max(base.width,base.height));
const view=page.getViewport({scale,rotation:(page.rotate+angle)%360});
const c=document.createElement('canvas');c.width=Math.ceil(view.width);c.height=Math.ceil(view.height);
const ctx=c.getContext('2d',{willReadFrequently:true});ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);
await page.render({canvasContext:ctx,viewport:view,background:'white'}).promise;
if(mode!=='color'){let pixels=ctx.getImageData(0,0,c.width,c.height),a=pixels.data;for(let j=0;j<a.length;j+=4){let g=.299*a[j]+.587*a[j+1]+.114*a[j+2];g=mode==='bw'?(g>170?255:0):Math.max(0,Math.min(255,(g-128)*1.35+145));a[j]=a[j+1]=a[j+2]=g;}ctx.putImageData(pixels,0,0);}
const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));if(!blob)throw Error('Could not render page.');
const image=await out.embedJpg(await blob.arrayBuffer());const w=view.width/scale,h=view.height/scale;const p=out.addPage([w,h]);p.drawImage(image,{x:0,y:0,width:w,height:h});page.cleanup();c.width=c.height=1;
}
}finally{await doc.destroy();}
}else if(kind==='scan'){ 
for(const f of files){const img=await createImageBitmap(f);const angle=Number($('scanangle').value),mode=$('scanmode').value;const c=document.createElement('canvas');const scale=Math.min(1,2400/Math.max(img.width,img.height));const w=Math.round(img.width*scale),h=Math.round(img.height*scale);c.width=angle%180?h:w;c.height=angle%180?w:h;const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.translate(c.width/2,c.height/2);ctx.rotate(angle*Math.PI/180);ctx.drawImage(img,-w/2,-h/2,w,h);img.close();if(mode!=='color'){let pixels=ctx.getImageData(0,0,c.width,c.height),a=pixels.data;for(let i=0;i<a.length;i+=4){let g=.299*a[i]+.587*a[i+1]+.114*a[i+2];g=mode==='bw'?(g>170?255:0):Math.max(0,Math.min(255,(g-128)*1.35+145));a[i]=a[i+1]=a[i+2]=g;}ctx.putImageData(pixels,0,0);}const blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.92));if(!blob)throw Error('Could not process image.');const embedded=await out.embedJpg(await blob.arrayBuffer());const p=out.addPage([595.28,841.89]);const scaleFit=Math.min((595.28-36)/c.width,(841.89-36)/c.height);const iw=c.width*scaleFit,ih=c.height*scaleFit;p.drawImage(embedded,{x:(595.28-iw)/2,y:(841.89-ih)/2,width:iw,height:ih});}
}else if(kind==='image'){
for(const f of files){let bytes=await f.arrayBuffer();let img=/\.png$/i.test(f.name)?await out.embedPng(bytes):await out.embedJpg(bytes);let p=out.addPage([img.width,img.height]);p.drawImage(img,{x:0,y:0,width:img.width,height:img.height});}
}else if(kind==='merge'){
for(const f of files){let d=await PDFDocument.load(await f.arrayBuffer());for(const p of await out.copyPages(d,d.getPageIndices()))out.addPage(p);}
}else{
let d=await PDFDocument.load(await files[0].arrayBuffer());let pages=d.getPages(),n=pages.length;
if(kind==='split'){
for(let i=0;i<n;i++){let part=await PDFDocument.create();part.addPage((await part.copyPages(d,[i]))[0]);blobs.push(await part.save());}
}else if(['extract','delete','reorder'].includes(kind)){
let raw=$('pages').value.trim();if(!raw)throw Error('Enter page numbers first.');
let nums=raw.split(',').map(s=>Number(s.trim()));
if(nums.some(v=>!Number.isInteger(v)||v<1||v>n)||new Set(nums).size!==nums.length)throw Error('Use unique page numbers from 1 to '+n+'.');
let indices=kind==='delete'?pages.map((_,i)=>i).filter(i=>!nums.includes(i+1)):nums.map(v=>v-1);
if(kind==='reorder'&&indices.length!==n)throw Error('Include every page once to reorder.');
if(!indices.length)throw Error('Keep at least one page.');
for(const p of await out.copyPages(d,indices))out.addPage(p);
}else{
result=d;
if(kind==='rotate')for(const p of pages)p.setRotation(degrees((p.getRotation().angle+Number($('angle').value))%360));
if(kind==='watermark'||kind==='number'){
let font=await d.embedFont(StandardFonts.Helvetica);
let mark=kind==='watermark'?$('mark').value.trim():'';
if(kind==='watermark'&&!mark)throw Error('Enter watermark text.');
pages.forEach((p,i)=>{let {width,height}=p.getSize();if(kind==='number'){p.drawText(String(i+1),{x:width/2,y:20,size:12,font,color:rgb(.2,.2,.3)});}else{let size=Math.min(40,width/(font.widthOfTextAtSize(mark,1)+2));p.drawText(mark,{x:width*.12,y:height*.43,size,font,rotate:degrees(30),opacity:.35,color:rgb(.35,.3,.7)});}});
}
}
}
if(kind==='split'){
let combined=await PDFDocument.create();for(const bytes of blobs){let part=await PDFDocument.load(bytes);for(const p of await combined.copyPages(part,part.getPageIndices()))combined.addPage(p);}result=combined;
}
const bytes=await result.save();url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));$('download').href=url;$('download').download=kind+'-cimith.pdf';$('download').hidden=false;$('status').textContent='Your PDF is ready.';
if(kind==='split'){
$('status').textContent='Individual pages are ready below.';
$('download').hidden=true;
const box=document.createElement('div');box.id='parts';
blobs.forEach((b,i)=>{let a=document.createElement('a');let u=URL.createObjectURL(new Blob([b],{type:'application/pdf'}));a.href=u;a.download='page-'+(i+1)+'.pdf';a.textContent='Page '+(i+1)+' ↓  ';box.append(a);});$('status').append(box);
}
}catch(e){$('status').textContent=e.message||'Unable to process this file.';}finally{$('run').disabled=!files.length;}
};
$('search').oninput=render;
document.addEventListener('keydown',e=>{if(e.key==='/'&&!$('dialog').open&&document.activeElement!==$('search')){e.preventDefault();$('search').focus();}});
render();
