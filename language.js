(function(){
  "use strict";
  var menu=document.querySelector(".rd-language");
  if(!menu||menu.dataset.rdLanguageInitialized==="1")return;
  menu.dataset.rdLanguageInitialized="1";
  var mobileMenu=document.querySelector(".rd-mobile-menu");
  function clearSuggestions(){document.querySelectorAll(".rd-language-suggestion").forEach(function(bar){bar.remove()})}
  clearSuggestions();
  var current=(document.documentElement.lang||"en").toLowerCase().split("-")[0];
  var chosen=false;
  try{chosen=!!sessionStorage.getItem("rd_lang_choice")}catch(_){}
  function remember(){try{sessionStorage.setItem("rd_lang_choice","1")}catch(_){}}
  function dismiss(){clearSuggestions();remember()}
  function closeMenu(el,focus){if(el&&el.open){el.open=false;if(focus){var summary=el.querySelector("summary");if(summary)summary.focus()}}}
  menu.addEventListener("click",function(e){if(e.target.closest("a[data-language-choice]"))dismiss()});
  menu.addEventListener("toggle",function(){if(menu.open)closeMenu(mobileMenu,false)});
  if(mobileMenu){
    mobileMenu.addEventListener("toggle",function(){if(mobileMenu.open)closeMenu(menu,false)});
    mobileMenu.addEventListener("click",function(e){if(e.target.closest("nav a"))closeMenu(mobileMenu,false)});
  }
  document.addEventListener("click",function(e){
    if(menu.open&&!menu.contains(e.target))closeMenu(menu,false);
    if(mobileMenu&&mobileMenu.open&&!mobileMenu.contains(e.target))closeMenu(mobileMenu,false);
  });
  document.addEventListener("keydown",function(e){
    if(e.key==="Escape"){if(menu.open)closeMenu(menu,true);else if(mobileMenu&&mobileMenu.open)closeMenu(mobileMenu,true)}
  });
  if(chosen)return;
  var langs=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||""];
  var supported=["en","mk","tr"],target=langs.map(function(s){return String(s).toLowerCase().split(/[-_]/)[0]}).find(function(s){return supported.indexOf(s)!==-1});
  if(!target||target===current)return;
  var anchor=menu.querySelector('a[data-language-choice="'+target+'"]');
  if(!anchor)return;
  var messages={
    en:["Prefer to browse in English?","This page is available in English. You can switch to it now or stay on this version.","Continue in English","Stay on this version"],
    mk:["Сакате да продолжите на македонски?","Оваа страница е достапна и на македонски јазик. Изберете ја верзијата што ви одговара.","Продолжете на македонски","Останете овде"],
    tr:["Türkçe devam etmek ister misiniz?","Bu sayfanın Türkçe sürümü de mevcut. Dilerseniz şimdi Türkçeye geçebilir veya bu dilde kalabilirsiniz.","Türkçe devam et","Bu dilde kal"]
  };
  var m=messages[target],bar=document.createElement("aside");
  bar.className="rd-language-suggestion";bar.lang=target;bar.setAttribute("aria-label",m[0]);
  var intro=document.createElement("div");intro.className="rd-suggestion-intro";
  var icon=document.createElement("span");icon.className="rd-suggestion-icon";icon.textContent=target.toUpperCase();icon.setAttribute("aria-hidden","true");
  var copy=document.createElement("div");copy.className="rd-suggestion-copy";
  var label=document.createElement("strong");label.className="rd-suggestion-title";label.textContent=m[0];
  var description=document.createElement("p");description.className="rd-suggestion-description";description.textContent=m[1];
  copy.append(label,description);intro.append(icon,copy);
  var actions=document.createElement("div");actions.className="rd-suggestion-actions";
  var link=document.createElement("a");link.href=anchor.getAttribute("href");link.textContent=m[2];link.hreflang=target;link.addEventListener("click",remember);
  var close=document.createElement("button");close.type="button";close.textContent=m[3];close.addEventListener("click",dismiss);
  actions.append(link,close);bar.append(intro,actions);document.body.append(bar);
})();
