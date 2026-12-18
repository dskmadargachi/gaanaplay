(function(){
var file=location.pathname.split('/').pop()||'';
var dark=/_dark\.html$/.test(file);
try{localStorage.setItem('beta-theme',dark?'dark':'light')}catch(e){}
var btn=document.createElement('button');btn.id='beta-theme';btn.type='button';
btn.textContent=dark?'☀':'☾';btn.setAttribute('aria-label','Light / Dark mode');
btn.onclick=function(){var t=dark?file.replace('_dark.html','_light.html'):file.replace('_light.html','_dark.html');location.href=t;};
document.body.appendChild(btn);
var toast=document.createElement('div');toast.id='beta-toast';
toast.textContent='Beta design preview — এটা শুধু design দেখার জন্য। আসল order-এর জন্য rajeshshop.in';
document.body.appendChild(toast);
var timer;function show(){toast.classList.add('show');clearTimeout(timer);timer=setTimeout(function(){toast.classList.remove('show')},2600)}
var theme=dark?'dark':'light';
var MAP={'#pdf-tools':'pdf_tools_32_mobile_','#scanner':'smart_scanner_mobile_','#cards':'id_card_pvc_mobile_','#bharsha':'bharsha_search_mobile_','#verify':'verify_pdf_signature_mobile_','#wifi':'wi_fi_send_mobile_','#passport-guide':'passport_photo_mobile_','#top':'homepage_mobile_','#whatsapp':null,'#maps':null,'#prices':null,'#privacy':null};
var TEXT=[[/document print/i,'document_print_flow_mobile_'],[/passport photo/i,'passport_photo_mobile_'],[/id card|pvc/i,'id_card_pvc_mobile_'],[/scanner/i,'smart_scanner_mobile_'],[/pdf tools|32 pdf/i,'pdf_tools_32_mobile_'],[/verify pdf|verify.*signature/i,'verify_pdf_signature_mobile_'],[/unlock/i,'unlock_pdf_tool_mobile_'],[/bharsha/i,'bharsha_search_mobile_'],[/wi-?fi/i,'wi_fi_send_mobile_'],[/counter login/i,'counter_login_mobile_'],[/back/i,'homepage_mobile_']];
function dest(text){for(var i=0;i<TEXT.length;i++)if(TEXT[i][0].test(text))return TEXT[i][1]+theme+'.html';return null}
document.addEventListener('click',function(e){
 var a=e.target.closest('a,button');if(!a)return;
 var href=a.getAttribute&&a.getAttribute('href');
 if(href&&MAP.hasOwnProperty(href)){e.preventDefault();if(MAP[href])location.href=MAP[href]+theme+'.html';else show();return}
 if(href&&/^https?:|^mailto:|^tel:/.test(href)){e.preventDefault();show();return}
 var d=dest((a.textContent||'').trim());
 if(d&&d!==file){e.preventDefault();location.href=d;return}
 if(a.tagName==='BUTTON'||(href&&href.charAt(0)==='#')){e.preventDefault();show()}
},true);
document.addEventListener('submit',function(e){e.preventDefault();show()},true);
})();
;(function(){var b=document.createElement('div');b.textContent='Beta test — টাকা দেবেন না / Do not pay';b.style.cssText='position:sticky;top:0;z-index:9999;background:#EA580C;color:#fff;text-align:center;font:700 14px Figtree,sans-serif;padding:8px 12px';document.addEventListener('DOMContentLoaded',function(){document.body.prepend(b);});})();
