(function(){
  "use strict";
  var menu=document.querySelector(".rd-language");
  if(!menu||menu.dataset.rdLanguageInitialized==="1")return;
  menu.dataset.rdLanguageInitialized="1";
  // Remove any legacy static suggestions before evaluating the browser language.
  function clearSuggestions(){document.querySelectorAll(".rd-language-suggestion").forEach(function(bar){bar.remove()})}
  clearSuggestions();
  var current=(document.documentElement.lang||"en").toLowerCase().split("-")[0];
  var chosen=false;
  try{chosen=!!sessionStorage.getItem("rd_lang_choice")}catch(_){}
  function remember(){try{sessionStorage.setItem("rd_lang_choice","1")}catch(_){}}
  function dismiss(){clearSuggestions();remember()}
  menu.addEventListener("click",function(e){if(e.target.closest("a[data-language-choice]"))dismiss()});
  document.addEventListener("click",function(e){if(menu.open&&!menu.contains(e.target))menu.open=false});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&menu.open){menu.open=false;menu.querySelector("summary").focus()}});
  if(chosen)return;
  var langs=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||""];
  var supported=["en","mk","tr"],target=langs.map(function(s){return String(s).toLowerCase().split(/[-_]/)[0]}).find(function(s){return supported.indexOf(s)!==-1});
  if(!target||target===current)return;
  var anchor=menu.querySelector('a[data-language-choice="'+target+'"]');
  if(!anchor)return;
  var messages={en:["Use the English version?","Continue in English","Dismiss"],mk:["Сакате да ја користите македонската верзија?","Продолжете на македонски","Затвори"],tr:["Siteyi Türkçe görüntülemek ister misiniz?","Türkçe devam et","Kapat"]};
  var m=messages[target],bar=document.createElement("aside");bar.className="rd-language-suggestion";bar.lang=target;bar.setAttribute("aria-label",m[0]);
  var label=document.createElement("span");label.textContent=m[0];
  var link=document.createElement("a");link.href=anchor.getAttribute("href");link.textContent=m[1];link.hreflang=target;link.addEventListener("click",remember);
  var close=document.createElement("button");close.type="button";close.textContent=m[2];close.addEventListener("click",dismiss);
  bar.append(label,link,close);var header=document.querySelector("header");if(header)header.after(bar);
})();
