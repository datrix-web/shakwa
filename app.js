(function(){
var $=function(id){return document.getElementById(id)};
var CODES="AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI XK KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG KP MK NO OM PK PW PS PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW".split(" ");
var WANTS_EN=T.en.wants;
var NATIVE={FR:"fr",DE:"de",ES:"es",IT:"it",TR:"tr"};
function nativeLang(cc){var d=window.DATA[cc];if(!d)return null;if(d.lang==="en")return "en";if(d.lang==="none")return NATIVE[cc]||"en";return "ar"}
function detect(){
  var langs=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||"ar"]);
  var l=String(langs[0]||"ar").toLowerCase().split("-"),reg=(l[1]||"").toUpperCase();
  var lang=window.LANGS[l[0]]?l[0]:"en";
  var cc=null;
  if(reg&&window.DATA[reg])cc=reg;
  else{var m={ar:"EG",en:"GB",fr:"FR",de:"DE",es:"ES",it:"IT",tr:"TR"};cc=m[lang]}
  return {lang:lang,cc:cc};
}
var det=detect();
var state={cc:det.cc,cat:null,stage:"first",lang:det.lang};
function lbl(s){if(state.lang==="ar")return s;var m=window.LBL;return (m&&m[s])||s}
function t(k,r){var s=(T[state.lang]&&T[state.lang][k]);if(s===undefined||s==="")s=T.en[k];if(s===undefined)s=T.ar[k]||"";if(r)for(var x in r)s=s.split("{"+x+"}").join(r[x]);return s}
var dn=null;function mkdn(){dn=null;try{dn=new Intl.DisplayNames([state.lang],{type:"region"})}catch(e){}}
function cname(c){if(window.DATA[c]&&state.lang==="ar")return window.DATA[c].name;try{if(dn){var n=dn.of(c);if(n&&n!==c)return n}}catch(e){}return window.DATA[c]?window.DATA[c].name:c}
var sel=$("country"),lsel=$("lang");
Object.keys(window.LANGS).forEach(function(k){var o=document.createElement("option");o.value=k;o.textContent=window.LANGS[k];lsel.appendChild(o)});
var covered=Object.keys(window.DATA);
function fillCountries(){
  mkdn();var cur=state.cc;sel.innerHTML="";
  var og1=document.createElement("optgroup");og1.label=t("covered");sel.appendChild(og1);
  covered.forEach(function(c){var o=document.createElement("option");o.value=c;o.textContent=cname(c);og1.appendChild(o)});
  var rest=CODES.filter(function(c){return covered.indexOf(c)<0}).map(function(c){return [c,cname(c)]}).sort(function(a,b){return a[1].localeCompare(b[1],state.lang)});
  var og2=document.createElement("optgroup");og2.label=t("notcov");sel.appendChild(og2);
  rest.forEach(function(r){var o=document.createElement("option");o.value=r[0];o.textContent=r[1];og2.appendChild(o)});
  sel.value=cur;
}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

// Localised view of a category: other-language text if we have it, else the original (Arabic).
function loc(cc,c){
  var L=window.LOC&&window.LOC[cc];var blk=null;
  if(L&&state.lang!=="ar")blk=L[state.lang]||L.en||null;
  var o=blk&&blk.cats&&blk.cats[c.id];
  if(!o){var g=state.lang!=="ar"&&window.CATNAMES&&window.CATNAMES[state.lang]&&window.CATNAMES[state.lang][c.id];if(g){var m=JSON.parse(JSON.stringify(c));m.name=g;return {c:m,orig:true}}return {c:c,orig:true}}
  var n=JSON.parse(JSON.stringify(c));
  n.name=o.name||n.name;n.first.who=o.who||n.first.who;n.first.how=(o.how!==undefined)?o.how:n.first.how;
  n.reg.name=o.reg||n.reg.name;n.reg.when=o.when||n.reg.when;n.reg.rule=o.rule||n.reg.rule;
  if(o.note)n.reg.note=o.note;
  if(o.chNote)n.reg.chNote=o.chNote;
  if(o.labels)n.reg.channels.forEach(function(x,i){if(o.labels[i])x.label=o.labels[i]});
  if(o.needs)n.reg.needs=o.needs;
  return {c:n,orig:false};
}
function applyStatic(){
  var h=document.documentElement;h.lang=state.lang;h.dir=state.lang==="ar"?"rtl":"ltr";
  document.title=t("title");
  $("h-sub").textContent=t("sub");
  $("h-chips").innerHTML=t("chips").map(function(x){return "<li>"+esc(x)+"</li>"}).join("");
  $("l-country").textContent=t("country");$("l-lang").textContent=t("lang");
  $("foot").innerHTML="<p>"+t("f1")+"</p><p>"+t("f2")+"</p><p>"+t("f3")+"</p><p>"+t("f4")+"</p>";
  $("checked").textContent=state.lang==="ar"?window.CHECKED:(window.CHECKED_EN||window.CHECKED);
  if($("cl-l"))$("cl-l").textContent=t("pages");
  document.querySelectorAll("#cl a[data-cc]").forEach(function(a){a.textContent=cname(a.getAttribute("data-cc"))});
  lsel.value=state.lang;
}
function setLang(l){state.lang=l;mkdn();fillCountries();applyStatic();render()}
sel.onchange=function(){state.cc=sel.value;state.cat=null;var nl=nativeLang(state.cc);if(nl&&nl!==state.lang)state.lang=nl;mkdn();fillCountries();applyStatic();render()};
lsel.onchange=function(){setLang(lsel.value)};

function note(orig,cc){return (orig&&state.lang!=="ar"&&nativeLang(cc)==="ar")?'<div class="warn">'+esc(t("arNote"))+'</div>':''}
function render(){
  $("s-form").hidden=true;$("s-result").hidden=true;
  var d=window.DATA[state.cc],box=$("s-cats");
  $("country-note").textContent="";
  if(!d){
    box.innerHTML='<h2>'+esc(t("ncH",{x:cname(state.cc)}))+'</h2><p>'+esc(t("ncP1"))+'</p><p class="muted">'+esc(t("ncP2"))+'</p>';
    return;
  }
  var h='<h2>'+esc(t("problemQ"))+'</h2><div class="grid">';var anyOrig=false;
  d.categories.forEach(function(c){var x=loc(state.cc,c);if(x.orig)anyOrig=true;h+='<button class="cat" data-id="'+c.id+'"><span>'+c.icon+'</span>'+esc(x.c.name)+'</button>'});
  box.innerHTML=h+'</div>'+note(anyOrig,state.cc);
  box.querySelectorAll(".cat").forEach(function(b){b.onclick=function(){state.cat=b.getAttribute("data-id");state.stage="first";showForm()}});
}
function rawCat(){return window.DATA[state.cc].categories.filter(function(c){return c.id===state.cat})[0]}
function curCat(){return loc(state.cc,rawCat())}
function back(){return state.lang==="ar"?"← ":"← "}
function showInfo(x,f){
  var c=x.c;
  var h='<button class="back" id="bk">'+esc(t("back"))+'</button><h2>'+c.icon+' '+esc(c.name)+'</h2>';
  h+='<div class="warn">'+esc(t("infoWarn"))+'</div>'+note(x.orig,state.cc);
  h+='<h3>'+esc(c.reg.name)+'</h3><p>'+esc(c.reg.when)+'</p><p class="muted">'+esc(c.reg.rule)+'</p>';
  c.reg.channels.forEach(function(y){h+=chan(y)});
  if(c.reg.chNote)h+='<div class="warn">'+esc(lbl(c.reg.chNote))+'</div>';
  f.innerHTML=h;f.hidden=false;f.scrollIntoView({behavior:"smooth"});
  $("bk").onclick=function(){f.hidden=true;window.scrollTo(0,0)};
}
function showForm(){
  var x=curCat(),c=x.c,f=$("s-form"),d=window.DATA[state.cc];
  if(d.lang==="none"){showInfo(x,f);return}$("s-result").hidden=true;f.hidden=false;
  var wants=t("wants");
  var h='<button class="back" id="bk">'+esc(t("back"))+'</button><h2>'+c.icon+' '+esc(c.name)+'</h2>'+note(x.orig,state.cc);
  h+='<div class="step"><i>1</i><div><b>'+esc(t("first"))+' '+esc(c.first.who)+'</b><br>'+esc(c.first.how)+'</div></div>';
  h+='<div class="step"><i>2</i><div><b>'+esc(t("then"))+' '+esc(c.reg.name)+'</b><br>'+esc(c.reg.when)+'</div></div>';
  h+='<h3>'+esc(t("whereNow"))+'</h3><div class="stage"><label><input type="radio" name="stage" value="first" checked>'+esc(t("st1"))+'</label><label><input type="radio" name="stage" value="reg">'+esc(t("st2"))+'</label></div>';
  h+='<label>'+esc(t("yourName"))+'<input id="f-name" autocomplete="name"></label>';
  h+='<label>'+esc(t("yourPhone"))+'<input id="f-phone" inputmode="tel" dir="ltr" autocomplete="tel"></label>';
  h+='<label>'+esc(lbl(c.entityLabel))+'<input id="f-entity"></label>';
  h+='<label>'+esc(lbl(c.idLabel))+'<input id="f-id"></label>';
  if(c.idHint)h+='<p class="muted">'+esc(lbl(c.idHint))+'</p>';
  h+='<label>'+esc(t("what"))+'<textarea id="f-what" placeholder="'+esc(t("whatPH"))+'"></textarea></label>';
  h+='<label>'+esc(t("pdate"))+'<input id="f-date" placeholder="'+esc(t("pdatePH"))+'"></label>';
  h+='<label>'+esc(t("amount",{cur:lbl(d.currency)}))+'<input id="f-amount" inputmode="decimal" dir="ltr"></label>';
  h+='<label>'+esc(t("want"))+'<select id="f-want"><option value="">'+esc(t("choose"))+'</option>'+wants.map(function(w,i){return '<option value="'+i+'">'+esc(w)+'</option>'}).join('')+'</select></label>';
  if(d.lang==="en")h+='<p class="warn">'+esc(t("enWarn",{x:cname(state.cc)}))+'</p>';
  h+='<div id="regbox" hidden><label>'+esc(t("cdate"))+'<input id="f-cdate" placeholder="'+esc(t("cdatePH"))+'"></label><label>'+esc(t("cref"))+'<input id="f-cref" dir="ltr"></label></div>';
  h+='<button class="btn" id="go">'+esc(t("prepare"))+'</button>';
  f.innerHTML=h;
  f.scrollIntoView({behavior:"smooth"});
  $("bk").onclick=function(){f.hidden=true;$("s-result").hidden=true;window.scrollTo(0,0)};
  f.querySelectorAll('input[name=stage]').forEach(function(r){r.onchange=function(){state.stage=r.value;$("regbox").hidden=(r.value!=="reg")}});
  $("go").onclick=generate;
}
function v(id){var e=$(id);return e?e.value.trim():""}

function letter(c){
  var name=v("f-name"),phone=v("f-phone"),ent=v("f-entity"),id=v("f-id"),what=v("f-what"),date=v("f-date"),amt=v("f-amount"),wantI=v("f-want"),cd=v("f-cdate"),cr=v("f-cref");
  var en=window.DATA[state.cc].lang==="en"||state.lang==="en";var want=wantI===""?"":(en?WANTS_EN[+wantI]:T.ar.wants[+wantI]);
  if(en)return enLetter(c,{name:name,phone:phone,ent:ent,id:id,what:what,date:date,amt:amt,want:want,cd:cd,cr:cr});
  var L=[];
  if(state.stage==="reg"){
    L.push("السادة / "+c.reg.name+"، تحية طيبة وبعد،");
    L.push("");
    L.push((name?"أنا "+name+"، و":"")+"أتقدم لسيادتكم بشكوى ضد "+(ent||"الشركة المشكو في حقها")+".");
    L.push("كنت قدمت شكوى للجهة نفسها"+(cd?" بتاريخ "+cd:"")+(cr?" وأخذت رقم "+cr:"")+"، ولم يتم حل المشكلة أو الرد عليّ.");
  }else{
    L.push("السيد المحترم / مدير خدمة العملاء"+(ent?"، "+ent:"")+"، تحية طيبة وبعد،");
    L.push("");
    L.push((name?"أنا "+name+"، و":"")+"أتقدم لسيادتكم بهذه الشكوى.");
  }
  L.push("");
  L.push("ما حدث:");
  L.push(what||"[اكتب هنا ما حدث]");
  if(date)L.push("تاريخ المشكلة: "+date);
  if(id)L.push(lbl(c.idLabel).replace(/\s*\(.*\)/,"")+": "+id);
  if(amt)L.push("المبلغ المتأثر: "+amt+" "+lbl(window.DATA[state.cc].currency));
  L.push("");
  L.push("المطلوب: "+want+".");
  if(state.stage==="reg"){
    L.push("أرجو التدخل ومتابعة الشكوى مع الجهة المشكو في حقها، وإفادتي بالنتيجة.");
  }else{
    L.push("أرجو الرد عليّ كتابيًا وإعطائي رقم الشكوى"+(c.first.days?"، وحل المشكلة خلال "+c.first.days:"")+".");
  }
  var at=c.reg.needs&&state.stage==="reg"?c.reg.needs:["صورة من المستندات التي تثبت المشكلة"];
  L.push("");
  L.push("المرفقات: "+at.join("، ")+".");
  L.push("");
  if(phone)L.push("بيانات التواصل: "+phone);
  if(name)L.push("الاسم: "+name);
  return L.join("\n");
}


function enLetter(c,f){
  var cur=lbl(window.DATA[state.cc].currency),L=[];
  var reg=state.stage==="reg";
  L.push("To: "+(reg?c.reg.name:(f.ent||"The customer service manager")));
  L.push("");L.push("Subject: Complaint"+(f.ent&&reg?" about "+f.ent:""));L.push("");
  L.push("Dear Sir or Madam,");L.push("");
  var about=f.ent||null;L.push((f.name?("My name is "+f.name+". "):"")+"I am writing to complain "+(about?("about "+about):"about the problem described below")+".");
  if(reg)L.push("I first complained to them"+(f.cd?" on "+f.cd:"")+(f.cr?" (reference "+f.cr+")":"")+" and the problem has not been resolved.");
  L.push("");L.push("What happened:");L.push(f.what||"[describe what happened]");
  if(f.date)L.push("Date: "+f.date);
  if(f.id)L.push("Account / order / reference: "+f.id);
  if(f.amt)L.push("Amount involved: "+f.amt+" "+cur);
  L.push("");L.push("What I want: "+(f.want||"[what you want]")+".");
  L.push("Please reply in writing"+(reg?" and tell me the outcome.":" and give me a complaint reference number."));
  var cl=[];if(f.phone)cl.push("Contact: "+f.phone);if(f.name)cl.push("Name: "+f.name);if(cl.length){L.push("");cl.forEach(function(x){L.push(x)})}
  return L.join("\n");
}
function chan(ch){
  var ic={phone:"📞",web:"🌐",whatsapp:"💬",email:"✉️",address:"📍"}[ch.t]||"";
  var val=ch.href?'<a class="v" href="'+esc(ch.href)+'" rel="noopener"'+(ch.t==="web"?' target="_blank"':'')+'>'+esc(ch.value)+'</a>':'<div class="v">'+esc(ch.value)+'</div>';
  if(ch.t==="address")val='<div class="v" style="direction:'+(/[\u0600-\u06FF]/.test(ch.value)?"rtl":"ltr")+';font-size:17px">'+esc(ch.value)+'</div>';
  return '<div class="ch"><div class="l">'+ic+' '+esc(lbl(ch.label))+'</div>'+val+'<div class="s">'+(ch.v?'<span class="badge">'+esc(t("ok"))+'</span>':'<span class="badge no">'+esc(t("unsure"))+'</span>')+' <a href="'+esc(ch.src)+'" target="_blank" rel="noopener">'+esc(t("src"))+'</a></div></div>';
}

function generate(){
  var sr=document.querySelector('input[name=stage]:checked');if(sr)state.stage=sr.value;
  var x=curCat(),c=x.c,r=$("s-result");
  if(v("f-want")===""){alert(t("alertWant"));$("f-want").focus();return}
  var txt=letter(c);
  var h='<div class="card"><h2>'+esc(t("ready"))+'</h2><p class="muted">'+esc(t("review"))+'</p><pre id="letter" dir="auto"></pre><button class="btn" id="cp">'+esc(t("copy"))+'</button><a class="btn alt" id="wa" target="_blank" rel="noopener">'+esc(t("wa"))+'</a></div>';
  if(state.stage==="reg"){
    h+='<div class="card"><h2>'+esc(t("submitTo",{x:c.reg.name}))+'</h2><p>'+esc(c.reg.rule)+'</p>';
    c.reg.channels.forEach(function(y){h+=chan(y)});
    if(c.reg.chNote)h+='<div class="warn">'+esc(lbl(c.reg.chNote))+'</div>';
    h+='<h3>'+esc(t("prep"))+'</h3>'<ul>'+c.reg.needs.map(function(n){return '<li>'+esc(lbl(n))+'</li>'}).join("")+'</ul></div>';
  }else{
    h+='<div class="card"><h2>'+esc(t("submitFirst",{x:c.first.who}))+'</h2><p>'+esc(c.first.how)+'</p>';
    if(c.hot)h+=chan({t:"phone",label:lbl(c.hot.label),value:c.hot.value,href:c.hot.href,src:c.hot.src,v:true});
    if(c.reg.note)h+='<div class="warn">'+esc(lbl(c.reg.note))+'</div>';
    h+='<div class="warn">'+esc(t("warnBack",{x:c.reg.name}))+'</div></div>';
  }
  r.innerHTML=h;r.hidden=false;
  $("letter").textContent=txt;
  $("cp").onclick=function(){var b=$("cp");function ok(){b.textContent=t("copied");setTimeout(function(){b.textContent=t("copy")},2000)}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(ok,function(){fb()})}else fb();
    function fb(){var ta=document.createElement("textarea");ta.value=txt;document.body.appendChild(ta);ta.select();try{document.execCommand("copy");ok()}catch(e){}document.body.removeChild(ta)}};
  $("wa").href="https://wa.me/?text="+encodeURIComponent(txt);
  r.scrollIntoView({behavior:"smooth"});
}
mkdn();fillCountries();sel.value=state.cc;applyStatic();render();
})();
