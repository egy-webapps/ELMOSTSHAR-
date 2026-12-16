(function(){
var W='201287763933',D=[],q=0;
function e(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function wa(p){return'https://wa.me/'+W+'?text='+encodeURIComponent('أريد طلب: '+p.name+' (كود '+p.code+')')}
function pr(p){return p.price?'<div class="pr">'+e(p.price)+' ج.م'+(p.old?' <s>'+e(p.old)+'</s>':'')+'</div>':'<div class="pr">للطلب تواصل معنا</div>'}
function card(p){
  return'<div class="cd" data-ms="1">'+(p.isNew?'<span class="tg n">جديد</span>':'')+
  '<div class="im"><img loading="lazy" src="'+e((p.images||[])[0]||'')+'" alt=""></div>'+
  '<div class="bd"><h3>'+e(p.name)+'</h3><small>كود: '+e(p.code)+'</small>'+pr(p)+
  '<div class="acts"><a class="btn o sm" href="#p-'+e(p.id)+'">التفاصيل</a><a class="btn wa sm" target="_blank" rel="noopener" href="'+wa(p)+'">اطلب الآن</a></div></div></div>';
}
function list(){
  var h=location.hash,m=h.match(/cat=([^&]+)/),c=m&&decodeURIComponent(m[1]),home=!h||h==='#'||h==='#/';
  var l=D.filter(function(p){return p.available!==false&&(!c||p.cat===c)});
  return home?l.slice(0,8):l;
}
function paint(){
  q=0;if(!D.length)return;
  var l=list(),k=location.hash,h=location.hash,home=!h||h==='#'||h==='#/';
  var av=D.filter(function(p){return p.available!==false});
  document.querySelectorAll('.grid').forEach(function(g){
    if(g.querySelector('.cat'))return;
    if(g.children.length&&!g.querySelector('.cd'))return;
    var old=g.querySelector('.cd:not([data-ms])');
    if(!old&&g.dataset.k===k)return;
    var hd=null,t='';
    document.querySelectorAll('h2').forEach(function(x){if(x.compareDocumentPosition(g)&Node.DOCUMENT_POSITION_FOLLOWING)hd=x});
    if(hd)t=hd.textContent;
    var L=l,best=home&&/الأكثر/.test(t);
    if(best)L=av.filter(function(p){return p.best}).slice(0,8);
    else if(home)L=av.slice(0,8);
    if(hd&&home&&/الأكثر/.test(t))hd.style.display=L.length?'':'none';
    var html=L.map(card).join('')||(best?'':'<div class="emp" style="grid-column:1/-1">لا توجد منتجات في هذا القسم</div>');
    if(g.innerHTML!==html)g.innerHTML=html;
    g.dataset.k=k;
  });
}
function ov(){
  var m=location.hash.match(/^#p-(.+)$/),o=document.getElementById('msd');
  if(!m){if(o)o.style.display='none';document.body.style.overflow='';return}
  var p=D.filter(function(x){return String(x.id)===m[1]})[0];if(!p)return;
  if(!o){o=document.createElement('div');o.id='msd';o.style.cssText='position:fixed;inset:0;background:#080808;z-index:250;overflow:auto;padding:14px';document.body.appendChild(o)}
  o.style.display='block';document.body.style.overflow='hidden';
  var im=p.images||[],t='';
  if(im.length>1)im.forEach(function(s){t+='<div style="width:64px;height:64px;flex:none"><img src="'+e(s)+'" style="width:100%;height:100%;object-fit:cover;border-radius:8px;cursor:pointer" onclick="document.getElementById(\'msm\').src=this.src"></div>'});
  var c='';
  if((p.colors||[]).length){
    c='<div style="margin:12px 0"><b style="color:#C6A15B">اللون:</b> <select style="background:#141414;color:#F7F4ED;border:1px solid #3a321f;border-radius:8px;padding:8px;font-family:inherit;font-size:16px" onchange="document.getElementById(\'mso\').href=this.dataset.b+encodeURIComponent(\' - اللون: \'+this.value)" data-b="'+e(wa(p))+'"><option value="">اختار اللون</option>'+p.colors.map(function(x){return'<option>'+e(x)+'</option>'}).join('')+'</select></div>';
  }
  o.innerHTML='<div style="max-width:700px;margin:auto"><a href="#/products" class="btn o sm">رجوع ›</a>'+
  '<div style="margin-top:14px;border-radius:12px;overflow:hidden;background:#f3efe6"><img id="msm" src="'+e(im[0]||'')+'" style="width:100%;max-height:70vh;object-fit:contain"></div>'+
  '<div style="display:flex;gap:8px;margin-top:8px;overflow-x:auto">'+t+'</div>'+
  '<h2 style="margin:16px 0 4px;display:block">'+e(p.name)+'</h2><small style="color:#9a968c">كود: '+e(p.code)+'</small>'+pr(p)+c+
  '<p style="white-space:pre-line;margin:12px 0;color:#F7F4ED">'+e(p.desc)+'</p>'+
  '<a id="mso" class="btn wa" target="_blank" rel="noopener" href="'+e(wa(p))+'" style="display:block;text-align:center;margin-bottom:30px">اطلب الآن عبر واتساب</a></div>';
  o.scrollTop=0;
}
function sched(){if(!q){q=1;requestAnimationFrame(paint)}}
fetch('products.json?t='+Date.now()).then(function(r){return r.ok?r.json():{products:[]}}).then(function(j){
  D=j.products||[];
  new MutationObserver(sched).observe(document.body,{childList:true,subtree:true});
  window.addEventListener('hashchange',function(){sched();ov()});
  sched();ov();
}).catch(function(){});
})();
