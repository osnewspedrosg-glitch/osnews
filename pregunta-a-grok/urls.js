/* Enlaces para abrir Grok con la cuenta del usuario. Sin API ni claves.
   grok.com honra ?q= (comprobado en fuentes públicas de 2026: rellena y a menudo envía solo). */
(function (root) {
  "use strict";

  var GROK_WEB = "https://grok.com/";
  var GROK_APP_WEB = "https://x.com/i/grok";
  var GROK_PACKAGE = "ai.x.grok";
  var TWEET_INTENT = "https://x.com/intent/tweet";
  var MAX_Q = 1800;

  var TEMAS = ["noticias", "ciencia", "cocina", "tecnologia", "salud", "apps"];

  var PREFIJOS = {
    es: {
      noticias: "Resume con hechos y fuentes, sin inventar, esta cuestión de actualidad:",
      ciencia: "Explícame con claridad, y cita fuentes si las hay, esta duda de ciencia:",
      cocina: "Ayúdame con esta duda de cocina (ingredientes, pasos o técnica):",
      tecnologia: "Explícame con claridad esta duda de tecnología:",
      salud: "Es una duda general de salud, no un diagnóstico. Recuérdame que no sustituyes a un profesional sanitario. Pregunta:",
      apps: "Ayúdame a usar una app (puede ser de OSNews: Pregunta a Grok, Eva Robot, GirlAI, BoyAI, Aníbal, Bot Universitario, ChipTriDigital u Ol&e, u otra app). Duda:"
    },
    en: {
      noticias: "Summarise this current-affairs question with facts and sources, without inventing anything:",
      ciencia: "Explain this science question clearly, and cite sources if you have them:",
      cocina: "Help me with this cooking question (ingredients, steps or technique):",
      tecnologia: "Explain this technology question clearly:",
      salud: "This is a general health question, not a diagnosis. Please remind me that you do not replace a health professional. Question:",
      apps: "Help me use an app (it may be an OSNews app: Ask Grok, Eva Robot, GirlAI, BoyAI, Aníbal, University Bot, ChipTriDigital or Ol&e, or another app). Question:"
    },
    fr: {
      noticias: "Résume avec des faits et des sources, sans rien inventer, cette question d’actualité :",
      ciencia: "Explique clairement, avec des sources s’il y en a, cette question de science :",
      cocina: "Aide-moi pour cette question de cuisine (ingrédients, étapes ou technique) :",
      tecnologia: "Explique clairement cette question de technologie :",
      salud: "C’est une question générale de santé, pas un diagnostic. Rappelle-moi que tu ne remplaces pas un professionnel de santé. Question :",
      apps: "Aide-moi à utiliser une appli (elle peut être d’OSNews : Demander à Grok, Eva Robot, GirlAI, BoyAI, Aníbal, Bot universitaire, ChipTriDigital ou Ol&e, ou une autre). Question :"
    },
    de: {
      noticias: "Fasse diese aktuelle Frage mit Fakten und Quellen zusammen, ohne etwas zu erfinden:",
      ciencia: "Erkläre diese Wissenschaftsfrage klar und nenne Quellen, wenn du welche hast:",
      cocina: "Hilf mir bei dieser Kochfrage (Zutaten, Schritte oder Technik):",
      tecnologia: "Erkläre diese Technikfrage klar:",
      salud: "Das ist eine allgemeine Gesundheitsfrage, keine Diagnose. Erinnere mich daran, dass du keine medizinische Fachkraft ersetzt. Frage:",
      apps: "Hilf mir bei einer App (es kann eine OSNews-App sein: Grok fragen, Eva Robot, GirlAI, BoyAI, Aníbal, Uni-Bot, ChipTriDigital oder Ol&e, oder eine andere). Frage:"
    },
    pt: {
      noticias: "Resume com factos e fontes, sem inventar, esta questão de atualidade:",
      ciencia: "Explica com clareza, e cita fontes se as houver, esta dúvida de ciência:",
      cocina: "Ajuda-me com esta dúvida de cozinha (ingredientes, passos ou técnica):",
      tecnologia: "Explica com clareza esta dúvida de tecnologia:",
      salud: "É uma dúvida geral de saúde, não um diagnóstico. Lembra-me que não substitui um profissional de saúde. Pergunta:",
      apps: "Ajuda-me a usar uma app (pode ser da OSNews: Perguntar ao Grok, Eva Robot, GirlAI, BoyAI, Aníbal, Bot Universitário, ChipTriDigital ou Ol&e, ou outra app). Dúvida:"
    },
    it: {
      noticias: "Riassumi con fatti e fonti, senza inventare, questa questione di attualità:",
      ciencia: "Spiega con chiarezza, e cita le fonti se ci sono, questa domanda di scienza:",
      cocina: "Aiutami con questa domanda di cucina (ingredienti, passaggi o tecnica):",
      tecnologia: "Spiega con chiarezza questa domanda di tecnologia:",
      salud: "È una domanda generale di salute, non una diagnosi. Ricordami che non sostituisci un professionista sanitario. Domanda:",
      apps: "Aiutami a usare un’app (può essere di OSNews: Chiedi a Grok, Eva Robot, GirlAI, BoyAI, Aníbal, Bot universitario, ChipTriDigital o Ol&e, o un’altra). Domanda:"
    },
    ar: {
      noticias: "لخّص هذه المسألة الراهنة بوقائع ومصادر، دون اختراع أي شيء:",
      ciencia: "اشرح بوضوح سؤال العلوم هذا، واذكر المصادر إن وُجدت:",
      cocina: "ساعدني في سؤال الطبخ هذا (المكوّنات أو الخطوات أو التقنية):",
      tecnologia: "اشرح بوضوح سؤال التقنية هذا:",
      salud: "هذا سؤال عام عن الصحة، وليس تشخيصاً. ذكّرني بأنك لا تحل محل مختص صحي. السؤال:",
      apps: "ساعدني في استخدام تطبيق (قد يكون من OSNews: اسأل Grok، أو Eva Robot، أو GirlAI، أو BoyAI، أو Aníbal، أو البوت الجامعي، أو ChipTriDigital أو Ol&e، أو تطبيقاً آخر). السؤال:"
    },
    zh: {
      noticias: "请用事实和出处概括这道时事问题，不要编造：",
      ciencia: "请清楚解释这道科学问题，如有出处请注明：",
      cocina: "请帮我解答这道烹饪问题（食材、步骤或技法）：",
      tecnologia: "请清楚解释这道技术问题：",
      salud: "这是一般健康问题，不是诊断。请提醒我：你不能替代卫生专业人员。问题：",
      apps: "请帮我使用一个应用（可以是 OSNews 的「问 Grok」、Eva Robot、GirlAI、BoyAI、Aníbal、大学机器人、ChipTriDigital 或 Ol&e，也可以是其他应用）。问题："
    }
  };

  function idiomaDe(lang) {
    return PREFIJOS[lang] ? lang : "es";
  }

  function prefijoTema(tema, lang) {
    var id = idiomaDe(lang);
    var map = PREFIJOS[id] || PREFIJOS.es;
    return (map[tema] || "").trim();
  }

  function construirPrompt(texto, tema, lang) {
    var t = String(texto || "").trim();
    var pre = prefijoTema(tema, lang);
    if (pre && t) return pre + "\n\n" + t;
    if (pre) return pre;
    return t;
  }

  function urlGrok(pregunta) {
    var q = String(pregunta || "").trim();
    return GROK_WEB + "?q=" + encodeURIComponent(q);
  }

  function urlLarga(pregunta) {
    return encodeURIComponent(String(pregunta || "").trim()).length > MAX_Q;
  }

  function urlGrokApp(pregunta, ua) {
    var q = encodeURIComponent(String(pregunta || "").trim());
    var web = GROK_WEB + "?q=" + q;
    var agent = String(ua || (typeof navigator !== "undefined" ? navigator.userAgent : "") || "");
    if (/Android/i.test(agent)) {
      return "intent://grok.com/?q=" + q +
        "#Intent;scheme=https;package=" + GROK_PACKAGE +
        ";S.browser_fallback_url=" + encodeURIComponent(GROK_APP_WEB) +
        ";end";
    }
    if (q) return web;
    return GROK_APP_WEB;
  }

  function urlTweetGrok(pregunta) {
    var t = String(pregunta || "").trim();
    var texto = t ? ("@grok " + t) : "@grok";
    return TWEET_INTENT + "?text=" + encodeURIComponent(texto);
  }

  var api = {
    GROK_WEB: GROK_WEB,
    GROK_APP_WEB: GROK_APP_WEB,
    GROK_PACKAGE: GROK_PACKAGE,
    TWEET_INTENT: TWEET_INTENT,
    MAX_Q: MAX_Q,
    TEMAS: TEMAS,
    PREFIJOS: PREFIJOS,
    idiomaDe: idiomaDe,
    prefijoTema: prefijoTema,
    construirPrompt: construirPrompt,
    urlGrok: urlGrok,
    urlLarga: urlLarga,
    urlGrokApp: urlGrokApp,
    urlTweetGrok: urlTweetGrok
  };
  root.PreguntaGrokUrls = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
