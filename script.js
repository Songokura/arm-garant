(function(){
  var RED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var pws = [].slice.call(document.querySelectorAll(".pw"));
  var hero = document.getElementById("hero");
  var heroPw = hero.parentNode;
  var hc = hero.querySelector(".hc");
  var hdr = document.getElementById("hdr");
  var bar = document.getElementById("bar");
  var contactPw = document.getElementById("kontakty");
  var RW = 200/76; /* ширина кольца к радиусу окна */
  var intro = RED ? 1 : 0;
  var heroCy = 0.36, heroR0 = 120;

  function clamp(v,a,b){ return v<a?a:(v>b?b:v); }
  function eo(t){ return 1 - Math.pow(1-t,3); }

  function measureHero(){
    var H = window.innerHeight, W = window.innerWidth;
    var top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hdr")) || 64;
    var ct = hc.offsetTop; /* верх текстового блока внутри героя */
    var free = ct - top;
    var cy = top + free/2;
    heroCy = cy / H;
    heroR0 = Math.min(0.34*W, (free/2 - 22)/1.32, 220);
    hero.style.setProperty("--cy", (heroCy*100).toFixed(2)+"%");
  }

  function frame(){
    var H = window.innerHeight, W = window.innerWidth;
    var R1 = Math.hypot(W/2, 0.56*H) + 12;
    var R1h = Math.hypot(W/2, (1-heroCy)*H) + 12;
    var prev = null, contactEnter = 0;
    for (var i=0;i<pws.length;i++){
      var pw = pws[i], r = pw.getBoundingClientRect();
      var enter = clamp(1 - r.top/H, 0, 1);
      var stay = r.height > H+2 ? clamp(-r.top/(r.height-H), 0, 1) : 0;
      pw.style.setProperty("--enter", enter.toFixed(4));
      pw.style.setProperty("--stay", stay.toFixed(4));
      if (prev){
        prev.style.setProperty("--exit", enter.toFixed(4));
        if (enter >= 0.999) prev.classList.add("gone"); else prev.classList.remove("gone");
      }
      if (pw.classList.contains("photo-pw")){
        var ap = eo(clamp((enter-0.38)/0.62, 0, 1));
        var rmin = 0.2*W;
        var rad = rmin + (R1-rmin)*Math.pow(ap,1.7);
        var pl = pw.firstElementChild;
        pl.style.setProperty("--r", rad.toFixed(1)+"px");
        pl.style.setProperty("--rw", (rad*RW).toFixed(1)+"px");
        pl.style.setProperty("--rot", (-70 + ap*100).toFixed(2)+"deg");
        pl.style.setProperty("--ringop", clamp(1.2 - ap*1.9, 0, 1).toFixed(3));
      }
      if (enter > 0.72) pw.classList.add("on"); else if (enter < 0.15) pw.classList.remove("on");
      if (pw === contactPw) contactEnter = enter;
      prev = pw;
    }
    if (prev) prev.style.setProperty("--exit","0");

    /* герой: окно-затвор */
    var stayH = parseFloat(heroPw.style.getPropertyValue("--stay")) || 0;
    var apH = eo(stayH);
    var radH = intro*heroR0 + (R1h-heroR0)*apH;
    hero.style.setProperty("--r", radH.toFixed(1)+"px");
    hero.style.setProperty("--rw", (radH*RW).toFixed(1)+"px");
    hero.style.setProperty("--rot", (-90 + 90*intro + 70*apH).toFixed(2)+"deg");
    hero.style.setProperty("--ringop", clamp(1.1 - apH*1.7, 0, 1).toFixed(3));
    hero.style.setProperty("--ap", apH.toFixed(4));

    var y = window.scrollY || window.pageYOffset;
    if (y > 40) hdr.classList.add("scrolled"); else hdr.classList.remove("scrolled");
    if (y > H*0.55 && contactEnter < 0.5) bar.classList.add("show"); else bar.classList.remove("show");
  }

  var ticking = false;
  function onScroll(){ if(!ticking){ ticking = true; requestAnimationFrame(function(){ ticking=false; frame(); }); } }
  window.addEventListener("scroll", onScroll, {passive:true});
  window.addEventListener("resize", function(){ measureHero(); fitAll(); frame(); });

  /* подгон длинных заголовков под ширину экрана */
  function fitAll(){
    document.querySelectorAll(".fit").forEach(function(el){
      el.style.fontSize = "";
      var fs = parseFloat(getComputedStyle(el).fontSize), box = el.parentNode.clientWidth;
      var n = 0;
      while (el.scrollWidth > box && fs > 26 && n < 30){ fs *= 0.95; el.style.fontSize = fs+"px"; n++; }
    });
  }

  /* вступление героя */
  function runIntro(){
    if (RED || location.hash && location.hash.length > 1 || window.scrollY > 80){ intro = 1; hero.classList.add("in"); frame(); return; }
    var t0 = null, D = 1250;
    function step(ts){
      if (!t0) t0 = ts;
      var k = clamp((ts - t0)/D, 0, 1);
      intro = eo(k);
      frame();
      if (k < 1) requestAnimationFrame(step); else intro = 1;
    }
    requestAnimationFrame(step);
    setTimeout(function(){ hero.classList.add("in"); }, 350);
  }

  /* меню */
  var menu = document.getElementById("menu"), burger = document.getElementById("burger");
  function toggleMenu(force){
    var open = typeof force === "boolean" ? force : !menu.classList.contains("open");
    menu.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    document.documentElement.style.overflow = open ? "hidden" : "";
  }
  burger.addEventListener("click", function(){ toggleMenu(); });
  menu.querySelectorAll("a").forEach(function(a){ a.addEventListener("click", function(){ toggleMenu(false); }); });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape") toggleMenu(false); });

  /* точки под лентой объектов */
  var rail = document.getElementById("rail"), dots = document.getElementById("dots");
  if (rail && dots){
    var cards = rail.querySelectorAll(".card"), di = dots.querySelectorAll("i");
    rail.addEventListener("scroll", function(){
      var c = rail.scrollLeft + rail.clientWidth/2, best = 0, bd = 1e9;
      cards.forEach(function(cd, i){ var d = Math.abs(cd.offsetLeft + cd.offsetWidth/2 - c); if (d < bd){ bd = d; best = i; } });
      di.forEach(function(d, i){ d.classList.toggle("on", i === best); });
    }, {passive:true});
  }

  /* форма -> WhatsApp */
  var form = document.getElementById("zayavka"), note = document.getElementById("note");
  form.addEventListener("submit", function(e){
    e.preventDefault();
    var f = new FormData(form);
    if (f.get("company")) return;
    var name = (f.get("name")||"").trim(), phone = (f.get("phone")||"").trim(), m = (f.get("msg")||"").trim();
    if (!name || phone.replace(/\D/g,"").length < 10){ note.textContent = "Укажите имя и номер телефона."; note.className = "note err"; return; }
    cv("AW-18429811806/mfIXCP64v_AcEN64gtRE");
    var text = "Заявка с сайта armgarant.kz%0AИмя: " + encodeURIComponent(name) + "%0AТелефон: " + encodeURIComponent(phone) + (m ? "%0A" + encodeURIComponent(m) : "");
    window.open("https://wa.me/77471557868?text=" + text, "_blank");
    note.textContent = "Спасибо! Открываем WhatsApp с вашей заявкой."; note.className = "note ok";
    form.reset();
  });

  /* Google Ads конверсии: клики по телефону и WhatsApp */
  function cv(id){ try{ if (typeof gtag === "function") gtag("event","conversion",{send_to:id,value:1.0,currency:"USD"}); }catch(err){} }
  document.addEventListener("click", function(e){
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var h = a.getAttribute("href") || "";
    if (h.lastIndexOf("tel:",0) === 0) cv("AW-18429811806/ku-XCKyTt_AcEN64gtRE");
    else if (h.indexOf("wa.me") !== -1) cv("AW-18429811806/PysQCKPAv_AcEN64gtRE");
  }, true);

  /* плавный скролл по якорям с учётом плит */
  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener("click", function(e){
      var id = a.getAttribute("href").slice(1); if (!id) return;
      var t = document.getElementById(id); if (!t) return;
      e.preventDefault();
      var y = t.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({top:y, behavior: RED ? "auto" : "smooth"});
      if (history.pushState) history.pushState(null, "", "#"+id);
    });
  });

  function start(){ measureHero(); fitAll(); frame(); runIntro(); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
  window.addEventListener("load", function(){ measureHero(); fitAll(); frame(); });
})();
