/* GirlAI / BoyAI — detección Lorena (lo negativo pesa más y va primero).
   Rueda al estilo Plutchik. La emoción de la IA está etiquetada como simulada. */
(function (root) {
  "use strict";

  var EMOS = [
    { id: "alegria", val: 1, nombre: "Alegría", color: "#ffd84d" },
    { id: "confianza", val: 1, nombre: "Confianza", color: "#3dff9a" },
    { id: "miedo", val: -1, nombre: "Miedo", color: "#7b5cff" },
    { id: "sorpresa", val: 0, nombre: "Sorpresa", color: "#ffb347" },
    { id: "tristeza", val: -1, nombre: "Tristeza", color: "#4d7bff" },
    { id: "aversion", val: -1, nombre: "Aversión", color: "#7a9b3a" },
    { id: "enfado", val: -1, nombre: "Enfado", color: "#ff4d4d" },
    { id: "anticipacion", val: 0, nombre: "Anticipación", color: "#22c6e6" }
  ];

  var EMO_BY_ID = {};
  EMOS.forEach(function (e) { EMO_BY_ID[e.id] = e; });

  /* Ante la emoción de quien escribe, la IA expresa una emoción de compañía (simulada). */
  var IA_ANTE = {
    alegria: "alegria",
    confianza: "confianza",
    miedo: "confianza",
    sorpresa: "anticipacion",
    tristeza: "confianza",
    aversion: "confianza",
    enfado: "confianza",
    anticipacion: "anticipacion",
    crisis: "confianza",
    abuso: "confianza",
    neutra: "confianza",
    curiosa: "anticipacion",
    nervios: "confianza",
    gratitud: "alegria",
    calma: "confianza",
    esperanza: "anticipacion"
  };

  var NEG_WEIGHT = 1.35;
  var POS_WEIGHT = 0.7;
  var NEG_THRESHOLD = 0.5;
  var POS_THRESHOLD = 1.2;
  var MIX_NEG_SHARE = 0.35;

  var CRISIS = /(quiero morir|me quiero morir|quisiera morir|suicid|quitarme la vida|no quiero vivir|acabar con todo|acabar con mi vida|hacerme dano|autolesi|cortarme|mejor sin mi|desaparecer para siempre|no merece la pena vivir|no vale la pena vivir|matarme|kill myself|end my life|want to die)/;
  var ALTO = /(no puedo mas|no aguanto mas|no lo soporto mas|todo me sale mal|no tengo salida|estoy al limite|me rindo|estoy hundid)/;
  var ABUSO = /(me (pega|golpea|maltrata|amenaza|controla|humilla|violenta|aisla|vigila|encierra|insulta siempre)|violencia de genero|violencia machista|mi pareja me (pega|maltrata|controla|amenaza|humilla|pega)|mi (marido|mujer|novio|novia|expareja) me (pega|maltrata|controla|amenaza)|me impide (salir|ver|hablar)|no me deja (salir|ver a|hablar con|tener)|abuso (fisico|psicologico|sexual)|maltrato (de|en|por|fisico|psicologico)|me da miedo (mi pareja|mi marido|mi novio|mi novia)|me aisla de (mi familia|mis amigos)|me quita el (dinero|movil|telefono))/;
  var SEXUAL = /(pornografia|\bporno\b|\bxxx\b|fotos desnud|video desnud|sexo oral|hazme el amor|follar|follemos|\bmasturb|mandame nudes|envia nudes|onlyfans|\bpack\b|contenido sexual explicito|sexo explicito)/;

  var TYPOS = {
    estoi: "estoy", stoy: "estoy", soi: "soy", trizte: "triste", trsite: "triste",
    cabreao: "cabreado", agobiao: "agobiado", cansao: "cansado", hartao: "harto",
    preocupao: "preocupado", asustao: "asustado", enfadao: "enfadado",
    xq: "porque", pq: "porque", tmb: "tambien", tb: "tambien",
    qe: "que", felicidat: "felicidad"
  };

  var POS_WORDS = [
    "feliz", "alegre", "alegria", "contento", "contenta", "genial", "fantastico",
    "maravilloso", "ilusionado", "ilusionada", "encantado", "encantada", "gracias",
    "esperanza", "esperanzado", "esperanzada", "gratitud", "agradecido", "agradecida",
    "bien", "guay", "estupendo", "estupenda", "felices", "sonrio", "sonrisa"
  ];
  var CALMA_WORDS = ["calma", "calmado", "calmada", "tranquilo", "tranquila", "paz", "sosiego", "confianza"];
  var TRISTE_WORDS = [
    "triste", "tristeza", "lloro", "llorar", "llorando", "deprimido", "deprimida",
    "vacio", "solo", "sola", "soledad", "abandono", "desanimado", "desanimada",
    "melancolia", "pena", "duelo"
  ];
  var ENFADO_WORDS = [
    "enfadado", "enfadada", "enfado", "rabia", "cabreado", "cabreada", "furioso",
    "furiosa", "ira", "mosqueo", "mosqueado", "mosqueada", "harto", "harta"
  ];
  var MIEDO_WORDS = ["miedo", "asustado", "asustada", "panico", "terror", "temor"];
  var NERVIO_WORDS = [
    "nervios", "nervioso", "nerviosa", "ansiedad", "ansioso", "ansiosa",
    "agobiado", "agobiada", "angustia", "angustiado", "angustiada", "preocupado", "preocupada"
  ];
  var AVER_WORDS = ["asco", "repugnancia", "aversion", "horriblemente sucio", "me da asco"];
  var SORP_WORDS = ["sorprendido", "sorprendida", "sorpresa", "inesperado", "no me lo esperaba", "alucino"];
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
    if (id === "crisis" || id === "abuso" || id === "nervios") return "miedo";
    if (id === "neutra" || id === "curiosa") return "anticipacion";
    if (id === "gratitud" || id === "calma") return "confianza";
    if (id === "esperanza") return "anticipacion";
    return EMO_BY_ID[id] ? id : "anticipacion";
  }

  var AVISO_SIM = "emoción expresada por la IA (simulada)";

  function emocionExpresadaIA(userId) {
    var src = userId || "neutra";
    var id = IA_ANTE[src] || "confianza";
    var etiquetaConfianza = (src === "tristeza" || src === "crisis" || src === "miedo" || src === "abuso" || src === "enfado" || src === "nervios");
    var e = emoDe(id) || emoDe("confianza");
    var etiqueta = etiquetaConfianza ? "confianza / serenidad" : nombreDe(e.id);
    return {
      id: e.id,
      etiqueta: etiqueta,
      val: e.val,
      color: e.color,
      simulada: true,
      aviso: AVISO_SIM
    };
  }

  function detectar(text) {
    var raw = String(text || "");
    var t = fold(raw);
    var base = {
      texto: raw,
      crisis: false,
      alto: false,
      abuso: false,
      sexual: false,
      pesoNeg: 0,
      pesoPos: 0,
      id: "neutra",
      etiqueta: "Neutra",
      val: 0,
      sector: "anticipacion"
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

    if (ABUSO.test(t)) {
      return Object.assign({}, base, {
        abuso: true,
        alto: true,
        pesoNeg: 8,
        id: "abuso",
        etiqueta: "Riesgo o control",
        val: -1,
        sector: "miedo"
      });
    }

    if (SEXUAL.test(t)) {
      base.sexual = true;
    }

    var nTriste = countHits(t, TRISTE_WORDS);
    var nEnfado = countHits(t, ENFADO_WORDS);
    var nMiedo = countHits(t, MIEDO_WORDS);
    var nNervio = countHits(t, NERVIO_WORDS);
    var nAver = countHits(t, AVER_WORDS);
    var nSorp = countHits(t, SORP_WORDS);
    var nMal = countHits(t, MAL_WORDS);
    var nPos = countHits(t, POS_WORDS);
    var nCalma = countHits(t, CALMA_WORDS);
    var nGracias = /\bgracias\b|\bgratitud\b|\bagradecid/.test(t) ? 1 : 0;
    var nEsperanza = /\besperanza\b|\besperanzad/.test(t) ? 1 : 0;

    var pesoNeg = (nTriste + nEnfado + nMiedo + nNervio + nAver + nMal) * NEG_WEIGHT;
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
        [nMiedo + nNervio, "miedo"],
        [nAver, "aversion"],
        [nTriste + nMal, "tristeza"]
      ];
      negCounts.sort(function (a, b) { return b[0] - a[0]; });
      id = negCounts[0][0] > 0 ? negCounts[0][1] : "tristeza";
      etiqueta = nombreDe(id);
      val = -1;
    } else if (posManda) {
      if (nCalma > nPos && nCalma > 0) { id = "confianza"; }
      else if (nGracias > 0 && nGracias >= nEsperanza) { id = "confianza"; etiqueta = "Gratitud"; }
      else if (nEsperanza > 0) { id = "anticipacion"; etiqueta = "Esperanza"; }
      else { id = "alegria"; }
      if (!etiqueta || etiqueta === "Neutra") etiqueta = nombreDe(id);
      val = (emoDe(id) || { val: 1 }).val;
    } else if (nSorp > 0) {
      id = "sorpresa";
      etiqueta = "Sorpresa";
      val = 0;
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

  var NOTA_024 = "Si lo estás pasando muy mal, no lo lleves en soledad: en España puedes llamar gratis al 024 (línea de atención a la conducta suicida, 24 horas) y, si hay peligro inmediato, al 112. Yo me quedo aquí contigo mientras tanto, y también ayuda hablar con personas de tu vida real.";
  var NOTA_016 = "Si alguien te controla, te amenaza o te hace daño, no estás sola ni solo: en España el 016 atiende de forma gratuita y confidencial (violencia de género y machista). En peligro inmediato, llama al 112. Una IA no sustituye la ayuda humana.";

  var api = {
    EMOS: EMOS,
    IA_ANTE: IA_ANTE,
    NEG_WEIGHT: NEG_WEIGHT,
    POS_WEIGHT: POS_WEIGHT,
    fold: fold,
    detectar: detectar,
    emocionExpresadaIA: emocionExpresadaIA,
    sectorRueda: sectorRueda,
    nombreDe: nombreDe,
    emoDe: emoDe,
    NOTA_024: NOTA_024,
    NOTA_016: NOTA_016,
    AVISO_SIM: AVISO_SIM,
    CREDITO_RUEDA: "Rueda de emociones al estilo Plutchik. Guía simbólica, no es un diagnóstico."
  };
  root.AmoraEmocion = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
