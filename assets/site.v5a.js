/* Told & Traced — site v5. No trackers, no cookies, no outside requests. */
(function(){
  "use strict";
  var $ = function(s,r){return (r||document).querySelector(s)};
  var $$ = function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

  /* ---- Christmas ribbon: true dates only (UK time). ---- */
  var rb = $("#ribbon");
  if (rb){
    var now = new Date();
    var d = function(s){return new Date(s)};
    var msg = "";
    if (now < d("2026-12-14T00:00:00Z")){
      msg = 'Christmas: street prints ordered by <span class="num">Sun 13 Dec</span>, gift vouchers by <span class="num">Wed 23 Dec</span>. <a href="/gift-voucher.html">Gift vouchers</a>';
    } else if (now < d("2026-12-24T00:00:00Z")){
      msg = 'Christmas gift vouchers: order by <span class="num">Wed 23 Dec</span>. The certificate comes by email within one working day, ready to print. <a href="/gift-voucher.html">Choose a voucher</a>';
    }
    if (msg){ rb.innerHTML = msg; rb.hidden = false; }
  }
  /* date-gated lines: data-from / data-until (UTC) */
  var NOW = new Date();
  $$("[data-until],[data-from]").forEach(function(el){
    var u = el.getAttribute("data-until"), f = el.getAttribute("data-from");
    el.hidden = (u && NOW >= new Date(u)) || (f && NOW < new Date(f)) ? true : false;
  });

  /* ---- Lightbox for any [data-zoom] image ---- */
  var lb = $("#lb"), lbImg = lb && $("img", lb), lbCap = lb && $("p", lb), lbScroll = lb && $(".lb-scroll", lb), lastFocus;
  function openLB(src, alt){
    if(!lb) return;
    lastFocus = document.activeElement;
    lbImg.src = src; lbImg.alt = alt || ""; lbCap.textContent = alt || "";
    lb.classList.add("open"); lb.classList.remove("zoom");
    document.body.style.overflow = "hidden";
    $("button", lb).focus();
  }
  function closeLB(){ if(!lb) return; lb.classList.remove("open"); document.body.style.overflow=""; if(lastFocus) lastFocus.focus(); }
  document.addEventListener("click", function(e){
    var t = e.target.closest("[data-zoom]");
    if (t){ e.preventDefault(); openLB(t.getAttribute("data-zoom"), t.getAttribute("alt") || t.getAttribute("aria-label")); }
  });
  document.addEventListener("keydown", function(e){
    var t = e.target.closest && e.target.closest("[data-zoom]");
    if (t && (e.key==="Enter"||e.key===" ")){ e.preventDefault(); openLB(t.getAttribute("data-zoom"), t.getAttribute("alt")); }
    if (e.key==="Escape"){
      if (lb && lb.classList.contains("open")) closeLB();
      var m = $("details.menu[open]"); if (m){ m.open = false; $("summary", m).focus(); }
    }
  });
  document.addEventListener("click", function(e){
    var m = $("details.menu[open]"); if (m && (!m.contains(e.target) || e.target.closest(".menu-panel a"))) m.open = false;
  });
  if (lb){
    lb.addEventListener("keydown", function(e){ if (e.key==="Tab"){ e.preventDefault(); $("button", lb).focus(); } });
    $("button", lb).addEventListener("click", closeLB);
    lbImg.addEventListener("click", function(e){
      var zoomed = lb.classList.toggle("zoom");
      if (zoomed){
        var r = lbImg.getBoundingClientRect();
        requestAnimationFrame(function(){
          lbScroll.scrollLeft = (lbImg.scrollWidth - lbScroll.clientWidth) * ((e.clientX - r.left)/r.width);
          lbScroll.scrollTop  = (lbImg.scrollHeight - lbScroll.clientHeight) * ((e.clientY - r.top)/r.height);
        });
      }
    });
  }

  /* ---- Tabs ---- */
  $$("[role=tablist]").forEach(function(list){
    var tabs = $$("[role=tab]", list);
    function sel(t){
      tabs.forEach(function(x){ var on = x===t; x.setAttribute("aria-selected", on); x.tabIndex = on?0:-1; $("#"+x.getAttribute("aria-controls")).hidden = !on; });
    }
    tabs.forEach(function(t,i){
      t.addEventListener("click", function(){ sel(t); });
      t.addEventListener("keydown", function(e){
        var j = e.key==="ArrowRight"? (i+1)%tabs.length : e.key==="ArrowLeft"? (i-1+tabs.length)%tabs.length : e.key==="Home"? 0 : e.key==="End"? tabs.length-1 : -1;
        if (j>-1){ tabs[j].focus(); sel(tabs[j]); }
      });
    });
  });

  /* ---- Sample galleries: thumbs swap the stage image ---- */
  $$("[data-gallery]").forEach(function(g){
    var stage = $(".stage img", g), cap = $("[data-cap]", g), bynum = $("div.bynum", g);
    var thumbs = $$("[data-src]", g);
    var switches = $$("[data-pick]", g);
    function show(btn){
      thumbs.forEach(function(b){ b.setAttribute("aria-pressed", b===btn); });
      stage.src = btn.getAttribute("data-src");
      stage.setAttribute("data-zoom", btn.getAttribute("data-full"));
      stage.alt = btn.getAttribute("data-alt");
      stage.width = +btn.getAttribute("data-w"); stage.height = +btn.getAttribute("data-h");
      if (cap) cap.innerHTML = btn.getAttribute("data-caption");
      if (bynum && btn.getAttribute("data-stats")) bynum.innerHTML = btn.getAttribute("data-stats");
    }
    thumbs.forEach(function(b){ b.addEventListener("click", function(){ show(b); syncSwitch(b); }); });
    // street + style switches choose a thumb
    function syncSwitch(b){
      switches.forEach(function(s){
        var k = s.getAttribute("data-pick"), v = s.getAttribute("data-val");
        s.setAttribute("aria-pressed", b.getAttribute("data-"+k)===v);
      });
    }
    switches.forEach(function(s){
      s.addEventListener("click", function(){
        var k = s.getAttribute("data-pick");
        $$('[data-pick="'+k+'"]', g).forEach(function(x){ x.setAttribute("aria-pressed", x===s); });
        var want = {};
        $$('[data-pick][aria-pressed="true"]', g).forEach(function(x){ want[x.getAttribute("data-pick")] = x.getAttribute("data-val"); });
        var hit = thumbs.filter(function(b){ return Object.keys(want).every(function(k){ return b.getAttribute("data-"+k)===want[k]; }); })[0];
        if (hit) show(hit);
      });
    });
  });

  /* ---- Option pickers (buy boxes) ---- */
  $$("[data-options]").forEach(function(box){
    var btn = $("[data-buy]", box), price = $("[data-price]", box), sb = $("#sticky-buy");
    function upd(){
      var r = $("input:checked", box); if(!r) return;
      btn.href = r.getAttribute("data-link");
      btn.textContent = r.getAttribute("data-cta");
      if (price) price.textContent = r.getAttribute("data-amount");
      if (sb){ $(".btn", sb).href = r.getAttribute("data-link"); $("b", sb).textContent = r.getAttribute("data-amount"); $("[data-sbname]", sb).textContent = r.getAttribute("data-short"); }
    }
    $$("input", box).forEach(function(i){ i.addEventListener("change", upd); });
    upd();
  });

  /* ---- Sticky buy bar on phones, when the buy box is off screen ---- */
  var sb = $("#sticky-buy"), bb = $(".buybox");
  if (sb && bb && "IntersectionObserver" in window){
    document.body.classList.add("has-sticky");
    var heroSeen = false;
    new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting) heroSeen = true; sb.classList.toggle("show", !e.isIntersecting && heroSeen); });
    }).observe(bb);
  }

  /* ---- Checker + gift finder ---- */
  if (window.TT_TOOLS) window.TT_TOOLS($, $$);
})();
