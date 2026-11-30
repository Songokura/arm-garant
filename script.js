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
  var FX = !RED && !!(window.gsap && window.ScrollTrigger);
  var lenis = null;
  if (FX){
    document.documentElement.classList.add("fx");
    gsap.registerPlugin(ScrollTrigger);
    if (window.SplitText) gsap.registerPlugin(SplitText);
    if (window.Lenis && window.matchMedia("(hover:hover) and (pointer:fine)").matches){
      lenis = new Lenis({lerp:0.11, wheelMultiplier:1});
      gsap.ticker.add(function(t){ lenis.raf(t*1000); });
      gsap.ticker.lagSmoothing(0);
    }
  }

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
    var prev = null, contactEnter = 0, rects = [];
    for (var j=0;j<pws.length;j++) rects.push(pws[j].getBoundingClientRect());
    var y = window.scrollY || window.pageYOffset;
    for (var i=0;i<pws.length;i++){
      var pw = pws[i], r = rects[i];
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
      if (enter > 0.72){ if (!pw.classList.contains("on")){ pw.classList.add("on"); onPlate(pw, true); } }
      else if (enter < 0.15 && pw.classList.contains("on")){ pw.classList.remove("on"); onPlate(pw, false); }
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

    if (y > 40) hdr.classList.add("scrolled"); else hdr.classList.remove("scrolled");
    if (y > H*0.55 && contactEnter < 0.5) bar.classList.add("show"); else bar.classList.remove("show");
  }

  var ticking = false;
  function onScroll(){ if(!ticking){ ticking = true; requestAnimationFrame(function(){ ticking=false; frame(); }); } }
  if (lenis) lenis.on("scroll", function(){ frame(); ScrollTrigger.update(); });
  else window.addEventListener("scroll", onScroll, {passive:true});
  var lastW = window.innerWidth;
  window.addEventListener("resize", function(){
    if (window.innerWidth !== lastW){ lastW = window.innerWidth; measureHero(); fitAll(); }
    frame();
  });

  /* появление заголовков по словам, счётчики */
  var heroChars = null;
  function splitHeads(){
    if (!FX || !window.SplitText) return;
    document.querySelectorAll(".pw .h2").forEach(function(h){
      var sp = SplitText.create(h, {type:"words", wordsClass:"sw", mask:"words"});
      h._w = sp.words;
      gsap.set(sp.words, {yPercent:118});
      if (h.closest(".pw").classList.contains("on")) gsap.set(sp.words, {yPercent:0});
    });
    var b = hero.querySelector(".h1b");
    if (b){ heroChars = SplitText.create(b, {type:"chars", charsClass:"sc", mask:"chars", aria:"none"}).chars; b.parentNode.setAttribute("aria-label", b.parentNode.textContent.replace(/\s+/g," ").trim()); heroChars.forEach(function(c){ c.parentNode.setAttribute("aria-hidden","true"); }); gsap.set(heroChars, {yPercent:118}); }
  }
  function fmt(n){ n = Math.round(n); return n >= 10000 || (n >= 1000 && n < 1900) ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0") : String(n); }
  var cntDone = false;
  function counters(){
    if (cntDone) return; cntDone = true;
    document.querySelectorAll("#brendy .cnt b").forEach(function(b, i){
      var to = parseInt(b.textContent.replace(/\D/g,""), 10), from = to > 1900 && to < 2100 ? 1990 : 0, o = {v:from};
      b.style.minWidth = b.offsetWidth + "px";
      b.textContent = fmt(from);
      gsap.to(o, {v:to, duration:1.8, delay:.15 + i*.12, ease:"power3.out", onUpdate:function(){ b.textContent = fmt(o.v); }});
    });
  }
  function onPlate(pw, on){
    if (!FX) return;
    var h = pw.querySelector(".h2");
    if (h && h._w){
      if (on) gsap.to(h._w, {yPercent:0, duration:1.05, ease:"expo.out", stagger:.08, delay:.05, overwrite:true});
      else gsap.set(h._w, {yPercent:118, overwrite:true});
    }
    if (on && pw.id === "brendy") counters();
  }

  /* подгон длинных заголовков под ширину экрана */
  function fitAll(){
    document.querySelectorAll(".fit").forEach(function(el){
      el.style.fontSize = "";
      var pc = getComputedStyle(el.parentNode), fs = parseFloat(getComputedStyle(el).fontSize), box = el.parentNode.clientWidth - parseFloat(pc.paddingLeft) - parseFloat(pc.paddingRight);
      var n = 0;
      while (el.scrollWidth > box && fs > 26 && n < 30){ fs *= 0.95; el.style.fontSize = fs+"px"; n++; }
    });
  }

  /* вступление героя */
  function runIntro(){
    if (RED || location.hash && location.hash.length > 1 || window.scrollY > 80){ intro = 1; hero.classList.add("in"); if (heroChars) gsap.set(heroChars, {yPercent:0}); frame(); return; }
    var t0 = null, D = 1250;
    function step(ts){
      if (!t0) t0 = ts;
      var k = clamp((ts - t0)/D, 0, 1);
      intro = eo(k);
      frame();
      if (k < 1) requestAnimationFrame(step); else intro = 1;
    }
    requestAnimationFrame(step);
    setTimeout(function(){
      hero.classList.add("in");
      if (heroChars) gsap.to(heroChars, {yPercent:0, duration:1.1, ease:"expo.out", stagger:.045, delay:.12});
    }, 350);
  }

  /* меню */
  var menu = document.getElementById("menu"), burger = document.getElementById("burger");
  function toggleMenu(force){
    var open = typeof force === "boolean" ? force : !menu.classList.contains("open");
    menu.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (lenis){ if (open) lenis.stop(); else lenis.start(); }
  }
  burger.addEventListener("click", function(){ toggleMenu(); });
  menu.querySelectorAll("a").forEach(function(a){ a.addEventListener("click", function(){ toggleMenu(false); }); });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape") toggleMenu(false); });

  /* листаемые ленты: стрелки на одну карточку */
  function scroller(box, prev, next, sel){
    if (!box || !prev || !next) return;
    function step(){
      var it = box.querySelector(sel); if (!it) return 300;
      var cs = getComputedStyle(box), gap = parseFloat(cs.columnGap || cs.gap) || 0;
      return it.getBoundingClientRect().width + gap;
    }
    function upd(){
      var max = box.scrollWidth - box.clientWidth;
      var fits = max <= 1;
      prev.hidden = next.hidden = fits;
      prev.disabled = box.scrollLeft <= 2;
      next.disabled = box.scrollLeft >= max - 2;
    }
    prev.addEventListener("click", function(){ box.scrollBy({left:-step(), behavior: RED ? "auto" : "smooth"}); });
    next.addEventListener("click", function(){ box.scrollBy({left:step(), behavior: RED ? "auto" : "smooth"}); });
    box.addEventListener("scroll", upd, {passive:true});
    window.addEventListener("resize", upd);
    box.addEventListener("keydown", function(e){
      if (e.key === "ArrowRight"){ e.preventDefault(); next.click(); }
      else if (e.key === "ArrowLeft"){ e.preventDefault(); prev.click(); }
    });
    upd(); window.addEventListener("load", upd);
  }
  scroller(document.getElementById("rail"), document.getElementById("railPrev"), document.getElementById("railNext"), ".card");
  scroller(document.getElementById("reel"), document.querySelector(".reel-prev"), document.querySelector(".reel-next"), ".vc");

  /* мозаика: нижний ряд всегда полный - лишние кадры с конца прячем под текущее число колонок */
  (function(){
    var m = document.querySelector(".mosaic"); if (!m) return;
    var im = [].slice.call(m.querySelectorAll("img"));
    function fit(){
      im.forEach(function(i){ i.style.display = ""; });
      for (var k = 0; k < 6; k++){
        var vis = im.filter(function(i){ return i.style.display !== "none"; });
        var cols = getComputedStyle(m).gridTemplateColumns.split(" ").length;
        if (vis.length <= cols) break;
        var bot = Math.max.apply(null, vis.map(function(i){ return i.offsetTop + i.offsetHeight; }));
        var lastTop = Math.max.apply(null, vis.map(function(i){ return i.offsetTop; }));
        /* все кадры, что занимают нижнюю полосу, включая большой 2x2 из ряда выше */
        var used = vis.filter(function(i){ return i.offsetTop <= lastTop + 2 && i.offsetTop + i.offsetHeight >= bot - 2; })
          .reduce(function(n, i){ return n + Math.round(i.offsetWidth / (vis[0].offsetWidth > i.offsetWidth ? i.offsetWidth : Math.min.apply(null, vis.map(function(x){ return x.offsetWidth; }))) ); }, 0);
        if (used >= cols) break;
        vis.forEach(function(i){ if (i.offsetTop >= lastTop - 2) i.style.display = "none"; });
      }
    }
    var w = innerWidth; fit();
    window.addEventListener("resize", function(){ if (innerWidth !== w){ w = innerWidth; fit(); } });
  })();

  /* окно на склад в кольце: кадры сменяются, пока плита на экране */
  [].slice.call(document.querySelectorAll(".prod .win")).forEach(function(w){
    var im = [].slice.call(w.querySelectorAll("img")), i = 0, t = null;
    if (im.length < 2 || RED) return;
    function go(){ im[i].classList.remove("on"); i = (i + 1) % im.length; im[i].classList.add("on"); }
    function run(on){ if (on && !t) t = setInterval(go, 3000); else if (!on && t){ clearInterval(t); t = null; } }
    if ("IntersectionObserver" in window){
      new IntersectionObserver(function(es){ run(es[0].isIntersecting); }, {threshold:0.4}).observe(w);
    } else run(true);
  });

  /* видео со склада: грузим и играем только в зоне видимости */
  var vids = [].slice.call(document.querySelectorAll(".vbox video"));
  function setPoster(v){ if (v.dataset.poster && !v.getAttribute("poster")) v.setAttribute("poster", v.dataset.poster); }
  if ("IntersectionObserver" in window){
    var pio = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting){ setPoster(e.target); pio.unobserve(e.target); } });
    }, {rootMargin:"600px"});
    vids.forEach(function(v){ pio.observe(v); });
  } else vids.forEach(setPoster);
  if (!RED && "IntersectionObserver" in window){
    var vio = new IntersectionObserver(function(es){
      es.forEach(function(e){
        var v = e.target;
        if (e.isIntersecting){
          if (!v.getAttribute("src") && v.dataset.src){ v.src = v.dataset.src; }
          var pr = v.play(); if (pr && pr.catch) pr.catch(function(){});
        } else if (!v.paused) v.pause();
      });
    }, {threshold:0.55});
    vids.forEach(function(v){ vio.observe(v); });
  }

  /* раскрытие кадров круглой диафрагмой, кольцо доворачивается при прокрутке */
  function reveals(){
    if (!FX) return;
    function open(){ this.targets().forEach(function(el){ el.style.clipPath = "none"; }); }
    ScrollTrigger.batch(".vbox", {start:"top 88%", once:true, onEnter:function(b){
      gsap.fromTo(b, {clipPath:"circle(0% at 50% 50%)"}, {clipPath:"circle(75% at 50% 50%)", duration:1.2, ease:"expo.out", stagger:.09, onComplete:open});
      gsap.to(b.map(function(x){ return x.nextElementSibling; }), {opacity:1, duration:.6, delay:.3, stagger:.09});
    }});
    ScrollTrigger.batch(".mosaic img", {start:"top 92%", once:true, onEnter:function(b){
      gsap.fromTo(b, {clipPath:"circle(0% at 50% 50%)"}, {clipPath:"circle(75% at 50% 50%)", duration:1.1, ease:"expo.out", stagger:.06, onComplete:open});
    }});
    var rb = document.querySelector(".ring-bg");
    if (rb){
      gsap.set(rb, {xPercent:-50, x:0});
      gsap.fromTo(rb, {rotation:-30}, {rotation:110, ease:"none", scrollTrigger:{trigger:"#zhivoy-sklad", start:"top bottom", end:"bottom top", scrub:true}});
    }
  }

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
      if (lenis) lenis.scrollTo(y, {duration:1.4});
      else window.scrollTo({top:y, behavior: RED ? "auto" : "smooth"});
      if (history.pushState) history.pushState(null, "", "#"+id);
    });
  });

  function start(){ measureHero(); fitAll(); splitHeads(); frame(); runIntro(); reveals(); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
  window.addEventListener("load", function(){ measureHero(); fitAll(); frame(); if (FX) ScrollTrigger.refresh(); });
})();
