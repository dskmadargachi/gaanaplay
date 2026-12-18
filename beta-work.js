/* Beta working engine — Stitch design unchanged, functions wired in same style.
   No real money/order: payment simulated, banner stays. */
(function(){
"use strict";
var path=location.pathname;
function toast(m){var t=document.getElementById('beta-toast');if(!t){t=document.createElement('div');t.id='beta-toast';t.style.cssText='position:fixed;left:50%;bottom:84px;transform:translateX(-50%);z-index:9999;background:#1A120B;color:#FFF6EA;padding:12px 18px;border-radius:999px;font:600 14px Figtree,sans-serif;max-width:92vw;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.35)';document.body.appendChild(t)}t.textContent=m;t.style.display='block';clearTimeout(t._h);t._h=setTimeout(function(){t.style.display='none'},3600)}
function loadScript(src){return new Promise(function(res,rej){if(document.querySelector('script[src="'+src+'"]'))return res();var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
var PDFLIB='pdf-lib.min.js';
var PDFJS='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
function ensurePdfLib(){return window.PDFLib?Promise.resolve():loadScript(PDFLIB)}
function ensurePdfJs(){return (window.pdfjsLib?Promise.resolve():loadScript(PDFJS)).then(function(){pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'})}
function dl(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},800)}
function fmt(n){return n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB'}
var dark=document.documentElement.classList.contains('dark')||/dark/.test(path);
var C={card:dark?'#211A15':'#FFFFFF',ink:dark?'#FFF6EA':'#1A120B',mut:dark?'#CBB79F':'#6B5B4C',bd:dark?'#3A2C20':'#F0E2D0',soft:dark?'#2A211A':'#FDF6EC'};
function panel(title,sub){
 var d=document.createElement('section');d.id='beta-work';
 d.style.cssText='margin:18px auto;max-width:680px;width:calc(100% - 32px);background:'+C.card+';color:'+C.ink+';border:1.5px solid '+C.bd+';border-radius:24px;padding:20px;font-family:Figtree,"Hind Siliguri",sans-serif;box-shadow:0 12px 32px rgba(26,18,11,.10)';
 d.innerHTML='<div style="display:flex;align-items:center;gap:10px"><span style="width:38px;height:38px;border-radius:12px;background:linear-gradient(135deg,#EA580C,#F97316);color:#fff;display:grid;place-items:center;font-weight:800">▶</span><div><div style="font-weight:800;font-size:18px">'+title+'</div><div style="color:'+C.mut+';font-size:13px">'+sub+'</div></div></div><div class="bw-body" style="margin-top:16px"></div>';
 var main=document.querySelector('main')||document.body;main.appendChild(d);return d.querySelector('.bw-body');
}
function btn(label,primary){var b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='min-height:50px;padding:12px 20px;border-radius:999px;border:'+(primary?'none':'1.5px solid '+C.bd)+';background:'+(primary?'linear-gradient(135deg,#EA580C,#F97316)':C.soft)+';color:'+(primary?'#fff':C.ink)+';font:700 15px Figtree,sans-serif;cursor:pointer;margin:6px 6px 0 0';return b}
function fileBtn(label,accept,multiple){var l=document.createElement('label');l.style.cssText='display:block;border:2px dashed #EA580C;border-radius:18px;padding:22px;text-align:center;cursor:pointer;background:'+C.soft+';font-weight:700';l.innerHTML='📁 '+label+'<div style="font-weight:500;color:'+C.mut+';font-size:13px;margin-top:6px">ফোন থেকে বাছুন — Beta-তে file server-এ যাবে না</div>';var i=document.createElement('input');i.type='file';i.accept=accept;if(multiple)i.multiple=true;i.style.display='none';l.appendChild(i);return{label:l,input:i}}
function outBox(body){var o=document.createElement('div');o.style.cssText='margin-top:14px;background:'+C.soft+';border:1px solid '+C.bd+';border-radius:16px;padding:14px;font-size:14px;line-height:1.65;white-space:pre-wrap;word-break:break-word';o.textContent='এখানে result দেখা যাবে।';body.appendChild(o);return o}
function imgOf(file){return new Promise(function(res,rej){var i=new Image();i.onload=function(){res(i)};i.onerror=rej;i.src=URL.createObjectURL(file)})}
function canvasBlob(c,type,q){return new Promise(function(r){c.toBlob(r,type||'image/jpeg',q||0.92)})}

/* ---------- DOCUMENT PRINT ---------- */
if(/document_print_flow|homepage_/.test(path)){
 var body=panel('কাজ করে দেখুন — Document Print','File বাছুন, দাম হিসাব হবে, test token তৈরি হবে (টাকা কাটবে না)');
 var fb=fileBtn('Document / Photo বাছুন','.pdf,image/*,.doc,.docx',true);body.appendChild(fb.label);
 var row=document.createElement('div');row.style.marginTop='10px';
 var colour=false,copies=1,pages=0,files=[];
 var bBW=btn('B&W ₹5',true),bCol=btn('Colour ₹10'),bMinus=btn('−'),bPlus=btn('+');
 var info=document.createElement('span');info.style.cssText='font-weight:700;margin:0 8px';
 row.append(bBW,bCol,bMinus,info,bPlus);body.appendChild(row);
 var out=outBox(body);var bPay=btn('Test Payment — Token নিন',true);body.appendChild(bPay);
 function est(){info.textContent='Copy: '+copies;var total=pages*copies*(colour?10:5);
  out.textContent=files.length?files.map(function(f){return '✓ '+f.name+' ('+fmt(f.size)+')'}).join('\n')+'\n\nমোট page: '+pages+' · '+(colour?'Colour ₹10':'B&W ₹5')+' · Copy '+copies+'\nআনুমানিক দাম: ₹'+total:'এখানে result দেখা যাবে।';return total}
 bBW.onclick=function(){colour=false;bBW.style.background='linear-gradient(135deg,#EA580C,#F97316)';bBW.style.color='#fff';bCol.style.background=C.soft;bCol.style.color=C.ink;est()};
 bCol.onclick=function(){colour=true;bCol.style.background='linear-gradient(135deg,#EA580C,#F97316)';bCol.style.color='#fff';bBW.style.background=C.soft;bBW.style.color=C.ink;est()};
 bMinus.onclick=function(){copies=Math.max(1,copies-1);est()};bPlus.onclick=function(){copies++;est()};
 fb.input.onchange=function(){files=[].slice.call(fb.input.files);pages=0;out.textContent='Page গুনছি…';
  ensurePdfLib().then(function(){return Promise.all(files.map(function(f){
   if(/pdf/i.test(f.type)||/\.pdf$/i.test(f.name))return f.arrayBuffer().then(function(ab){return PDFLib.PDFDocument.load(ab,{ignoreEncryption:true})}).then(function(d){return d.getPageCount()}).catch(function(){return 1});
   return 1}))}).then(function(ns){pages=ns.reduce(function(a,b){return a+b},0);est()}).catch(function(){pages=files.length;est()})};
 bPay.onclick=function(){if(!files.length){toast('আগে file বাছুন');return}
  var token='BETA-'+Math.floor(1000+Math.random()*9000);
  out.innerHTML='';var s=document.createElement('div');s.style.cssText='text-align:center;padding:10px';
  s.innerHTML='<div style="font-size:40px">✅</div><div style="font-weight:800;font-size:20px">Test order তৈরি!</div><div style="margin:8px 0">Token: <b style="font-size:24px;color:#EA580C">'+token+'</b></div><div>দাম: ₹'+est()+' · Beta-তে টাকা কাটেনি, print-ও যায়নি।<br>আসল order: rajeshshop.in</div>';
  out.appendChild(s);toast('Test token: '+token)};
 est();
}

/* ---------- PASSPORT ---------- */
if(/passport_photo/.test(path)){
 var body=panel('কাজ করে দেখুন — Passport Sheet','ছবি বাছুন, sheet preview তৈরি হবে, download করে দেখুন');
 var fb=fileBtn('Portrait ছবি বাছুন','image/*');body.appendChild(fb.label);
 var counts=[4,6,8,12],count=8,img=null;
 var row=document.createElement('div');counts.forEach(function(n){var b=btn(n+' PIC',n===count);b.onclick=function(){count=n;draw()};row.appendChild(b)});body.appendChild(row);
 var cv=document.createElement('canvas');cv.width=1200;cv.height=800;cv.style.cssText='width:100%;border-radius:16px;margin-top:14px;border:1px solid '+C.bd+';background:#fff';body.appendChild(cv);
 var out=outBox(body);var bDl=btn('Sheet JPG Download',true);body.appendChild(bDl);
 function draw(){var x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1200,800);
  if(!img){x.fillStyle='#6B5B4C';x.font='600 34px Figtree';x.textAlign='center';x.fillText('ছবি বাছলে এখানে sheet preview আসবে',600,400);return}
  var cols=count<=4?2:count<=6?3:4,rows=Math.ceil(count/cols),w=1200/cols,h=800/rows;
  for(var i=0;i<count;i++){var cx=(i%cols)*w,cy=Math.floor(i/cols)*h;
   var s=Math.max((w-16)/img.width,(h-16)/img.height),dw=img.width*s,dh=img.height*s;
   x.save();x.beginPath();x.rect(cx+8,cy+8,w-16,h-16);x.clip();x.drawImage(img,cx+(w-dw)/2,cy+(h-dh)/2,dw,dh);x.restore();
   x.strokeStyle='#ddd';x.strokeRect(cx+8,cy+8,w-16,h-16)}
  out.textContent='✓ Sheet তৈরি: '+count+' PIC (4×6) · দাম ₹30\nBeta test sheet — আসল background removal + print rajeshshop.in-এ।'}
 fb.input.onchange=function(){var f=fb.input.files[0];if(!f)return;imgOf(f).then(function(i){img=i;draw();toast('ছবি নেওয়া হয়েছে')})};
 bDl.onclick=function(){if(!img){toast('আগে ছবি বাছুন');return}canvasBlob(cv).then(function(b){dl(b,'passport-sheet-beta.jpg');toast('Sheet download হয়েছে')})};
 draw();
}

/* ---------- ID / PVC ---------- */
if(/id_card_pvc/.test(path)){
 var body=panel('কাজ করে দেখুন — ID Card Sheet','Front + Back ছবি বাছুন, A4 sheet তৈরি হবে');
 var f1=fileBtn('Front ছবি বাছুন','image/*'),f2=fileBtn('Back ছবি বাছুন','image/*');
 f2.label.style.marginTop='10px';body.append(f1.label,f2.label);
 var cv=document.createElement('canvas');cv.width=1240;cv.height=1754;cv.style.cssText='width:100%;border-radius:16px;margin-top:14px;border:1px solid '+C.bd+';background:#fff';body.appendChild(cv);
 var out=outBox(body);var bDl=btn('A4 Sheet JPG Download',true);body.appendChild(bDl);
 var imgs=[null,null];
 function draw(){var x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1240,1754);
  imgs.forEach(function(im,i){var y=120+i*760;x.strokeStyle='#999';x.setLineDash([8,8]);x.strokeRect(90,y,1060,660);x.setLineDash([]);
   if(im){var s=Math.min(1040/im.width,640/im.height);x.drawImage(im,(1240-im.width*s)/2,y+(660-im.height*s)/2,im.width*s,im.height*s)}
   else{x.fillStyle='#6B5B4C';x.font='600 36px Figtree';x.textAlign='center';x.fillText(i?'BACK':'FRONT',620,y+340)}});
  out.textContent=(imgs[0]||imgs[1])?'✓ Sheet preview তৈরি — download করে দেখুন।':'এখানে result দেখা যাবে।'}
 [f1,f2].forEach(function(f,i){f.input.onchange=function(){var file=f.input.files[0];if(file)imgOf(file).then(function(im){imgs[i]=im;draw()})}});
 bDl.onclick=function(){canvasBlob(cv).then(function(b){dl(b,'id-card-sheet-beta.jpg')})};draw();
}

/* ---------- SCANNER ---------- */
if(/smart_scanner/.test(path)){
 var body=panel('কাজ করে দেখুন — Smart Scanner','Document-এর ছবি বাছুন, পরিষ্কার করে A4 page তৈরি হবে');
 var fb=fileBtn('Scan ছবি বাছুন','image/*');body.appendChild(fb.label);
 var cv=document.createElement('canvas');cv.width=1240;cv.height=1754;cv.style.cssText='width:100%;border-radius:16px;margin-top:14px;border:1px solid '+C.bd+';background:#fff';body.appendChild(cv);
 var out=outBox(body);var bDl=btn('Scan JPG Download',true);body.appendChild(bDl);
 var x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1240,1754);x.fillStyle='#6B5B4C';x.font='600 36px Figtree';x.textAlign='center';x.fillText('Scan preview এখানে আসবে',620,860);
 fb.input.onchange=function(){var f=fb.input.files[0];if(!f)return;imgOf(f).then(function(im){
  x.fillStyle='#fff';x.fillRect(0,0,1240,1754);x.filter='contrast(1.25) brightness(1.08) saturate(0.85)';
  var s=Math.min(1160/im.width,1660/im.height);x.drawImage(im,(1240-im.width*s)/2,(1754-im.height*s)/2,im.width*s,im.height*s);x.filter='none';
  out.textContent='✓ Scan পরিষ্কার করে A4 page-এ বসানো হয়েছে — download করুন।'})};
 bDl.onclick=function(){canvasBlob(cv).then(function(b){dl(b,'scan-beta.jpg')})};
}

/* ---------- PDF TOOLS (list + unlock + verify) ---------- */
if(/pdf_tools_32|unlock_pdf_tool|verify_pdf_signature/.test(path)){
 var body=panel('কাজ করে দেখুন — PDF Tools','Tool বাছুন, file দিন, result download করুন — সব ফোনেই হবে');
 var sel=document.createElement('select');
 sel.style.cssText='width:100%;min-height:52px;border-radius:14px;border:1.5px solid '+C.bd+';background:'+C.soft+';color:'+C.ink+';font:700 16px Figtree,sans-serif;padding:0 14px';
 [['verify','Verify PDF Signature'],['merge','Merge PDF'],['compress','Compress PDF'],['unlock','Unlock PDF'],['jpg2pdf','JPG to PDF'],['split','Split PDF'],['pdf2jpg','PDF to JPG'],['rotate','Rotate PDF'],['pagenum','Add Page Numbers'],['watermark','Watermark PDF']]
 .forEach(function(o){var op=document.createElement('option');op.value=o[0];op.textContent=o[1];sel.appendChild(op)});
 if(/unlock/.test(path))sel.value='unlock';if(/verify/.test(path))sel.value='verify';
 body.appendChild(sel);
 var fb=fileBtn('PDF / ছবি বাছুন','.pdf,image/*',true);fb.label.style.marginTop='12px';body.appendChild(fb.label);
 var extra=document.createElement('input');extra.type='text';extra.placeholder='Password / watermark লেখা (লাগলে)';
 extra.style.cssText='width:100%;min-height:50px;margin-top:10px;border-radius:14px;border:1.5px solid '+C.bd+';background:'+C.soft+';color:'+C.ink+';font:600 15px Figtree,sans-serif;padding:0 14px;box-sizing:border-box';
 body.appendChild(extra);
 var out=outBox(body);var bRun=btn('▶ Tool চালান',true);body.appendChild(bRun);
 bRun.onclick=function(){
  var files=[].slice.call(fb.input.files||[]);if(!files.length){toast('আগে file বাছুন');return}
  var tool=sel.value;out.textContent='কাজ চলছে…';bRun.disabled=true;
  ensurePdfLib().then(function(){return runTool(tool,files,extra.value.trim())})
  .then(function(msg){out.textContent=msg;toast('হয়ে গেছে ✓')})
  .catch(function(e){out.textContent='⚠ হলো না: '+(e&&e.message||e)+'\nPassword লাগলে উপরে লিখে আবার চালান।'})
  .then(function(){bRun.disabled=false});
 };
 function runTool(tool,files,arg){
  if(tool==='jpg2pdf'){return PDFLib.PDFDocument.create().then(function(doc){
   return files.reduce(function(p,f){return p.then(function(){return f.arrayBuffer()}).then(function(ab){
    var emb=/png/i.test(f.type)?doc.embedPng(ab):doc.embedJpg(ab);return emb.then(function(im){
     var pg=doc.addPage([595,842]);var s=Math.min(555/im.width,802/im.height);
     pg.drawImage(im,{x:(595-im.width*s)/2,y:(842-im.height*s)/2,width:im.width*s,height:im.height*s})})})},Promise.resolve())
   .then(function(){return doc.save()}).then(function(b){dl(new Blob([b],{type:'application/pdf'}),'images-beta.pdf');return '✓ PDF তৈরি ও download হয়েছে ('+files.length+' ছবি)।'})})}
  var f=files[0];
  if(tool==='verify'){return f.arrayBuffer().then(function(ab){
   var txt=new TextDecoder('latin1').decode(new Uint8Array(ab));
   var signed=/\/ByteRange|\/Sig\b|\/FT\s*\/Sig/.test(txt);
   var cn=(txt.match(/\/CN=([^\/,\)]+)/)||[])[1]||'';
   return signed?('✅ এই PDF-এ digital signature আছে।'+(cn?'\nSigner: '+cn:'')+'\nপুরো যাচাই (CCA trust) আসল site-এর Verify tool-এ হবে।')
                :'⚠ এই PDF-এ digital signature পাওয়া যায়নি।'})}
  if(tool==='pdf2jpg'){return ensurePdfJs().then(function(){return f.arrayBuffer()}).then(function(ab){
   return pdfjsLib.getDocument({data:ab,password:arg||undefined}).promise}).then(function(pdf){
   return pdf.getPage(1).then(function(pg){var vp=pg.getViewport({scale:2});
    var c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
    return pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise.then(function(){
     return canvasBlob(c).then(function(b){dl(b,'page-1-beta.jpg');return '✓ প্রথম page JPG download হয়েছে। মোট page: '+pdf.numPages})})})})}
  return f.arrayBuffer().then(function(ab){
   return PDFLib.PDFDocument.load(ab,{ignoreEncryption:true,password:arg||undefined})}).then(function(doc){
   if(tool==='merge'){return Promise.all(files.slice(1).map(function(x){return x.arrayBuffer().then(function(a){return PDFLib.PDFDocument.load(a,{ignoreEncryption:true})})}))
    .then(function(others){return others.reduce(function(p,o){return p.then(function(){return doc.copyPages(o,o.getPageIndices())}).then(function(ps){ps.forEach(function(pg){doc.addPage(pg)})})},Promise.resolve())})
    .then(function(){return doc.save()}).then(function(b){dl(new Blob([b],{type:'application/pdf'}),'merged-beta.pdf');return '✓ Merge হয়ে download হয়েছে। মোট page: '+doc.getPageCount()})}
   if(tool==='split'){return PDFLib.PDFDocument.create().then(function(nd){
    return nd.copyPages(doc,[0]).then(function(ps){nd.addPage(ps[0]);return nd.save()})
    .then(function(b){dl(new Blob([b],{type:'application/pdf'}),'split-page1-beta.pdf');return '✓ প্রথম page আলাদা করে download হয়েছে। মোট page ছিল: '+doc.getPageCount()})})}
   if(tool==='rotate'){doc.getPages().forEach(function(p){p.setRotation(PDFLib.degrees((p.getRotation().angle+90)%360))})}
   if(tool==='pagenum'){doc.getPages().forEach(function(p,i){var s=p.getSize();p.drawText(String(i+1)+' / '+doc.getPageCount(),{x:s.width/2-20,y:24,size:11,color:PDFLib.rgb(.4,.3,.2)})})}
   if(tool==='watermark'){var t=arg||'rajeshshop.in';doc.getPages().forEach(function(p){var s=p.getSize();p.drawText(t,{x:s.width/2-90,y:s.height/2,size:34,color:PDFLib.rgb(.92,.35,.05),opacity:.28,rotate:PDFLib.degrees(30)})})}
   return doc.save({useObjectStreams:true}).then(function(b){
    var names={compress:'compressed-beta.pdf',unlock:'unlocked-beta.pdf',rotate:'rotated-beta.pdf',pagenum:'page-numbers-beta.pdf',watermark:'watermark-beta.pdf'};
    dl(new Blob([b],{type:'application/pdf'}),names[tool]||'result-beta.pdf');
    return '✓ হয়ে download হয়েছে। Page: '+doc.getPageCount()+' · Size: '+fmt(b.length)+(tool==='unlock'?'\nPassword সরানো copy তৈরি।':'')});
  });
 }
}

/* ---------- BHARSHA (real search) ---------- */
if(/bharsha_search/.test(path)){
 var body=panel('কাজ করে দেখুন — BHARSHA Search','নাম / mobile / App ID দিয়ে আসল data খুঁজুন');
 var inp=document.createElement('input');inp.type='text';inp.placeholder='নাম বা App ID লিখুন';
 inp.style.cssText='width:100%;min-height:52px;border-radius:14px;border:1.5px solid '+C.bd+';background:'+C.soft+';color:'+C.ink+';font:600 16px Figtree,sans-serif;padding:0 14px;box-sizing:border-box';
 body.appendChild(inp);var out=outBox(body);var b=btn('🔍 Search',true);body.appendChild(b);
 function go(){var q=inp.value.trim();if(q.length<3){toast('কমপক্ষে ৩ অক্ষর লিখুন');return}out.textContent='খুঁজছি…';
  fetch('/api/bharsha-search?q='+encodeURIComponent(q)).then(function(r){return r.json()}).then(function(d){
   var rows=(d&&(d.results||d.data||d.rows))||[];
   out.textContent=rows.length?rows.slice(0,10).map(function(r){return '• '+(r.name||r.beneficiary_name||'')+' · '+(r.village||r.gp||'')+' · '+(r.app_id||r.id||'')}).join('\n'):'কোনো ফল পাওয়া যায়নি।';
  }).catch(function(){out.textContent='Beta-তে search server পাওয়া যাচ্ছে না — আসল site-এ চলবে।'})}
 b.onclick=go;inp.onkeydown=function(e){if(e.key==='Enter')go()};
}

/* ---------- WI-FI SEND (demo flow) ---------- */
if(/wi_fi_send/.test(path)){
 var body=panel('কাজ করে দেখুন — Wi-Fi Send (Demo)','Beta-তে demo: file বাছলে পাঠানোর ধাপগুলো দেখা যাবে');
 var fb=fileBtn('পাঠানোর file বাছুন','*/*',true);body.appendChild(fb.label);
 var out=outBox(body);var b=btn('▶ Demo পাঠান',true);body.appendChild(b);
 b.onclick=function(){var files=[].slice.call(fb.input.files||[]);if(!files.length){toast('আগে file বাছুন');return}
  var steps=['দোকানের Wi-Fi-তে connect হচ্ছে…','Counter-এ Accept চাওয়া হয়েছে…','✓ Accept হয়েছে — file যাচ্ছে…','✅ Complete 100% (Demo — আসল পাঠানো rajeshshop.in/wifi-তে)'];
  var i=0;out.textContent=files.map(function(f){return '✓ '+f.name+' ('+fmt(f.size)+')'}).join('\n');
  var iv=setInterval(function(){out.textContent+='\n'+steps[i];i++;if(i>=steps.length)clearInterval(iv)},900)};
}

/* ---------- COUNTER LOGIN (UI only) ---------- */
if(/counter_login/.test(path)){
 var body=panel('Counter — Beta','Beta-তে আসল admin login বন্ধ। আসল Counter: counter.rajeshshop.in');
 var b=btn('Login (Beta-তে বন্ধ)');b.onclick=function(){toast('Beta-তে admin login বন্ধ — আসল Counter counter.rajeshshop.in')};body.appendChild(b);
}
})();
