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
      remTitle: "Mes rappels",
      remInfo: "Amie t'envoie une notification à l'heure choisie : travail, médicaments, rendez-vous. Dis-lui simplement « rappelle-moi… », ou ajoute un rappel ici.",
      remPushOff: "🔔 Activer les alertes sur cet appareil",
      remPushOn: "🔔 Alertes activées sur cet appareil",
      remNone: "Aucun rappel pour l'instant.",
      remAlarm: "⏰ Ajouter une vraie alarme (Horloge)",
      remAlarmOpt: "⏰ Sonner aussi comme un réveil (Horloge du téléphone)",
      remAlarmSet: "⏰ Réveil réglé à ",
      remAlarmFail: "Je n'ai pas pu régler l'Horloge du téléphone.",
      remStop: "Arrêter",
      remRinging: "Rappel",
      remTest: "Envoyer une notification test",
      remTestOk: "Notification envoyée. Regarde ton téléphone.",
      remTestFail: "Échec de la notification : ",
      remTestNone: "Aucun appareil enregistré. Touche d'abord « Activer les alertes ».",
      remText: "Message du rappel",
      remTime: "Heure",
      remRepeat: "Répéter",
      remDate: "Date",
      remAdd: "Ajouter le rappel",
      remDelete: "Supprimer",
      remSaved: "✓ Rappel enregistré",
      remConfirm: "⏰ Confirmer le rappel",
      remLimit: "Tu as atteint la limite de rappels. Supprime-en un ou abonne-toi pour en avoir plus.",
      remPast: "Cette heure est déjà passée.",
      remFail: "Le rappel n'a pas pu être enregistré. Réessaie.",
      remNoPush: "Les alertes ne sont pas disponibles ici. Sur iPhone, installe d'abord l'app sur l'écran d'accueil (Partager, puis « Sur l'écran d'accueil »), puis rouvre-la depuis l'icône.",
      remDenied: "Les alertes sont bloquées. Autorise les notifications pour AmieGuide dans les réglages du navigateur.",
      repOnce: "une fois",
      repDaily: "tous les jours",
      repWeekdays: "du lundi au vendredi",
      repWeekly: "chaque semaine",
      remFrom: "Rappel : ",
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
      goHome: "← Accueil",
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
      payPaypal: "Payer avec PayPal",
      payCard: "Payer avec Stripe",
      intros: {
        talk: "Salut ! De quoi as-tu envie de parler ? Ta journée, une idée, ce que tu veux.",
        guide: "Guide touristique. Dis-moi quelle ville ou quel pays, combien de jours, et ce qui t'intéresse.",
        help: "Aide au quotidien. Pose-moi ta question : démarches, conseils, technologie, achats, une décision à prendre.",
        cook: "Cuisine. Dis-moi ce que tu as dans le frigo, ou ce que tu as envie de manger.",
        well: "Je suis là. Dis-moi comment tu te sens, je t'écoute sans te presser.",
        write: "Écrire. Dis-moi ce que tu veux : un message, un email, un CV. Je m'occupe du texte.",
        study: "Études et devoirs. Dis-moi la matière et le sujet, et on le travaille ensemble.",
        learn: "Apprendre une langue. On discute et je te corrige doucement. Dis-moi bonjour pour commencer !",
        travel: "Voyage et traduction. Dis ta phrase, je la traduis en direct. Pour l'autre personne, touche « L'autre personne parle ».",
      },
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
        reminders: ["⏰", "Mes rappels", "Alertes : travail, médicaments, rendez-vous"],
        subscribe: ["⭐", "Abonner", "Abonnement mensuel, questions illimitées"],
      },
      other: "L'autre personne parle",
      placeholder: "Ou écris-moi ici…",
      idle: "Touche le cercle pour me parler",
      idleTravel: "Touche le cercle pour dire ta phrase",
      talkHint: "Pour parler ou pratiquer une autre langue, choisis « Apprendre une langue » en haut.",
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
      micNoHear: "Je n'ai rien entendu. Touche 🎙 pour changer la langue du micro, ou écris-moi.",
      micSwitched: "Je n'ai rien compris : j'écoute maintenant en {lang}. Répète-moi ça.",
      micLangFallback: "Cette langue n'est pas reconnue par le micro de ton téléphone. J'écoute en ta langue ; tu peux aussi écrire.",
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
      remTitle: "My reminders",
      remInfo: "Amie sends you a notification at the time you choose: work, medication, appointments. Just say \"remind me...\", or add a reminder here.",
      remPushOff: "🔔 Turn on alerts on this device",
      remPushOn: "🔔 Alerts are on for this device",
      remNone: "No reminders yet.",
      remAlarm: "⏰ Add a real alarm (Clock app)",
      remAlarmOpt: "⏰ Also ring like an alarm clock (phone Clock app)",
      remAlarmSet: "⏰ Alarm set for ",
      remAlarmFail: "I could not set the phone Clock.",
      remStop: "Stop",
      remRinging: "Reminder",
      remTest: "Send a test notification",
      remTestOk: "Notification sent. Check your phone.",
      remTestFail: "Notification failed: ",
      remTestNone: "No device registered. Tap \"Turn on alerts\" first.",
      remText: "Reminder message",
      remTime: "Time",
      remRepeat: "Repeat",
      remDate: "Date",
      remAdd: "Add reminder",
      remDelete: "Delete",
      remSaved: "✓ Reminder saved",
      remConfirm: "⏰ Confirm reminder",
      remLimit: "You reached the reminder limit. Delete one or subscribe to get more.",
      remPast: "That time has already passed.",
      remFail: "The reminder could not be saved. Try again.",
      remNoPush: "Alerts are not available here. On iPhone, first install the app on your home screen (Share, then \"Add to Home Screen\"), then reopen it from the icon.",
      remDenied: "Alerts are blocked. Allow notifications for AmieGuide in your browser settings.",
      repOnce: "once",
      repDaily: "every day",
      repWeekdays: "Monday to Friday",
      repWeekly: "every week",
      remFrom: "Reminder: ",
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
      goHome: "← Home",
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
      payPaypal: "Pay with PayPal",
      payCard: "Pay with Stripe",
      intros: {
        talk: "Hey! What do you feel like talking about? Your day, an idea, anything.",
        guide: "Tour guide. Tell me which city or country, how many days, and what you enjoy.",
        help: "Everyday help. Ask me anything: paperwork, advice, tech, shopping, a decision to make.",
        cook: "Cooking. Tell me what you have in the fridge, or what you feel like eating.",
        well: "I'm here. Tell me how you feel, I'll listen without rushing you.",
        write: "Writing. Tell me what you need: a message, an email, a CV. I'll take care of the text.",
        study: "Study and homework. Tell me the subject and the topic, and we'll work on it together.",
        learn: "Language practice. We chat and I gently correct you. Say hello to start!",
        travel: "Travel and translation. Say your sentence and I translate it live. For the other person, tap \"The other person speaks\".",
      },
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
        reminders: ["⏰", "My reminders", "Alerts: work, medication, appointments"],
        subscribe: ["⭐", "Subscribe", "Monthly plan, unlimited questions"],
      },
      other: "The other person speaks",
      placeholder: "Or type here…",
      idle: "Tap the circle to talk to me",
      idleTravel: "Tap the circle to say your sentence",
      talkHint: "To speak or practise another language, choose \"Learn a language\" at the top.",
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
      micNoHear: "I heard nothing. Tap 🎙 to change the mic language, or type to me.",
      micSwitched: "I couldn't make that out: now listening in {lang}. Say it again.",
      micLangFallback: "Your phone's microphone can't recognise that language. I'll listen in your own language; you can also type.",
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
              : profile && profile.mode === "talk"
                ? t("idle") + " " + t("talkHint")
                : t("idle")
            : "";
    $("status").textContent = msg;
    if (next !== "listening") $("live").textContent = "";
    $("orb").setAttribute("aria-label", msg || "…");
  }

  let toastTimer = 0;
  function toast(message, ms) {
    const el = $("toast");
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.hidden = true), ms || 4500);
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
    if (item.reminder && cfg.auth) {
      const rb = document.createElement("button");
      rb.type = "button";
      rb.className = "replay route";
      rb.textContent = t("remConfirm") + " (" + item.reminder.time + ", " + repLabel(item.reminder.repeat) + ")";
      rb.addEventListener("click", async () => {
        rb.disabled = true;
        const ok = await saveReminder(item.reminder);
        if (ok) {
          item.savedReminder = item.reminder;
          item.reminder = null;
          item.reminderSaved = true;
          save();
          const wrap = document.createElement("div");
          wrap.appendChild(savedTag());
          
          rb.replaceWith(wrap);
        } else rb.disabled = false;
      });
      el.appendChild(rb);
    } else if (item.reminderSaved) el.appendChild(savedTag());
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
    if (item.cls === "her" && ("speechSynthesis" in window || (window.AmieNative && window.AmieNative.ttsSpeak))) {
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

  // App Android native « AmieGuide » : le micro, la voix et l'Horloge passent par le pont natif (window.AmieNative).
  const NATIVE = typeof window.AmieNative === "object" && window.AmieNative ? window.AmieNative : null;
  const nativeTTS = !!(NATIVE && NATIVE.ttsSpeak);
  const hasWebTTS = "speechSynthesis" in window;
  const hasTTS = nativeTTS || hasWebTTS;
  let voices = [];
  let currentSpeech = null;
  const warnedNoVoice = new Set();

  function loadVoices() {
    if (hasWebTTS) voices = speechSynthesis.getVoices();
  }
  if (hasWebTTS && !nativeTTS) {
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

  // Voix du téléphone (app Android) : chaque phrase est lue par le moteur de synthèse du système.
  const ttsCallbacks = {};
  let ttsSeq = 0;
  window.__amieTts = (type, id) => {
    const cb = ttsCallbacks[id];
    if (!cb) return;
    delete ttsCallbacks[id];
    if (type === "end") cb.onend();
    else cb.onerror();
  };
  function stopTTS() {
    if (nativeTTS) {
      for (const k of Object.keys(ttsCallbacks)) delete ttsCallbacks[k];
      try {
        NATIVE.ttsStop();
      } catch {
        /* rien */
      }
    } else if (hasWebTTS) speechSynthesis.cancel();
  }

  function speakNative(text, lang) {
    return new Promise((resolve) => {
      stopTTS();
      const parts = splitSentences(text);
      let i = 0;
      let stopped = false;
      currentSpeech = {
        cancel() {
          stopped = true;
          stopTTS();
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
        const id = String(++ttsSeq);
        ttsCallbacks[id] = {
          onend: next,
          onerror: () => {
            if (stopped) return;
            currentSpeech = null;
            resolve(false);
          },
        };
        NATIVE.ttsSpeak(parts[i++], lang, settings.speed, 1.05, id);
      };
      next();
    });
  }

  function speak(text, lang) {
    if (nativeTTS) return speakNative(text, lang);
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

  // App Android native « AmieGuide » : le micro et l'Horloge passent par le pont natif (window.AmieNative).
  class NativeSR {
    constructor() {
      this.lang = "fr-FR";
      this.interimResults = false;
      this.continuous = false;
      this.maxAlternatives = 1;
      this.onresult = null;
      this.onerror = null;
      this.onend = null;
      this.onstart = null;
    }
    start() {
      window.__amieSR = this;
      try { if (NATIVE.ttsStop) NATIVE.ttsStop(); } catch (e) {}
      NATIVE.speechStart(this.lang, !!this.interimResults);
      if (this.onstart) this.onstart();
    }
    stop() {
      NATIVE.speechStop();
    }
    abort() {
      NATIVE.speechAbort();
      // Comme Chrome : l'arrêt déclenche « onend », mais tout de suite et seulement pour ce micro-ci
      // (un signal de fin tardif venu du téléphone couperait le micro suivant).
      if (window.__amieSR === this) {
        window.__amieSR = null;
        setTimeout(() => this.onend && this.onend(), 0);
      }
    }
  }
  window.__amieSpeech = (type, text) => {
    const r = window.__amieSR;
    if (!r) return;
    if (type === "partial" || type === "result") {
      const alt = [{ transcript: text, confidence: 1 }];
      alt.isFinal = type === "result";
      if (r.onresult) r.onresult({ resultIndex: 0, results: [alt] });
    } else if (type === "error") {
      if (r.onerror) r.onerror({ error: text });
    } else if (type === "end") {
      window.__amieSR = null;
      if (r.onend) r.onend();
    }
  };
  const SR =
    NATIVE && NATIVE.speechAvailable && NATIVE.speechAvailable()
      ? NativeSR
      : window.SpeechRecognition || window.webkitSpeechRecognition;
  let currentRec = null;

  function listen(lang, onOpen) {
    return new Promise((resolve) => {
      if (!SR) return resolve({ error: "unsupported" });
      const rec = new SR();
      rec.lang = lang;
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;
      let finalText = "";
      let lastInterim = "";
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
        lastInterim = interim;
        $("live").textContent = (finalText + interim).trim();
      };
      // Diagnostic (n'change pas le fonctionnement) : indique ce que le téléphone a réellement détecté.
      const seen = { audio: false, sound: false, speech: false };
      // Le micro est vraiment ouvert : on peut parler (on prévient l'écran, avec une sécurité si le signal n'arrive jamais).
      let opened = false;
      const open = () => {
        if (opened) return;
        opened = true;
        if (onOpen) onOpen();
      };
      rec.onaudiostart = () => {
        seen.audio = true;
        open();
      };
      if (SR === NativeSR) setTimeout(open, 0);
      else setTimeout(open, 2500);
      rec.onsoundstart = () => (seen.sound = true);
      rec.onspeechstart = () => (seen.speech = true);
      const diag = (why) => {
        toast(
          "⚠ Micro: " + why + " · ouvert " + (seen.audio ? "oui" : "non") +
            " · son " + (seen.sound ? "oui" : "non") + " · voix " + (seen.speech ? "oui" : "non"),
          20000,
        );
      };
      rec.onerror = (e) => {
        diag("erreur " + (e.error || "?"));
        finish({ error: e.error || "error" });
      };
      rec.onend = () => {
        // Certains téléphones n'envoient jamais le texte « final » : on garde alors ce qui a été entendu.
        if (!finalText.trim() && lastInterim.trim()) finalText = lastInterim.trim();
        // En mode « apprendre », une voix détectée sans texte = on a sans doute parlé dans l'autre langue (voir startListening).
        if (!finalText.trim() && !(seen.speech && profile && profile.mode === "learn")) diag("rien entendu");
        finish({ text: finalText.trim(), heard: seen.speech });
      };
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
        tz: localTz(),
        nowLocal: nowLocalText(),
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
      payNow();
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
  /* Rappels et notifications                                            */
  /* ------------------------------------------------------------------ */

  const localTz = () => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    } catch {
      return "UTC";
    }
  };
  function nowLocalText() {
    try {
      const d = new Date();
      const date = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
      const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d);
      const wd = new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(d);
      return `${date} ${time}, ${wd}`;
    } catch {
      return "";
    }
  }
  const repLabel = (r) => t({ once: "repOnce", daily: "repDaily", weekdays: "repWeekdays", weekly: "repWeekly" }[r] || "repOnce");
  function savedTag() {
    const d = document.createElement("div");
    d.className = "sub";
    d.textContent = t("remSaved");
    return d;
  }

  const BUILD = "r12";
  /* Sonnerie dans l'app quand on ouvre un rappel : bip + vibration jusqu'à « Arrêter ». */
  let ringTimer = 0;
  function stopRing() {
    clearInterval(ringTimer);
    ringTimer = 0;
    try {
      navigator.vibrate && navigator.vibrate(0);
    } catch {
      /* ignore */
    }
    const o = document.getElementById("ringOverlay");
    if (o) o.remove();
  }
  function startRing(text) {
    stopRing();
    const o = document.createElement("div");
    o.id = "ringOverlay";
    o.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(10,8,30,.96);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;padding:24px;text-align:center";
    const h = document.createElement("div");
    h.style.cssText = "font-size:3rem";
    h.textContent = "⏰";
    const p = document.createElement("div");
    p.style.cssText = "font-size:1.6rem;font-weight:700";
    p.textContent = text;
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = t("remStop");
    b.style.cssText = "font-size:1.4rem;padding:16px 40px;border-radius:999px;border:0;background:#ff5d8f;color:#fff;font-weight:700";
    b.addEventListener("click", stopRing);
    o.append(h, p, b);
    document.body.appendChild(o);
    let ctx = null;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      /* pas de son possible */
    }
    const beep = () => {
      try {
        if (ctx) {
          if (ctx.state === "suspended") ctx.resume();
          for (let i = 0; i < 3; i++) {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = "square";
            osc.frequency.value = 1000;
            g.gain.value = 0.25;
            osc.connect(g);
            g.connect(ctx.destination);
            const t0 = ctx.currentTime + i * 0.3;
            osc.start(t0);
            osc.stop(t0 + 0.18);
          }
        }
        navigator.vibrate && navigator.vibrate([300, 150, 300, 150, 300]);
      } catch {
        /* ignore */
      }
    };
    beep();
    ringTimer = setInterval(beep, 2000);
    setTimeout(stopRing, 5 * 60 * 1000);
  }

  const pushSupported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  const urlB64 = (b64) => {
    const pad = "=".repeat((4 - (b64.length % 4)) % 4);
    const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
    return Uint8Array.from(raw, (c) => c.charCodeAt(0));
  };

  async function pushState() {
    if (!pushSupported() || !cfg.vapidKey) return "unsupported";
    if (Notification.permission === "denied") return "denied";
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      return sub && Notification.permission === "granted" ? "on" : "off";
    } catch {
      return "off";
    }
  }

  /* Demande l'autorisation et enregistre l'appareil. Retourne true si les alertes marchent. */
  async function enablePush() {
    if (!pushSupported() || !cfg.vapidKey) {
      toast(t("remNoPush"));
      return false;
    }
    try {
      const perm = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
      if (perm !== "granted") {
        toast(t("remDenied"));
        return false;
      }
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64(cfg.vapidKey) });
      const j = sub.toJSON();
      const r = await authedFetch("/api/push", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ endpoint: j.endpoint, keys: j.keys }),
      });
      if (!r.ok) throw new Error("push");
      return true;
    } catch {
      toast(t("remNoPush"));
      return false;
    }
  }

  /* Vraie sonnerie de réveil : dans l'app Android, on règle l'Horloge du téléphone par le pont natif. */
  function alarmWanted() {
    return !!(NATIVE && NATIVE.setAlarm) && store.get("amie.alarm", true) !== false;
  }
  // Jours de répétition pour l'Horloge (1 = dimanche … 7 = samedi) ; vide = une seule fois.
  function alarmDays(rem) {
    if (rem.repeat === "daily") return "1,2,3,4,5,6,7";
    if (rem.repeat === "weekdays") return "2,3,4,5,6";
    if (rem.repeat === "weekly" && rem.date) {
      const [y, mo, d] = rem.date.split("-").map(Number);
      return String(new Date(y, mo - 1, d).getDay() + 1);
    }
    return "";
  }
  function realAlarm(rem) {
    try {
      if (!alarmWanted() || !/^\d{1,2}:\d{2}$/.test(String(rem.time || ""))) return;
      const [h, m] = rem.time.split(":").map(Number);
      const days = alarmDays(rem);
      if (!days) {
        // Une seule fois : l'Horloge ne règle que la prochaine échéance (dans les 24 h).
        const now = new Date();
        let at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0);
        if (rem.repeat === "once" && rem.date) {
          const [y, mo, d] = rem.date.split("-").map(Number);
          at = new Date(y, mo - 1, d, h, m, 0);
        } else if (at <= now) at = new Date(at.getTime() + 86400000);
        const delta = at - now;
        if (delta <= 0 || delta > 86400000) return;
      }
      const r = NATIVE.setAlarm(h, m, String(rem.text || "Amie"), days);
      toast(r === "ok" ? t("remAlarmSet") + rem.time : t("remAlarmFail"));
    } catch {
      /* sans gravité : le rappel reste enregistré */
    }
  }

  async function saveReminder(rem) {
    if (!NATIVE && (await pushState()) !== "on" && !(await enablePush())) return false;
    try {
      const r = await authedFetch("/api/reminders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: rem.text, time: rem.time, date: rem.date || "", repeat: rem.repeat, tz: localTz() }),
      });
      if (r.ok) {
        realAlarm(rem);
        return true;
      }
      const d = await r.json().catch(() => ({}));
      toast(d.error === "limit" ? t("remLimit") : d.error === "in_the_past" ? t("remPast") : t("remFail"));
    } catch {
      toast(t("remFail"));
    }
    return false;
  }

  async function renderReminders() {
    const list = $("rList");
    list.textContent = "";
    let rows = [];
    try {
      const r = await authedFetch("/api/reminders");
      rows = (await r.json()).reminders || [];
    } catch {
      /* liste vide */
    }
    if (!rows.length) {
      const p = document.createElement("p");
      p.className = "muted";
      p.textContent = t("remNone");
      list.appendChild(p);
    }
    for (const rem of rows) {
      const row = document.createElement("div");
      row.className = "mode-opt";
      row.innerHTML = '<span class="mi">⏰</span><span style="flex:1"><b></b><small></small></span><button type="button" class="ghost" style="padding:6px 10px"></button>';
      row.querySelector("b").textContent = rem.text;
      const showDate = rem.repeat === "once" || rem.repeat === "weekly";
      row.querySelector("small").textContent = rem.time + " · " + repLabel(rem.repeat) + (showDate && rem.date ? " · " + rem.date : "");
      const del = row.querySelector("button");
      del.textContent = t("remDelete");
      del.addEventListener("click", async () => {
        del.disabled = true;
        try {
          await authedFetch("/api/reminders", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "delete", id: rem.id }) });
        } catch {
          /* on recharge */
        }
        renderReminders();
      });
      list.appendChild(row);
    }
  }

  async function refreshPushBtn() {
    const st = await pushState();
    $("rPush").textContent = st === "on" ? t("remPushOn") : t("remPushOff");
    $("rPush").hidden = !!NATIVE || st === "on";
  }

  function syncDateField() {
    const needs = $("rRep").value === "once" || $("rRep").value === "weekly";
    $("rDateWrap").hidden = !needs;
    if (needs && !$("rDate").value) $("rDate").value = new Intl.DateTimeFormat("en-CA").format(new Date());
  }

  function openReminders() {
    $("rTitle").textContent = t("remTitle");
    $("rInfo").textContent = t("remInfo");
    $("rAlarmWrap").hidden = !NATIVE;
    $("rAlarmL").textContent = t("remAlarmOpt");
    $("rAlarm").checked = alarmWanted();
    $("rTextL").textContent = t("remText");
    $("rTimeL").textContent = t("remTime");
    $("rRepL").textContent = t("remRepeat");
    $("rDateL").textContent = t("remDate");
    $("rAdd").textContent = t("remAdd");
    $("rClose").textContent = t("close");
    $("rTest").textContent = "🔔 " + t("remTest");
    $("rTest").hidden = new URLSearchParams(location.search).get("debug") !== "1";
    const sel = $("rRep");
    const keep = sel.value || "daily";
    sel.textContent = "";
    for (const k of ["once", "daily", "weekdays", "weekly"]) {
      const o = document.createElement("option");
      o.value = k;
      o.textContent = repLabel(k);
      sel.appendChild(o);
    }
    sel.value = keep;
    syncDateField();
    refreshPushBtn();
    renderReminders();
    if (!$("remDlg").open) $("remDlg").showModal();
  }

  $("rTest").addEventListener("click", async () => {
    $("rTest").disabled = true;
    toast("…");
    try {
      const ac = new AbortController();
      const to = setTimeout(() => ac.abort(), 20000);
      const r = await authedFetch("/api/push", { method: "POST", signal: ac.signal, headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "test" }) });
      clearTimeout(to);
      const d = await r.json().catch(() => ({}));
      if (d.ok) toast(t("remTestOk"));
      else if (d.reason === "no_device") toast(t("remTestNone"));
      else toast(t("remTestFail") + (d.reason || r.status));
    } catch {
      toast(t("remTestFail") + "délai dépassé");
    }
    $("rTest").disabled = false;
  });
  $("rRep").addEventListener("change", syncDateField);
  $("rClose").addEventListener("click", () => $("remDlg").close());
  $("rPush").addEventListener("click", async () => {
    await enablePush();
    refreshPushBtn();
  });
  $("rAlarm").addEventListener("change", () => store.set("amie.alarm", $("rAlarm").checked));
  $("rForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    $("rAdd").disabled = true;
    const ok = await saveReminder({
      text: $("rText").value.trim(),
      time: $("rTime").value,
      repeat: $("rRep").value,
      date: $("rDateWrap").hidden ? "" : $("rDate").value,
    });
    $("rAdd").disabled = false;
    if (ok) {
      $("rText").value = "";
      renderReminders();
      refreshPushBtn();
    }
  });

  // Une notification touchée ouvre l'app avec ?r=… : Amie le dit à voix haute.
  function handleReminderOpen() {
    const rtxt = new URLSearchParams(location.search).get("r");
    if (!rtxt) return;
    window.history.replaceState(null, "", location.pathname);
    const text = t("remFrom") + rtxt.slice(0, 160);
    const lang = normLang(uiLang === "fr" ? "fr-FR" : "en-US");
    addMsg("her", text, { lang });
    startRing(text);
    speak(text, lang);
  }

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
        // Les données de conversation sont gardées sur l'appareil : si une autre personne se connecte, on repart à zéro.
        const owner = store.get("amie.owner", null);
        if (me.email && owner && owner !== me.email) {
          for (const k of ["amie.history", "amie.log", "amie.memory", "amie.profile"]) {
            try {
              localStorage.removeItem(k);
            } catch {
              /* ignore */
            }
          }
          store.set("amie.owner", me.email);
          location.reload();
          return true;
        }
        if (me.email) store.set("amie.owner", me.email);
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
    $("aHome").textContent = t("goHome");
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
    if (!profile) autoProfileOrWelcome();
  }

  // Après une connexion sur un appareil neuf : on crée un profil par défaut (langue du navigateur) au lieu de redemander
  // prénom/langue/niveau. La personne peut tout changer dans les réglages.
  function autoProfileOrWelcome() {
    if (!cfg.auth || !me) return openWelcome();
    const native = defaultNative();
    profile = { name: "friend", native, target: native === "en-US" ? "es-ES" : "en-US", level: "A2", mode: "talk" };
    micOnTarget = false;
    save();
    refreshChrome();
    setState("idle");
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

  async function startCheckout(planId, provider) {
    const r = await authedFetch("/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ plan_id: planId, provider: provider || "stripe" }),
    });
    const d = await r.json();
    if (!r.ok || !d.url) throw new Error("checkout");
    window.location.href = d.url;
  }

  /* Questions gratuites épuisées : on affiche le message puis on ouvre directement la page de paiement (s'il n'y a qu'un abonnement). */
  let autoPayBusy = false;
  async function payNow() {
    if (autoPayBusy) return;
    autoPayBusy = true;
    toast(t("limitHit"));
    try {
      const r = await fetch("/api/plans");
      const plans = (await r.json()).plans || [];
      if (plans.length === 1 && !cfg.paypal) {
        await new Promise((ok) => setTimeout(ok, 1600));
        await startCheckout(plans[0].id);
        return; // la page de paiement s'ouvre
      }
    } catch {
      /* on retombe sur la liste ci-dessous */
    } finally {
      autoPayBusy = false;
    }
    openPlans();
  }

  async function openPlans() {
    $("pTitle").textContent = t("plansTitle");
    $("pText").textContent = t("plansText");
    $("pClose").textContent = t("close");
    $("pManage").textContent = t("manage");
    const list = $("planList");
    list.textContent = "";
    $("pManage").hidden = !(me && me.subscribed && me.subscription);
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
      b.innerHTML = '<span class="mi">💳</span><span><b></b><small></small></span>';
      b.querySelector("b").textContent = t("payCard");
      b.querySelector("small").textContent = plan.name + " · " + price + t("perMonth");
      b.addEventListener("click", async () => {
        b.disabled = true;
        try {
          await startCheckout(plan.id);
        } catch {
          b.disabled = false;
          toast(t("payFail"));
        }
      });
      list.appendChild(b);
      if (cfg.paypal) {
        const pb = document.createElement("button");
        pb.type = "button";
        pb.className = "mode-opt";
        pb.innerHTML = '<span class="mi">🅿️</span><span><b></b><small></small></span>';
        pb.querySelector("b").textContent = t("payPaypal");
        pb.querySelector("small").textContent = plan.name + " · " + price + t("perMonth");
        pb.addEventListener("click", async () => {
          pb.disabled = true;
          try {
            await startCheckout(plan.id, "paypal");
          } catch {
            pb.disabled = false;
            toast(t("payFail"));
          }
        });
        list.appendChild(pb);
      }
    }
  }

  $("pClose").addEventListener("click", () => $("plans").close());
  $("quota").addEventListener("click", () => {
    if (!cfg.auth) return;
    if (me && !me.subscribed && me.free_used >= me.free_limit) payNow();
    else openPlans();
  });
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
    stopTTS();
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
    addMsg("her", res.say, { sub: res.show || "", note: res.note || "", lang, map: res.map || null, reminder: res.reminder || null });

    setState("speaking");
    await speak(res.say, lang);
    if (id !== turnSeq) return;

    setState("idle");
    if (settings.continuous && profile.mode !== "travel" && SR) startListening("me");
  }

  async function startListening(speaker, flipped = false) {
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
    // On n'affiche « Je t'écoute » que quand le micro est réellement ouvert : avant, les premiers mots se perdaient.
    const listenMsg = $("status").textContent;
    $("status").textContent = "…";
    const result = await listen(lang, () => {
      if (id === turnSeq && state === "listening") $("status").textContent = listenMsg;
    });
    if (id !== turnSeq) return;

    if (result.error === "language-not-supported" && lang !== native) {
      // Le navigateur ne comprend pas cette langue : on écoute dans la langue de la personne.
      micOnTarget = false;
      refreshChrome();
      toast(t("micLangFallback"));
      return startListening(speaker);
    }
    if (result.error) {
      setState("idle");
      if (result.error === "not-allowed" || result.error === "service-not-allowed") toast(t("micDenied"));
      else if (result.error === "unsupported") toast(t("micUnsupported"));
      else if (result.error === "network") toast(t("netError"));
      else if (result.error === "no-speech") {
        quietCount++;
        if (quietCount >= 2 || profile.mode === "learn") toast(t(profile.mode === "learn" ? "micNoHear" : "standby"));
      }
      return;
    }
    if (!result.text && result.heard && profile.mode === "learn") {
      // Voix entendue mais rien compris : on ne change plus la langue du micro toute seule, on invite simplement à répéter.
      setState("idle");
      toast(t("micNoHear"));
      if (settings.continuous) startListening(speaker, true);
      return;
    }
    if (!result.text) {
      setState("idle");
      if (result.heard && profile.mode === "talk") toast(t("talkHint"), 9000);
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
    $("sLogout").textContent = t("logout") + (me && me.email ? " (" + me.email + ")" : "");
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
      if ((id === "subscribe" || id === "reminders") && !cfg.auth) continue;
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
        if (id === "reminders") return openReminders();
        if (profile.mode === id) return;
        cancelAll();
        profile.mode = id;
        save();
        refreshChrome();
        setState("idle");
        // Amie se présente dans ce rôle : le client sait tout de suite ce qu'il peut lui demander.
        const intro = TEXT[uiLang].intros && TEXT[uiLang].intros[id];
        if (intro) {
          const seq = ++turnSeq;
          const introLang = uiLang === "fr" ? "fr-FR" : "en-US";
          addMsg("her", intro, { lang: introLang });
          setState("speaking");
          void speak(intro, introLang).then(() => {
            if (seq !== turnSeq) return;
            setState("idle");
            if (settings.continuous && id !== "travel" && SR) startListening("me");
          });
        }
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
    // Le bouton « Se connecter » du site ouvre /app?connexion=1 : on affiche la connexion (et non la création de compte).
    const wantLogin = new URLSearchParams(location.search).get("connexion") === "1";
    if (new URLSearchParams(location.search).get("app")) window.history.replaceState(null, "", location.pathname);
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
      window.history.replaceState(null, "", location.pathname);
      return openAuth("reset");
    }
    // Lien de confirmation d'email : il connecte directement la personne.
    if (hash.get("access_token") && hash.get("type") !== "recovery") {
      setSession({ access_token: hash.get("access_token"), refresh_token: hash.get("refresh_token"), expires_in: Number(hash.get("expires_in")) || 3600 });
      window.history.replaceState(null, "", location.pathname);
    }
    if (!(await getToken())) return openAuth(profile || wantLogin ? "login" : "signup");
    if (!(await loadMe())) return openAuth("login");
    const qp = new URLSearchParams(location.search);
    if (qp.get("pp") === "1" && qp.get("subscription_id")) {
      // Retour de PayPal : le serveur vérifie l'abonnement chez PayPal puis l'active.
      window.history.replaceState(null, "", location.pathname);
      try {
        const r = await authedFetch("/api/checkout", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ action: "paypal_confirm", subscription_id: qp.get("subscription_id") }),
        });
        const d = await r.json();
        toast(r.ok && d.status === "active" ? t("paidOk") : t("payFail"));
        await loadMe();
        updateQuota();
      } catch {
        toast(t("payFail"));
      }
    }
    if (qp.get("paid") === "1") {
      toast(t("paidOk"));
      window.history.replaceState(null, "", location.pathname);
      setTimeout(loadMe, 4000); // le temps que Stripe prévienne le serveur
    }
    if (!profile) autoProfileOrWelcome();
    else handleReminderOpen();
  }
  boot();
})();
