(function () {
  "use strict";

  var WA_NUMBER = "351910000100";
  var WA_BASE = "https://wa.me/" + WA_NUMBER + "?text=";
  var EMPTY_MSG = "Olá, queria fazer um pedido na Courela.";

  var ALLERGENS = {
    G: "glúten",
    L: "leite",
    O: "ovos",
    S: "soja",
    M: "mostarda",
    N: "frutos de casca rija",
    C: "crustáceos",
    P: "peixe",
    T: "sésamo",
    A: "aipo"
  };

  var MENU = [
    {
      id: "burgers",
      title: "Hambúrgueres",
      items: [
        {
          id: "campino",
          name: "O Campino",
          price: 13.5,
          desc: "Vaca da lezíria, queijo curado da região, cebola confitada, tomate, rúcula e mostarda antiga, no pão do dia.",
          allergens: ["G", "L", "M"],
          img: "img/hero",
          alt: "Hambúrguer de vaca com queijo derretido, cebola confitada, tomate e rúcula."
        },
        {
          id: "ceifeiro",
          name: "O Ceifeiro",
          price: 14.5,
          desc: "Vaca da lezíria, queijo, fumeiro da casa, picles de pepino e molho da grelha, no pão tostado.",
          allergens: ["G", "L", "M"],
          img: "img/ceifeiro",
          alt: "Hambúrguer com queijo, bacon e picles, servido com batata rústica."
        },
        {
          id: "varzea",
          name: "A Várzea",
          price: 13.9,
          desc: "Vaca da lezíria, queijo de cabra, pimento assado, tomate e azeite da região, no pão do dia.",
          allergens: ["G", "L"],
          img: "img/varzea",
          alt: "Hambúrguer com queijo de cabra, pimento assado e tomate."
        },
        {
          id: "hortelao",
          name: "O Hortelão",
          price: 12.5,
          desc: "Hambúrguer de grão e beterraba, queijo de cabra, hortícolas da várzea e molho de iogurte, no pão do dia.",
          allergens: ["G", "L", "T"],
          img: "img/hortelao",
          alt: "Hambúrguer de grão e beterraba com queijo de cabra e hortícolas."
        }
      ]
    },
    {
      id: "sides",
      title: "Acompanhar",
      items: [
        {
          id: "batata-rustica",
          name: "Batata rústica na brasa",
          price: 4.5,
          desc: "Batata da região, assada na brasa, com sal grosso e alecrim.",
          allergens: [],
          img: "img/batatas",
          alt: "Batata rústica assada com alecrim, em tacho de ferro."
        },
        {
          id: "batata-horta",
          name: "Batata da horta",
          price: 4.9,
          desc: "A mesma batata rústica, com molho de iogurte e cebolinho.",
          allergens: ["L"],
          img: "img/batatas",
          alt: "Batata rústica assada, para acompanhar o hambúrguer."
        },
        {
          id: "salada",
          name: "Salada da várzea",
          price: 4.2,
          desc: "Folhas, tomate, pepino e azeite da região.",
          allergens: [],
          img: "img/salada",
          alt: "Salada de rúcula, tomate, pepino e cebola roxa, com azeite."
        },
        {
          id: "croquetes",
          name: "Croquetes de carne",
          price: 5.5,
          desc: "Quatro unidades, feitos na casa, com carne da grelha e um molho de mostarda.",
          allergens: ["G", "L", "O", "M"],
          img: "img/croquetes",
          alt: "Croquetes de carne fritos, um aberto, com molho de mostarda."
        }
      ]
    },
    {
      id: "sweets",
      title: "Para acabar",
      items: [
        {
          id: "pudim",
          name: "Pudim de ovos",
          price: 4.5,
          desc: "Pudim da casa, servido fresco, com caramelo.",
          allergens: ["L", "O"],
          img: "img/pudim",
          alt: "Pudim de ovos com caramelo, num prato de cerâmica."
        },
        {
          id: "tarte",
          name: "Tarte de requeijão",
          price: 4.8,
          desc: "Tarte do dia, com requeijão da região.",
          allergens: ["G", "L", "O"],
          img: "img/tarte",
          alt: "Fatia de tarte de requeijão, com crosta dourada."
        }
      ]
    },
    {
      id: "drinks",
      title: "Bebidas",
      items: [
        { id: "imperial", name: "Imperial", price: 2.2, desc: "Cerveja de pressão, 20 cl.", allergens: ["G"], img: null, alt: "" },
        { id: "caneca", name: "Caneca", price: 3.5, desc: "Cerveja de pressão, 40 cl.", allergens: ["G"], img: null, alt: "" },
        { id: "vinho", name: "Copo de tinto da região", price: 3.8, desc: "Tinto da lezíria, a copo.", allergens: [], img: null, alt: "" },
        { id: "agua", name: "Água 50 cl", price: 1.6, desc: "Água natural ou com gás.", allergens: [], img: null, alt: "" },
        { id: "sumo", name: "Sumo de laranja", price: 3.2, desc: "Espremido na hora.", allergens: [], img: null, alt: "" }
      ]
    }
  ];

  var HOURS = [
    { d: 0, label: "Domingo", slots: [["12:00", "15:30"]] },
    { d: 1, label: "Segunda-feira", slots: [] },
    { d: 2, label: "Terça-feira", slots: [["12:00", "15:00"], ["19:00", "22:30"]] },
    { d: 3, label: "Quarta-feira", slots: [["12:00", "15:00"], ["19:00", "22:30"]] },
    { d: 4, label: "Quinta-feira", slots: [["12:00", "15:00"], ["19:00", "22:30"]] },
    { d: 5, label: "Sexta-feira", slots: [["12:00", "15:00"], ["19:00", "23:30"]] },
    { d: 6, label: "Sábado", slots: [["12:00", "15:00"], ["19:00", "23:30"]] }
  ];

  var cart = {};
  var itemIndex = {};

  function euro(n) {
    return n.toFixed(2).replace(".", ",") + " €";
  }

  function nowLisbon() {
    var parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Lisbon",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(new Date());
    var map = {};
    parts.forEach(function (p) { map[p.type] = p.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: wd[map.weekday], minutes: Number(map.hour) * 60 + Number(map.minute) };
  }

  function parseHM(s) {
    var a = s.split(":");
    return Number(a[0]) * 60 + Number(a[1]);
  }

  function formatHM(mins) {
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
  }

  function hoursState() {
    var now = nowLisbon();
    var today = HOURS[now.day];
    var open = false;
    var until = null;
    var next = null;
    today.slots.forEach(function (slot) {
      var a = parseHM(slot[0]);
      var b = parseHM(slot[1]);
      if (now.minutes >= a && now.minutes < b) {
        open = true;
        until = b;
      } else if (!open && now.minutes < a && next === null) {
        next = { day: now.day, at: a };
      }
    });
    if (!open && !next) {
      for (var i = 1; i <= 7; i++) {
        var day = (now.day + i) % 7;
        if (HOURS[day].slots.length) {
          next = { day: day, at: parseHM(HOURS[day].slots[0][0]) };
          break;
        }
      }
    }
    return { open: open, until: until, next: next, today: today };
  }

  function renderHours() {
    var st = hoursState();
    var pill = document.getElementById("hours-pill");
    if (st.open) {
      pill.textContent = "Aberto · até " + formatHM(st.until);
      pill.className = "hours is-open";
    } else if (st.next) {
      var same = st.next.day === nowLisbon().day;
      var shortDays = ["dom","seg","ter","qua","qui","sex","sáb"];
      var when = same
        ? "hoje " + formatHM(st.next.at)
        : shortDays[st.next.day] + " " + formatHM(st.next.at);
      pill.textContent = "Fechado · " + when;
      pill.className = "hours is-closed";
    } else {
      pill.textContent = "Fechado";
      pill.className = "hours is-closed";
    }

    var list = document.getElementById("hours-list");
    list.innerHTML = HOURS.map(function (h, i) {
      var val = h.slots.length
        ? h.slots.map(function (s) { return s[0] + "–" + s[1]; }).join("  ·  ")
        : "Encerrado";
      var cls = i === nowLisbon().day ? " is-today" : "";
      return "<li class=\"" + cls + "\"><span>" + h.label + "</span><span>" + val + "</span></li>";
    }).join("");
  }

  function picture(base, alt) {
    return (
      "<picture>" +
        "<source type=\"image/webp\" srcset=\"" + base + "-sm.webp 800w, " + base + "-lg.webp 1200w\" sizes=\"(min-width: 720px) 18vw, 40vw\">" +
        "<img src=\"" + base + "-sm.webp\" width=\"800\" height=\"600\" alt=\"" + alt + "\" loading=\"lazy\" decoding=\"async\">" +
      "</picture>"
    );
  }

  function renderMenu() {
    var root = document.getElementById("menu-root");
    root.innerHTML = MENU.map(function (cat) {
      var cards = cat.items.map(function (item) {
        itemIndex[item.id] = item;
        var media = item.img
          ? "<div class=\"card-media\">" + picture(item.img, item.alt) + "</div>"
          : "";
        var cardClass = item.img ? "card" : "card card-text";
        var all = item.allergens.length
          ? "<p class=\"allergens\">Alergénios: " + item.allergens.join(", ") + "</p>"
          : "<p class=\"allergens\">Sem alergénios principais indicados</p>";
        return (
          "<li class=\"" + cardClass + "\" id=\"item-" + item.id + "\">" +
            media +
            "<div class=\"card-body\">" +
              "<h4>" + item.name + "</h4>" +
              "<p class=\"card-desc\">" + item.desc + "</p>" +
              "<div class=\"card-meta\">" +
                "<span class=\"price\">" + euro(item.price) + "</span>" +
                all +
              "</div>" +
              "<button type=\"button\" class=\"btn btn-ember btn-sm add-btn\" data-id=\"" + item.id + "\">Adicionar</button>" +
            "</div>" +
          "</li>"
        );
      }).join("");
      return "<div class=\"menu-block\" id=\"cat-" + cat.id + "\"><h3>" + cat.title + "</h3><ul class=\"cards\">" + cards + "</ul></div>";
    }).join("");

    document.getElementById("allergens-legend").textContent =
      "Legenda dos alergénios: " +
      Object.keys(ALLERGENS).map(function (k) { return k + " — " + ALLERGENS[k]; }).join("; ") +
      ".";
  }

  function cartCount() {
    return Object.keys(cart).reduce(function (n, id) { return n + cart[id]; }, 0);
  }

  function cartTotal() {
    return Object.keys(cart).reduce(function (n, id) {
      return n + cart[id] * itemIndex[id].price;
    }, 0);
  }

  function waMessage() {
    var lines = ["Olá, queria fazer um pedido na Courela:", ""];
    var ids = Object.keys(cart);
    if (!ids.length) return EMPTY_MSG;
    ids.forEach(function (id) {
      var item = itemIndex[id];
      lines.push(cart[id] + " × " + item.name + " (" + euro(item.price * cart[id]) + ")");
    });
    lines.push("", "Total: " + euro(cartTotal()));
    lines.push("É para levar. Obrigado.");
    return lines.join("\n");
  }

  function setWaHrefs() {
    var href = WA_BASE + encodeURIComponent(waMessage());
    ["dock-wa", "cart-wa", "hero-wa"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.setAttribute("href", href);
    });
  }

  function renderCart() {
    var count = cartCount();
    document.getElementById("dock-count").textContent = count === 1 ? "1 artigo" : count + " artigos";
    document.getElementById("dock-total").textContent = euro(cartTotal());
    var list = document.getElementById("cart-list");
    var empty = document.getElementById("cart-empty");
    var totalLine = document.getElementById("cart-total-line");
    var ids = Object.keys(cart);
    if (!ids.length) {
      list.innerHTML = "";
      empty.hidden = false;
      totalLine.hidden = true;
    } else {
      empty.hidden = true;
      totalLine.hidden = false;
      document.getElementById("cart-total").textContent = euro(cartTotal());
      list.innerHTML = ids.map(function (id) {
        var item = itemIndex[id];
        return (
          "<li>" +
            "<span>" + item.name + "</span>" +
            "<span class=\"qty\">" +
              "<button type=\"button\" data-dec=\"" + id + "\" aria-label=\"Retirar um\">−</button>" +
              "<span>" + cart[id] + "</span>" +
              "<button type=\"button\" data-inc=\"" + id + "\" aria-label=\"Acrescentar um\">+</button>" +
            "</span>" +
            "<span>" + euro(item.price * cart[id]) + "</span>" +
          "</li>"
        );
      }).join("");
    }
    setWaHrefs();
  }

  function addItem(id) {
    if (!itemIndex[id]) return;
    cart[id] = (cart[id] || 0) + 1;
    renderCart();
  }

  function decItem(id) {
    if (!cart[id]) return;
    cart[id] -= 1;
    if (cart[id] <= 0) delete cart[id];
    renderCart();
  }

  function openCart() {
    var panel = document.getElementById("cart-panel");
    panel.hidden = false;
    document.getElementById("dock-summary").setAttribute("aria-expanded", "true");
  }

  function closeCart() {
    document.getElementById("cart-panel").hidden = true;
    document.getElementById("dock-summary").setAttribute("aria-expanded", "false");
  }

  function bindCart() {
    document.getElementById("menu-root").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-id]");
      if (btn) addItem(btn.getAttribute("data-id"));
    });
    document.getElementById("cart-list").addEventListener("click", function (e) {
      var inc = e.target.closest("[data-inc]");
      var dec = e.target.closest("[data-dec]");
      if (inc) addItem(inc.getAttribute("data-inc"));
      if (dec) decItem(dec.getAttribute("data-dec"));
    });
    document.getElementById("dock-summary").addEventListener("click", function () {
      var panel = document.getElementById("cart-panel");
      if (panel.hidden) openCart(); else closeCart();
    });
    document.getElementById("cart-close").addEventListener("click", closeCart);
  }

  function setProcessStep(n) {
    document.querySelectorAll("#process-steps li, #process-stage .process-slide").forEach(function (el) {
      el.classList.toggle("is-on", Number(el.getAttribute("data-step")) === n);
    });
  }

  function initMotion() {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

    gsap.registerPlugin(ScrollTrigger);

    if (typeof Lenis !== "undefined") {
      var lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
      window.__lenis = lenis;
      function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
      requestAnimationFrame(raf);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    }

    gsap.fromTo("#hero-img", { scale: 1.12 }, {
      scale: 1,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });

    var pinQuery = window.matchMedia("(min-width: 900px)");
    function setupPin() {
      ScrollTrigger.getAll().forEach(function (st) {
        if (st.vars && st.vars.id === "process") st.kill();
      });
      if (!pinQuery.matches) {
        document.querySelectorAll("#process-steps li").forEach(function (li) {
          li.classList.add("is-on");
        });
        return;
      }
      setProcessStep(0);
      ScrollTrigger.create({
        id: "process",
        trigger: "#processo",
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: function (self) {
          var step = Math.min(3, Math.floor(self.progress * 4));
          setProcessStep(step);
        }
      });
    }
    setupPin();
    if (pinQuery.addEventListener) {
      pinQuery.addEventListener("change", function () {
        setupPin();
        ScrollTrigger.refresh();
      });
    }

    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href").slice(1);
        var el = document.getElementById(id);
        if (!el) return;
        e.preventDefault();
        var top = el.getBoundingClientRect().top + window.scrollY - 72;
        if (window.__lenis) window.__lenis.scrollTo(top, { immediate: false });
        else window.scrollTo({ top: top, behavior: "smooth" });
      });
    });
  }

  window.__courela = {
    cart: function () { return cart; },
    add: addItem,
    hours: hoursState,
    message: waMessage
  };

  renderMenu();
  renderHours();
  renderCart();
  bindCart();
  if (document.readyState === "complete") initMotion();
  else window.addEventListener("load", initMotion);
})();
