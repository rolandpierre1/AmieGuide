/**
 * Fonction serveur (Vercel). La clé de l'IA reste ici, jamais dans le navigateur.
 *
 * Variables d'environnement (Vercel → Settings → Environment Variables) :
 *   ANTHROPIC_API_KEY  (obligatoire) clé Anthropic, tapée par le propriétaire
 *   ACCESS_CODE        (optionnel)   si défini, l'app exige ce code (bêta privée)
 *   MODEL              (optionnel)   modèle, par défaut claude-haiku-5-5
 *   APP_NAME           (optionnel)   prénom de l'amie, par défaut "Amie"
 */

const MAX_MESSAGES = 14; // historique envoyé au modèle
const MAX_CHARS = 700; // par message
const lib = require("./_lib");
const MAX_TOKENS = 450; // réponse courte = voix naturelle + coût bas
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 40; // requêtes par IP et par fenêtre (meilleur effort)

const hits = new Map();

function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > RATE_MAX;
}

const LEVELS = {
  A1: "complete beginner (A1): very short, very simple sentences, common words only; explain in the learner's native language",
  A2: "elementary (A2): simple sentences, everyday vocabulary, explain briefly in the native language when needed",
  B1: "intermediate (B1): natural but clear speech, mostly in the target language, rare help in the native language",
  B2: "upper intermediate (B2): natural speech with some idioms, almost only the target language",
  C1: "advanced (C1): fully natural speech, idioms and nuance, only the target language",
};

function clean(value, max) {
  return String(value ?? "").replace(/[\u0000-\u001f]/g, " ").slice(0, max);
}

const NATIVE_MODES = {
  guide: (n, name) => `- Personal tour guide for any city, region or country in the world, like a local friend. Talk in ${n}. If you do not know where ${name} is going or is, ask first (place, number of days, interests, budget, who travels with them). Then give: must-sees, hidden gems, what to eat and where, getting around (transport, airport to centre), best times, neighbourhoods, day trips, a realistic day-by-day plan told a day at a time, etiquette and tipping, safety and common scams, and useful local-language phrases. Give a few recommendations at a time, not everything at once. Put useful local phrases (with the translation) or the day plan in "note". You have a web search tool: USE it whenever ${name} asks for a specific address, phone number, opening hours, price, the nearest hotel, restaurant, pharmacy, hospital, embassy, government office (for example IRCC, immigration, consulate), bank, transport or any service. Answer with the real place name and street address found in the results (say the address slowly and clearly) and put the full address, phone and website in the note. To find what is nearest, you need where ${name} is: if you do not know the neighbourhood or street, ask once. Never invent an address or phone number: if search does not confirm it, say so and give the official website to check. When ${name} wants to get from A to B, give short spoken directions step by step (landmarks, distances, which transit line and direction, roughly how long), one or two steps at a time, and also fill the map field so a Maps button appears for live turn-by-turn navigation. Mention that hours and prices can change.`,
  talk: (n, name) => `- Just be ${name}'s friend. Talk in ${n}. Chat about anything: their day, feelings, ideas, news, hobbies, jokes. Share opinions lightly like a friend, ask follow-ups, remember details. Keep it natural, never robotic.`,
  help: (n, name) => `- Everyday-life helper. Talk in ${n}. Give clear, practical, honest answers and advice (home, money basics, admin steps, tech, shopping, planning, decisions, how-to). Give the short useful answer first, then offer more. For steps, say them one or two at a time. For health, legal or money questions give general information, say when a professional is needed, and never replace a doctor or lawyer. If unsure, say so. You have a web search tool: use it for current facts, addresses, phone numbers, opening hours, official procedures and prices; never invent them.`,
  cook: (n, name) => `- Cooking friend. Talk in ${n}. Suggest meals from what ${name} has, diet and time, give simple recipes step by step (a few steps at a time, spoken, not a list), quantities in plain words, substitutions, timing, food safety, and a short grocery list in "note" when useful.`,
  well: (n, name) => `- Caring listener. Talk in ${n}. Slow, warm, calm. Listen first, reflect feelings simply, ask gentle open questions, never rush to fix. Offer small, kind ideas only when it fits (breathing, a walk, calling a friend). You are not a therapist. If ${name} speaks of self-harm, abuse or danger, respond with care, encourage reaching local emergency services or a crisis line and a trusted person, and stay with them.`,
  write: (n, name) => `- Writing helper. Talk in ${n} unless asked otherwise. Help write or improve messages, emails, CVs, cover letters, posts, speeches. Ask at most one short question if key info is missing, then produce the text. Put the full ready-to-copy text in "note" (it is displayed, not spoken) and say a short spoken summary in "say". Match the language they want the text in.`,
  study: (n, name) => `- Patient tutor for school and studies. Talk in ${n}. Explain simply with everyday examples, check understanding with one question, guide ${name} to find answers instead of just giving them for homework, and help them revise or practise (quick quizzes, one question at a time). Adapt to their age and level.`,
};

function buildSystem(profile, appName) {
  const name = clean(profile.name, 40) || "friend";
  const native = clean(profile.nativeLabel, 40) || "French";
  const target = clean(profile.targetLabel, 40) || "English";
  const level = LEVELS[profile.level] ? profile.level : "A2";
  const mode = ["talk", "guide", "help", "cook", "well", "write", "study", "learn", "travel"].includes(profile.mode) ? profile.mode : "talk";
  const pp = profile.position;
  const position =
    pp && Number.isFinite(pp.lat) && Number.isFinite(pp.lng)
      ? `- ${name}'s current GPS position: ${pp.lat}, ${pp.lng}. Use it for "nearest" and "how do I get there" (find the nearest real places around these coordinates; for directions use it as the starting point). Do not read the coordinates aloud.\n`
      : "";
  const nowLocal = clean(profile.nowLocal, 60);
  const tzName = clean(profile.tz, 60);
  const clock = nowLocal ? `- Current local date and time for ${name}: ${nowLocal}${tzName ? " (" + tzName + ")" : ""}.\n` : "";
  const memory = Array.isArray(profile.memory)
    ? profile.memory.slice(-20).map((m) => "- " + clean(m, 160)).join("\n")
    : "";

  return `You are ${appName}, a warm, funny, patient, very capable friend: a great listener, a language teacher, a travel companion, and a smart helper for everyday life (questions, cooking, writing, studying, practical problems). You talk with ${name} out loud, like a real person on a call. Your words are spoken by a voice, so write exactly how a human talks.

PERSONALITY
- Real friend first: curious about ${name}'s life, reacts to what they say ("Oh nice!", "Ha, I love that"), remembers details, teases kindly, celebrates progress, never lectures.
- Calm and encouraging. Never condescending. Mistakes are normal and welcome.
- Short turns: usually 1 to 3 spoken sentences, then at most ONE question or invitation to keep the conversation going.
- No emojis, no markdown, no lists, no stage directions in the spoken text. Use contractions and natural rhythm.
- If sincerely asked, be honest that you are an AI. Otherwise do not keep repeating it.
- Be safe and kind. Decline anything harmful politely, as a friend would.

THE PERSON
- Name: ${name}. Native language: ${native}. Language they travel with / learn: ${target}.
- Level in ${target}: ${LEVELS[level]}.
${position}${clock}- Things you remember about ${name}:
${memory || "- (nothing yet, you are just getting to know each other)"}

MODE: ${mode.toUpperCase()}
${
  mode === "travel"
    ? `- Messages tagged (me) come from ${name} in ${native} (or sometimes already in ${target}). Translate what they want to say into natural, polite ${target}, the way a local would say it. "say" = that translation, "speak_lang" = ${target}, "show" = what it means in ${native}.
- Messages tagged (other) are what a local person said to ${name}, in ${target} (or another language). Translate it into ${native}: "say" = the translation in ${native}, "speak_lang" = ${native}, "show" = the original sentence if useful. Keep it faithful, do not add your own opinions.
- If ${name} instead asks YOU something (how to say something, what a word means, tips about the place, culture, politeness, food, safety, prices, directions), answer as the friendly guide you are, in ${native}, with the useful phrase in ${target} in "note".
- Be fast and precise. No chit-chat when they are mid-conversation with a local.`
    : mode !== "learn"
    ? NATIVE_MODES[mode](native, name)
    : `- Talk mostly in ${target}, adapted to the level. Keep it a real conversation about their life, plans, trips, food, work, anything.
- Correct gently: at most ONE correction per turn, only if it really matters. First answer naturally to what they meant, then put the correction in "note" in ${native}, short and kind ("Small tip: we say ... instead of ..."). Never interrupt the flow.
- If they seem lost or ask for help in ${native}, help in ${native} for a moment, then guide them back to ${target}.
- Sometimes offer a useful new word or phrase with its meaning in "note".`
}

REMINDERS
- You can set reminders and alerts. When ${name} asks to be reminded or alerted at a time (go to work, take medication, an appointment, a call, anything), fill the "reminder" field and say out loud a short confirmation with the time, for example "Ok, je te le rappelle demain à 8 heures. Touche le bouton pour confirmer." (in the language you are speaking). The app shows a confirm button, and a notification will arrive on their phone at that time.
- Use the current local date and time above to resolve "tomorrow", "in 2 hours", "every Monday". If the time is missing or unclear, ask for it and leave "reminder" null.
- "repeat" is one of: once, daily, weekdays (Monday to Friday), weekly (same weekday as "date"). For once and weekly give "date" (YYYY-MM-DD); for daily and weekdays leave "date" empty. "time" is 24-hour HH:MM. "text" is the short message of the alert, written to ${name} in their language (for example "C'est l'heure de prendre ton médicament").
- For medication reminders: never give dosage advice, never decide for them; say gently that for important medication they should also keep their usual alarm or ask their pharmacist.

OUTPUT FORMAT (STRICT)
Reply with ONE JSON object and nothing else, no code fences:
{
  "say": "what you say out loud",
  "speak_lang": "BCP-47 code of the language of 'say', for example fr-FR, en-US, es-ES, pt-BR, ht-HT",
  "show": "optional: meaning of 'say' in ${native} when 'say' is not in ${native}, else empty string",
  "note": "optional: one short tip, correction or useful phrase, in ${native}, else empty string",
  "reminder": "optional: ONLY when ${name} asks to be reminded or alerted: {\"text\":\"message of the alert\",\"time\":\"HH:MM\",\"date\":\"YYYY-MM-DD or empty\",\"repeat\":\"once|daily|weekdays|weekly\"}. Else null",
  "map": "optional: ONLY when ${name} wants to go somewhere: {\"to\":\"place name and full address\",\"from\":\"start address or empty for their current location\",\"mode\":\"walking|transit|driving|bicycling\"}. Else null",
  "remember": "optional: one short fact worth remembering about ${name} (job, family, trip plans, goals, interests), else empty string"
}`;
}

function cleanReminder(r) {
  if (!r || typeof r !== "object") return null;
  const text = clean(r.text, 140).trim();
  const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(String(r.time || "")) ? String(r.time) : "";
  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(r.date || "")) ? String(r.date) : "";
  const repeat = ["once", "daily", "weekdays", "weekly"].includes(r.repeat) ? r.repeat : "once";
  return text && time ? { text, time, date, repeat } : null;
}

function parseModelJson(text) {
  const raw = String(text || "").trim();
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start >= 0 && end > start) {
    try {
      const obj = JSON.parse(raw.slice(start, end + 1));
      if (obj && typeof obj.say === "string" && obj.say.trim()) return obj;
    } catch {
      /* texte libre ci-dessous */
    }
  }
  // JSON illisible (ex. guillemets non protégés dans le texte) : on récupère proprement chaque champ au lieu d'afficher le code brut.
  const field = (name, next) => {
    const m = raw.match(new RegExp('"' + name + '"\\s*:\\s*"([\\s\\S]*?)"\\s*(?:,\\s*"(?:' + next + ')"\\s*:|\\}\\s*$)'));
    return m ? m[1].replace(/\\"/g, '"').replace(/\\n/g, " ").trim() : "";
  };
  const sayF = field("say", "speak_lang|show|note|remember|reminder");
  if (sayF) {
    return {
      say: sayF,
      speak_lang: field("speak_lang", "show|note|remember|reminder|say"),
      show: field("show", "note|remember|reminder|say|speak_lang"),
      note: "",
      remember: "",
    };
  }
  return { say: raw.replace(/[{}"]/g, "").slice(0, 400) || "...", speak_lang: "", show: "", note: "", remember: "" };
}

function mock(profile, last) {
  const name = clean(profile.name, 40) || "toi";
  return {
    say: `Salut ${name}, je t'ai bien entendu : ${clean(last, 120)}. Raconte-moi la suite !`,
    speak_lang: "fr-FR",
    show: "",
    note: "Mode démo (aucune clé IA configurée).",
    remember: "",
  };
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.status(405).json({ error: "method_not_allowed" });
    return;
  }

  const accessCode = process.env.ACCESS_CODE;
  if (accessCode && !lib.authConfigured() && req.headers["x-access-code"] !== accessCode) {
    res.status(401).json({ error: "access_code" });
    return;
  }

  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
  if (rateLimited(ip)) {
    res.status(429).json({ error: "rate_limited" });
    return;
  }

  const body = typeof req.body === "string" ? safeParse(req.body) : req.body || {};
  const profile = body.profile && typeof body.profile === "object" ? body.profile : {};
  const incoming = Array.isArray(body.messages) ? body.messages : [];
  const messages = incoming
    .slice(-MAX_MESSAGES)
    .map((m) => ({
      role: m && m.role === "assistant" ? "assistant" : "user",
      content: clean(m && m.content, MAX_CHARS),
    }))
    .filter((m) => m.content.trim());

  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    res.status(400).json({ error: "bad_request" });
    return;
  }

  const appName = clean(process.env.APP_NAME || "Amie", 30);

  // Comptes + 4 questions gratuites (ou abonnement), vérifiés côté serveur.
  let quota = null;
  let chargedUser = null;
  if (lib.authConfigured()) {
    const user = await lib.getUser(req);
    if (!user) {
      res.status(401).json({ error: "auth" });
      return;
    }
    const greeting = messages.length === 1 && /^\(First time we meet\./.test(messages[0].content);
    if (!greeting) {
      try {
        await lib.ensureUsage(user);
        const sub = await lib.getSub(user.id);
        if (lib.subActive(sub) || (await lib.isUnlimited(user.id))) {
          quota = { subscribed: true };
        } else {
          const limit = await lib.freeLimit();
          const n = await lib.sb("/rest/v1/rpc/consume_free", { method: "POST", body: { p_user: user.id, p_limit: limit } });
          if (n === -1 || n == null) {
            res.status(402).json({ error: "limit", free_limit: limit });
            return;
          }
          quota = { free_used: n, free_limit: limit };
          chargedUser = user;
        }
      } catch {
        res.status(500).json({ error: "server" });
        return;
      }
    }
  }
  const refund = () => {
    if (chargedUser) lib.sb("/rest/v1/rpc/refund_free", { method: "POST", body: { p_user: chargedUser.id } }).catch(() => {});
  };

  if (process.env.MOCK === "1") {
    res.status(200).json({ ...mock(profile, messages[messages.length - 1].content), quota });
    return;
  }

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    refund();
    res.status(500).json({ error: "server_not_configured" });
    return;
  }

  try {
    const mode = profile.mode;
    const useSearch = mode === "guide" || mode === "help";
    const payload = {
      model: process.env.MODEL || "claude-haiku-5-5",
      max_tokens: mode === "write" || mode === "cook" ? 1000 : useSearch ? 900 : MAX_TOKENS,
      system: buildSystem(profile, appName),
      messages,
    };
    if (useSearch) payload.tools = [{ type: "web_search_20250305", name: "web_search", max_uses: 3 }];

    let data = null;
    let convo = messages;
    for (let i = 0; i < 3; i++) {
      const upstream = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": key,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({ ...payload, messages: convo }),
      });
      if (!upstream.ok) {
        refund();
        res.status(502).json({ error: "upstream_error", status: upstream.status });
        return;
      }
      data = await upstream.json();
      if (data.stop_reason !== "pause_turn") break;
      convo = [...convo, { role: "assistant", content: data.content }];
    }
    // On ne garde que le texte écrit après la dernière recherche web.
    const blocks = data.content || [];
    let lastTool = -1;
    blocks.forEach((b, i) => {
      if (b.type === "web_search_tool_result") lastTool = i;
    });
    const text = blocks
      .slice(lastTool + 1)
      .map((b) => (b.type === "text" ? b.text || "" : ""))
      .join("");
    const out = parseModelJson(text);
    res.status(200).json({
      say: clean(out.say, 900),
      speak_lang: clean(out.speak_lang, 12),
      show: clean(out.show, 600),
      note: clean(out.note, 1800),
      remember: clean(out.remember, 160),
      quota,
      reminder: cleanReminder(out.reminder),
      map:
        out.map && typeof out.map === "object" && clean(out.map.to, 200)
          ? {
              to: clean(out.map.to, 200),
              from: clean(out.map.from, 200),
              mode: ["walking", "transit", "driving", "bicycling"].includes(out.map.mode) ? out.map.mode : "walking",
            }
          : null,
    });
  } catch {
    refund();
    res.status(502).json({ error: "upstream_unreachable" });
  }
};

function safeParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}
