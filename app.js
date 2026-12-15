(() => {
  "use strict";

  const CFG = window.APP_CONFIG || { name: "Amie" };
  const $ = (id) => document.getElementById(id);

  /* ------------------------------------------------------------------ */
  /* Langues et textes                                                   */
  /* ------------------------------------------------------------------ */

  const LANGS = [
    { code: "fr-FR", name: "Français", en: "French" },
    { code: "en-US", name: "English", en: "English" },
    { code: "es-ES", name: "Español", en: "Spanish" },
    { code: "pt-BR", name: "Português", en: "Portuguese" },
    { code: "it-IT", name: "Italiano", en: "Italian" },
    { code: "de-DE", name: "Deutsch", en: "German" },
    { code: "ht-HT", name: "Kreyòl ayisyen", en: "Haitian Creole" },
    { code: "ar-SA", name: "العربية", en: "Arabic" },
    { code: "zh-CN", name: "中文", en: "Chinese (Mandarin)" },
    { code: "ja-JP", name: "日本語", en: "Japanese" },
    { code: "ko-KR", name: "한국어", en: "Korean" },
    { code: "ru-RU", name: "Русский", en: "Russian" },
    { code: "hi-IN", name: "हिन्दी", en: "Hindi" },
    { code: "tr-TR", name: "Türkçe", en: "Turkish" },
    { code: "nl-NL", name: "Nederlands", en: "Dutch" },
    { code: "pl-PL", name: "Polski", en: "Polish" },
    { code: "sw-KE", name: "Kiswahili", en: "Swahili" },
    { code: "vi-VN", name: "Tiếng Việt", en: "Vietnamese" },
    { code: "th-TH", name: "ไทย", en: "Thai" },
    { code: "id-ID", name: "Bahasa Indonesia", en: "Indonesian" },
    { code: "el-GR", name: "Ελληνικά", en: "Greek" },
  ];
  const langByCode = (code) => LANGS.find((l) => l.code === code) || LANGS[0];

  // Si l'appareil n'a pas de voix pour une langue, on essaie une langue proche.
  const VOICE_FALLBACK = { ht: "fr-FR" };

  const uiLang = (navigator.language || "fr").toLowerCase().startsWith("fr") ? "fr" : "en";

  const TEXT = {
    fr: {
      welcomeTitle: "Salut, moi c'est {app}",
      welcomeText:
        "Je suis ton amie : je t'aide au quotidien, en voyage, pour apprendre, cuisiner, écrire, ou juste discuter. Dis-moi deux ou trois choses sur toi.",
      name: "Ton prénom",
      native: "Ta langue",
      target: "Langue à parler ou apprendre",
      level: "Ton niveau dans cette langue",
      go: "C'est parti",
      settings: "Réglages",
      continuous: "Conversation continue (je t'écoute après chaque réponse)",
      speed: "Vitesse de ma voix",
      code: "Code d'accès",
      forget: "Effacer ma mémoire",
      forgetSure: "Appuie encore pour confirmer",
      save: "Enregistrer",
      learn: "Apprendre",
      travel: "Voyage",
      accountDown: "Compte indisponible pour le moment",
      install: "📲 Installer l'app AmieGuide",
      installTitle: "Installer AmieGuide",
      installIos: "Sur iPhone et iPad : ouvre amieguide.com dans Safari, touche le bouton Partager (le carré avec une flèche vers le haut), puis « Sur l'écran d'accueil ».",
      installAndroid: "Sur Android : touche les 3 points ⋮ en haut à droite de Chrome, puis « Installer l'application » (ou « Ajouter à l'écran d'accueil »).",
      installOther: "Ouvre amieguide.com dans Chrome (Android) ou Safari (iPhone), puis ajoute-la à l'écran d'accueil depuis le menu du navigateur.",
      authTitle: "Crée ton compte",
      authText: "Pour garder tes questions gratuites et ton abonnement, il me faut ton email.",
      authLogin: "Connexion",
      authLoginText: "Content de te revoir. Connecte-toi pour continuer.",
      authReset: "Nouveau mot de passe",
      authResetText: "Choisis ton nouveau mot de passe.",
      email: "Ton email",
      password: "Mot de passe (8 caractères minimum)",
      createAccount: "Créer mon compte",
      signIn: "Me connecter",
      saveNew: "Enregistrer",
      haveAccount: "J'ai déjà un compte",
      noAccount: "Je n'ai pas de compte",
      forgot: "Mot de passe oublié",
      authBad: "Email ou mot de passe incorrect.",
      authExists: "Cet email a déjà un compte. Connecte-toi.",
      authWeak: "Mot de passe trop faible : 8 caractères minimum.",
      authNet: "Petit souci de connexion. Réessaie.",
      checkEmail: "Compte créé. Ouvre l'email que je viens de t'envoyer pour confirmer, puis connecte-toi.",
      resetSent: "Si ce compte existe, un email vient de partir.",
      resetDone: "Mot de passe changé. Tu es connecté.",
      logout: "Me déconnecter",
      adminLink: "Administration",
      quotaOne: "🎁 {n} question gratuite restante",
      quotaMany: "🎁 {n} questions gratuites restantes",
      quotaNone: "⭐ Questions gratuites terminées : choisis un abonnement",
      quotaSub: "⭐ Abonnement actif",
      plansTitle: "Abonner",
      plansText: "Parle à Amie sans limite, tous les jours. Tu peux arrêter quand tu veux.",
      perMonth: "/mois",
      manage: "Gérer mon abonnement",
      close: "Fermer",
      noPlans: "Les abonnements arrivent bientôt.",
      activePlan: "Ton abonnement est actif : {plan}.",
      limitHit: "Tes questions gratuites sont terminées. Choisis un abonnement pour continuer.",
      paidOk: "Merci ! Ton abonnement est actif.",
      payFail: "Le paiement n'a pas pu démarrer. Réessaie.",
      modesTitle: "De quoi as-tu besoin ?",
      locOff: "📍 Activer ma position",
      locOn: "📍 Position activée",
      locFail: "Je n'ai pas pu avoir ta position. Autorise-la dans les réglages du navigateur, ou dis-moi où tu es.",
      route: "🧭 Ouvrir l'itinéraire dans Maps",
      modes: {
        talk: ["💬", "Discuter", "Juste parler, comme entre amis"],
        guide: ["🗺", "Guide touristique", "Toutes les villes et tous les pays du monde"],
        help: ["🛠", "Aide au quotidien", "Questions, conseils, démarches, idées"],
        cook: ["🍳", "Cuisine", "Recettes, courses, repas du jour"],
        well: ["💜", "Écoute et bien-être", "Je t'écoute quand ça ne va pas fort"],
        write: ["✍️", "Écrire", "Messages, emails, CV, textes à relire"],
        study: ["📚", "Études et devoirs", "Expliquer, réviser, s'entraîner"],
        learn: ["🎓", "Apprendre une langue", "Conversation et corrections douces"],
        travel: ["🧳", "Voyage et traduction", "Je traduis pour toi en direct"],
        subscribe: ["⭐", "Abonner", "Abonnement mensuel, questions illimitées"],
      },
      other: "L'autre personne parle",
      placeholder: "Ou écris-moi ici…",
      idle: "Touche le cercle pour me parler",
      idleTravel: "Touche le cercle pour dire ta phrase",
      listening: "Je t'écoute…",
      listeningOther: "J'écoute l'autre personne…",
      thinking: "Je réfléchis…",
      replay: "Réécouter",
      micDenied: "Je n'ai pas accès au micro. Autorise-le dans les réglages du navigateur, ou écris-moi.",
      micUnsupported: "Ce navigateur ne gère pas le micro. Utilise Chrome, ou écris-moi.",
      netError: "Petit souci de connexion. Réessaie dans un instant.",
      rate: "Doucement, je reprends mon souffle. Réessaie dans quelques minutes.",
      needCode: "Il faut le code d'accès (dans les réglages).",
      notConfigured: "Le service n'est pas encore configuré.",
      noVoice: "Pas de voix {lang} sur cet appareil : je t'écris la réponse.",
      standby: "Je suis là quand tu veux.",
      levels: { A1: "Débutant (A1)", A2: "Élémentaire (A2)", B1: "Intermédiaire (B1)", B2: "Avancé (B2)", C1: "Courant (C1)" },
      hiddenFirst:
        "(First time we meet. Greet me warmly in one or two sentences, introduce yourself briefly, and ask me one simple question to get to know me.)",
    },
    en: {
      welcomeTitle: "Hi, I'm {app}",
      welcomeText:
        "I'm your friend: I help with everyday life, travel, languages, cooking, writing, or just a chat. Tell me a little about you.",
      name: "Your first name",
      native: "Your language",
      target: "Language to speak or learn",
      level: "Your level in that language",
      go: "Let's go",
      settings: "Settings",
      continuous: "Continuous conversation (I listen after each answer)",
      speed: "Voice speed",
      code: "Access code",
      forget: "Erase my memory",
      forgetSure: "Tap again to confirm",
      save: "Save",
      learn: "Learn",
      travel: "Travel",
      accountDown: "Account unavailable right now",
      install: "📲 Install the AmieGuide app",
      installTitle: "Install AmieGuide",
      installIos: "On iPhone and iPad: open amieguide.com in Safari, tap the Share button (the square with an arrow pointing up), then \"Add to Home Screen\".",
      installAndroid: "On Android: tap the 3 dots ⋮ at the top right of Chrome, then \"Install app\" (or \"Add to Home screen\").",
      installOther: "Open amieguide.com in Chrome (Android) or Safari (iPhone), then add it to your home screen from the browser menu.",
      authTitle: "Create your account",
      authText: "To keep your free questions and your subscription, I need your email.",
      authLogin: "Sign in",
      authLoginText: "Good to see you again. Sign in to continue.",
      authReset: "New password",
      authResetText: "Choose your new password.",
      email: "Your email",
      password: "Password (8 characters minimum)",
      createAccount: "Create my account",
      signIn: "Sign in",
      saveNew: "Save",
      haveAccount: "I already have an account",
      noAccount: "I don't have an account",
      forgot: "Forgot password",
      authBad: "Wrong email or password.",
      authExists: "This email already has an account. Sign in.",
      authWeak: "Password too weak: 8 characters minimum.",
      authNet: "Connection problem. Try again.",
      checkEmail: "Account created. Open the email I just sent to confirm, then sign in.",
      resetSent: "If this account exists, an email is on its way.",
      resetDone: "Password changed. You are signed in.",
      logout: "Sign out",
      adminLink: "Administration",
      quotaOne: "🎁 {n} free question left",
      quotaMany: "🎁 {n} free questions left",
      quotaNone: "⭐ Free questions used up: choose a plan",
      quotaSub: "⭐ Subscription active",
      plansTitle: "Subscribe",
      plansText: "Talk to Amie without limits, every day. Cancel anytime.",
      perMonth: "/month",
      manage: "Manage my subscription",
      close: "Close",
      noPlans: "Plans are coming soon.",
      activePlan: "Your subscription is active: {plan}.",
      limitHit: "Your free questions are used up. Choose a plan to continue.",
      paidOk: "Thank you! Your subscription is active.",
      payFail: "Payment could not start. Try again.",
      modesTitle: "What do you need?",
      locOff: "📍 Share my location",
      locOn: "📍 Location on",
      locFail: "I could not get your location. Allow it in the browser settings, or tell me where you are.",
      route: "🧭 Open route in Maps",
      modes: {
        talk: ["💬", "Chat", "Just talk, like friends"],
        guide: ["🗺", "Tour guide", "Any city, any country in the world"],
        help: ["🛠", "Everyday help", "Questions, advice, paperwork, ideas"],
        cook: ["🍳", "Cooking", "Recipes, groceries, what to eat"],
        well: ["💜", "Support", "I listen when things are hard"],
        write: ["✍️", "Writing", "Messages, emails, CV, proofreading"],
        study: ["📚", "Study and homework", "Explain, revise, practise"],
        learn: ["🎓", "Learn a language", "Conversation and gentle corrections"],
        travel: ["🧳", "Travel and translate", "I translate live for you"],
        subscribe: ["⭐", "Subscribe", "Monthly plan, unlimited questions"],
      },
      other: "The other person speaks",
      placeholder: "Or type here…",
      idle: "Tap the circle to talk to me",
      idleTravel: "Tap the circle to say your sentence",
      listening: "I'm listening…",
      listeningOther: "Listening to the other person…",
      thinking: "Thinking…",
      replay: "Listen again",
      micDenied: "I can't access the microphone. Allow it in your browser settings, or type to me.",
      micUnsupported: "This browser doesn't support the microphone. Use Chrome, or type to me.",
      netError: "Connection hiccup. Try again in a moment.",
      rate: "Easy, I'm catching my breath. Try again in a few minutes.",
      needCode: "An access code is needed (in settings).",
      notConfigured: "The service isn't configured yet.",
      noVoice: "No {lang} voice on this device: I'll write the answer.",
      standby: "I'm here whenever you want.",
      levels: { A1: "Beginner (A1)", A2: "Elementary (A2)", B1: "Intermediate (B1)", B2: "Advanced (B2)", C1: "Fluent (C1)" },
      hiddenFirst:
        "(First time we meet. Greet me warmly in one or two sentences, introduce yourself briefly, and ask me one simple question to get to know me.)",
    },
  };
  const t = (key, vars) => {
    let s = TEXT[uiLang][key] ?? key;
    if (vars) for (const k of Object.keys(vars)) s = s.replace("{" + k + "}", vars[k]);
    return s.replace("{app}", CFG.name);
  };

  /* ------------------------------------------------------------------ */
  /* Stockage local                                                      */
  /* ------------------------------------------------------------------ */

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        /* stockage indisponible : on continue sans */
      }
    },
  };

  let profile = store.get("amie.profile", null);
  let settings = Object.assign({ continuous: true, speed: 0.95, code: "" }, store.get("amie.settings", {}));
  let history = store.get("amie.history", []);
  let memory = store.get("amie.memory", []);
  let logItems = store.get("amie.log", []);

  const save = () => {
    store.set("amie.profile", profile);
    store.set("amie.settings", settings);
    store.set("amie.history", history.slice(-30));
    store.set("amie.memory", memory.slice(-30));
    store.set("amie.log", logItems.slice(-40));
  };

  /* ------------------------------------------------------------------ */
  /* Interface                                                           */
  /* ------------------------------------------------------------------ */

  const app = $("app");
  let state = "idle";
  let who = "me";
  let pos = null; // position GPS (seulement si la personne l'active)
  let micOnTarget = false; // en mode « apprendre », on parle dans la langue cible ?

  function setState(next, whoNow) {
    state = next;
    who = whoNow || "me";
    app.dataset.state = next;
    app.dataset.who = who;
    const msg =
      next === "listening"
        ? who === "other"
          ? t("listeningOther")
          : t("listening")
        : next === "thinking"
          ? t("thinking")
          : next === "idle"
            ? profile && profile.mode === "travel"
              ? t("idleTravel")
              : t("idle")
            : "";
    $("status").textContent = msg;
    if (next !== "listening") $("live").textContent = "";
    $("orb").setAttribute("aria-label", msg || "…");
  }

  let toastTimer = 0;
  function toast(message) {
    const el = $("toast");
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.hidden = true), 4500);
  }

  function addMsg(cls, text, extra) {
    logItems.push(Object.assign({ cls, text }, extra || {}));
    renderMsg(logItems[logItems.length - 1]);
    save();
  }

  function renderMsg(item) {
    const el = document.createElement("div");
    el.className = "msg " + item.cls;
    const body = document.createElement("div");
    body.textContent = item.text;
    el.appendChild(body);
    if (item.sub) {
      const sub = document.createElement("div");
      sub.className = "sub";
      sub.textContent = item.sub;
      el.appendChild(sub);
    }
    if (item.note) {
      const note = document.createElement("div");
      note.className = "note";
      note.textContent = item.note;
      el.appendChild(note);
    }
    if (item.map && item.map.to) {
      const a = document.createElement("a");
      a.className = "replay route";
      a.target = "_blank";
      a.rel = "noopener";
      const q = new URLSearchParams({ api: "1", destination: item.map.to, travelmode: item.map.mode || "walking" });
      if (item.map.from) q.set("origin", item.map.from);
      a.href = "https://www.google.com/maps/dir/?" + q.toString();
      a.textContent = t("route");
      el.appendChild(a);
    }
    if (item.cls === "her" && "speechSynthesis" in window) {
      const again = document.createElement("button");
      again.type = "button";
      again.className = "replay";
      again.textContent = t("replay");
      again.addEventListener("click", () => {
        cancelAll();
        setState("speaking");
        speak(item.text, item.lang || "en-US").then(() => state === "speaking" && setState("idle"));
      });
      el.appendChild(again);
    }
    const log = $("log");
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
  }

  function renderAll() {
    $("log").textContent = "";
    logItems.forEach(renderMsg);
  }

  function refreshChrome() {
    $("appName").textContent = CFG.name;
    document.title = CFG.name;
    const cur = TEXT[uiLang].modes[(profile && profile.mode) || "talk"] || TEXT[uiLang].modes.talk;
    $("modeBtn").textContent = cur[0] + " " + cur[1];
    const other = $("otherBtn");
    other.textContent = "🗣 " + t("other");
    other.hidden = !(profile && profile.mode === "travel");
    $("typeInput").placeholder = t("placeholder");
    const micBtn = $("micLangBtn");
    micBtn.hidden = !(profile && profile.mode === "learn");
    const loc = $("locBtn");
    loc.hidden = !(profile && ["guide", "help", "travel"].includes(profile.mode)) || !navigator.geolocation;
    loc.textContent = pos ? t("locOn") : t("locOff");
    if (profile) micBtn.textContent = "🎙 " + langByCode(micOnTarget ? profile.target : profile.native).name;
    if (state === "idle") setState("idle");
  }

  function fillLangSelect(select, value) {
    select.textContent = "";
    for (const l of LANGS) {
      const opt = document.createElement("option");
      opt.value = l.code;
      opt.textContent = l.name;
      select.appendChild(opt);
    }
    select.value = value;
  }

  function fillLevelSelect(select, value) {
    select.textContent = "";
    for (const key of Object.keys(TEXT[uiLang].levels)) {
      const opt = document.createElement("option");
      opt.value = key;
      opt.textContent = TEXT[uiLang].levels[key];
      select.appendChild(opt);
    }
    select.value = value;
  }

  /* ------------------------------------------------------------------ */
  /* Voix : parler                                                       */
  /* ------------------------------------------------------------------ */

  const hasTTS = "speechSynthesis" in window;
  let voices = [];
  let currentSpeech = null;
  const warnedNoVoice = new Set();

  function loadVoices() {
    if (hasTTS) voices = speechSynthesis.getVoices();
  }
  if (hasTTS) {
    loadVoices();
    speechSynthesis.addEventListener("voiceschanged", loadVoices);
  }

  const norm = (code) => String(code || "").toLowerCase().replace("_", "-");

  function pickVoice(lang) {
    const base = norm(lang).slice(0, 2);
    const candidates = voices.filter((v) => norm(v.lang).startsWith(base));
    if (!candidates.length) return null;
    const score = (v) =>
      (norm(v.lang) === norm(lang) ? 5 : 0) +
      (/natural|neural|online|google|premium|enhanced|siri/i.test(v.name) ? 3 : 0) +
      (v.localService ? 0 : 1);
    return candidates.sort((a, b) => score(b) - score(a))[0];
  }

  function normLang(code) {
    const c = norm(code);
    if (!c) return langByCode(profile.target).code;
    const exact = LANGS.find((l) => norm(l.code) === c);
    if (exact) return exact.code;
    const base = LANGS.find((l) => norm(l.code).startsWith(c.slice(0, 2)));
    return base ? base.code : c;
  }

  function splitSentences(text) {
    const parts = String(text)
      .replace(/\s+/g, " ")
      .match(/[^.!?。！？]+[.!?。！？]*/g);
    return (parts || [text]).map((s) => s.trim()).filter(Boolean);
  }

  function speak(text, lang) {
    return new Promise((resolve) => {
      if (!hasTTS) return resolve(false);
      speechSynthesis.cancel();

      let voice = pickVoice(lang);
      let useLang = lang;
      if (!voice) {
        const fallback = VOICE_FALLBACK[norm(lang).slice(0, 2)];
        if (fallback) {
          voice = pickVoice(fallback);
          if (voice) useLang = fallback;
        }
      }
      if (!voice && voices.length && !warnedNoVoice.has(lang)) {
        warnedNoVoice.add(lang);
        toast(t("noVoice", { lang: langByCode(lang).name }));
      }

      const parts = splitSentences(text);
      let i = 0;
      let stopped = false;
      currentSpeech = {
        cancel() {
          stopped = true;
          speechSynthesis.cancel();
          currentSpeech = null;
          resolve(false);
        },
      };
      const next = () => {
        if (stopped) return;
        if (i >= parts.length) {
          currentSpeech = null;
          resolve(true);
          return;
        }
        const u = new SpeechSynthesisUtterance(parts[i++]);
        u.lang = useLang;
        if (voice) u.voice = voice;
        u.rate = settings.speed;
        u.pitch = 1.05;
        u.onend = next;
        u.onerror = () => {
          if (stopped) return;
          currentSpeech = null;
          resolve(false);
        };
        speechSynthesis.speak(u);
      };
      next();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Voix : écouter                                                      */
  /* ------------------------------------------------------------------ */

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let currentRec = null;

  function listen(lang) {
    return new Promise((resolve) => {
      if (!SR) return resolve({ error: "unsupported" });
      const rec = new SR();
      rec.lang = lang;
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;
      let finalText = "";
      let done = false;
      const finish = (result) => {
        if (done) return;
        done = true;
        if (currentRec === rec) currentRec = null;
        resolve(result);
      };
      rec.onresult = (e) => {
        let interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const piece = e.results[i][0].transcript;
          if (e.results[i].isFinal) finalText += piece;
          else interim += piece;
        }
        $("live").textContent = (finalText + interim).trim();
      };
      rec.onerror = (e) => finish({ error: e.error || "error" });
      rec.onend = () => finish({ text: finalText.trim() });
      currentRec = rec;
      try {
        rec.start();
      } catch {
        finish({ error: "start" });
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Cerveau : appel au serveur                                          */
  /* ------------------------------------------------------------------ */

  async function callApi() {
    const native = langByCode(profile.native);
    const target = langByCode(profile.target);
    const body = {
      profile: {
        name: profile.name,
        nativeLabel: native.en,
        targetLabel: target.en,
        level: profile.level,
        mode: profile.mode,
        memory,
        position: pos,
      },
      messages: history.slice(-14),
    };
    const headers = { "content-type": "application/json" };
    if (settings.code) headers["x-access-code"] = settings.code;
    const res = await authedFetch("/api/chat", { method: "POST", headers, body: JSON.stringify(body) });
    if (!res.ok) {
      const err = new Error("api");
      err.status = res.status;
      throw err;
    }
    const data = await res.json();
    if (data.quota && me && typeof data.quota.free_used === "number") {
      me.free_used = data.quota.free_used;
      updateQuota();
    }
    return data;
  }

  function apiError(err) {
    if (err.status === 402) {
      if (me) me.free_used = me.free_limit;
      updateQuota();
      toast(t("limitHit"));
      openPlans();
    } else if (err.status === 401 && cfg.auth) {
      session = null;
      store.set("amie.session", null);
      openAuth("login");
    } else if (err.status === 401) {
      $("codeRow").hidden = false;
      toast(t("needCode"));
    } else if (err.status === 429) toast(t("rate"));
    else if (err.status === 500) toast(t("notConfigured"));
    else toast(t("netError"));
  }

  /* ------------------------------------------------------------------ */
  /* Installer l'app (Android et iPhone)                                 */
  /* ------------------------------------------------------------------ */

  let installEvent = null;
  const standalone = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  function refreshInstall() {
    const show = !standalone() && !store.get("amie.installed", false);
    $("installBtn").hidden = !show;
    $("installBtn").textContent = t("install");
    $("sInstall").hidden = !show;
    $("sInstall").textContent = t("install");
  }

  async function doInstall() {
    if (installEvent) {
      installEvent.prompt();
      try {
        await installEvent.userChoice;
      } catch {
        /* ignoré */
      }
      installEvent = null;
      return;
    }
    $("iTitle").textContent = t("installTitle");
    $("iText").textContent = isIOS() ? t("installIos") : /android/i.test(navigator.userAgent) ? t("installAndroid") : t("installOther");
    $("iClose").textContent = t("close");
    if ($("settings").open) $("settings").close();
    $("install").showModal();
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    installEvent = e;
    refreshInstall();
  });
  window.addEventListener("appinstalled", () => {
    store.set("amie.installed", true);
    refreshInstall();
  });
  $("installBtn").addEventListener("click", doInstall);
  $("sInstall").addEventListener("click", doInstall);
  $("iClose").addEventListener("click", () => $("install").close());

  /* ------------------------------------------------------------------ */
  /* Compte, questions gratuites, abonnement                             */
  /* ------------------------------------------------------------------ */

  let cfg = { auth: false };
  let session = store.get("amie.session", null);
  let me = null;
  let authMode = "login";
  let recoveryToken = null;

  async function gotrue(path, body, method, bearer) {
    const headers = { apikey: cfg.anonKey, "content-type": "application/json" };
    if (bearer) headers.Authorization = "Bearer " + bearer;
    const r = await fetch(cfg.supabaseUrl + "/auth/v1" + path, { method: method || "POST", headers, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      const e = new Error(d.msg || d.error_description || d.message || "auth");
      e.status = r.status;
      throw e;
    }
    return d;
  }

  function setSession(d) {
    if (d && d.access_token) {
      session = { access_token: d.access_token, refresh_token: d.refresh_token, expires_at: Date.now() + (d.expires_in || 3600) * 1000 };
      store.set("amie.session", session);
      return true;
    }
    return false;
  }

  async function getToken() {
    if (!session) return null;
    if (Date.now() > session.expires_at - 60000) {
      try {
        setSession(await gotrue("/token?grant_type=refresh_token", { refresh_token: session.refresh_token }));
      } catch (e) {
        if (e.status && e.status < 500) {
          session = null;
          store.set("amie.session", null);
        }
      }
    }
    return session ? session.access_token : null;
  }

  async function authedFetch(url, opts) {
    opts = opts || {};
    const headers = Object.assign({}, opts.headers || {});
    const tk = await getToken();
    if (tk) headers.Authorization = "Bearer " + tk;
    return fetch(url, Object.assign({}, opts, { headers }));
  }

  function updateQuota() {
    const el = $("quota");
    if (!cfg.auth || !me) {
      el.hidden = true;
      return;
    }
    let text;
    if (me.subscribed) text = t("quotaSub");
    else {
      const left = Math.max(0, me.free_limit - me.free_used);
      text = left === 0 ? t("quotaNone") : t(left === 1 ? "quotaOne" : "quotaMany", { n: left });
    }
    el.textContent = text;
    el.hidden = false;
  }

  async function loadMe() {
    try {
      const r = await authedFetch("/api/me");
      if (r.status === 401) return false;
      if (r.ok) {
        me = await r.json();
        updateQuota();
      } else {
        const d = await r.json().catch(() => ({}));
        // Les clients ne voient jamais d'erreur technique ; elle s'affiche seulement avec ?debug=1.
        const el = $("quota");
        if (new URLSearchParams(location.search).get("debug") === "1") {
          el.textContent = "debug " + (d.status || r.status) + (d.hint ? " : " + d.hint : "");
          el.style.whiteSpace = "normal";
          el.hidden = false;
        } else el.hidden = true;
      }
    } catch {
      /* hors ligne : on garde l'état précédent */
    }
    return true;
  }

  function openAuth(mode) {
    authMode = mode || "login";
    const signup = authMode === "signup";
    const reset = authMode === "reset";
    $("aTitle").textContent = reset ? t("authReset") : signup ? t("authTitle") : t("authLogin");
    $("aText").textContent = reset ? t("authResetText") : signup ? t("authText") : t("authLoginText");
    $("aEmailL").textContent = t("email");
    $("aPassL").textContent = t("password");
    $("aEmailL").hidden = reset;
    $("aEmail").hidden = reset;
    $("aGo").textContent = reset ? t("saveNew") : signup ? t("createAccount") : t("signIn");
    $("aSwitch").textContent = signup ? t("haveAccount") : t("noAccount");
    $("aSwitch").hidden = reset;
    $("aForgot").textContent = t("forgot");
    $("aForgot").hidden = reset || signup;
    $("aEmail").required = !reset;
    $("aPass").autocomplete = signup || reset ? "new-password" : "current-password";
    $("aErr").hidden = true;
    if (!$("auth").open) $("auth").showModal();
  }

  function authMsg(text, ok) {
    const el = $("aErr");
    el.textContent = text;
    el.hidden = false;
    el.className = ok ? "ok" : "err";
  }

  async function afterLogin() {
    if ($("auth").open) $("auth").close();
    $("aPass").value = "";
    await loadMe();
    if (!profile) openWelcome();
  }

function wireEye(btnId, inputId) {
    var b = $(btnId), i = $(inputId);
    if (!b || !i) return;
    b.addEventListener("click", function () {
      var show = i.type === "password";
      i.type = show ? "text" : "password";
      b.setAttribute("aria-pressed", show ? "true" : "false");
      b.setAttribute("aria-label", show ? "Masquer le mot de passe" : "Afficher le mot de passe");
      b.querySelector(".slash").style.display = show ? "" : "none";
    });
  }
  wireEye("aEye", "aPass");
  $("auth").addEventListener("cancel", (e) => e.preventDefault()); // la connexion est obligatoire
  $("aSwitch").addEventListener("click", () => openAuth(authMode === "signup" ? "login" : "signup"));
  $("aForgot").addEventListener("click", async () => {
    const email = $("aEmail").value.trim();
    if (!email) return $("aEmail").focus();
    try {
      await gotrue("/recover", { email });
      authMsg(t("resetSent"), true);
    } catch {
      authMsg(t("authNet"));
    }
  });
  $("authForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = $("aEmail").value.trim();
    const password = $("aPass").value;
    $("aGo").disabled = true;
    try {
      if (authMode === "reset") {
        await gotrue("/user", { password }, "PUT", recoveryToken);
        recoveryToken = null;
        authMsg(t("resetDone"), true);
        const d = await gotrue("/token?grant_type=refresh_token", { refresh_token: session && session.refresh_token });
        setSession(d);
        await afterLogin();
      } else if (authMode === "signup") {
        const d = await gotrue("/signup", { email, password });
        if (setSession(d)) await afterLogin();
        else authMsg(t("checkEmail"), true);
      } else {
        const d = await gotrue("/token?grant_type=password", { email, password });
        setSession(d);
        await afterLogin();
      }
    } catch (err) {
      const m = String(err.message || "").toLowerCase();
      if (m.includes("already")) authMsg(t("authExists"));
      else if (m.includes("password") && (m.includes("least") || m.includes("weak") || m.includes("short"))) authMsg(t("authWeak"));
      else if (err.status && err.status < 500) authMsg(t("authBad"));
      else authMsg(t("authNet"));
    } finally {
      $("aGo").disabled = false;
    }
  });

  async function openPlans() {
    $("pTitle").textContent = t("plansTitle");
    $("pText").textContent = t("plansText");
    $("pClose").textContent = t("close");
    $("pManage").textContent = t("manage");
    const list = $("planList");
    list.textContent = "";
    $("pManage").hidden = !(me && me.subscription);
    if (me && me.subscribed) {
      const p = document.createElement("p");
      p.className = "muted";
      p.textContent = t("activePlan", { plan: (me.subscription && me.subscription.plan_name) || "" });
      list.appendChild(p);
    }
    if (!$("plans").open) $("plans").showModal();
    let plans = [];
    try {
      const r = await fetch("/api/plans");
      plans = (await r.json()).plans || [];
    } catch {
      /* liste vide ci-dessous */
    }
    if (!plans.length) {
      const p = document.createElement("p");
      p.className = "muted";
      p.textContent = t("noPlans");
      list.appendChild(p);
      return;
    }
    for (const plan of plans) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "mode-opt";
      let price;
      try {
        price = new Intl.NumberFormat(uiLang, { style: "currency", currency: plan.currency.toUpperCase() }).format(plan.price_cents / 100);
      } catch {
        price = (plan.price_cents / 100).toFixed(2) + " " + plan.currency.toUpperCase();
      }
      b.innerHTML = '<span class="mi">⭐</span><span><b></b><small></small></span>';
      b.querySelector("b").textContent = plan.name + " · " + price + t("perMonth");
      b.querySelector("small").textContent = plan.description || "";
      b.addEventListener("click", async () => {
        b.disabled = true;
        try {
          const r = await authedFetch("/api/checkout", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ plan_id: plan.id }),
          });
          const d = await r.json();
          if (!r.ok || !d.url) throw new Error("checkout");
          window.location.href = d.url;
        } catch {
          b.disabled = false;
          toast(t("payFail"));
        }
      });
      list.appendChild(b);
    }
  }

  $("pClose").addEventListener("click", () => $("plans").close());
  $("quota").addEventListener("click", () => cfg.auth && openPlans());
  $("pManage").addEventListener("click", async () => {
    try {
      const r = await authedFetch("/api/portal", { method: "POST" });
      const d = await r.json();
      if (d.url) window.location.href = d.url;
      else toast(t("payFail"));
    } catch {
      toast(t("payFail"));
    }
  });

  /* ------------------------------------------------------------------ */
  /* Conversation                                                        */
  /* ------------------------------------------------------------------ */

  let turnSeq = 0;
  let quietCount = 0;

  function cancelAll() {
    turnSeq++;
    if (currentSpeech) currentSpeech.cancel();
    if (hasTTS) speechSynthesis.cancel();
    if (currentRec) {
      try {
        currentRec.abort();
      } catch {
        /* déjà arrêté */
      }
      currentRec = null;
    }
  }

  function addMemory(fact) {
    const clean = String(fact).trim();
    if (!clean) return;
    if (memory.some((m) => m.toLowerCase() === clean.toLowerCase())) return;
    memory.push(clean);
    memory = memory.slice(-30);
  }

  async function turn(text, speaker, hidden) {
    const id = ++turnSeq;
    const travel = profile.mode === "travel";
    if (!hidden) addMsg(speaker === "other" ? "other" : "me", text);
    history.push({ role: "user", content: travel && !hidden ? `(${speaker}) ${text}` : text });
    save();
    setState("thinking");

    let res;
    try {
      res = await callApi();
    } catch (err) {
      history.pop();
      save();
      if (id === turnSeq) setState("idle");
      apiError(err);
      return;
    }
    if (id !== turnSeq) return;

    history.push({
      role: "assistant",
      content: JSON.stringify({ say: res.say, speak_lang: res.speak_lang, show: res.show }),
    });
    if (res.remember) addMemory(res.remember);

    const lang = normLang(res.speak_lang);
    addMsg("her", res.say, { sub: res.show || "", note: res.note || "", lang, map: res.map || null });

    setState("speaking");
    await speak(res.say, lang);
    if (id !== turnSeq) return;

    setState("idle");
    if (settings.continuous && profile.mode !== "travel" && SR) startListening("me");
  }

  async function startListening(speaker) {
    cancelAll();
    const id = turnSeq;
    if (!SR) {
      toast(t("micUnsupported"));
      return;
    }
    const native = profile.native;
    const target = profile.target;
    let lang;
    if (profile.mode === "travel") lang = speaker === "other" ? target : native;
    else if (profile.mode === "learn") lang = micOnTarget ? target : native;
    else lang = native;

    setState("listening", speaker);
    const result = await listen(lang);
    if (id !== turnSeq) return;

    if (result.error) {
      setState("idle");
      if (result.error === "not-allowed" || result.error === "service-not-allowed") toast(t("micDenied"));
      else if (result.error === "unsupported") toast(t("micUnsupported"));
      else if (result.error === "network") toast(t("netError"));
      else if (result.error === "no-speech") {
        quietCount++;
        if (quietCount >= 2) toast(t("standby"));
      }
      return;
    }
    if (!result.text) {
      setState("idle");
      quietCount++;
      if (quietCount >= 2) toast(t("standby"));
      else if (settings.continuous && profile.mode !== "travel") startListening(speaker);
      return;
    }
    quietCount = 0;
    turn(result.text, speaker);
  }

  function onOrb() {
    if (!profile) return;
    quietCount = 0;
    if (state === "speaking") {
      cancelAll();
      startListening("me");
    } else if (state === "listening") {
      // L'utilisateur a fini de parler : on termine proprement l'écoute en cours.
      if (currentRec) {
        try {
          currentRec.stop();
        } catch {
          cancelAll();
          setState("idle");
        }
      } else setState("idle");
    } else if (state === "thinking") {
      cancelAll();
      setState("idle");
    } else {
      startListening("me");
    }
  }

  /* ------------------------------------------------------------------ */
  /* Écrans : bienvenue et réglages                                      */
  /* ------------------------------------------------------------------ */

  function defaultNative() {
    const base = (navigator.language || "fr").toLowerCase().slice(0, 2);
    const found = LANGS.find((l) => l.code.toLowerCase().startsWith(base));
    return found ? found.code : "fr-FR";
  }

  function openWelcome() {
    $("wTitle").textContent = t("welcomeTitle");
    $("wText").textContent = t("welcomeText");
    $("wName").textContent = t("name");
    $("wNative").textContent = t("native");
    $("wTarget").textContent = t("target");
    $("wLevel").textContent = t("level");
    $("wGo").textContent = t("go");
    const native = defaultNative();
    fillLangSelect($("fNative"), native);
    fillLangSelect($("fTarget"), native === "en-US" ? "es-ES" : "en-US");
    fillLevelSelect($("fLevel"), "A2");
    $("welcome").showModal();
  }

  $("welcomeForm").addEventListener("submit", () => {
    profile = {
      name: $("fName").value.trim() || "friend",
      native: $("fNative").value,
      target: $("fTarget").value,
      level: $("fLevel").value,
      mode: "talk",
    };
    micOnTarget = ["B1", "B2", "C1"].includes(profile.level);
    save();
    refreshChrome();
    setState("idle");
    // Premier contact : elle se présente (le tap sur « C'est parti » autorise le son).
    turn(t("hiddenFirst"), "me", true);
  });

  function openSettings() {
    $("sTitle").textContent = t("settings");
    $("sName").textContent = t("name");
    $("sNative").textContent = t("native");
    $("sTarget").textContent = t("target");
    $("sLevel").textContent = t("level");
    $("sContinuous").textContent = t("continuous");
    $("sSpeed").textContent = t("speed");
    $("sCode").textContent = t("code");
    $("sForget").textContent = t("forget");
    $("sSave").textContent = t("save");
    refreshInstall();
    $("sLogout").textContent = t("logout");
    $("sLogout").hidden = !cfg.auth;
    $("adminLink").textContent = t("adminLink");
    $("adminLink").hidden = !(me && me.is_admin);
    $("gName").value = profile.name;
    fillLangSelect($("gNative"), profile.native);
    fillLangSelect($("gTarget"), profile.target);
    fillLevelSelect($("gLevel"), profile.level);
    $("gContinuous").checked = settings.continuous;
    $("gSpeed").value = settings.speed;
    $("gCode").value = settings.code;
    $("settings").showModal();
  }

  $("settingsForm").addEventListener("submit", () => {
    profile.name = $("gName").value.trim() || profile.name;
    profile.native = $("gNative").value;
    profile.target = $("gTarget").value;
    profile.level = $("gLevel").value;
    settings.continuous = $("gContinuous").checked;
    settings.speed = Number($("gSpeed").value) || 0.95;
    settings.code = $("gCode").value.trim();
    save();
    refreshChrome();
  });

  let forgetArmed = false;
  $("sLogout").addEventListener("click", async () => {
    try {
      const tk = await getToken();
      if (tk) await gotrue("/logout", {}, "POST", tk);
    } catch {
      /* on se déconnecte quand même ici */
    }
    session = null;
    me = null;
    store.set("amie.session", null);
    $("settings").close();
    updateQuota();
    openAuth("login");
  });
  $("sForget").addEventListener("click", () => {
    if (!forgetArmed) {
      forgetArmed = true;
      $("sForget").textContent = t("forgetSure");
      setTimeout(() => {
        forgetArmed = false;
        $("sForget").textContent = t("forget");
      }, 4000);
      return;
    }
    history = [];
    memory = [];
    logItems = [];
    save();
    renderAll();
    forgetArmed = false;
    $("sForget").textContent = t("forget");
    $("settings").close();
  });

  /* ------------------------------------------------------------------ */
  /* Branchements                                                        */
  /* ------------------------------------------------------------------ */

  $("orb").addEventListener("click", onOrb);
  $("settingsBtn").addEventListener("click", () => profile && openSettings());
  $("modeBtn").addEventListener("click", () => {
    if (!profile) return;
    $("mTitle").textContent = t("modesTitle");
    const list = $("modeList");
    list.textContent = "";
    for (const id of Object.keys(TEXT[uiLang].modes)) {
      if (id === "subscribe" && !cfg.auth) continue;
      const [icon, name, desc] = TEXT[uiLang].modes[id];
      const b = document.createElement("button");
      b.type = "button";
      b.className = "mode-opt" + (profile.mode === id ? " on" : "");
      b.innerHTML = '<span class="mi"></span><span><b></b><small></small></span>';
      b.querySelector(".mi").textContent = icon;
      b.querySelector("b").textContent = name;
      b.querySelector("small").textContent = desc;
      b.addEventListener("click", () => {
        $("modes").close();
        if (id === "subscribe") return openPlans();
        if (profile.mode === id) return;
        cancelAll();
        profile.mode = id;
        save();
        refreshChrome();
        setState("idle");
      });
      list.appendChild(b);
    }
    $("modes").showModal();
  });
$("micLangBtn").addEventListener("click", () => {
    if (!profile) return;
    micOnTarget = !micOnTarget;
    refreshChrome();
  });
  $("otherBtn").addEventListener("click", () => {
    if (!profile) return;
    quietCount = 0;
    startListening("other");
  });
  $("typeForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("typeInput");
    const text = input.value.trim();
    if (!text || !profile) return;
    input.value = "";
    cancelAll();
    turn(text, "me");
  });

  // Le son d'un onglet qui passe en arrière-plan doit s'arrêter.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAll();
      if (state !== "idle") setState("idle");
    }
  });

  /* ------------------------------------------------------------------ */
  /* Démarrage                                                           */
  /* ------------------------------------------------------------------ */

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
  }

  if (profile) micOnTarget = ["B1", "B2", "C1"].includes(profile.level);
  refreshInstall();
  refreshChrome();
  renderAll();
  setState("idle");

  async function boot() {
    try {
      cfg = await (await fetch("/api/config")).json();
    } catch {
      cfg = { auth: false };
    }
    if (!cfg.auth) {
      if (!profile) openWelcome();
      return;
    }
    // Lien « mot de passe oublié » : le jeton arrive dans l'adresse.
    const hash = new URLSearchParams(location.hash.replace(/^#/, ""));
    if (hash.get("type") === "recovery" && hash.get("access_token")) {
      recoveryToken = hash.get("access_token");
      setSession({ access_token: recoveryToken, refresh_token: hash.get("refresh_token"), expires_in: Number(hash.get("expires_in")) || 3600 });
      history.replaceState(null, "", location.pathname);
      return openAuth("reset");
    }
    // Lien de confirmation d'email : il connecte directement la personne.
    if (hash.get("access_token") && hash.get("type") !== "recovery") {
      setSession({ access_token: hash.get("access_token"), refresh_token: hash.get("refresh_token"), expires_in: Number(hash.get("expires_in")) || 3600 });
      history.replaceState(null, "", location.pathname);
    }
    if (!(await getToken())) return openAuth(profile ? "login" : "signup");
    if (!(await loadMe())) return openAuth("login");
    if (new URLSearchParams(location.search).get("paid") === "1") {
      toast(t("paidOk"));
      history.replaceState(null, "", location.pathname);
      setTimeout(loadMe, 4000); // le temps que Stripe prévienne le serveur
    }
    if (!profile) openWelcome();
  }
  boot();
})();
