(function () {
        "use strict";
        var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        /* ---------- Ticker: duplicate for a seamless loop ---------- */
        var track = document.getElementById("tickerTrack");
        if (track && !reduced) track.innerHTML += track.innerHTML;

        /* ---------- Mobile menu ---------- */
        var burger = document.getElementById("burger");
        var nav = document.getElementById("mainNav");
        burger.addEventListener("click", function () {
          var open = nav.classList.toggle("open");
          burger.setAttribute("aria-expanded", open ? "true" : "false");
        });
        nav.addEventListener("click", function (e) {
          if (e.target.closest("a")) {
            nav.classList.remove("open");
            burger.setAttribute("aria-expanded", "false");
          }
        });

        /* ---------- Header shadow on scroll ---------- */
        var header = document.getElementById("siteHeader");
        function onScroll() { header.classList.toggle("scrolled", window.scrollY > 12); }
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();

        /* ---------- Countdown to 6 May 2027, 08:30 ---------- */
        var target = new Date(2027, 4, 6, 8, 30, 0).getTime();
        var el = {
          d: document.getElementById("cdDays"), h: document.getElementById("cdHours"),
          m: document.getElementById("cdMins"), s: document.getElementById("cdSecs")
        };
        function pad(n) { return (n < 10 ? "0" : "") + n; }
        function tick() {
          var diff = Math.max(0, target - Date.now());
          el.d.textContent = Math.floor(diff / 86400000);
          el.h.textContent = pad(Math.floor(diff / 3600000) % 24);
          el.m.textContent = pad(Math.floor(diff / 60000) % 60);
          el.s.textContent = pad(Math.floor(diff / 1000) % 60);
        }
        if (el.d && el.h && el.m && el.s) { tick(); setInterval(tick, 1000); }

        /* ---------- Scroll reveal + active nav ---------- */
        var revealEls = document.querySelectorAll(".reveal");
        if ("IntersectionObserver" in window && !reduced) {
          var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                entry.target.classList.add("in");
                io.unobserve(entry.target);
              }
            });
          }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
          revealEls.forEach(function (elm) { io.observe(elm); });

          var here = (location.pathname.split("/").pop() || "index.html");
          nav.querySelectorAll("a").forEach(function (a) {
            var href = a.getAttribute("href") || "";
            var page = href.split("#")[0] || "index.html";
            if (page === here) a.classList.add("active");
          });
        } else {
          revealEls.forEach(function (elm) { elm.classList.add("in"); });
        }

        /* ---------- Venue map: interactive where supported, stored map image otherwise ----------
           The previous Google Maps iframe rendered blank inside the page frame, so the
           map now ships with the page: a baked-in map image is always visible, and the
           interactive map replaces it only when it can actually run. */
        (function initVenueMap() {
          var frame = document.getElementById("mapFrame");
          var el = document.getElementById("venueMap");
          if (!frame || !el || !window.MapHelpers || !window.HatchMaps) return;
          var supported = false;
          try { supported = window.HatchMaps.isMetaMapSupported().supported; } catch (e) { supported = false; }
          if (!supported) return; /* keep the stored map image */
          frame.classList.add("live");
          var places = [{
            label: "EST Kénitra",
            venue: "École Supérieure de Technologie de Kénitra",
            address: "Campus universitaire, Ibn Tofail University",
            locality: "Kénitra",
            country: "Morocco",
            lat: 34.24607723,
            lng: -6.58482846
          }];
          try {
            var map = window.MapHelpers.mountMap(el, {
              places: places,
              baseStyle: "light",
              marker: function () { return '<div class="pin">1</div>'; }
            }, function () { frame.classList.remove("live"); });
            if (!map) frame.classList.remove("live");
          } catch (e) {
            frame.classList.remove("live");
          }
        })();

        /* ---------- Conference pages modal ---------- */
        var SERVICES = {
          submission: {
            tag: "Call for Papers",
            title: "Paper Submission",
            body: "The call for papers opens on 11 January 2027. Authors submit full papers only. The submission platform, formatting requirements, publication fees (if any), copyright terms and review procedures will be communicated by the Organizing Committee.",
            items: [
              "Original research papers within the eight topics of interest",
              "Documented peer review by the scientific committee and external reviewers",
              "Full paper submission deadline: 22 February 2027",
              "Notification: 22 March 2027 — camera-ready: 5 April 2027"
            ]
          },
          keynotes: {
            tag: "Programme",
            title: "Keynote Speakers",
            body: "The programme includes two keynote sessions with invited national and international experts, together with the panel discussion “Women, AI and leadership in IT”.",
            items: [
              "Keynote session I — 09:30 to 10:30",
              "Panel discussion — 14:00 to 15:00",
              "Keynote session II / invited talk — 16:15 to 16:45",
              "Speaker names: to be announced"
            ]
          },
          registration: {
            tag: "Participation",
            title: "Registration",
            body: "Early Bird registration fees are now published (deadline 9 April 2027); regular registration closes on 26 April 2027, with regular fees to be announced. Around 135 participants are expected on 6–7 May 2027 at EST Kénitra.",
            items: [
              "58 faculty members and researchers expected",
              "52 PhD candidates expected",
              "Early Bird fees: from 1500 MAD / 150 $ (Moroccan students)"
            ]
          },
          publication: {
            tag: "Proceedings",
            title: "Publication",
            body: "The conference aims to provide a high-quality publication opportunity for accepted contributions. Publication in the Springer CCIS proceedings series is envisaged, subject to publisher acceptance; the final publication route will be selected only after direct confirmation from the publisher.",
            items: [
              "Accepted and presented papers in peer-reviewed proceedings",
              "Springer CCIS: subject to publisher acceptance — to be confirmed",
              "Publication conditions and fees: to be announced"
            ]
          }
        };
        var backdrop = document.getElementById("modalBackdrop");
        var modalTag = document.getElementById("modalTag");
        var modalTitle = document.getElementById("modalTitle");
        var modalBody = document.getElementById("modalBody");
        var modalList = document.getElementById("modalList");
        var lastFocus = null;
        function openService(key) {
          var c = SERVICES[key];
          if (!c) return;
          modalTag.textContent = c.tag;
          modalTitle.textContent = c.title;
          modalBody.textContent = c.body;
          modalList.innerHTML = "";
          c.items.forEach(function (item) {
            var li = document.createElement("li");
            li.textContent = item;
            modalList.appendChild(li);
          });
          lastFocus = document.activeElement;
          backdrop.classList.add("open");
          document.getElementById("modalClose").focus();
        }
        function closeModal() {
          backdrop.classList.remove("open");
          if (lastFocus && lastFocus.focus) lastFocus.focus();
        }
        document.querySelectorAll("[data-service]").forEach(function (elm) {
          elm.addEventListener("click", function (e) {
            e.preventDefault();
            openService(elm.getAttribute("data-service"));
            nav.classList.remove("open");
            burger.setAttribute("aria-expanded", "false");
          });
        });
        document.getElementById("modalClose").addEventListener("click", closeModal);
        document.getElementById("modalDates").addEventListener("click", closeModal);
        backdrop.addEventListener("click", function (e) { if (e.target === backdrop) closeModal(); });
        document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });
      })();
