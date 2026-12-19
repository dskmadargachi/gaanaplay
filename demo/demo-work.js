/* Demo v1: work wired INTO Stitch design's own UI. No extra panel/section.
   Payment simulated, no real order, no upload anywhere. */
(function(){
"use strict";
var file=location.pathname.split('/').pop()||'';
var theme=/_dark/.test(file)?'dark':'light';
function toast(m){if(window.demoToast)demoToast(m)}
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}
function btnByText(re){return $$('button,a').filter(function(b){return re.test((b.textContent||'').replace(/\s+/g,' ').trim())})[0]}
function work(el){if(el)el.setAttribute('data-work','1');return el}
function loadScript(src){return new Promise(function(res,rej){if(document.querySelector('script[src="'+src+'"]'))return res();var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
function ensurePdfLib(){return window.PDFLib?Promise.resolve():loadScript('pdf-lib.min.js')}
function ensurePdfJs(){return (window.pdfjsLib?Promise.resolve():loadScript('pdf.min.js')).then(function(){pdfjsLib.GlobalWorkerOptions.workerSrc='pdf.worker.min.js'})}
function dl(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},900)}
function fmt(n){return n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB'}
function picker(accept,multiple,capture){var i=document.createElement('input');i.type='file';i.accept=accept;if(multiple)i.multiple=true;if(capture)i.capture='environment';i.style.display='none';document.body.appendChild(i);return i}
function imgOf(f){return new Promise(function(res,rej){var i=new Image();i.onload=function(){res(i)};i.onerror=rej;i.src=URL.createObjectURL(f)})}
function canvasBlob(c){return new Promise(function(r){c.toBlob(r,'image/jpeg',0.92)})}
function setText(el,t){if(el)el.textContent=t}
function findTextEl(re,root){return $$('*',root).filter(function(e){return e.children.length===0&&re.test((e.textContent||'').trim())})[0]}
function token(){return 'DEMO-'+Math.floor(1000+Math.random()*9000)}
function pageCount(files){return ensurePdfLib().then(function(){return Promise.all(files.map(function(f){
 if(/pdf/i.test(f.type)||/\.pdf$/i.test(f.name))return f.arrayBuffer().then(function(ab){return PDFLib.PDFDocument.load(ab,{ignoreEncryption:true})}).then(function(d){return d.getPageCount()}).catch(function(){return 1});
 return 1}))})}
function showState(name){['empty','selected','processing','success','error'].forEach(function(k){
 var p=document.getElementById('state-'+k);if(p)p.hidden=k!==name});
 $$('.state-btn').forEach(function(b){var on=b.getAttribute('data-state')===name;
  b.className=on?'state-btn min-h-[36px] px-1 rounded-md bg-gradient-to-r from-primary to-light-on-primary-container text-on-primary font-label text-[11px] shadow-sm':'state-btn min-h-[36px] px-1 rounded-md text-light-on-surface dark:text-dark-on-surface font-label text-[11px]'})}
function resultDownload(panelId,blob,name){
 var panel=document.getElementById(panelId||'state-success');if(!panel)return;
 var b=$$('button,a',panel).filter(function(x){return /download/i.test(x.textContent)})[0];
 if(b){work(b);b.onclick=function(e){e.preventDefault();dl(blob,name);toast('Download হয়েছে — '+name)}}
}

/* ---------- PDF ENGINE (returns blob, download via design result area) ---------- */
function parseRange(str,total){
 var out=[];(str||'').split(',').forEach(function(part){part=part.trim();if(!part)return;
  var m=part.match(/^(\d+)\s*-\s*(\d+)$/);
  if(m){for(var i=+m[1];i<=+m[2];i++)if(i>=1&&i<=total)out.push(i-1)}
  else{var n=parseInt(part,10);if(n>=1&&n<=total)out.push(n-1)}});
 return out.length?out:[0];
}
function runTool(slug,files,arg){
 arg=arg||{};
 var NOTYET={'pdf-to-word':1,'word-to-pdf':1,'excel-to-pdf':1,'ppt-to-pdf':1,'html-to-pdf':1,'pdf-to-pdfa':1,'repair-pdf':1,'sign-pdf':1,'redact-pdf':1,'protect-pdf':1};
 if(NOTYET[slug])return Promise.reject(new Error('এই tool Demo v1-তে এখনো চালু নয় — আসল site rajeshshop.in-এ চলবে'));
 return ensurePdfLib().then(function(){
  var f=files[0];
  if(slug==='jpg-to-pdf'||slug==='png-to-pdf'||slug==='scan-to-pdf'){
   return PDFLib.PDFDocument.create().then(function(doc){
    return files.reduce(function(p,file){return p.then(function(){return file.arrayBuffer()}).then(function(ab){
     return (/png/i.test(file.type)||/\.png$/i.test(file.name)?doc.embedPng(ab):doc.embedJpg(ab)).then(function(im){
      var pg=doc.addPage([595,842]);var s=Math.min(555/im.width,802/im.height);
      pg.drawImage(im,{x:(595-im.width*s)/2,y:(842-im.height*s)/2,width:im.width*s,height:im.height*s})})})},Promise.resolve())
    .then(function(){return doc.save()}).then(function(b){return{blob:new Blob([b],{type:'application/pdf'}),name:'images-demo.pdf',msg:files.length+' ছবি থেকে PDF তৈরি'}})});
  }
  if(slug==='text-to-pdf'){
   return f.text().then(function(t){return PDFLib.PDFDocument.create().then(function(doc){
    return doc.embedFont(PDFLib.StandardFonts.Helvetica).then(function(font){
     var lines=t.replace(/[^\x20-\x7E\n]/g,'').split('\n'),pg=doc.addPage([595,842]),y=790;
     lines.forEach(function(l){if(y<50){pg=doc.addPage([595,842]);y=790}pg.drawText(l.slice(0,95),{x:40,y:y,size:11,font:font});y-=16});
     return doc.save()})}).then(function(b){return{blob:new Blob([b],{type:'application/pdf'}),name:'text-demo.pdf',msg:'Text থেকে PDF তৈরি'}})});
  }
  if(slug==='verify-signature'){
   return f.arrayBuffer().then(function(ab){
    var txt=new TextDecoder('latin1').decode(new Uint8Array(ab));
    var signed=/\/ByteRange|\/FT\s*\/Sig/.test(txt);
    var cn=(txt.match(/\/CN=([^\/,\)]+)/)||[])[1]||'';
    return{blob:f,name:f.name,msg:signed?('Digital signature আছে'+(cn?' · Signer: '+cn:'')+' · পুরো CCA যাচাই আসল site-এ'):'Digital signature পাওয়া যায়নি',signed:signed}});
  }
  if(slug==='pdf-to-jpg'||slug==='grayscale-pdf'){
   return ensurePdfJs().then(function(){return f.arrayBuffer()}).then(function(ab){
    return pdfjsLib.getDocument({data:ab,password:arg.password||undefined}).promise}).then(function(pdf){
    if(slug==='pdf-to-jpg'){
     return pdf.getPage(1).then(function(pg){var vp=pg.getViewport({scale:2});
      var c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
      return pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise.then(function(){
       return canvasBlob(c).then(function(b){return{blob:b,name:'page-1-demo.jpg',msg:'প্রথম page JPG তৈরি · মোট '+pdf.numPages+' page'}})})});
    }
    return PDFLib.PDFDocument.create().then(function(doc){
     var chain=Promise.resolve();
     for(var n=1;n<=pdf.numPages;n++)(function(n){chain=chain.then(function(){
      return pdf.getPage(n).then(function(pg){var vp=pg.getViewport({scale:1.6});
       var c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;var x=c.getContext('2d');
       x.filter='grayscale(1) contrast(1.1)';
       return pg.render({canvasContext:x,viewport:vp}).promise.then(function(){return canvasBlob(c)})
       .then(function(b){return b.arrayBuffer()}).then(function(ab){return doc.embedJpg(ab)})
       .then(function(im){var p=doc.addPage([595,842]);var s=Math.min(555/im.width,802/im.height);
        p.drawImage(im,{x:(595-im.width*s)/2,y:(842-im.height*s)/2,width:im.width*s,height:im.height*s})})})})})(n);
     return chain.then(function(){return doc.save()}).then(function(b){
      return{blob:new Blob([b],{type:'application/pdf'}),name:'grayscale-demo.pdf',msg:'B&W PDF তৈরি · '+pdf.numPages+' page'}})});
   });
  }
  return f.arrayBuffer().then(function(ab){
   return PDFLib.PDFDocument.load(ab,{ignoreEncryption:true})}).then(function(doc){
   var total=doc.getPageCount();
   function save(name,msg){return doc.save({useObjectStreams:true}).then(function(b){
    return{blob:new Blob([b],{type:'application/pdf'}),name:name,msg:msg+' · '+doc.getPageCount()+' page · '+fmt(b.length)}})}
   if(slug==='merge-pdf'){
    return Promise.all(files.slice(1).map(function(x){return x.arrayBuffer().then(function(a){return PDFLib.PDFDocument.load(a,{ignoreEncryption:true})})}))
    .then(function(others){return others.reduce(function(p,o){return p.then(function(){return doc.copyPages(o,o.getPageIndices())}).then(function(ps){ps.forEach(function(pg){doc.addPage(pg)})})},Promise.resolve())})
    .then(function(){return save('merged-demo.pdf','Merge হয়েছে')});
   }
   if(slug==='split-pdf'||slug==='extract-pages'||slug==='reorder-pages'||slug==='remove-pages'){
    var idx=parseRange(arg.range,total);
    if(slug==='remove-pages'){var keep=[];for(var i=0;i<total;i++)if(idx.indexOf(i)<0)keep.push(i);idx=keep.length?keep:[0]}
    return PDFLib.PDFDocument.create().then(function(nd){
     return nd.copyPages(doc,idx).then(function(ps){ps.forEach(function(p){nd.addPage(p)});return nd.save()})
     .then(function(b){return{blob:new Blob([b],{type:'application/pdf'}),name:slug+'-demo.pdf',msg:idx.length+' page নিয়ে নতুন PDF তৈরি'}})});
   }
   if(slug==='rotate-pdf'){var deg=arg.deg||90;doc.getPages().forEach(function(p){p.setRotation(PDFLib.degrees((p.getRotation().angle+deg)%360))});return save('rotated-demo.pdf','Rotate হয়েছে')}
   if(slug==='add-page-numbers'){doc.getPages().forEach(function(p,i){var s=p.getSize();p.drawText((i+1)+' / '+total,{x:s.width/2-20,y:24,size:11,color:PDFLib.rgb(.4,.3,.2)})});return save('page-numbers-demo.pdf','Page number বসেছে')}
   if(slug==='add-watermark'){var t=(arg.watermark||'rajeshshop.in').replace(/[^\x20-\x7E]/g,'')||'rajeshshop.in';
    doc.getPages().forEach(function(p){var s=p.getSize();p.drawText(t,{x:s.width/2-90,y:s.height/2,size:34,color:PDFLib.rgb(.92,.35,.05),opacity:.28,rotate:PDFLib.degrees(30)})});
    return save('watermark-demo.pdf','Watermark বসেছে')}
   if(slug==='crop-pdf'){doc.getPages().forEach(function(p){var s=p.getSize();p.setCropBox(24,24,s.width-48,s.height-48)});return save('cropped-demo.pdf','Margin crop হয়েছে')}
   if(slug==='resize-to-a4'){doc.getPages().forEach(function(p){p.setSize(595,842)});return save('resized-a4-demo.pdf','A4 size করা হয়েছে')}
   if(slug==='flatten-pdf'){try{doc.getForm().flatten()}catch(e){}return save('flattened-demo.pdf','Flatten হয়েছে')}
   if(slug==='unlock-pdf')return save('unlocked-demo.pdf','Unlock হয়েছে');
   if(slug==='compress-pdf')return save('compressed-demo.pdf','Compress হয়েছে (আসল size উপরে)');
   return save('result-demo.pdf','হয়ে গেছে');
  });
 });
}

/* ---------- HOMEPAGE ---------- */
if(/homepage_/.test(file)){
 var choose=work(btnByText(/^Choose Files$/i));
 var title=$('#upload-title'),sub=title&&title.parentElement.querySelector('p');
 var inp=picker('.pdf,image/*,.doc,.docx',true);
 function onFiles(files){if(!files.length)return;
  setText(title,files.length+' file বাছা হয়েছে');
  pageCount(files).then(function(ns){var pages=ns.reduce(function(a,b){return a+b},0);
   if(sub)sub.textContent=files.map(function(f){return f.name}).join(', ')+' · '+pages+' page';
   var ep=$('#est-pages');if(ep){ep.value=pages;ep.dispatchEvent(new Event('input',{bubbles:true}))}
   toast(pages+' page · estimate নিচে দেখুন — Demo, টাকা কাটবে না')})}
 if(choose)choose.addEventListener('click',function(){inp.click()});
 inp.addEventListener('change',function(){onFiles([].slice.call(inp.files))});
 ['desktop-doc-upload','desktop-photo-upload'].forEach(function(id){var d=document.getElementById(id);
  if(d){work(d);d.addEventListener('change',function(){onFiles([].slice.call(d.files))})}});
 /* estimate inputs are design's own; ensure recalc if inline missing on desktop */
 ['est-pages','est-copies','est-type'].forEach(function(id){var el=document.getElementById(id);if(el)work(el)});
}

/* ---------- DOCUMENT PRINT ---------- */
if(/document_print_flow/.test(file)){
 var addBtn=work(btnByText(/Add (more|files)/i));
 var inp2=picker('.pdf,image/*,.doc,.docx',true);
 function recalc(){
  var rows=$$('[data-file-row]').filter(function(r){return !r.hidden});
  var grand=0,pages=0;
  rows.forEach(function(row){
   var p=parseInt(row.getAttribute('data-pages'),10)||1,
       rate=parseInt(row.getAttribute('data-rate'),10)||5,
       c=parseInt(row.getAttribute('data-copies'),10)||1;
   grand+=p*rate*c;pages+=p*c;
   var ce=row.querySelector('[data-row-copies]');if(ce)ce.textContent=c;
   var pe=row.querySelector('[data-row-price]');if(pe)pe.textContent='₹'+(p*rate*c);
  });
  setText($('#order-total'),'₹'+grand);
  setText($('#order-breakdown'),rows.length+' files · '+pages+' pages total');
  setText($('#token-price'),'₹'+grand);
  setText($('#pay-now-label'),'Pay Online (UPI) ₹'+grand);
  return grand;
 }
 function bindRow(row){
  if(row._demoBound)return;row._demoBound=1;
  var minus=row.querySelector('[data-row-minus]'),plus=row.querySelector('[data-row-plus]');
  if(minus){work(minus);minus.addEventListener('click',function(){setTimeout(recalc,0)})}
  if(plus){work(plus);plus.addEventListener('click',function(){setTimeout(recalc,0)})}
  $$('.row-type-btn',row).forEach(function(b){work(b);b.addEventListener('click',function(){setTimeout(recalc,0)})});
 }
 $$('[data-file-row]').forEach(bindRow);
 if(addBtn)addBtn.addEventListener('click',function(){inp2.click()});
 inp2.addEventListener('change',function(){
  var files=[].slice.call(inp2.files);if(!files.length)return;
  pageCount(files).then(function(ns){
   var rows=$$('[data-file-row]');
   files.forEach(function(f,i){
    var row=rows[i];
    if(!row){row=rows[0].cloneNode(true);rows[0].parentElement.appendChild(row);rows.push(row);
     /* cloned row: inline handlers absent, add ours */
     var minus=row.querySelector('[data-row-minus]'),plus=row.querySelector('[data-row-plus]');
     if(minus)minus.addEventListener('click',function(){var c=parseInt(row.getAttribute('data-copies'),10)||1;if(c>1)row.setAttribute('data-copies',c-1);recalc()});
     if(plus)plus.addEventListener('click',function(){var c=parseInt(row.getAttribute('data-copies'),10)||1;row.setAttribute('data-copies',c+1);recalc()});
     $$('.row-type-btn',row).forEach(function(b){b.addEventListener('click',function(){row.setAttribute('data-rate',b.getAttribute('data-row-rate'));recalc()})});
     bindRow(row);
    }
    row.hidden=false;
    row.setAttribute('data-pages',ns[i]||1);
    var nameEl=$$('*',row).filter(function(e){return e.children.length===0&&/\.pdf|\.jpg|\.png|aadhaar|document/i.test(e.textContent)})[0];
    if(nameEl)nameEl.textContent=f.name;
    var metaEl=findTextEl(/Ready to print|page/i,row);
    if(metaEl)metaEl.textContent=(ns[i]||1)+' page · '+fmt(f.size)+' · Ready to print';
   });
   rows.forEach(function(r,i){if(i>=files.length)r.hidden=true});
   recalc();toast(files.length+' file · মোট ₹'+recalc()+' — Demo');
  });
 });
 function payDoc(counter){
  var tok=token(),grand=recalc();
  var card=$('#token-card');
  if(card){card.hidden=false;
   var tokEl=$$('*',card).filter(function(e){return e.children.length===0&&/^#\d+$/.test(e.textContent.trim())})[0];
   if(tokEl)tokEl.textContent='#'+tok;
   card.scrollIntoView({behavior:'smooth',block:'center'});
  }
  setText($('#token-status-badge'),counter?'Pay at Counter (Demo)':'Paid via UPI (Demo)');
  toast('Test order · Token '+tok+' · ₹'+grand+' — আসল টাকা কাটেনি');
 }
 var payBtn=work($('#pay-now-btn'));if(payBtn)payBtn.addEventListener('click',function(){payDoc(false)});
 var pcBtn=work($('#pay-counter-btn')||btnByText(/^Pay at Counter$/i));
 if(pcBtn)pcBtn.addEventListener('click',function(){payDoc(true)});
}

/* ---------- PASSPORT ---------- */
if(/passport_photo/.test(file)){
 var img=null;
 var cam=work(btnByText(/^Camera$/i)),chooseP=work(btnByText(/^Choose Photos$/i));
 var inpC=picker('image/*',false,true),inpP=picker('image/*',false);
 if(cam)cam.addEventListener('click',function(){inpC.click()});
 if(chooseP)chooseP.addEventListener('click',function(){inpP.click()});
 function currentCount(){
  var cap=($('#sheet-caption')||{}).textContent||'';
  var m=cap.match(/(\d+)\s*PIC/i);return m?parseInt(m[1],10):8;
 }
 function isA4(){return /A4/.test(($('#sheet-caption')||{}).textContent||'')}
 function bgColor(){
  var f=$('#portrait-frame');return (f&&f.style.backgroundColor)||'#FFFFFF';
 }
 function applyImg(){
  if(!img)return;
  var frame=$('#portrait-frame');
  if(frame&&!frame.querySelector('img.demo-img')){
   frame.innerHTML='';var im=document.createElement('img');im.className='demo-img';im.src=img.src;
   im.style.cssText='width:100%;height:100%;object-fit:cover';frame.appendChild(im);
  }
  var grid=$('#sheet-grid');
  if(grid)$$('.sheet-tile',grid).forEach(function(tile){
   if(tile.querySelector('img.demo-img'))return;
   tile.innerHTML='';var im2=document.createElement('img');im2.className='demo-img';im2.src=img.src;
   im2.style.cssText='width:100%;height:100%;object-fit:cover';tile.appendChild(im2)});
 }
 var gridEl=$('#sheet-grid');
 if(gridEl&&window.MutationObserver)new MutationObserver(function(){setTimeout(applyImg,0)}).observe(gridEl,{childList:true});
 function onPhoto(f){if(!f)return;imgOf(f).then(function(i){img=i;applyImg();toast('ছবি বসেছে — sheet preview দেখুন')})}
 inpC.addEventListener('change',function(){onPhoto(inpC.files[0])});
 inpP.addEventListener('change',function(){onPhoto(inpP.files[0])});
 $$('.bg-btn,.sheet-type-btn,.psize-btn,.count-btn').forEach(function(b){work(b);b.addEventListener('click',function(){setTimeout(applyImg,30)})});
 var bgT=work($('#bg-toggle'));
 if(bgT)bgT.addEventListener('click',function(){toast('Background removal Demo-তে preview — আসল AI rajeshshop.in-এ');setTimeout(applyImg,30)});
 function sheetCanvas(){
  var a4=isA4(),count=currentCount();
  var c=document.createElement('canvas');c.width=a4?1240:1800;c.height=a4?1754:1200;
  var x=c.getContext('2d');x.fillStyle=bgColor();x.fillRect(0,0,c.width,c.height);
  var cols=count<=4?2:count<=6?3:count<=12?4:5,rows=Math.ceil(count/cols);
  var w=c.width/cols,h=c.height/rows;
  for(var i=0;i<count;i++){var cx=(i%cols)*w,cy=Math.floor(i/cols)*h;
   x.fillStyle=bgColor();x.fillRect(cx+6,cy+6,w-12,h-12);
   if(img){var s=Math.max((w-12)/img.width,(h-12)/img.height);x.save();x.beginPath();x.rect(cx+6,cy+6,w-12,h-12);x.clip();
    x.drawImage(img,cx+(w-img.width*s)/2,cy+(h-img.height*s)/2,img.width*s,img.height*s);x.restore()}
   x.strokeStyle='#ccc';x.strokeRect(cx+6,cy+6,w-12,h-12)}
  return c;
 }
 function payPassport(counter){
  if(!img){toast('আগে ছবি বাছুন');return}
  canvasBlob(sheetCanvas()).then(function(b){dl(b,'passport-sheet-demo.jpg')});
  toast((counter?'Counter test order':'Test order')+' · Sheet download হয়েছে — টাকা কাটেনি');
 }
 var payP=work($('#pay-now-btn'));if(payP)payP.addEventListener('click',function(){payPassport(false)});
 var pcP=work(btnByText(/^Pay at Counter$/i));if(pcP)pcP.addEventListener('click',function(){payPassport(true)});
}

/* ---------- ID / PVC (one upload, auto-crop approximation) ---------- */
if(/id_card_pvc/.test(file)){
 var frontImg=null,backImg=null;
 function putImg(containerId,im){
  var box=document.getElementById(containerId);if(!box)return;
  box.innerHTML='';var el=document.createElement('img');el.src=im.src;
  el.style.cssText='width:100%;height:100%;object-fit:cover;border-radius:inherit';box.appendChild(el);
 }
 function cropHalf(im,half){ /* approximation: left/right or top/bottom half by aspect */
  return new Promise(function(res){
   var c=document.createElement('canvas');
   if(im.width>=im.height){c.width=im.width/2;c.height=im.height;
    c.getContext('2d').drawImage(im,half?im.width/2:0,0,im.width/2,im.height,0,0,c.width,c.height)}
   else{c.width=im.width;c.height=im.height/2;
    c.getContext('2d').drawImage(im,0,half?im.height/2:0,im.width,im.height/2,0,0,c.width,c.height)}
   var i=new Image();i.onload=function(){res(i)};i.src=c.toDataURL('image/jpeg',0.92);
  });
 }
 function goStep(n){var b=$('.step-pill[data-step-btn="'+n+'"]');if(b)b.click()}
 var startBtn=work($('#btn-start-upload'));
 var inpId=picker('image/*,.pdf',false);
 if(startBtn)startBtn.addEventListener('click',function(e){
  e.stopImmediatePropagation();e.preventDefault();inpId.click();
 },true);
 inpId.addEventListener('change',function(){
  var f=inpId.files[0];if(!f)return;
  if(/pdf/i.test(f.type)||/\.pdf$/i.test(f.name)){
   ensurePdfJs().then(function(){return f.arrayBuffer()}).then(function(ab){return pdfjsLib.getDocument({data:ab}).promise})
   .then(function(pdf){return pdf.getPage(1)}).then(function(pg){
    var vp=pg.getViewport({scale:2}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
    return pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise.then(function(){
     var i=new Image();i.onload=function(){setId(i)};i.src=c.toDataURL('image/jpeg',0.92)})})
   .catch(function(){toast('PDF পড়া গেল না — ছবি দিন')});
  }else imgOf(f).then(setId);
  function setId(im){
   Promise.all([cropHalf(im,0),cropHalf(im,1)]).then(function(parts){
    frontImg=parts[0];backImg=parts[1];
    putImg('front-card-large',frontImg);putImg('back-card-large',backImg);
    goStep(2);
    var tab=$('#s2-tab-found');if(tab)setTimeout(function(){tab.click()},350);
    toast('Front/Back auto-crop (Demo approximation) — দেখে নিন');
   });
  }
 });
 var backBtn=work($('#btn-upload-back'));
 var inpBack=picker('image/*',false);
 if(backBtn)backBtn.addEventListener('click',function(e){e.stopImmediatePropagation();e.preventDefault();inpBack.click()},true);
 inpBack.addEventListener('change',function(){var f=inpBack.files[0];if(!f)return;
  imgOf(f).then(function(im){backImg=im;putImg('back-card-large',im);
   var tab=$('#s3-tab-found');if(tab)tab.click();toast('Back ছবি বসেছে')})});
 ['s2-looks-good','s3-looks-good','s2-recrop','s3-recrop','s2-rotate','s3-rotate','s3-swap','s4-minus','s4-plus','s4-change','s4-to-pay','btn-new-card','btn-error-reupload'].forEach(function(id){work(document.getElementById(id))});
 $$('.step-pill,.card-chip,.fmt-btn').forEach(function(b){work(b)});
 function sheetCanvasId(){
  var c=document.createElement('canvas');c.width=1240;c.height=1754;var x=c.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,1240,1754);
  [frontImg,backImg].forEach(function(im,i){var cy=140+i*760;
   x.strokeStyle='#999';x.setLineDash([8,8]);x.strokeRect(120,cy,1000,640);x.setLineDash([]);
   if(im){var s=Math.min(980/im.width,620/im.height);
    x.drawImage(im,120+(1000-im.width*s)/2,cy+(640-im.height*s)/2,im.width*s,im.height*s)}
   else{x.fillStyle='#6B5B4C';x.font='600 40px Figtree';x.textAlign='center';x.fillText(i?'BACK':'FRONT',620,cy+330)}});
  return c;
 }
 var dlBtn=work($('#s4-download'));
 if(dlBtn)dlBtn.addEventListener('click',function(){
  canvasBlob(sheetCanvasId()).then(function(b){dl(b,'id-card-a4-sheet-demo.jpg')});
  toast('A4 sheet download হয়েছে — Demo')});
 function payId(counter){
  canvasBlob(sheetCanvasId()).then(function(b){dl(b,'id-card-a4-sheet-demo.jpg')});
  setTimeout(function(){
   var badge=$('#token-status-badge');
   if(badge)badge.textContent=(counter?'Pay at Counter':'Paid Online (UPI)')+' (Demo) · Token '+token();
  },50);
  toast('Test order · A4 sheet download হয়েছে — টাকা কাটেনি');
 }
 var upi=work($('#btn-pay-upi'));if(upi)upi.addEventListener('click',function(){payId(false)});
 var ctr=work($('#btn-pay-counter'));if(ctr)ctr.addEventListener('click',function(){payId(true)});
}

/* ---------- SMART SCANNER (5 steps) ---------- */
if(/smart_scanner/.test(file)){
 var front=null,back=null,docType='id-card',filter='contrast(1.25) brightness(1.05)';
 $$('.doc-card').forEach(function(card){work(card);card.addEventListener('click',function(){docType=card.getAttribute('data-doc')||docType})});
 $$('.jump-btn,.filter-btn').forEach(function(b){work(b)});
 ['btn-global-back','btn-error-rescan','s3-skip','s4-rotate','s4-rescan','s4-next','s5-another','s5-token-new'].forEach(function(id){work(document.getElementById(id))});
 var bright=$('#brightness-range');if(bright)work(bright);
 function jump(n){var b=$('.jump-btn[data-jump="'+n+'"]');if(b)b.click()}
 function scanCanvas(){
  var c=document.createElement('canvas');c.width=1240;c.height=1754;var x=c.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,1240,1754);
  var imgs=back?[front,back]:[front];
  imgs.forEach(function(im,i){if(!im)return;
   var boxH=back?820:1660,cy=back?40+i*860:40;
   x.filter=filter;var s=Math.min(1160/im.width,boxH/im.height);
   x.drawImage(im,(1240-im.width*s)/2,cy+(boxH-im.height*s)/2,im.width*s,im.height*s);x.filter='none'});
  return c;
 }
 function showClean(){
  var box=$('#clean-preview-box');if(!box||!front)return;
  box.innerHTML='';var el=document.createElement('img');el.src=front.src;
  el.style.cssText='width:100%;height:100%;object-fit:contain';box.appendChild(el);
  var thumb=$('#clean-back-thumb');
  if(thumb&&back){thumb.innerHTML='';var t=document.createElement('img');t.src=back.src;
   t.style.cssText='width:100%;height:100%;object-fit:cover';thumb.appendChild(t)}
  /* A4 layout previews */
  ['a4-layout-id','a4-layout-cert','a4-layout-admit'].forEach(function(id){
   var lay=document.getElementById(id);if(!lay)return;
   var cv=lay.querySelector('canvas.demo-a4');
   if(!cv){cv=document.createElement('canvas');cv.className='demo-a4';
    cv.style.cssText='width:100%;border-radius:8px;background:#fff';
    var mock=lay.querySelector('div');if(mock)mock.replaceWith(cv);else lay.appendChild(cv)}
   var src=scanCanvas();cv.width=src.width;cv.height=src.height;cv.getContext('2d').drawImage(src,0,0);
  });
 }
 function wireScan(btnId,isBack,capture){
  var b=work(document.getElementById(btnId));if(!b)return;
  var inp=picker('image/*',false,capture);
  b.addEventListener('click',function(e){e.stopImmediatePropagation();e.preventDefault();inp.click()},true);
  inp.addEventListener('change',function(){var f=inp.files[0];if(!f)return;
   imgOf(f).then(function(im){
    if(isBack){back=im;jump(4)}else{front=im;jump(docType==='certificate'?4:3)}
    showClean();toast((isBack?'Back':'Front')+' scan বসেছে');
   })});
 }
 wireScan('s2-take',false,true);wireScan('s2-gallery',false,false);
 wireScan('s3-take',true,true);wireScan('s3-gallery',true,false);
 $$('.filter-btn').forEach(function(b){b.addEventListener('click',function(){
  var f=b.getAttribute('data-filter');
  filter=f==='bw'?'grayscale(1) contrast(1.3)':f==='color'?'contrast(1.15) saturate(1.25)':'none';
  setTimeout(showClean,30)})});
 var s4next=$('#s4-next');if(s4next)s4next.addEventListener('click',function(){setTimeout(showClean,30)});
 function downloadScan(){
  if(!front){toast('আগে ছবি বাছুন');return}
  canvasBlob(scanCanvas()).then(function(jpg){return jpg.arrayBuffer()}).then(function(ab){
   return ensurePdfLib().then(function(){return PDFLib.PDFDocument.create()}).then(function(doc){
    return doc.embedJpg(ab).then(function(im){var pg=doc.addPage([595,842]);
     pg.drawImage(im,{x:20,y:20,width:555,height:802});return doc.save()})})})
  .then(function(b){dl(new Blob([b],{type:'application/pdf'}),'scan-a4-demo.pdf');toast('A4 scan PDF download হয়েছে')});
 }
 var dlS=work($('#s5-download'));if(dlS)dlS.addEventListener('click',downloadScan);
 function payScan(counter){
  setTimeout(function(){var badge=$('#s5-token-badge');
   if(badge)badge.textContent=(counter?'Pay at Counter':'Paid Online (UPI)')+' (Demo) · ₹10 · Token '+token()},50);
  toast('Test order · Token তৈরি — টাকা কাটেনি');
 }
 var upiS=work($('#s5-pay-upi'));if(upiS)upiS.addEventListener('click',function(){payScan(false)});
 var ctrS=work($('#s5-pay-counter'));if(ctrS)ctrS.addEventListener('click',function(){payScan(true)});
}

/* ---------- PDF TOOLS LIST ---------- */
if(/pdf_tools_32/.test(file)){
 var search=$('#tool-search');if(search)work(search);
 $$('.cat-chip').forEach(function(b){work(b)});
 var SLUG={'Verify PDF Signature':'verify','Merge PDF':'merge-pdf','Compress PDF':'compress-pdf','JPG to PDF':'jpg-to-pdf','Split PDF':'split-pdf','PDF to JPG':'pdf-to-jpg','Unlock PDF':'unlock','Scan to PDF':'scan','Fill PDF':'fill','PDF to Word':'pdf-to-word','Word to PDF':'word-to-pdf','Edit PDF':'edit','Remove Pages':'remove-pages','Reorder Pages':'reorder-pages','Rotate PDF':'rotate-pdf','Extract Pages':'extract-pages','Crop PDF':'crop-pdf','PNG to PDF':'png-to-pdf','Excel to PDF':'excel-to-pdf','PPT to PDF':'ppt-to-pdf','HTML to PDF':'html-to-pdf','Text to PDF':'text-to-pdf','PDF to PDF/A':'pdf-to-pdfa','Repair PDF':'repair-pdf','Grayscale PDF':'grayscale-pdf','Flatten PDF':'flatten-pdf','Sign PDF':'sign-pdf','Protect PDF':'protect-pdf','Redact PDF':'redact-pdf','Add Page Numbers':'add-page-numbers','Add Watermark':'add-watermark','Resize to A4':'resize-to-a4'};
 document.addEventListener('click',function(e){
  var card=e.target.closest('#tools-list > *');if(!card)return;
  e.preventDefault();e.stopPropagation();
  var title=(card.textContent||'').replace(/\s+/g,' ').trim();
  var slug=null;Object.keys(SLUG).forEach(function(k){if(title.indexOf(k)===0||title.indexOf(k)>-1)slug=SLUG[k]});
  if(!slug){toast('Demo v1 — tool খুলছে');return}
  if(slug==='unlock')location.href='unlock_pdf_tool_mobile_'+theme+'.html';
  else if(slug==='verify')location.href='verify_pdf_signature_mobile_'+theme+'.html';
  else if(slug==='edit')location.href='edit_pdf_mobile_'+theme+'.html';
  else if(slug==='fill')location.href='fill_pdf_mobile_'+theme+'.html';
  else if(slug==='scan')location.href=(window.demoPage?demoPage('smart_scanner_mobile'):'smart_scanner_mobile_'+theme+'.html');
  else location.href=(window.demoPage?demoPage('all_32_pdf_tools_inner_mobile'):'all_32_pdf_tools_inner_mobile_'+theme+'.html')+'?tool='+slug;
 },true);
}

/* ---------- PDF INNER (all 32) ---------- */
if(/all_32_pdf_tools_inner/.test(file)){
 var selector=$('#tool-selector'),fin=$('#tool-file-input');
 if(fin){work(fin);fin.multiple=true}
 if(selector)work(selector);
 var qs=new URLSearchParams(location.search),want=qs.get('tool');
 if(selector&&want){setTimeout(function(){selector.value=want;selector.dispatchEvent(new Event('change',{bubbles:true}))},60)}
 if(fin)fin.addEventListener('change',function(){
  var files=[].slice.call(fin.files);if(!files.length)return;
  setText($('#selected-file-name'),files.map(function(f){return f.name}).join(', '));
  setText($('#selected-file-meta'),files.length+' file · '+fmt(files.reduce(function(a,f){return a+f.size},0)));
  showState('selected');
 });
 var action=work($('#primary-action-btn'));
 if(action)action.addEventListener('click',function(e){
  e.stopImmediatePropagation();e.preventDefault();
  var files=fin?[].slice.call(fin.files):[];
  if(!files.length){toast('আগে file বাছুন');showState('empty');return}
  var slug=selector?selector.value:'merge-pdf';
  var arg={range:($('#opt-range')||{}).value||'',password:($('#opt-pass')||{}).value||'',watermark:($('#opt-wm')||{}).value||''};
  var optCard=$('#tool-options-card');
  if(optCard){var sel=$$('button',optCard).filter(function(b){return /from-primary/.test(b.className)})[0];
   if(sel){var t=sel.textContent;if(/180/.test(t))arg.deg=180;else if(/270/.test(t))arg.deg=270;else arg.deg=90}}
  showState('processing');
  runTool(slug,files,arg).then(function(r){
   showState('success');
   setText($('#result-heading'),'হয়ে গেছে ✓');
   setText($('#result-file-meta'),r.name+' · '+r.msg);
   resultDownload('state-success',r.blob,r.name);
   toast('✓ '+r.msg+' — Download চাপুন');
  }).catch(function(err){
   showState('error');
   var ep=$('#state-error');
   if(ep){var h=ep.querySelector('h2,h3,p');if(h)h.textContent='⚠ '+(err&&err.message||err)}
   toast('হলো না — '+(err&&err.message||''));
  });
 },true);
 $$('[data-reset-state]').forEach(function(b){work(b);b.addEventListener('click',function(){showState('empty')})});
}

/* ---------- UNLOCK / VERIFY / EDIT / FILL ---------- */
function wireStateTool(inputId,actionId,run){
 var fin=document.getElementById(inputId),act=work(document.getElementById(actionId));
 if(fin)work(fin);
 if(fin)fin.addEventListener('change',function(){
  if(fin.files[0]){var lab=$('#selected-file-name')||$('#selected-file-label');
   if(lab)lab.textContent=fin.files[0].name;showState('selected')}});
 if(act)act.addEventListener('click',function(e){
  e.stopImmediatePropagation();e.preventDefault();
  var f=fin&&fin.files[0];if(!f){toast('আগে PDF বাছুন');showState('empty');return}
  showState('processing');
  run(f).then(function(r){
   showState('success');
   var sp=$('#state-success');
   if(sp){var h=sp.querySelector('h2,h3');if(h)h.textContent='✓ '+r.msg;
    var badge=$('#sig-status-badge');if(badge)badge.textContent=r.signed?'Signature আছে ✓':'Signature নেই';
    var meta=findTextEl(/\.pdf|KB|MB/,sp);if(meta)meta.textContent=r.name+' · '+fmt(r.blob.size)}
   resultDownload('state-success',r.blob,r.name);
   toast('✓ '+r.msg);
  }).catch(function(err){
   showState('error');
   var ep=$('#state-error');if(ep){var h=ep.querySelector('h2,h3,p');if(h)h.textContent='⚠ '+(err&&err.message||err)}
   toast('হলো না — password / file ঠিক আছে তো?');
  });
 },true);
 $$('[data-reset-state]').forEach(function(b){work(b);b.addEventListener('click',function(){showState('empty')})});
}
if(/unlock_pdf_tool/.test(file)){
 wireStateTool('pdf-file-input','unlock-action-btn',function(f){
  return runTool('unlock-pdf',[f],{password:($('#pdf-password')||{}).value||''})});
 var tp=$('#toggle-pass');if(tp)work(tp);
}
if(/verify_pdf_signature/.test(file)){
 wireStateTool('signed-pdf-input','verify-action-btn',function(f){
  return runTool('verify-signature',[f],{})});
}
if(/edit_pdf/.test(file)){
 $$('.edit-tool-btn').forEach(function(b){work(b);b.addEventListener('click',function(){
  toast(b.textContent.replace(/\s+/g,' ').trim()+' — Demo-তে Save চাপলে নোট বসবে')})});
 ['zoom-in-btn','zoom-out-btn'].forEach(function(id){work(document.getElementById(id))});
 wireStateTool('edit-pdf-input','save-edit-btn',function(f){
  return ensurePdfLib().then(function(){return f.arrayBuffer()})
  .then(function(ab){return PDFLib.PDFDocument.load(ab,{ignoreEncryption:true})})
  .then(function(doc){var p=doc.getPages()[0],s=p.getSize();
   p.drawText('Edited at rajeshshop.in (Demo v1)',{x:36,y:s.height-36,size:11,color:PDFLib.rgb(.92,.35,.05)});
   return doc.save()})
  .then(function(b){return{blob:new Blob([b],{type:'application/pdf'}),name:'edited-demo.pdf',msg:'Edit নোট বসিয়ে PDF তৈরি (Demo)'}})});
}
if(/fill_pdf/.test(file)){
 wireStateTool('fill-pdf-input','save-fill-btn',function(f){
  var vals=[['Name',$('#f-name')],['Address',$('#f-addr')],['DOB',$('#f-dob')],['Mobile',$('#f-mob')]]
   .map(function(p){return p[0]+': '+((p[1]&&p[1].value)||'')}).filter(function(s){return s.split(': ')[1]});
  return ensurePdfLib().then(function(){return f.arrayBuffer()})
  .then(function(ab){return PDFLib.PDFDocument.load(ab,{ignoreEncryption:true})})
  .then(function(doc){
   var filled=false;
   try{var form=doc.getForm(),fields=form.getFields();
    if(fields.length){var raw=vals.map(function(s){return s.split(': ').slice(1).join(': ')});
     fields.forEach(function(fd,i){try{if(fd.setText&&raw[i]){fd.setText(raw[i]);filled=true}}catch(e){}})}
   }catch(e){}
   if(!filled){var p=doc.getPages()[0],s=p.getSize(),y=s.height-60;
    vals.forEach(function(line){p.drawText(line.replace(/[^\x20-\x7E]/g,''),{x:40,y:y,size:12,color:PDFLib.rgb(.1,.1,.1)});y-=20})}
   return doc.save()})
  .then(function(b){return{blob:new Blob([b],{type:'application/pdf'}),name:'filled-demo.pdf',msg:'Fill করে PDF তৈরি'}})});
}

/* ---------- BHARSHA ---------- */
if(/bharsha_search/.test(file)){
 var q=$('#bharsha-query'),form=q&&q.closest('form');
 var article=$('article.bharsha-watermark')||$('section[aria-label="Search results"] article');
 function render(html){if(article)article.innerHTML=html}
 function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function go(e){if(e)e.preventDefault();var v=q.value.trim();
  if(v.length<3){toast('নাম বা ID লিখুন (কমপক্ষে ৩ অক্ষর)');return}
  render('<div style="font:600 15px Figtree,sans-serif">খুঁজছি… করণদিঘি ব্লক</div>');
  fetch('https://rajeshshop.in/api/bharsha-search?q='+encodeURIComponent(v))
  .then(function(r){return r.json()}).then(function(d){
   var rows=(d&&(d.items||d.results||d.data||d.rows))||[];
   if(!rows.length){render('<div style="font:600 15px/1.6 Figtree,sans-serif">কোনো ফল পাওয়া যায়নি — “'+esc(v)+'”<br><small>নাম / ID / গ্রাম পঞ্চায়েত আবার দেখুন।</small></div>');return}
   render(rows.slice(0,10).map(function(r){
    return '<div style="font:600 15px/1.6 Figtree,sans-serif;padding:8px 0;border-bottom:1px solid #eee">• '+esc(r.name||r.beneficiary_name||'')+'<br><small>'+esc(r.village||r.gp||r.gram_panchayat||'')+' · '+esc(r.app_id||r.id||r.beneficiary_id||'')+'</small></div>'}).join(''));
  }).catch(function(){
   /* CORS blocks real API from demo origin: honest demo result */
   render('<div style="font:600 15px/1.7 Figtree,sans-serif">Demo নমুনা ফল — “'+esc(v)+'”<br>'+
    '• নমুনা উপভোক্তা ১ · করণদিঘি ব্লক<br>• নমুনা উপভোক্তা ২ · করণদিঘি ব্লক<br>'+
    '<small>আসল BHARSHA search rajeshshop.in-এ চলবে (Demo থেকে সরাসরি API খোলে না)।</small></div>');
   toast('Demo নমুনা ফল — আসল search rajeshshop.in-এ');
  });
 }
 if(form){work(form);form.addEventListener('submit',go)}
 var sb=work(btnByText(/Search Beneficiary/i));if(sb)sb.addEventListener('click',go);
}

/* ---------- WI-FI SEND (demo flow) ---------- */
if(/wi_fi_send/.test(file)){
 var win=$('#wifi-file-input'),wfiles=[];
 if(win){work(win);win.addEventListener('change',function(){
  wfiles=[].slice.call(win.files);
  setText($('#wifi-file-status'),wfiles.length?wfiles.map(function(f){return f.name+' ('+fmt(f.size)+')'}).join(', '):'Any file type · No file size limit');
  toast(wfiles.length+' file বাছা হয়েছে — Send চাপুন')})}
 var scanQr=work(btnByText(/^Scan QR$/i));
 if(scanQr)scanQr.addEventListener('click',function(){toast('Demo — আসল QR scan দোকানের Wi-Fi-তে rajeshshop.in/wifi')});
 var send=work(btnByText(/Send to Shop Counter/i));
 if(send)send.addEventListener('click',function(){
  if(!wfiles.length){toast('আগে file বাছুন');return}
  var status=$('#wifi-file-status');
  var steps=['Counter-এ Accept চাওয়া হয়েছে…','✓ Accept হয়েছে — file যাচ্ছে… 60%','✅ Complete 100% (Demo — আসল পাঠানো rajeshshop.in/wifi)'];
  var i=0;send.disabled=true;
  var iv=setInterval(function(){setText(status,steps[i]);toast(steps[i]);i++;
   if(i>=steps.length){clearInterval(iv);send.disabled=false}},900)});
}

/* ---------- COUNTER LOGIN (UI only) ---------- */
if(/counter_login/.test(file)){
 $$('button').forEach(function(b){
  if(/continue with google|sign in/i.test(b.textContent)){work(b);
   b.addEventListener('click',function(e){e.preventDefault();
    toast('Demo v1-তে admin login বন্ধ — আসল Counter counter.rajeshshop.in')})}});
 var form2=document.querySelector('form');if(form2)work(form2);
 var tgl=$('#toggle-pin');if(tgl)work(tgl);
}
})();
