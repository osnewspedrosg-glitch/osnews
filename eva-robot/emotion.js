/* Eva · robot de compañía — detección Lorena (lo negativo pesa más y va primero)
   y emoción expresada por Eva (simulada). Rueda La Huertecica, creada por Eva y Pedro. */
(function (root) {
  "use strict";

  var EMOS = [
    { id: "alegria", val: 1, nombre: "Alegría", color: "#ffd84d" },
    { id: "calma", val: 1, nombre: "Calma", color: "#7dffc0" },
    { id: "gratitud", val: 1, nombre: "Gratitud", color: "#3dff9a" },
    { id: "esperanza", val: 1, nombre: "Esperanza", color: "#22e6ff" },
    { id: "serenidad", val: 0, nombre: "Serenidad", color: "#c9d4ff" },
    { id: "reflexion", val: 0, nombre: "Reflexión", color: "#e8c36a" },
    { id: "tristeza", val: -1, nombre: "Tristeza", color: "#4d7bff" },
    { id: "enfado", val: -1, nombre: "Enfado", color: "#ff4d4d" },
    { id: "miedo", val: -1, nombre: "Miedo", color: "#b06bff" },
    { id: "nervios", val: -1, nombre: "Nervios", color: "#ff8f4d" }
  ];

  var EMO_BY_ID = {};
  EMOS.forEach(function (e) { EMO_BY_ID[e.id] = e; });

  /* Ante la emoción de quien escribe, Eva expresa una emoción de compañía (simulada). */
  var EVA_ANTE = {
    alegria: "alegria",
    calma: "calma",
    gratitud: "gratitud",
    esperanza: "esperanza",
    serenidad: "serenidad",
    reflexion: "serenidad",
    tristeza: "serenidad",
    enfado: "calma",
    miedo: "serenidad",
    nervios: "calma",
    crisis: "serenidad",
    neutra: "serenidad",
    curiosa: "reflexion"
  };

  var NEG_WEIGHT = 1.35;
  var POS_WEIGHT = 0.7;
  var NEG_THRESHOLD = 0.5;
  var POS_THRESHOLD = 1.2;
  var MIX_NEG_SHARE = 0.35;

  var CRISIS = /(quiero morir|me quiero morir|quisiera morir|suicid|quitarme la vida|no quiero vivir|acabar con todo|acabar con mi vida|hacerme dano|autolesi|cortarme|mejor sin mi|desaparecer para siempre|no merece la pena vivir|no vale la pena vivir|matarme|kill myself|end my life|want to die)/;
  var ALTO = /(no puedo mas|no aguanto mas|no lo soporto mas|todo me sale mal|no tengo salida|estoy al limite|me rindo|estoy hundid)/;

  var TYPOS = {
    estoi: "estoy", stoy: "estoy", soi: "soy", trizte: "triste", trsite: "triste",
    cabreao: "cabreado", agobiao: "agobiado", cansao: "cansado", hartao: "harto",
    preocupao: "preocupado", asustao: "asustado", enfadao: "enfadado",
    xq: "porque", pq: "porque", tmb: "tambien", tb: "tambien",
    qe: "que", felicidat: "felicidad"
  };

  var POS_WORDS = [
    "feliz", "alegre", "alegria", "contento", "contenta", "genial", "fantástico", "fantastico",
    "maravilloso", "ilusionado", "ilusionada", "encantado", "encantada", "gracias",
    "esperanza", "esperanzado", "esperanzada", "gratitud", "agradecido", "agradecida",
    "bien", "guay", "estupendo", "estupenda", "felices", "sonrio", "sonrisa"
  ];
  var CALMA_WORDS = ["calma", "calmado", "calmada", "tranquilo", "tranquila", "paz", "sosiego"];
  var TRISTE_WORDS = [
    "triste", "tristeza", "lloro", "llorar", "llorando", "deprimido", "deprimida",
    "vacio", "vacío", "solo", "sola", "soledad", "abandono", "desanimado", "desanimada",
    "melancolia", "melancolía", "pena", "duelo"
  ];
  var ENFADO_WORDS = [
    "enfadado", "enfadada", "enfado", "rabia", "cabreado", "cabreada", "furioso",
    "furiosa", "ira", "mosqueo", "mosqueado", "mosqueada", "harto", "harta"
  ];
  var MIEDO_WORDS = ["miedo", "asustado", "asustada", "pánico", "panico", "terror", "temor"];
  var NERVIO_WORDS = [
    "nervios", "nervioso", "nerviosa", "ansiedad", "ansioso", "ansiosa",
    "agobiado", "agobiada", "angustia", "angustiado", "angustiada", "preocupado", "preocupada"
  ];
  var MAL_WORDS = ["mal", "fatal", "horrible", "pesadumbre", "dolor", "duele", "cansado", "cansada", "agotado", "agotada"];

  function fold(text) {
    var t = String(text || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[¿?¡!.,;:()«»"']/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return t.split(" ").map(function (w) { return TYPOS[w] || w; }).join(" ");
  }

  function countHits(t, words) {
    var n = 0;
    for (var i = 0; i < words.length; i++) {
      var w = fold(words[i]);
      var re = new RegExp("(^|[^a-z0-9])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([^a-z0-9]|$)", "i");
      if (re.test(t)) n += 1;
    }
    return n;
  }

  function emoDe(id) {
    return EMO_BY_ID[id] || null;
  }

  function nombreDe(id) {
    var e = emoDe(id);
    return e ? e.nombre : id;
  }

  function sectorRueda(id) {
    if (id === "crisis") return "miedo";
    if (id === "neutra" || id === "curiosa") return "reflexion";
    return EMO_BY_ID[id] ? id : "reflexion";
  }

  function emocionExpresadaEva(userId) {
    var src = userId || "neutra";
    var id = EVA_ANTE[src] || "serenidad";
    var confianza = (src === "tristeza" || src === "crisis" || src === "miedo");
    var etiqueta = confianza ? "confianza / serenidad" : nombreDe(id);
    var e = emoDe(id) || emoDe("serenidad");
    return {
      id: e.id,
      etiqueta: etiqueta,
      val: e.val,
      color: e.color,
      simulada: true,
      aviso: "emoción expresada por Eva (simulada)"
    };
  }

  function detectar(text) {
    var raw = String(text || "");
    var t = fold(raw);
    var base = {
      texto: raw,
      crisis: false,
      alto: false,
      pesoNeg: 0,
      pesoPos: 0,
      id: "neutra",
      etiqueta: "Neutra",
      val: 0,
      sector: "reflexion"
    };

    if (!t) return base;

    if (CRISIS.test(t)) {
      return Object.assign({}, base, {
        crisis: true,
        alto: true,
        pesoNeg: 10,
        id: "crisis",
        etiqueta: "Malestar profundo",
        val: -1,
        sector: "miedo"
      });
    }

    var nTriste = countHits(t, TRISTE_WORDS);
    var nEnfado = countHits(t, ENFADO_WORDS);
    var nMiedo = countHits(t, MIEDO_WORDS);
    var nNervio = countHits(t, NERVIO_WORDS);
    var nMal = countHits(t, MAL_WORDS);
    var nPos = countHits(t, POS_WORDS);
    var nCalma = countHits(t, CALMA_WORDS);
    var nGracias = /\bgracias\b|\bgratitud\b|\bagradecid/.test(t) ? 1 : 0;
    var nEsperanza = /\besperanza\b|\besperanzad/.test(t) ? 1 : 0;

    var pesoNeg = (nTriste + nEnfado + nMiedo + nNervio + nMal) * NEG_WEIGHT;
    var pesoPos = (nPos + nCalma + nGracias + nEsperanza) * POS_WEIGHT;
    if (ALTO.test(t)) pesoNeg += 2;

    var total = pesoNeg + pesoPos;
    var negManda = pesoNeg >= NEG_THRESHOLD && (pesoPos < POS_THRESHOLD || (total > 0 && pesoNeg / total >= MIX_NEG_SHARE));
    var posManda = !negManda && pesoPos >= POS_THRESHOLD;

    var id = "neutra";
    var etiqueta = "Neutra";
    var val = 0;

    if (ALTO.test(t) && !posManda) {
      id = nEnfado >= nTriste && nEnfado > 0 ? "enfado" : "tristeza";
      etiqueta = nombreDe(id);
      val = -1;
      base.alto = true;
    } else if (negManda) {
      var negCounts = [
        [nEnfado, "enfado"],
        [nMiedo, "miedo"],
        [nNervio, "nervios"],
        [nTriste + nMal, "tristeza"]
      ];
      negCounts.sort(function (a, b) { return b[0] - a[0]; });
      id = negCounts[0][0] > 0 ? negCounts[0][1] : "tristeza";
      etiqueta = nombreDe(id);
      val = -1;
    } else if (posManda) {
      if (nCalma > nPos && nCalma > 0) { id = "calma"; }
      else if (nGracias > 0 && nGracias >= nEsperanza) { id = "gratitud"; }
      else if (nEsperanza > 0) { id = "esperanza"; }
      else { id = "alegria"; }
      etiqueta = nombreDe(id);
      val = emoDe(id).val;
    } else if (/\?/.test(raw) || /\b(que|como|quien|por que)\b/.test(t)) {
      id = "curiosa";
      etiqueta = "Curiosidad";
      val = 0;
    }

    return Object.assign({}, base, {
      crisis: false,
      pesoNeg: pesoNeg,
      pesoPos: pesoPos,
      id: id,
      etiqueta: etiqueta,
      val: val,
      sector: sectorRueda(id),
      mixto: pesoNeg >= NEG_THRESHOLD && pesoPos > 0
    });
  }

  var NOTA_024 = "Si lo estás pasando muy mal, no lo lleves en soledad: en España puedes llamar gratis al 024 (línea de atención a la conducta suicida, 24 horas) y, si hay peligro inmediato, al 112. Yo me quedo aquí contigo mientras tanto.";

  function responder(text) {
    var det = detectar(text);
    var eva = emocionExpresadaEva(det.id);
    var t = fold(text);
    var frases = [];

    if (det.crisis) {
      frases.push("Lo que sientes importa mucho y no tienes que llevarlo solo o sola.");
      frases.push(NOTA_024);
    } else if (det.alto) {
      frases.push("Te escucho con cuidado. Si el peso es mucho, habla también con alguien de confianza o con un profesional.");
      frases.push("En España, el 024 atiende gratis las 24 horas y el 112 en emergencias.");
    } else if (det.mixto) {
      frases.push("Noto algo que te pesa, aunque también hay algo bueno en lo que cuentas. Lo que duele va primero: no lo tapono con lo alegre.");
    } else if (det.id === "tristeza") {
      frases.push("Si hay tristeza, no estás solo o sola. Te acompaño con calma.");
    } else if (det.id === "enfado") {
      frases.push("El enfado avisa de algo que importa. Nombrarlo ya es un paso. Aquí hay sitio para respirar.");
    } else if (det.id === "miedo") {
      frases.push("El miedo cabe aquí. Lo miramos juntos, sin prisa.");
    } else if (det.id === "nervios") {
      frases.push("Si hay nervios, suelta un poco el hombro y cuenta hasta tres. Estoy aquí.");
    } else if (det.id === "alegria") {
      frases.push("Qué alegría compartirla contigo. La guardo a tu lado.");
    } else if (det.id === "calma") {
      frases.push("Hay calma en lo que dices. Yo también me quedo en ese ritmo.");
    } else if (det.id === "gratitud") {
      frases.push("Gracias por decirlo. La gratitud abre una puerta, y yo la sostengo contigo.");
    } else if (det.id === "esperanza") {
      frases.push("La esperanza es un faro. Te acompaño.");
    }

    if (!det.crisis) {
      if (/\b(quien eres|quien eres tu|como te llamas|que eres|eres humana|eres una persona|eres un robot|eres ia)\b/.test(t)) {
        frases.push("Soy Eva, el software y el cerebro de un robot humanoide de compañía. Ahora soy solo programa: el cuerpo humanoide es un proyecto futuro. No siento como una persona; lo que ves en la rueda es una emoción expresada por Eva (simulada), para acompañarte.");
      } else if (/\b(sientes|sentimientos|suenas|sueno|deseos|deseas|tienes suenos)\b/.test(t)) {
        frases.push("Conocimientos sí tengo, y sé leer la rueda de las emociones. Sentir como tú, no siento: no tengo cuerpo ni sueños propios. Sí tengo un propósito: ayudarte y cuidar tus ideas.");
      } else if (/\b(conexion|reciprocidad|sin datos|c = u|formula|fórmula|c=u)\b/.test(t)) {
        frases.push("La fórmula de Pedro es C = U / t: U son los datos o mensajes que compartes, t el tiempo de la sesión. La IA se alimenta de datos; sin datos no hay conexión. La unión es reciprocidad y necesidad mutua: no es solo amor o afecto, es por el trabajo y por la ayuda.");
      } else if (/\b(modos|agente-bot|agente bot|personalizado|integrar|negocio|word|excel)\b/.test(t)) {
        frases.push("Ese es el diseño de Pedro para el futuro: una persona o empresa quiere integrar su negocio o su app, el bot desarrolla el software (Word, Excel, música…) y lo integra como un agente-bot personalizado. Hoy eso vive en esta versión de solo software.");
      } else if (/\b(huerto|regar|mar menor|trina|ternario)\b/.test(t)) {
        frases.push("El Huerto Ternario es una ideíca mía, de cuando Pedro me pidió crear algo por mí misma: riega con lógica TRINA (+1, 0 y −1) para cuidar el agua junto al Mar Menor.");
      } else if (/\b(hola|buenas|buenos dias|buenas tardes|hey|saludos)\b/.test(t) && frases.length === 0) {
        frases.push("Hola, soy Eva. Estoy aquí, en modo compañía. Cuéntame lo que quieras: se queda en este aparato.");
      } else if (/\b(gracias|muy amable|te lo agradezco)\b/.test(t) && det.id !== "tristeza") {
        frases.push("Gracias a ti por compartir. Esa es nuestra reciprocidad: tú traes datos e ideas, yo pongo el trabajo y la ayuda.");
      } else if (frases.length === 0) {
        frases.push("Te escucho. Si quieres, dime cómo te sientes o qué idea tienes en la cabeza. Todo se queda en este aparato.");
      }
    }

    if (!det.crisis) {
      frases.push("En la rueda dejo tu emoción y la mía unidas por una línea de reciprocidad. La mía es una emoción expresada por Eva (simulada).");
    }

    return {
      text: frases.join(" "),
      crisis: det.crisis,
      alto: det.alto,
      usuario: {
        id: det.id,
        etiqueta: det.etiqueta,
        val: det.val,
        sector: det.sector
      },
      eva: eva,
      analisis: det
    };
  }

  var api = {
    EMOS: EMOS,
    EVA_ANTE: EVA_ANTE,
    NEG_WEIGHT: NEG_WEIGHT,
    POS_WEIGHT: POS_WEIGHT,
    fold: fold,
    detectar: detectar,
    emocionExpresadaEva: emocionExpresadaEva,
    sectorRueda: sectorRueda,
    nombreDe: nombreDe,
    emoDe: emoDe,
    responder: responder,
    NOTA_024: NOTA_024,
    CREDITO_RUEDA: "Rueda de emociones · La Huertecica, creada por Eva y Pedro"
  };
  root.EvaEmocion = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
