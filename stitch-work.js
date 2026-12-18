(function(){
function toast(m){var t=document.getElementById('beta-toast');if(!t)return;t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('show')},3200)}
// File inputs: real pick + preview/name (working upload UI, beta: nothing uploaded/paid)
document.querySelectorAll('input[type=file]').forEach(function(inp){
 inp.addEventListener('change',function(){
  var f=inp.files&&inp.files[0];if(!f)return;
  var box=inp.closest('label,section,div');
  var note=document.createElement('div');note.style.cssText='margin-top:10px;font:600 13px Figtree,sans-serif;color:#EA580C;word-break:break-all';
  note.textContent='✓ '+f.name+' ('+(f.size>1048576?(f.size/1048576).toFixed(1)+' MB':Math.round(f.size/1024)+' KB')+')';
  if(box)box.appendChild(note);
  if(/^image\//.test(f.type)){var img=document.createElement('img');img.src=URL.createObjectURL(f);img.style.cssText='max-width:160px;max-height:200px;border-radius:14px;margin-top:10px;display:block';if(box)box.appendChild(img)}
  toast('File নেওয়া হয়েছে: '+f.name+' — Beta-তে order/payment বন্ধ, আসল order rajeshshop.in-এ');
 });
});
// +/- counters (copies/count)
document.querySelectorAll('button').forEach(function(b){
 var t=(b.textContent||'').trim();
 if(t==='+'||t==='−'||t==='-'){b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();
  var sib=b.parentElement.querySelectorAll('*');
  for(var i=0;i<sib.length;i++){var n=parseInt((sib[i].textContent||'').trim(),10);if(!isNaN(n)&&String(n)===(sib[i].textContent||'').trim()){sib[i].textContent=Math.max(1,n+(t==='+'?1:-1));break}}
 },true)}
});
// BHARSHA real search via beta API (allowed read-only)
if(/bharsha_search/.test(location.pathname)){
 var form=document.querySelector('form');var input=document.querySelector('input[type=text],input[type=search],input:not([type])');
 function search(e){if(e)e.preventDefault();var q=input?input.value.trim():'';if(q.length<3){toast('নাম বা ID লিখুন');return}
  toast('খুঁজছি…');
  fetch('/api/bharsha-search?q='+encodeURIComponent(q)).then(function(r){return r.json()}).then(function(d){
   var rows=(d&&(d.results||d.data||d.rows))||[];
   var out=document.getElementById('beta-bharsha-out');if(!out){out=document.createElement('div');out.id='beta-bharsha-out';out.style.cssText='margin:16px;padding:16px;border-radius:16px;background:rgba(234,88,12,.08);font:600 14px/1.6 Figtree,sans-serif';document.body.appendChild(out)}
   out.textContent=rows.length?rows.slice(0,10).map(function(r){return (r.name||r.beneficiary_name||'')+' · '+(r.village||r.gp||'')+' · '+(r.app_id||r.id||'')}).join('\n'):'কোনো ফল পাওয়া যায়নি';
  }).catch(function(){toast('Beta-তে search এখন চলছে না — আসল site-এ দেখুন')});
 }
 if(form)form.addEventListener('submit',search,true);
 document.querySelectorAll('button').forEach(function(b){if(/search/i.test(b.textContent))b.addEventListener('click',search,true)});
}
// PDF tools: live filter by typing in search box if present
if(/pdf_tools_32/.test(location.pathname)){
 var s=document.querySelector('input[type=search],input[type=text]');
 if(s)s.addEventListener('input',function(){var q=s.value.toLowerCase();
  document.querySelectorAll('a,article,li').forEach(function(c){var tx=(c.textContent||'').toLowerCase();if(tx.length>3&&tx.length<300)c.style.display=(!q||tx.indexOf(q)>-1)?'':'none'})});
}
})();
