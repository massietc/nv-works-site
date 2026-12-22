/* NV Works Ai Assistant — local, rule-based service guide.
   No external requests, API keys, tracking or persistent chat history. */
(() => {
  "use strict";
  const name = "NV Works Ai Assistant";
  const euros = n => new Intl.NumberFormat("de-DE").format(n) + " €";
  const links = {
    quote: ["Projekt anfragen", "Request a quote", "quote.html"],
    prices: ["Preise & Konfigurator", "Pricing & configurator", "index.html#preise"],
    services: ["Alle Leistungen", "All services", "index.html#leistungen"],
    contact: ["Kontakt & Anfahrt", "Contact & directions", "kontakt.html"],
    whatsapp: ["WhatsApp öffnen", "Open WhatsApp", "https://wa.me/4917661705436"],
    phone: ["+49 176 61705436", "+49 176 61705436", "tel:+4917661705436"],
    email: ["E-Mail schreiben", "Email NV Works", "mailto:nvworks1@gmail.com"],
    guidance: ["Servicehinweise", "Service guidance", "servicehinweise.html"],
    terms: ["AGB", "Terms", "agb.html"],
    privacy: ["Datenschutz", "Privacy", "datenschutz.html"]
  };
  const topics = {
    stars: {
      pattern: /sternenhimmel|sternhimmel|sternen dach|sterne|sternlicht|starlight|star ?roof|headliner|\bstars?\b|sternen?dach|sternenhimm/,
      de: "Ein individueller Sternenhimmel verwandelt deinen Fahrzeughimmel mit 500–1.200 Lichtpunkten. Die Preise liegen bei 500–1.200 €. Sternschnuppen und individuelle Logos sind optional.",
      en: "A custom starlight headliner adds 500–1,200 light points to your car's interior. Prices range from €500 to €1,200. Shooting stars and custom logos are optional.",
      question: ["Wie viele Sterne wünschst du dir?", "How many stars would you like?"]
    },
    ambient: {
      pattern: /ambient|ambien|innenraumbeleuchtung|led.?licht|led.?leucht|led.?streifen|oem|interior light|mood light/,
      de: "Ambientebeleuchtung bringt individuelle Farben in Armaturenbrett, Türen und Innenraum. Je nach Fahrzeug sind die Steuerung per Smartphone-App oder die OEM-Integration ins Fahrzeugmenü möglich. Der Preis hängt von Modell und Einbau ab.",
      en: "Ambient lighting adds custom colors to the dashboard, doors and interior. Depending on your car, it can use a smartphone app or integrate with the vehicle's OEM menu. Pricing depends on model and installation.",
      question: ["Welches Fahrzeugmodell und Baujahr hast du?", "What's your car's model and year?"]
    },
    detailing: {
      pattern: /aufbereit|detailing|reinig|clean(ing)?|autopflege|innenraumpflege|fahrzeugpflege|innenraum sauber|wäsche|waschen/,
      de: "Die Fahrzeugaufbereitung umfasst Reinigung und Pflege. Die veröffentlichte Preisspanne beträgt 60–120 €, je nach Fahrzeugzustand und gewünschtem Umfang.",
      en: "Vehicle detailing includes cleaning and care. Published prices range from €60 to €120, depending on your vehicle and the scope.",
      question: ["Welches Fahrzeug möchtest du aufbereiten lassen?", "Which vehicle would you like detailed?"]
    },
    polish: {
      pattern: /politur|polier|polish|lack|kratzer|scratch|hologram|paint|swirl/,
      de: "Eine Politur verbessert Glanz und Lackbild. Der Preis hängt von Kratzern, Hologrammen, sonstigen Lackdefekten und dem Aufwand ab. Tiefe Schäden lassen sich nicht immer vollständig entfernen.",
      en: "Polishing improves gloss and paint appearance. Price depends on scratches, swirls, other paint defects and the work involved. Deep damage cannot always be removed completely.",
      question: ["Welche Lackdefekte möchtest du behandeln lassen?", "What paint defects would you like treated?"]
    }
  };
  let lastTopic = null;
  let lastStars = null;
  let english = false;
  const quoteLink = (topic, params = {}) => [
    "Projekt anfragen", "Request a quote",
    "quote.html?service=" + topic + Object.entries(params).map(([k, v]) => "&" + k + "=" + encodeURIComponent(v)).join("")
  ];
  function response(message, actions = []) { return {text: message, links: actions}; }
  function reply(raw) {
    const q = raw.toLowerCase().trim().replace(/[’‘]/g, "'");
    if (/\b(what|how|can you|could|i want|i have|do you|hello|hi|thank you|please|where|when|english|price|cost|quote|shooting stars|headliner|ambient lighting|detailing|polishing|book an|privacy|contact|services|appointment|phone|location|address)\b/.test(q)) english = true;
    if (/\b(was|wie|ich|ihr|euch|hallo|guten|danke|preis|preise|kostet|kosten|angebot|termin|deutsch|stern(e|schnuppen|enhimmel)|aufbereitung|politur|ambientebeleuchtung|datenschutz|kontakt|leistungen|anfahrt|telefon|adresse|anfrage|öffnungszeiten)\b/.test(q)) english = false;
    const T = (de, en) => english ? en : de;
    const found = Object.keys(topics).filter(k => topics[k].pattern.test(q));
    const shootingMention = /stern\s*schnupp|shooting\s*star/.test(q);
    const logoMention = /\blogo[s]?\b/.test(q);
    const price = /preis|kost|budget|teuer|günstig|wieviel|wie viel|price|cost|how much|rates|quote|angebot/.test(q);
    const starNum = q.match(/(?:^|[^\d])((?:1[., ]?[012]00)|[5-9]00)\s*(?:sterne?|stars?|lichtpunkte)\b/) || q.match(/^\s*((?:1[., ]?[012]00)|[5-9]00)\s*[.!?]?\s*$/);
    const shootingNum = q.match(/\b([0-9]+)\s*(?:stern\s*schnupp(?:e|en)?|shooting\s*stars?)\b/);
    const count = starNum ? Number(starNum[1].replace(/[., ]/g, "")) : null;
    if (/\b(wer bist du|was bist du|who are you|are you an ai|bist du eine ki|chatgpt|echte ki|real ai)\b/.test(q)) return response(T("Ich bin der NV Works Ai Assistant, ein automatischer, regelbasierter Service-Assistent. Ich beantworte Fragen anhand der veröffentlichten Informationen. Ich bin nicht mit einem generativen KI-Modell verbunden.", "I'm the NV Works Ai Assistant, an automated, rule-based service guide. I answer from published information and am not connected to a generative AI model."), [links.contact]);
    if (/\b(datenschutz|privacy|daten|data protection|cookies|tracking)\b/.test(q)) return response(T("Dieser Chat läuft lokal im Browser. Nachrichten werden vom Assistenten nicht übermittelt oder dauerhaft gespeichert. Bitte gib keine sensiblen Daten ein.", "This chat runs locally in your browser. The assistant does not transmit or persist your messages. Please avoid entering sensitive information."), [links.privacy, links.contact]);
    if (/stornier|cancel|refund|rückerstatt|warranty|garantie|gewährleist|agb|vertrag|terms|beschwerde|reklam|complaint|zahlungs|payment|anzahlung/.test(q)) return response(T("Die Details hängen von der individuellen Vereinbarung ab. Bitte sieh in den Servicehinweisen und AGB nach oder bespreche deinen konkreten Fall direkt mit NV Works.", "Details depend on your individual agreement. Please review the service guidance and terms, or discuss your specific case directly with NV Works."), [links.guidance, links.terms, links.contact]);
    if (/öffnungszeit|uhrzeit|adresse|anfahrt|standort|wo seid|wo ist|where|location|address|opening hours|hours|kontakt|contact|whatsapp|telefon|phone|call|email|e-mail|mit jemand|human/.test(q) && !found.length) return response(T("Du erreichst NV Works unter +49 176 61705436 oder nvworks1@gmail.com. Besuche und Termine bitte vorab vereinbaren. Den Standort findest du auf der Kontaktseite.", "Reach NV Works at +49 176 61705436 or nvworks1@gmail.com. Please arrange visits and appointments in advance. Directions are on the contact page."), [links.whatsapp, links.contact, links.phone, links.email]);
    if (/termin|book|appointment|reservier|buchen|verfügbar|availability|wann|when|wie lange|dauer|how long|turnaround|zeitaufwand/.test(q)) return response(T("Termine und die benötigte Zeit werden individuell nach Fahrzeug, Leistung und Aufwand abgestimmt. Sende eine unverbindliche Projektanfrage; NV Works bestätigt Termine persönlich.", "Appointments and installation times depend on your vehicle and project. Send a no-obligation inquiry; NV Works confirms appointments personally."), [lastTopic ? quoteLink(lastTopic) : links.quote, links.whatsapp]);
    if (/leistungen|services|angeboten|was macht|was bietet|what do you|what can you|all services|was könnt/.test(q) && !found.length) return response(T("NV Works bietet Sternenhimmel (ab 500 €), Ambientebeleuchtung (Preis auf Anfrage), Fahrzeugaufbereitung (60–120 €) und Politur (Preis auf Anfrage). Was interessiert dich?", "NV Works offers starlight headliners (from €500), ambient lighting (custom quote), detailing (€60–€120), and polishing (custom quote). What are you interested in?"), [links.services, links.prices]);
    if (count !== null && (starNum[0].match(/stern|star|lichtpunkte/) || lastTopic === "stars" || shootingMention)) { lastTopic = "stars"; lastStars = count; }
    if ((shootingMention || logoMention || (count !== null && lastTopic === "stars")) && (found.length === 0 || found.every(k => k === "stars"))) {
      lastTopic = "stars";
      const shots = shootingNum ? Number(shootingNum[1]) : null;
      if (shots !== null && (shots < 0 || shots > 4)) return response(T("Der veröffentlichte Konfigurator bietet 0–4 Sternschnuppen. Weitere Sonderwünsche bitte direkt anfragen.", "The published configurator offers 0–4 shooting stars. Please request a custom quote for anything beyond that."), [links.prices, quoteLink("stars")]);
      if (lastStars && (count !== null || shots !== null)) {
        const extra = shots === null ? 0 : [0,100,180,240,320][shots];
        const detail = shots === null ? T(" (ohne Extras)", " (excluding extras)") : T(" inkl. " + shots + " Sternschnuppe(n)", " including " + shots + " shooting star(s)");
        return response(T(lastStars + " Sterne" + detail + ": geschätzt " + euros(lastStars + extra) + ". Individuelle Logos sind nicht enthalten. Das endgültige Angebot wird persönlich abgestimmt.", lastStars + " stars" + detail + ": estimated " + euros(lastStars + extra) + ". Custom logos are not included. The final quote is confirmed personally."), [quoteLink("stars", {stars:lastStars, shooting:shots || 0, ...(logoMention ? {logo:1} : {})}), links.prices]);
      }
      if (shots !== null) return response(T(shots + " Sternschnuppe(n) kosten " + euros([0,100,180,240,320][shots]) + " zusätzlich zum Sternenhimmel. Wie viele Sterne möchtest du?", shots + " shooting star(s) cost " + euros([0,100,180,240,320][shots]) + " on top of the headliner. How many stars would you like?"), [links.prices]);
      if (shootingMention) return response(T("Die Extras kosten: 1 Sternschnuppe 100 €, 2 = 180 €, 3 = 240 €, 4 = 320 €. Die Preise verstehen sich zusätzlich zum Sternenhimmel.", "Optional shooting stars cost: 1 = €100, 2 = €180, 3 = €240, 4 = €320, in addition to the base headliner."), [links.prices, quoteLink("stars")]);
      return response(T("Individuelle Logos im Sternenhimmel sind auf Anfrage möglich. Der Preis wird individuell abgestimmt.", "Custom logos in the starlight headliner are available on request. Pricing is agreed individually."), [quoteLink("stars"), links.prices]);
    }
    if (found.length > 1) { lastTopic = null; lastStars = null; return response(found.map(k => topics[k][english ? "en" : "de"]).join("\n\n"), [links.services, links.quote]); }
    if (found.length === 1) { if (found[0] !== "stars") lastStars = null; lastTopic = found[0]; }
    if (found.length === 1 || (price && lastTopic)) {
      const key = lastTopic; const topic = topics[key];
      const message = topic[english ? "en" : "de"] + " " + topic.question[english ? 1 : 0];
      return response(message, [quoteLink(key), ...(key === "stars" ? [links.prices] : [])]);
    }
    if (/^(angebot anfragen|projekt anfragen|get a quote|request a quote|quote|angebot)[.!?\s]*$/.test(q)) return response(T("Gerne! Teile uns im Projektformular dein Fahrzeug und deine Wünsche mit. NV Works erstellt dein individuelles unverbindliches Angebot.", "Of course! Use the project form to tell us about your vehicle and preferences. NV Works will prepare your personalized quote."), [lastTopic ? quoteLink(lastTopic) : links.quote, links.whatsapp]);
    if (price) return response(T("Sternenhimmel: 500–1.200 €. Aufbereitung: 60–120 €. Ambientebeleuchtung und Politur: Preis auf Anfrage. Alle Angaben sind unverbindlich; das endgültige Angebot wird individuell erstellt.", "Starlight headliners: €500–€1,200. Detailing: €60–€120. Ambient lighting and polishing: custom quotes. All figures are estimates; NV Works confirms your final quote personally."), [links.prices, links.quote]);
    if (/^(hallo|hey|hi|hello|guten (tag|morgen|abend)|moin|servus|english|deutsch)[!.\s]*$/.test(q)) return response(T("Hallo! Ich helfe dir gerne bei Fragen zu Leistungen, Preisen, Fahrzeugen und Projektanfragen. Was möchtest du wissen?", "Hello! I can help with services, prices, vehicles and project inquiries. What would you like to know?"), [links.services]);
    if (/^(danke|vielen dank|thanks|thank you|okay|ok|super|perfekt|great)[!.\s]*$/.test(q)) return response(T("Sehr gerne! Wenn du noch Fragen hast, bin ich hier. Für ein individuelles Angebot kannst du dein Projekt direkt anfragen.", "You're welcome! If you have more questions, I'm here. You can request a personalized quote below."), [lastTopic ? quoteLink(lastTopic) : links.quote]);
    if (/anfrag|interess|möchte|request|quote|interested|start|yes|^ja\b/.test(q)) return response(T("Super! Über das Projektformular kannst du dein Fahrzeug und deine Wünsche angeben. Die Anfrage ist unverbindlich und keine Buchung.", "Great! Use the project form to share your vehicle details and preferences. The inquiry is free of obligation and is not a booking."), [lastTopic ? quoteLink(lastTopic) : links.quote, links.whatsapp]);
    if (/fahrzeug|auto|bmw|mercedes|audi|volkswagen|\bvw\b|porsche|tesla|opel|ford|toyota|skoda|seat|renault|car|vehicle|model|baujahr|kompatib|compatib/.test(q)) return response(T("Ob dein Fahrzeug für den gewünschten Einbau geeignet ist, muss NV Works individuell prüfen. Gib Marke, Modell, Baujahr und deine Wünsche im Projektformular an.", "NV Works needs to check your vehicle's compatibility individually. Include make, model, year and your wishes in the quote form."), [lastTopic ? quoteLink(lastTopic) : links.quote, links.whatsapp]);
    return response(T("Dazu habe ich keine bestätigte Information. Ich kann dir bei Sternenhimmel, Ambientebeleuchtung, Aufbereitung, Politur, Preisen und Kontakt helfen. Für eine persönliche Antwort erreichst du unser Team direkt.", "I don't have confirmed information about that. I can help with starlight headliners, ambient lighting, detailing, polishing, prices and contact. For a personal answer, please contact our team."), [links.contact, links.whatsapp, links.quote]);
  }

  function init() {
    if (document.getElementById("nv-works-assistant")) return;
    const host = document.createElement("div");
    host.id = "nv-works-assistant";
    host.style.setProperty("position", "fixed", "important");
    const shadow = host.attachShadow({mode:"open"});
    document.body.append(host);
    shadow.innerHTML = '<style>' +
      ':host{all:initial;position:fixed!important;right:max(18px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));z-index:2900;color:#faf8fd;font:14px/1.5 Inter,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color-scheme:dark}' +
      '*,*::before,*::after{box-sizing:border-box}button,input{font:inherit;color:inherit}button{cursor:pointer}button:focus-visible,a:focus-visible,input:focus-visible{outline:3px solid #d4b2ff;outline-offset:3px}[hidden]{display:none!important}' +
      '.launcher{margin-left:auto;display:flex;align-items:center;gap:10px;padding:8px 15px 8px 8px;min-height:56px;border:1px solid #c49aff99;border-radius:999px;background:linear-gradient(120deg,#8f31e9,#6028bc);box-shadow:0 10px 34px #922ef26b;color:#fff;font-weight:750;transition:transform .2s}.launcher:hover{transform:translateY(-2px)}.avatar{width:38px;height:38px;border-radius:50%;object-fit:cover;border:1px solid #b079f5;flex:none}.large{width:47px;height:47px}' +
      '.panel{display:flex;flex-direction:column;width:min(396px,calc(100vw - 36px));height:min(580px,calc(100vh - 100px));height:min(580px,calc(100dvh - 100px));overflow:hidden;margin-bottom:12px;border:1px solid #aa6cff60;border-radius:22px;background:#100c19;box-shadow:0 24px 70px #000a,0 0 35px #9a46ff20;animation:enter .2s ease-out}@keyframes enter{from{transform:translateY(10px);opacity:0}to{transform:none;opacity:1}}' +
      '.top{display:flex;align-items:center;gap:12px;padding:16px;background:linear-gradient(125deg,#281440,#120d1d);border-bottom:1px solid #b17aff30}.top-title{min-width:0;flex:1}.top strong{display:block;font-size:16px;font-weight:780;line-height:1.25}.top small{display:block;color:#d1b9ee;font-size:11px;margin-top:4px}.close{width:34px;height:34px;flex:none;border:1px solid #c9a7ff38;background:#ffffff0a;border-radius:10px;font-size:24px;line-height:1}.close:hover{background:#ffffff18}' +
      '.messages{display:flex;flex:1;min-height:0;flex-direction:column;gap:12px;padding:16px;overflow:auto;overscroll-behavior:contain;scrollbar-color:#7550a5 #100c19}.bubble{max-width:93%;padding:11px 13px;font-size:13.5px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere;flex:none}.bot{align-self:flex-start;background:#21172f;border:1px solid #9872c52f;border-radius:5px 15px 15px 15px;color:#faf8fd}.user{align-self:flex-end;background:#7231cb;border:1px solid #b68df970;border-radius:15px 5px 15px 15px;color:white}.links{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;white-space:normal}.links a{color:#e0c8ff;background:#a450ff12;border:1px solid #a450ff55;padding:6px 9px;border-radius:8px;text-decoration:none;font-size:12px;font-weight:650}.links a:hover{background:#a450ff29}' +
      '.suggestions{display:flex;flex-wrap:wrap;gap:7px}.suggestions button{background:#170f24;border:1px solid #8950c777;border-radius:999px;color:#dfc5ff;padding:7px 11px;font-size:12px;font-weight:650}.suggestions button:hover{background:#382052}' +
      '.composer{display:flex;align-items:center;gap:8px;padding:12px 13px 7px;border-top:1px solid #9f71d331;background:#15101f}.composer input{min-width:0;flex:1;width:100%;padding:11px 12px;background:#090711;border:1px solid #c79bf637;border-radius:11px;font-size:16px;color:#fff;outline-offset:1px}.composer input::placeholder{color:#a99cb9}.send{width:44px;height:44px;flex:none;border-radius:11px;border:1px solid #b879fc;background:linear-gradient(140deg,#a450ff,#7130db);font-size:21px}.send:disabled{opacity:.45;cursor:default}.foot{padding:4px 14px 11px;background:#15101f;color:#b7adca;font-size:10.5px;line-height:1.4;text-align:center}.foot a{color:#d4b2ff;text-decoration:underline}' +
      '@media(max-width:480px){:host{right:max(10px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom))}.panel{width:min(396px,calc(100vw - 20px));height:min(565px,calc(100vh - 84px));height:min(565px,calc(100dvh - 84px));margin-bottom:8px;border-radius:18px}.launcher{min-height:52px;padding:6px 12px 6px 6px;font-size:12px}.avatar{width:36px;height:36px}.large{width:44px;height:44px}.messages{padding:12px}.top{padding:12px}}' +
      '@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}' +
      '</style>' +
      '<section class="panel" id="nv-chat-panel" role="dialog" aria-label="NV Works Ai Assistant" hidden>' +
      '<div class="top"><img class="avatar large" src="assets/nv-logo.jpg" alt=""><div class="top-title"><strong>NV Works Ai Assistant</strong><small>Automatischer Service-Chat · Regelbasiert</small></div><button class="close" type="button" aria-label="Chat schließen">×</button></div>' +
      '<div class="messages" role="log" aria-live="polite" aria-label="Chatverlauf"></div>' +
      '<form class="composer"><input placeholder="Stell mir eine Frage …" aria-label="Deine Nachricht" maxlength="500" autocomplete="off"><button class="send" type="submit" aria-label="Nachricht senden" disabled>➤</button></form>' +
      '<div class="foot">Keine sensiblen Daten eingeben. Chat bleibt im Browser.<br><a href="kontakt.html">Persönlicher Kontakt</a> · <a href="datenschutz.html">Datenschutz</a></div></section>' +
      '<button class="launcher" type="button" aria-controls="nv-chat-panel" aria-expanded="false"><img class="avatar" src="assets/nv-logo.jpg" alt=""><span>NV Works Ai Assistant</span></button>';
    const $ = s => shadow.querySelector(s);
    const panel = $(".panel"), launcher = $(".launcher"), messages = $(".messages"), input = $(".composer input"), send = $(".send");
    function append(message, kind, actions = []) {
      const bubble = document.createElement("div");
      bubble.className = "bubble " + kind; bubble.textContent = message;
      if (actions.length) {
        const row = document.createElement("div"); row.className = "links";
        for (const action of actions) {
          const a = document.createElement("a"); a.href = action[2]; a.textContent = action[english ? 1 : 0];
          if (a.href.startsWith("https://wa.me/")) {a.target = "_blank"; a.rel = "noopener noreferrer";}
          row.append(a);
        }
        bubble.append(row);
      }
      messages.append(bubble); messages.scrollTop = messages.scrollHeight;
    }
    append("Hallo! Ich bin der NV Works Ai Assistant. Frag mich nach Sternenhimmel, Ambientebeleuchtung, Fahrzeugaufbereitung, Politur oder Preisen. Wie kann ich dir helfen?", "bot");
    const suggestions = document.createElement("div"); suggestions.className = "suggestions";
    for (const question of ["Sternenhimmel Preise", "Ambientebeleuchtung", "Aufbereitung & Politur", "Termin anfragen"]) {
      const b = document.createElement("button"); b.type = "button"; b.textContent = question;
      b.addEventListener("click", () => submit(question)); suggestions.append(b);
    }
    messages.append(suggestions);
    function submit(value) {
      const text = value.trim().slice(0,500); if (!text) return;
      suggestions.remove(); append(text,"user"); input.value = ""; send.disabled = true;
      const result = reply(text); append(result.text, "bot", result.links);
      if (matchMedia("(pointer:fine)").matches) input.focus({preventScroll:true});
    }
    function toggle(open) {
      panel.hidden = !open; launcher.setAttribute("aria-expanded", String(open));
      if (open) {
        messages.scrollTop=messages.scrollHeight;
        if (matchMedia("(pointer:fine)").matches) input.focus({preventScroll:true}); else $(".close").focus({preventScroll:true});
      } else launcher.focus({preventScroll:true});
    }
    launcher.addEventListener("click", () => toggle(panel.hidden));
    $(".close").addEventListener("click", () => toggle(false));
    input.addEventListener("input", () => {send.disabled = !input.value.trim();});
    $(".composer").addEventListener("submit", e => {e.preventDefault(); submit(input.value);});
    shadow.addEventListener("keydown", e => {if (e.key === "Escape" && !panel.hidden) {e.preventDefault(); toggle(false);}});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, {once:true});
  else init();
})();