/* Demo v1 navigation: theme/device preserving, inside Stitch design. No extra panel. */
(function(){
"use strict";
var file=location.pathname.split('/').pop()||'index.html';
var dark=/_dark\.html$/.test(file), theme=dark?'dark':'light';
var desk=/desktop/.test(file);
try{localStorage.setItem('demo-theme',theme)}catch(e){}
if(!document.querySelector('.demo-banner')){
 var bn=document.createElement('div');bn.className='demo-banner';
 bn.innerHTML='Demo v1 — টাকা দেবেন না / Do not pay<small>শুধু design test · আসল order rajeshshop.in</small>';
 document.body.insertBefore(bn,document.body.firstChild);
}
var toast=document.createElement('div');toast.id='demo-toast';document.body.appendChild(toast);
window.demoToast=function(m){toast.textContent=m;toast.classList.add('show');clearTimeout(toast._h);toast._h=setTimeout(function(){toast.classList.remove('show')},3400)};
var DESK={'homepage':'homepage_desktop_1366px_','id_card_pvc':'id_card_pvc_desktop_1366px_','smart_scanner':'smart_scanner_desktop_1366px_','all_32_pdf_tools_inner':'all_32_pdf_tools_inner_desktop_1366px_'};
function page(base){ /* base without _mobile/_desktop suffix handling */
 var b=base.replace(/_mobile$/,'');
 if(desk&&DESK[b])return DESK[b]+theme+'.html';
 return base+'_'+theme+'.html';
}
window.demoPage=page;
function go(base,qs){location.href=page(base)+(qs||'')}
var btn=document.createElement('button');btn.id='demo-theme';btn.type='button';
btn.textContent=dark?'☀':'☾';btn.setAttribute('aria-label','Light / Dark mode');
btn.onclick=function(){location.href=(dark?file.replace('_dark.html','_light.html'):file.replace('_light.html','_dark.html'))+location.search};
document.body.appendChild(btn);
var activeTab=document.querySelector('[role="tab"][aria-selected="true"]');
if(activeTab&&activeTab.scrollIntoView)setTimeout(function(){activeTab.scrollIntoView({inline:'center',block:'nearest'})},50);
var HASH={'#pdf-tools':'pdf_tools_32_mobile','#tools':'pdf_tools_32_mobile','#scanner':'smart_scanner_mobile','#cards':'id_card_pvc_mobile','#bharsha':'bharsha_search_mobile','#wifi':'wi_fi_send_mobile','#wifi-send':'wi_fi_send_mobile','#verify-signature':'verify_pdf_signature_mobile','#counter-login':'counter_login_mobile','#passport-guide':'passport_photo_mobile','#document':'document_print_flow_mobile','#passport':'passport_photo_mobile'};
var TEXT=[[/^document print$/i,'document_print_flow_mobile'],[/^passport photo$/i,'passport_photo_mobile'],[/^id card.?pvc$/i,'id_card_pvc_mobile'],[/^id card \/ pvc$/i,'id_card_pvc_mobile'],[/^scanner$/i,'smart_scanner_mobile'],[/^pdf tools$/i,'pdf_tools_32_mobile'],[/^document print flow$/i,'document_print_flow_mobile']];
document.addEventListener('click',function(e){
 var a=e.target.closest('a,button');if(!a)return;
 if(a.id==='demo-theme')return;
 var txt=(a.textContent||'').replace(/\s+/g,' ').trim();
 if(a.id==='theme-toggle'){e.preventDefault();btn.onclick();return}
 if(/install app/i.test(txt)){e.preventDefault();demoToast('Demo-তে app install নেই — আসল site rajeshshop.in');return}
 if(a.closest('[data-work]')||a.hasAttribute('data-work'))return;
 var href=a.getAttribute&&a.getAttribute('href');
 if(href&&HASH[href]){e.preventDefault();go(HASH[href]);return}
 if(href==='#home'||href==='#top'){
   if(!/homepage_/.test(file)){e.preventDefault();go('homepage_mobile');}
   return;
 }
 if(href&&/^#(whatsapp|maps|directions)$/.test(href)){e.preventDefault();demoToast('Demo — আসল WhatsApp / Maps rajeshshop.in-এ');return}
 if(href&&href.charAt(0)==='#'&&href.length>1){
   var id=href.slice(1);
   if(document.getElementById(id))return; /* in-page scroll */
   e.preventDefault();
   if(/homepage_/.test(file))demoToast('Demo v1 — এই অংশ আসল site-এ');
   else go('homepage_mobile');
   return;
 }
 if(href&&/^https?:|^mailto:|^tel:/.test(href)){e.preventDefault();demoToast('Demo — আসল site rajeshshop.in');return}
 /* tab labels */
 for(var i=0;i<TEXT.length;i++){
   if(TEXT[i][0].test(txt)){
     var dest=page(TEXT[i][1]);
     if(dest!==file){e.preventDefault();location.href=dest}
     return;
   }
 }
 if(/^back$/i.test(txt)&&a.id!=='btn-global-back'){
   e.preventDefault();
   if(history.length>1)history.back();else go('homepage_mobile');
   return;
 }
 if(a.getAttribute&&/back to home/i.test(a.getAttribute('aria-label')||'')){e.preventDefault();go('homepage_mobile');return}
 /* service cards on homepage (links/buttons with known titles, not in work areas) */
 if(/homepage_/.test(file)){
   var card=a.closest('a,button,article,section');
   var ct=card?(card.textContent||'').replace(/\s+/g,' ').trim():'';
   if(a.tagName==='A'||a.tagName==='BUTTON'){
     if(/BHARSHA Beneficiary Search/i.test(ct)&&/search/i.test(txt)){e.preventDefault();go('bharsha_search_mobile');return}
     if(/Wi-Fi Send/i.test(ct)){e.preventDefault();go('wi_fi_send_mobile');return}
     if(/ID card crop|Smart scanner|PDF tools|Passport photo guide/i.test(ct)){
       e.preventDefault();
       if(/ID card crop/i.test(ct))go('id_card_pvc_mobile');
       else if(/Smart scanner/i.test(ct))go('smart_scanner_mobile');
       else if(/PDF tools/i.test(ct))go('pdf_tools_32_mobile');
       else go('passport_photo_mobile');
       return;
     }
     if(/open whatsapp|scan qr/i.test(txt)){e.preventDefault();demoToast('Demo — আসল WhatsApp rajeshshop.in-এ');return}
     if(/choose files/i.test(txt))return; /* handled by work */
   }
 }
},true);
document.addEventListener('submit',function(e){
 if(e.target.closest&&e.target.closest('[data-work]'))return;
 if(e.target.querySelector&&e.target.querySelector('[data-work]'))return;
 e.preventDefault();
},true);
})();
