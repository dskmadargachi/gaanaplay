/* Beta: work wired INTO the Stitch design's own UI. No extra panel/section.
   Payment simulated, no real order. Tiny beta banner only. */
(function(){
"use strict";
var path=location.pathname, file=path.split('/').pop()||'';
/* tiny beta banner */
if(!document.querySelector('.beta-banner')){
 var bn=document.createElement('div');bn.className='beta-banner';
 bn.innerHTML='Beta test — টাকা দেবেন না / Do not pay<small>Design test only · আসল order rajeshshop.in</small>';
 document.body.insertBefore(bn,document.body.firstChild);
}
function toast(m){var t=document.getElementById('beta-toast');if(!t)return;t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('show')},3400)}
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}
function btnByText(re){return $$('button,a').filter(function(b){return re.test((b.textContent||'').replace(/\s+/g,' ').trim())})[0]}
function work(el){if(el){el.setAttribute('data-work','1')}return el}
function loadScript(src){return new Promise(function(res,rej){if(document.querySelector('script[src="'+src+'"]'))return res();var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
function ensurePdfLib(){return window.PDFLib?Promise.resolve():loadScript('pdf-lib.min.js')}
function ensurePdfJs(){return (window.pdfjsLib?Promise.resolve():loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js')).then(function(){pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'})}
function dl(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},800)}
function fmt(n){return n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB'}
function picker(accept,multiple,capture){var i=document.createElement('input');i.type='file';i.accept=accept;if(multiple)i.multiple=true;if(capture)i.capture='environment';i.style.display='none';document.body.appendChild(i);return i}
function imgOf(f){return new Promise(function(res,rej){var i=new Image();i.onload=function(){res(i)};i.onerror=rej;i.src=URL.createObjectURL(f)})}
function canvasBlob(c){return new Promise(function(r){c.toBlob(r,'image/jpeg',0.92)})}
function setText(el,t){if(el)el.textContent=t}
function findTextEl(re,root){return $$('*',root).filter(function(e){return e.children.length===0&&re.test((e.textContent||'').trim())})[0]}
function pageCount(files){return ensurePdfLib().then(function(){return Promise.all(files.map(function(f){
 if(/pdf/i.test(f.type)||/\.pdf$/i.test(f.name))return f.arrayBuffer().then(function(ab){return PDFLib.PDFDocument.load(ab,{ignoreEncryption:true})}).then(function(d){return d.getPageCount()}).catch(function(){return 1});
 return 1}))}).then(function(ns){return ns.reduce(function(a,b){return a+b},0)})}

/* ---------- HOMEPAGE (mobile + desktop) ---------- */
if(/homepage_/.test(file)){
 var choose=work(btnByText(/^Choose Files$/i));
 var title=$('#upload-title'), sub=title&&title.parentElement.querySelector('p');
 var inp=picker('.pdf,image/*,.doc,.docx',true);
 function onFiles(files){if(!files.length)return;
  setText(title,files.length+' file বাছা হয়েছে');
  pageCount(files).then(function(pages){
   if(sub)sub.textContent=files.map(function(f){return f.name}).join(', ')+' · '+pages+' page';
   var ep=$('#est-pages');if(ep){ep.value=pages;ep.dispatchEvent(new Event('input',{bubbles:true}))}
   toast(pages+' page · estimate নিচে দেখুন — Beta, টাকা কাটবে না');
  });}
 if(choose)choose.addEventListener('click',function(){inp.click()});
 inp.addEventListener('change',function(){onFiles([].slice.call(inp.files))});
 ['desktop-doc-upload','desktop-photo-upload'].forEach(function(id){var d=document.getElementById(id);if(d){work(d);d.addEventListener('change',function(){onFiles([].slice.call(d.files))})}});
}

/* ---------- DOCUMENT PRINT FLOW ---------- */
if(/document_print_flow/.test(file)){
 var files=[],pages=1,rate=5;
 var addBtn=work(btnByText(/Add more/i));
 var inp2=picker('.pdf,image/*,.doc,.docx',true);
 var nameEl=findTextEl(/aadhaar\.pdf/i), metaEl=findTextEl(/Ready to print/i);
 function total(){var copies=parseInt(($('#copy-count')||{}).textContent||'1',10)||1;var t=pages*copies*rate;
  setText($('#order-total'),'₹'+t);setText($('#token-price'),'₹'+t);setText($('#pay-now-label'),'Pay Now ₹'+t);return t}
 if(addBtn)addBtn.addEventListener('click',function(){inp2.click()});
 inp2.addEventListener('change',function(){files=[].slice.call(inp2.files);if(!files.length)return;
  setText(nameEl,files.map(function(f){return f.name}).join(', '));
  setText(metaEl,'Page গুনছি…');
  pageCount(files).then(function(p){pages=p;setText(metaEl,p+' page · '+fmt(files.reduce(function(a,f){return a+f.size},0))+' · Ready to print');total();toast(p+' page · মোট ₹'+total())});});
 $$('.type-btn').forEach(function(b){work(b);b.addEventListener('click',function(){rate=parseInt(b.getAttribute('data-rate')||'5',10);setTimeout(total,0)})});
 ['copy-minus','copy-plus'].forEach(function(id){var b=document.getElementById(id);if(b){work(b);b.addEventListener('click',function(){setTimeout(total,0)})}});
 $$('button').filter(function(b){return /^(A4|4×6)$/.test(b.textContent.trim())}).forEach(function(b){work(b);b.addEventListener('click',function(){
  $$('button').filter(function(x){return /^(A4|4×6)$/.test(x.textContent.trim())}).forEach(function(x){x.style.outline=''});b.style.outline='2px solid #EA580C';toast(b.textContent.trim()+' বাছা হয়েছে')})});
 function pay(counter){var tok='BETA-'+Math.floor(1000+Math.random()*9000);
  var tokEl=findTextEl(/^#12$/);setText(tokEl,'#'+tok);
  toast((counter?'Counter-এ টাকা (Beta test)':'Test payment হয়ে গেছে')+' · Token '+tok+' · ₹'+total()+' — আসল টাকা কাটেনি');}
 var payBtn=work($('#pay-now-btn'));if(payBtn)payBtn.addEventListener('click',function(){pay(false)});
 var pc=work(btnByText(/^Pay at Counter$/i));if(pc)pc.addEventListener('click',function(){pay(true)});
}

/* ---------- PASSPORT ---------- */
if(/passport_photo/.test(file)){
 var img=null,count=8,bg='#FFFFFF';
 var cam=work(btnByText(/^Camera$/i)),chooseP=work(btnByText(/^Choose Photos$/i));
 var inpC=picker('image/*',false,true),inpP=picker('image/*',false);
 if(cam)cam.addEventListener('click',function(){inpC.click()});
 if(chooseP)chooseP.addEventListener('click',function(){inpP.click()});
 function applyImg(){
  var frame=$('#portrait-frame');
  if(frame&&img){frame.innerHTML='';var im=document.createElement('img');im.src=img.src;im.style.cssText='width:100%;height:100%;object-fit:cover';frame.appendChild(im);frame.style.backgroundColor=bg}
  var grid=$('#sheet-grid');
  if(grid&&img){$$('.sheet-tile',grid).forEach(function(tile){tile.innerHTML='';tile.style.backgroundColor=bg;
   var im2=document.createElement('img');im2.src=img.src;im2.style.cssText='width:100%;height:100%;object-fit:cover';tile.appendChild(im2)})}
 }
 function onPhoto(f){if(!f)return;imgOf(f).then(function(i){img=i;applyImg();toast('ছবি বসেছে — sheet preview দেখুন')})}
 inpC.addEventListener('change',function(){onPhoto(inpC.files[0])});
 inpP.addEventListener('change',function(){onPhoto(inpP.files[0])});
 $$('.bg-btn').forEach(function(b){work(b);b.addEventListener('click',function(){bg=b.getAttribute('data-bg')||bg;setTimeout(applyImg,0)})});
 $$('button').filter(function(b){return /^[2468]$/.test(b.textContent.trim())}).forEach(function(b){work(b);b.addEventListener('click',function(){count=parseInt(b.textContent,10);setTimeout(applyImg,0)})});
 var bgT=work($('#bg-toggle'));if(bgT)bgT.addEventListener('click',function(){toast('Background removal Beta-তে preview — আসল AI rajeshshop.in-এ');setTimeout(applyImg,0)});
 function sheetCanvas(){var c=document.createElement('canvas');c.width=1200;c.height=800;var x=c.getContext('2d');
  x.fillStyle=bg;x.fillRect(0,0,1200,800);var cols=count<=2?2:count<=4?2:count<=6?3:4,rows=Math.ceil(count/cols),w=1200/cols,h=800/rows;
  for(var i=0;i<count;i++){var cx=(i%cols)*w,cy=Math.floor(i/cols)*h;
   x.fillStyle=bg;x.fillRect(cx+6,cy+6,w-12,h-12);
   if(img){var s=Math.max((w-12)/img.width,(h-12)/img.height);x.save();x.beginPath();x.rect(cx+6,cy+6,w-12,h-12);x.clip();
    x.drawImage(img,cx+(w-img.width*s)/2,cy+(h-img.height*s)/2,img.width*s,img.height*s);x.restore()}
   x.strokeStyle='#ccc';x.strokeRect(cx+6,cy+6,w-12,h-12)}
  return c}
 var payP=work($('#pay-now-btn'));
 if(payP)payP.addEventListener('click',function(){
  if(!img){toast('আগে ছবি বাছুন');return}
  canvasBlob(sheetCanvas()).then(function(b){dl(b,'passport-sheet-beta.jpg')});
  toast('Test order · Sheet download হয়েছে — টাকা কাটেনি')});
 var pcP=work(btnByText(/^Pay at Counter$/i));
 if(pcP)pcP.addEventListener('click',function(){if(!img){toast('আগে ছবি বাছুন');return}
  canvasBlob(sheetCanvas()).then(function(b){dl(b,'passport-sheet-beta.jpg')});toast('Counter test order · Sheet download হয়েছে')});
}

/* ---------- ID / PVC ---------- */
if(/id_card_pvc/.test(file)){
 var imgs=[null,null];
 var ups=$$('button').filter(function(b){return b.textContent.trim()==='Upload'});
 ups.forEach(function(b,i){work(b);var inp=picker('image/*',false);
  b.addEventListener('click',function(){inp.click()});
  inp.addEventListener('change',function(){var f=inp.files[0];if(!f)return;imgOf(f).then(function(im){imgs[i]=im;
   var box=b.closest('article');if(box){var old=box.querySelector('img.beta-img');if(old)old.remove();
    var el=document.createElement('img');el.className='beta-img';el.src=im.src;
    el.style.cssText='width:100%;max-height:150px;object-fit:contain;border-radius:12px';box.insertBefore(el,b)}
   drawSheet();toast((i?'Back':'Front')+' ছবি বসেছে')})});});
 function drawSheet(){
  var cap=$('#sheet-caption');var art=cap&&cap.closest('article');if(!art)return;
  var cv=art.querySelector('canvas.beta-sheet');
  if(!cv){cv=document.createElement('canvas');cv.className='beta-sheet';cv.width=1240;cv.height=900;
   cv.style.cssText='width:100%;border-radius:12px;background:#fff';
   var mock=art.querySelector('div');if(mock)mock.replaceWith(cv);else art.insertBefore(cv,cap)}
  var x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1240,900);
  imgs.forEach(function(im,i){var cx=70+i*590;x.strokeStyle='#999';x.setLineDash([8,8]);x.strokeRect(cx,120,520,660);x.setLineDash([]);
   if(im){var s=Math.min(500/im.width,640/im.height);x.drawImage(im,cx+(520-im.width*s)/2,120+(660-im.height*s)/2,im.width*s,im.height*s)}
   else{x.fillStyle='#6B5B4C';x.font='600 36px Figtree';x.textAlign='center';x.fillText(i?'BACK':'FRONT',cx+260,460)}});
  return cv}
 $$('.card-btn,.format-btn').forEach(function(b){work(b)});
 ['copy-minus','copy-plus'].forEach(function(id){var b=document.getElementById(id);if(b)work(b)});
 function payId(){var cv=drawSheet();canvasBlob(cv).then(function(b){dl(b,'id-card-sheet-beta.jpg')});
  toast('Test order · A4 sheet download হয়েছে — টাকা কাটেনি')}
 var payI=work($('#pay-now-btn'));if(payI)payI.addEventListener('click',payId);
 var pcI=work(btnByText(/^Pay at Counter$/i));if(pcI)pcI.addEventListener('click',payId);
}

/* ---------- SCANNER ---------- */
if(/smart_scanner/.test(file)){
 var simg=null,filter='contrast(1.3) grayscale(1)';
 var take=work(btnByText(/^Take Photo$/i)),gal=work(btnByText(/^Gallery$/i));
 var inpS=picker('image/*',false,true),inpG=picker('image/*',false);
 if(take)take.addEventListener('click',function(){inpS.click()});
 if(gal)gal.addEventListener('click',function(){inpG.click()});
 function scanCanvas(){var c=document.createElement('canvas');c.width=1240;c.height=1754;var x=c.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,1240,1754);
  if(simg){x.filter=filter;var s=Math.min(1160/simg.width,1660/simg.height);
   x.drawImage(simg,(1240-simg.width*s)/2,(1754-simg.height*s)/2,simg.width*s,simg.height*s);x.filter='none'}
  return c}
 function showScan(){var heads=$$('h2,h3').filter(function(h){return /Crop & enhance/i.test(h.textContent)});
  var sec=heads[0]&&heads[0].closest('section');if(!sec)return;
  var art=sec.querySelector('article')||sec;
  var cv=art.querySelector('canvas.beta-scan');
  if(!cv){cv=document.createElement('canvas');cv.className='beta-scan';cv.style.cssText='width:100%;border-radius:12px;background:#fff';
   var mock=art.querySelector('div');if(mock&&mock!==art)mock.replaceWith(cv);else art.appendChild(cv)}
  var src=scanCanvas();cv.width=src.width;cv.height=src.height;cv.getContext('2d').drawImage(src,0,0)}
 function onScan(f){if(!f)return;imgOf(f).then(function(i){simg=i;showScan();toast('Scan preview তৈরি — filter বেছে Download করুন')})}
 inpS.addEventListener('change',function(){onScan(inpS.files[0])});
 inpG.addEventListener('change',function(){onScan(inpG.files[0])});
 [['B&W Crisp','contrast(1.3) grayscale(1)'],['Colour','contrast(1.2) brightness(1.06) saturate(1.1)'],['Original','none']].forEach(function(pair){
  var b=work(btnByText(new RegExp('^'+pair[0].replace('&','&')+'$','i')));
  if(b)b.addEventListener('click',function(){filter=pair[1];if(simg)showScan();toast(pair[0]+' filter')})});
 var dlBtn=work(btnByText(/Download PDF/i));
 if(dlBtn)dlBtn.addEventListener('click',function(){if(!simg){toast('আগে ছবি বাছুন');return}
  canvasBlob(scanCanvas()).then(function(jpg){return jpg.arrayBuffer()}).then(function(ab){
   return ensurePdfLib().then(function(){return PDFLib.PDFDocument.create()}).then(function(doc){
    return doc.embedJpg(ab).then(function(im){var pg=doc.addPage([595,842]);pg.drawImage(im,{x:20,y:20,width:555,height:802});return doc.save()})})})
  .then(function(b){dl(new Blob([b],{type:'application/pdf'}),'scan-beta.pdf');toast('Scan PDF download হয়েছে')})});
 var sendBtn=work(btnByText(/Send to Document Print/i));
 if(sendBtn)sendBtn.addEventListener('click',function(){toast(simg?'Test: Document Print-এ পাঠানো হয়েছে · ₹5/page — টাকা কাটেনি':'আগে ছবি বাছুন')});
}

/* ---------- PDF TOOL ENGINE (shared) ---------- */
function runTool(tool,files,arg){
 return ensurePdfLib().then(function(){
  if(tool==='jpg2pdf'){return PDFLib.PDFDocument.create().then(function(doc){
   return files.reduce(function(p,f){return p.then(function(){return f.arrayBuffer()}).then(function(ab){
    return (/png/i.test(f.type)?doc.embedPng(ab):doc.embedJpg(ab)).then(function(im){
     var pg=doc.addPage([595,842]);var s=Math.min(555/im.width,802/im.height);
     pg.drawImage(im,{x:(595-im.width*s)/2,y:(842-im.height*s)/2,width:im.width*s,height:im.height*s})})})},Promise.resolve())
   .then(function(){return doc.save()}).then(function(b){dl(new Blob([b],{type:'application/pdf'}),'images-beta.pdf');return 'PDF তৈরি ও download হয়েছে'})})}
  var f=files[0];
  if(tool==='verify'){return f.arrayBuffer().then(function(ab){
   var txt=new TextDecoder('latin1').decode(new Uint8Array(ab));
   var signed=/\/ByteRange|\/FT\s*\/Sig/.test(txt);
   var cn=(txt.match(/\/CN=([^\/,\)]+)/)||[])[1]||'';
   return signed?('✅ Digital signature আছে'+(cn?' · Signer: '+cn:'')+' · পুরো CCA যাচাই আসল site-এ'):'⚠ Digital signature পাওয়া যায়নি'})}
  if(tool==='pdf2jpg'){return ensurePdfJs().then(function(){return f.arrayBuffer()}).then(function(ab){
   return pdfjsLib.getDocument({data:ab,password:arg||undefined}).promise}).then(function(pdf){
   return pdf.getPage(1).then(function(pg){var vp=pg.getViewport({scale:2});
    var c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
    return pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise.then(function(){
     return canvasBlob(c).then(function(b){dl(b,'page-1-beta.jpg');return 'প্রথম page JPG download · মোট '+pdf.numPages+' page'})})})})}
  return f.arrayBuffer().then(function(ab){
   return PDFLib.PDFDocument.load(ab,{ignoreEncryption:true,password:arg||undefined})}).then(function(doc){
   if(tool==='merge'){return Promise.all(files.slice(1).map(function(x){return x.arrayBuffer().then(function(a){return PDFLib.PDFDocument.load(a,{ignoreEncryption:true})})}))
    .then(function(others){return others.reduce(function(p,o){return p.then(function(){return doc.copyPages(o,o.getPageIndices())}).then(function(ps){ps.forEach(function(pg){doc.addPage(pg)})})},Promise.resolve())})
    .then(function(){return doc.save()}).then(function(b){dl(new Blob([b],{type:'application/pdf'}),'merged-beta.pdf');return 'Merge download হয়েছে · '+doc.getPageCount()+' page'})}
   if(tool==='split'){return PDFLib.PDFDocument.create().then(function(nd){
    return nd.copyPages(doc,[0]).then(function(ps){nd.addPage(ps[0]);return nd.save()})
    .then(function(b){dl(new Blob([b],{type:'application/pdf'}),'split-page1-beta.pdf');return 'প্রথম page আলাদা download হয়েছে'})})}
   if(tool==='rotate')doc.getPages().forEach(function(p){p.setRotation(PDFLib.degrees((p.getRotation().angle+90)%360))});
   if(tool==='pagenum')doc.getPages().forEach(function(p,i){var s=p.getSize();p.drawText((i+1)+' / '+doc.getPageCount(),{x:s.width/2-20,y:24,size:11,color:PDFLib.rgb(.4,.3,.2)})});
   if(tool==='watermark'){var t=arg||'rajeshshop.in';doc.getPages().forEach(function(p){var s=p.getSize();p.drawText(t,{x:s.width/2-90,y:s.height/2,size:34,color:PDFLib.rgb(.92,.35,.05),opacity:.28,rotate:PDFLib.degrees(30)})})}
   return doc.save({useObjectStreams:true}).then(function(b){
    var names={compress:'compressed-beta.pdf',unlock:'unlocked-beta.pdf',rotate:'rotated-beta.pdf',pagenum:'page-numbers-beta.pdf',watermark:'watermark-beta.pdf',protect:'protected-beta.pdf'};
    dl(new Blob([b],{type:'application/pdf'}),names[tool]||'result-beta.pdf');
    return 'হয়ে download হয়েছে · '+doc.getPageCount()+' page · '+fmt(b.length)});
  });
 });
}
var TOOLMAP=[[/verify/i,'verify'],[/merge/i,'merge'],[/compress/i,'compress'],[/unlock/i,'unlock'],[/jpg to pdf|image to pdf|png to pdf/i,'jpg2pdf'],[/split/i,'split'],[/pdf to jpg|pdf to image/i,'pdf2jpg'],[/rotate/i,'rotate'],[/page number/i,'pagenum'],[/watermark/i,'watermark'],[/protect|lock pdf/i,'protect']];

/* ---------- PDF TOOLS LIST ---------- */
if(/pdf_tools_32/.test(file)){
 var search=$('#tool-search');
 if(search){work(search);search.addEventListener('input',function(){var q=search.value.toLowerCase();
  $$('#tools-list > *').forEach(function(c){c.style.display=(!q||c.textContent.toLowerCase().indexOf(q)>-1)?'':'none'})})}
 $$('button').filter(function(b){return /^(All|Organize|Convert|Optimize|Security|Edit)/.test(b.textContent.trim())}).forEach(function(b){
  work(b);b.addEventListener('click',function(){var cat=b.textContent.trim().split(' ')[0].toLowerCase();
   $$('#tools-list > *').forEach(function(c){c.style.display=(cat==='all'||c.textContent.toLowerCase().indexOf(cat)>-1||c.getAttribute('data-cat')===cat)?'':'none'})})});
 /* card click: unlock/verify go to their design screen; others run in-place */
 document.addEventListener('click',function(e){
  var card=e.target.closest('#tools-list > *');if(!card)return;
  var title=(card.querySelector('h3,h4')||card).textContent||'';
  var theme=/_dark/.test(file)?'dark':'light';
  if(/unlock/i.test(title)){location.href='unlock_pdf_tool_mobile_'+theme+'.html';return}
  if(/verify/i.test(title)){location.href='verify_pdf_signature_mobile_'+theme+'.html';return}
  var tool=null;TOOLMAP.forEach(function(p){if(p[0].test(title))tool=p[1]});
  var desc=card.querySelector('p');
  if(!tool){toast(title.trim()+' — Beta-তে এই tool আসল site-এ চলবে');return}
  var inp=picker(tool==='jpg2pdf'?'image/*':'.pdf,image/*',true);
  inp.addEventListener('change',function(){var files=[].slice.call(inp.files);if(!files.length)return;
   var arg='';if(tool==='watermark')arg=prompt('Watermark লেখা','rajeshshop.in')||'rajeshshop.in';
   if(desc)desc.textContent='কাজ চলছে…';
   runTool(tool,files,arg).then(function(msg){if(desc)desc.textContent='✓ '+msg;toast(msg)})
   .catch(function(err){if(desc)desc.textContent='⚠ হলো না: '+(err&&err.message||err);toast('হলো না — আবার চেষ্টা করুন')})});
  inp.click();
 },true);
}

/* ---------- UNLOCK ---------- */
if(/unlock_pdf_tool/.test(file)){
 var fin=$('#pdf-file-input'),pw=$('#pdf-password');
 if(fin){work(fin);fin.addEventListener('change',function(){var f=fin.files[0];if(!f)return;
  var lab=fin.closest('label');var h=lab&&lab.querySelector('h2,h3,p,span');
  if(h)h.textContent='✓ '+f.name+' ('+fmt(f.size)+')';toast('PDF বাছা হয়েছে — password দিয়ে Unlock চাপুন')})}
 var ub=work(btnByText(/Unlock & Download/i));
 if(ub)ub.addEventListener('click',function(){
  var f=fin&&fin.files[0];if(!f){toast('আগে PDF বাছুন');return}
  ub.textContent='Unlock হচ্ছে…';
  runTool('unlock',[f],pw?pw.value.trim():'').then(function(msg){toast('✓ '+msg)})
  .catch(function(e){toast('হলো না: '+(e&&e.message||e)+' — password ঠিক আছে তো?')})
  .then(function(){ub.textContent='Unlock & Download PDF'})});
}

/* ---------- VERIFY ---------- */
if(/verify_pdf_signature/.test(file)){
 var vin=$('#signed-pdf-input');
 if(vin){work(vin);vin.addEventListener('change',function(){var f=vin.files[0];if(!f)return;
  var lab=vin.closest('label');var h=lab&&lab.querySelector('h2,h3,p,span');
  if(h)h.textContent='যাচাই চলছে… '+f.name;
  runTool('verify',[f],'').then(function(msg){if(h)h.textContent=msg;toast(msg)})
  .catch(function(e){if(h)h.textContent='⚠ যাচাই হলো না';toast('যাচাই হলো না')})})}
}

/* ---------- BHARSHA ---------- */
if(/bharsha_search/.test(file)){
 var q=$('#bharsha-query'),form=q&&q.closest('form'),sec=q&&q.closest('section');
 function go(e){if(e)e.preventDefault();var v=q.value.trim();if(v.length<3){toast('নাম বা ID লিখুন');return}
  var out=sec&&sec.querySelector('.beta-result');
  if(!out&&sec){out=document.createElement('div');out.className='beta-result';
   out.style.cssText='font:600 14px/1.7 Figtree,sans-serif;white-space:pre-wrap;word-break:break-word';sec.appendChild(out)}
  if(out)out.textContent='খুঁজছি…';
  fetch('https://rajeshshop.in/api/bharsha-search?q='+encodeURIComponent(v)).then(function(r){return r.json()}).then(function(d){
   var rows=(d&&(d.results||d.data||d.rows))||[];
   if(out)out.textContent=rows.length?rows.slice(0,10).map(function(r){return '• '+(r.name||r.beneficiary_name||'')+' · '+(r.village||r.gp||'')+' · '+(r.app_id||r.id||'')}).join('\n'):'কোনো ফল পাওয়া যায়নি।';
  }).catch(function(){if(out)out.textContent='Search এখন চলছে না — আসল site-এ দেখুন।'})}
 if(form){work(form);form.addEventListener('submit',go)}
 var sb=work(btnByText(/Search Beneficiary/i));if(sb)sb.addEventListener('click',go);
}

/* ---------- WI-FI SEND ---------- */
if(/wi_fi_send/.test(file)){
 var win=$('#wifi-file-input'),wfiles=[];
 if(win){work(win);win.addEventListener('change',function(){wfiles=[].slice.call(win.files);
  var lab=win.closest('label');var h=lab&&lab.querySelector('h2,h3,p,span');
  if(h&&wfiles.length)h.textContent='✓ '+wfiles.map(function(f){return f.name}).join(', ');
  toast(wfiles.length+' file বাছা হয়েছে — Send চাপুন')})}
 var send=work(btnByText(/Send to Shop Counter/i));
 if(send)send.addEventListener('click',function(){
  if(!wfiles.length){toast('আগে file বাছুন');return}
  var sec=document.querySelector('section[aria-label="Counter accept"]');
  var status=sec&&findTextEl(/Counter-এ Accept|— —/,sec);
  var steps=['Counter-এ Accept চাওয়া হয়েছে…','✓ Accept হয়েছে — file যাচ্ছে…','✅ Complete 100% (Beta demo — আসল পাঠানো rajeshshop.in/wifi)'];
  var i=0;send.disabled=true;
  var iv=setInterval(function(){if(status)status.textContent=steps[i];toast(steps[i]);i++;
   if(i>=steps.length){clearInterval(iv);send.disabled=false}},1000)});
}

/* ---------- COUNTER LOGIN ---------- */
if(/counter_login/.test(file)){
 var sign=work(btnByText(/Sign in to Counter/i));
 if(sign)sign.addEventListener('click',function(e){e.preventDefault();
  toast('Beta-তে admin login বন্ধ — আসল Counter counter.rajeshshop.in')});
 var form2=document.querySelector('form');if(form2)work(form2);
}
})();
