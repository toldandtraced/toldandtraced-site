/* Told & Traced — the two taster tools. Everything runs in the browser; nothing is sent anywhere. */
window.TT_TOOLS = function($, $$){
  "use strict";
  var LINKS = window.TT_LINKS || {};

  function val(form, name){ var c = form.querySelector('input[name="'+name+'"]:checked'); return c ? c.value : null; }
  function li(label, text, no){ return '<li'+(no?' class="no"':'')+'><span>'+label+'</span><span>'+text+'</span></li>'; }
  function esc(s){ return String(s); }

  /* ======================= WHAT CAN WE FIND? ======================= */
  var ck = $("#checker");
  if (ck){
    var out = $("#checker-result");
    var REC = {
      census:   ["Census", "The 1901 and 1911 census returns survive almost complete for the whole of Ireland, Belfast included, and are free to search. Each household had its own form, so you see who was under the roof, their ages, jobs, religion and the county or country they were born in."],
      census_gone: ["Census", "Earlier census returns are almost all gone: 1861 and 1871 were destroyed deliberately, 1881 and 1891 were pulped during the First World War, and 1821 to 1851 were mostly lost in the fire of 1922. Only fragments survive.", true],
      census_after: ["Census", "For Belfast and the rest of Northern Ireland there is no later household census you can open today: the 1926 returns were destroyed and later ones are still closed. The trail goes on through directories, registers and valuation books.", true],
      census_1926: ["Census", "For the 26 counties, the 1926 census of the Irish Free State was released free online by the National Archives of Ireland in April 2026. For Northern Ireland the 1926 returns were destroyed."],
      civil:    ["Civil registers", "Births, marriages and deaths were registered across Ireland from 1864, and non-Catholic marriages from 1845. An entry gives an address, a parent\u2019s name or a trade, which is often what breaks a wall."],
      civil_before: ["Civil registers", "Before 1864 there is no state register of births and deaths in Ireland, and only non-Catholic marriages were registered (from 1845). Church registers have to carry the weight.", true],
      church:   ["Church registers", "Catholic, Church of Ireland and Presbyterian registers survive for many Belfast congregations, with gaps. The earlier you go, the more it depends on which church."],
      dirs:     ["Street directories", "Belfast street directories run from the early 1800s well into the twentieth century. The early ones list mainly merchants and principal inhabitants; later editions list the householder street by street, and they are how a family is followed between census years."],
      dirs_50s: ["Street directories", "The 1951 Belfast street directory names the householder at each number on the street: the source of our 1950s street sheet."],
      val:      ["Valuation", "Griffith\u2019s Valuation (Belfast, early 1860s) and the later valuation revision books record who occupied each property, and the revision books follow it on into the twentieth century."],
      burial:   ["Burials", "Belfast City Council\u2019s burial records can be searched online, and for the City Cemetery they run from 1869. A grave entry often gives an address and an age."],
      war:      ["Wartime", "First World War dead are listed by the Commonwealth War Graves Commission. Many army service records were burned in 1940, but pension files and discharge papers survive for some men. Belfast\u2019s Blitz dead of 1941 are named on the Northern Ireland War Memorial\u2019s list."],
      emig:     ["Leaving", "Passenger lists, naturalisation papers and the records of the country they settled in often give the town or county they came from, and that is the thread back to Ireland."],
      ireland:  ["All Ireland", "The 1901 and 1911 census covers every county, north and south, so a family outside Belfast can be found on their own street or townland the same way."]
    };
    function result(where, when, know){
      var recs = [], rec = null;
      var belfast = where==="belfast", left = where==="left";
      if (when==="pre1864"){
        recs.push(REC.civil_before, REC.church, REC.val, REC.census_gone);
        rec = "brick";
      } else if (when==="1864"){
        recs.push(REC.civil, REC.church, belfast?REC.dirs:REC.val, REC.census_gone);
        if (belfast) recs.push(REC.burial);
        rec = "brick";
      } else if (when==="1901"){
        recs.push(REC.census, REC.civil);
        if (belfast) recs.push(REC.dirs, REC.burial); else recs.push(REC.ireland, REC.church);
        rec = "street";
      } else if (when==="1912"){
        recs.push(where==="ireland" ? REC.census_1926 : REC.census_after, REC.civil, REC.war);
        if (belfast) recs.push(REC.dirs, REC.burial);
        rec = "brick";
      } else if (when==="1950"){
        recs.push(where==="ireland" ? REC.census_1926 : REC.census_after, REC.civil);
        if (belfast) recs.push(REC.dirs_50s, REC.burial);
        rec = belfast ? "dir" : "brick";
      }
      if (left){ recs.unshift(REC.emig); }
      // knowledge tweaks the recommendation
      var why = "";
      if (rec==="street" && know==="name"){
        rec = "brick";
        why = "With only a name, the first job is to find the right household among the look-alikes. That is what Brick Wall Help is for. If a street turns up, the street sheet is the natural next step.";
      }
      if (rec==="street" && left){ why = "If you know roughly where in Ireland they lived around 1901 or 1911, we can set them on their own street or townland. If you only know where they ended up, start with Brick Wall Help to find where they came from."; }
      if (rec==="dir" && know==="name"){ rec = "brick"; why = "The 1950s sheet needs a street. With only a name, Brick Wall Help is the place to start."; }
      var tip = (rec==="brick" && when!=="1901") ? "Before you spend £175: if you know roughly where in Ireland they were in 1901 or 1911, a £45 street sheet may find them first. <a href=\"mailto:hello@toldandtraced.co.uk?subject=Where%20should%20I%20start\">Email us</a> and we&rsquo;ll tell you." : "";
      return {recs:recs, rec:rec, why:why, tip:tip, belfast:belfast};
    }
    var PRODUCTS = {
      street:{name:"Your Family\u2019s Street", price:"£45", text:"Give us the surname, the street and the year. You get every household on that street on census night, your own people picked out, on one A3 sheet by email inside five days. If we can\u2019t find your family on the street you named, you get your money back.", page:"/your-familys-street.html"},
      dir:{name:"Your Family\u2019s Street, the 1950s sheet", price:"£30", text:"Every entry for a Belfast street in the 1951 street directory, with the name over each door. Pair it with the census sheet for £55 and see the same street two generations apart.", page:"/your-familys-street.html#options"},
      brick:{name:"Brick Wall Help", price:"£175", text:"One person you can\u2019t get past. Up to six research hours on them alone, counted and shown to you, and the answer on day 14. If we can see on day one that the records can\u2019t answer it, you get your money back.", page:"/brick-wall-help.html"}
    };
    ck.addEventListener("change", function(){
      var where = val(ck,"where"), when = val(ck,"when"), know = val(ck,"know");
      if (!(where && when && know)) return;
      var r = result(where, when, know), p = PRODUCTS[r.rec];
      var html = '<p class="eyebrow">What survives for them</p><h2>Here is what the records can do.</h2><ul class="records">';
      r.recs.forEach(function(x){ html += li(x[0], x[1], x[2]); });
      html += '</ul><div class="rec"><p class="eyebrow">Where we would start</p><h3>'+p.name+' &middot; <span class="num">'+p.price+'</span></h3><p>'+(r.why || p.text)+'</p>'+(r.why?'<p class="small">'+p.text+'</p>':'')+(r.tip?'<p class="small">'+r.tip+'</p>':'')+
              '<div class="btns"><a class="btn" href="'+p.page+'">See '+p.name.replace(", the 1950s sheet","")+'</a><a class="textlink" href="/gift-voucher.html">Or give it as a gift</a></div></div>'+
              '<p class="small" style="margin-top:1.2rem">This is a general guide to what survives, not a promise about your family. Every family is different, and that is why we tell you on day one if the records can\'t answer your question.</p>';
      out.innerHTML = html; out.hidden = false;
      var beh = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      if (!out.dataset.seen){ out.dataset.seen = 1; out.scrollIntoView({behavior:beh, block:"start"}); }
    });
  }

  /* ========================= GIFT FINDER ========================= */
  var gf = $("#giftfinder");
  if (gf){
    var go = $("#gift-result");
    var V = {
      v45:{name:"The street voucher", price:"£45", link:LINKS.v45, text:"They give us a surname, a street and a year. They get every household on that street on census night, their own people picked out, on one sheet made to be framed."},
      v55:{name:"The street and 1950s street voucher", price:"£55", link:LINKS.v55, text:"Their family\u2019s street in the 1901 or 1911 census, and the same Belfast street from the 1951 directory: two sheets, two generations apart. (The 1950s sheet is for Belfast streets; for a family from elsewhere, choose the £45 voucher.)"},
      v175:{name:"The Brick Wall Help voucher", price:"£175", link:LINKS.v175, text:"For the one they have been chasing for years. Up to six research hours on that one ancestor, and the answer on day 14."}
    };
    gf.addEventListener("change", function(){
      var who = val(gf,"who"), knows = val(gf,"knows"), budget = val(gf,"budget");
      if (!(who && knows && budget)) return;
      var pick, note = "";
      if (budget==="high"){
        pick = "v175";
        if (knows==="street") note = "If what they really want is to see their family\u2019s street, the £55 pair of sheets, census and 1950s, is the other lovely choice.";
      } else if (budget==="mid"){
        pick = knows==="street" ? "v55" : "v45";
      } else { pick = "v45"; }
      if (budget!=="high" && (knows==="stuck" || who==="tracer")) note = "Brick Wall Help, for a stuck ancestor, is £175. Within your budget, the street voucher is a fine first gift for someone already researching: it puts their family on a real street, every neighbour named, and they can put its value towards Brick Wall Help later, paying the difference.";
      if (knows==="unsure" && !note) note = "If you\u2019re not sure what they know, the street voucher is the safe choice: most families can name a street, and they can put its value towards any of our services later.";
      var v = V[pick];
      go.innerHTML = '<p class="eyebrow">Our suggestion</p><h3>'+v.name+' &middot; <span class="num">'+v.price+'</span></h3><p>'+v.text+'</p>'+(note?'<p class="small">'+note+'</p>':'')+
        '<div class="btns"><a class="btn" href="'+v.link+'">Buy the '+v.price+' voucher</a><a class="textlink" href="#vouchers">See all three vouchers</a></div>'+
        '<p class="small" style="margin-top:1rem">The certificate comes by email within one working day, with their name on it, ready to print or forward. Valid for 12 months.</p>';
      go.hidden = false;
      var beh = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      if (!go.dataset.seen){ go.dataset.seen = 1; go.scrollIntoView({behavior:beh, block:"nearest"}); }
    });
  }
};
