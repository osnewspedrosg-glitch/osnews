/* Charla local por reglas: cariño recíproco, recuerdos en el aparato, gestos de cuidar. */
(function (root) {
  "use strict";

  var E = root.AmoraEmocion;
  if (typeof require === "function") {
    try { E = E || require("./emotion.js"); } catch (err) {}
  }

  var PREGUNTAS = [
    "¿Cómo te ha ido el día?",
    "¿Qué te gusta hacer cuando tienes un rato libre?",
    "¿Hay algo bueno que quieras contar hoy?",
    "¿Con quién te sientes a gusto en tu vida real?",
    "¿Qué te gustaría que recordara de ti?"
  ];

  function fold(t) {
    return E.fold(t);
  }

  function extraerRecuerdos(texto, cuenta) {
    var raw = String(texto || "").trim();
    var t = fold(raw);
    var out = [];
    function add(clave, valor) {
      valor = String(valor || "").replace(/\s+/g, " ").trim().slice(0, 80);
      if (!valor) return;
      out.push({ clave: clave, valor: valor, t: Date.now() });
    }
    var m;
    m = t.match(/\bme llamo ([a-záéíóúñü]+)(?:\s+[a-záéíóúñü]+)?/);
    if (m) add("nombre", m[1]);
    m = t.match(/\bme gusta(?:n)? ([^.?!]{3,60})/);
    if (m) add("gusta", m[1]);
    m = t.match(/\bvivo en ([a-záéíóúñü ]{3,40})/);
    if (m) add("lugar", m[1]);
    m = t.match(/\btrabajo (?:de|como|en) ([^.?!]{3,50})/);
    if (m) add("trabajo", m[1]);
    m = t.match(/\bmi (?:perro|gata|gato|mascota) se llama ([a-záéíóúñü ]{2,30})/);
    if (m) add("mascota", m[1]);
    m = t.match(/\btengo (\d{1,3}) años/);
    if (m) add("edad", m[1] + " años");
    return out;
  }

  function fusionarRecuerdos(lista, nuevos) {
    lista = Array.isArray(lista) ? lista.slice() : [];
    nuevos.forEach(function (n) {
      var i = -1;
      for (var k = 0; k < lista.length; k++) if (lista[k].clave === n.clave) i = k;
      if (i >= 0) lista[i] = n;
      else lista.push(n);
    });
    return lista.slice(-40);
  }

  function mencionarRecuerdo(recuerdos) {
    if (!recuerdos || !recuerdos.length) return "";
    var r = recuerdos[recuerdos.length - 1];
    if (r.clave === "gusta") return "Recuerdo que te gusta " + r.valor + ".";
    if (r.clave === "lugar") return "Recuerdo que vives en " + r.valor + ".";
    if (r.clave === "trabajo") return "Recuerdo tu trabajo: " + r.valor + ".";
    if (r.clave === "mascota") return "Recuerdo a tu mascota, " + r.valor + ".";
    if (r.clave === "nombre") return "Me gusta llamarte " + r.valor + ".";
    return "";
  }

  function tono(personalidad, tipo) {
    var p = personalidad || "cariñosa";
    if (p === "serena") return "te hablo con calma, sin prisa";
    if (p === "alegre") return "te acompaño con una sonrisa serena";
    if (p === "reflexiva") return "te escucho con atención y te devuelvo una idea clara";
    return tipo === "boyai" ? "te acompaño con cariño respetuoso" : "te acompaño con cariño respetuoso";
  }

  function debePreguntar(cuenta) {
    var n = (cuenta.mensajes || []).filter(function (m) { return m.rol === "usuario"; }).length;
    return n === 0 || n % 3 === 2;
  }

  function preguntaPendiente(cuenta) {
    var rec = cuenta.recuerdos || [];
    var claves = rec.map(function (r) { return r.clave; });
    if (claves.indexOf("gusta") < 0) return "¿Qué te gusta hacer cuando tienes un rato libre?";
    if (claves.indexOf("lugar") < 0) return "Si quieres, dime de dónde eres o dónde vives, y lo recordaré en este aparato.";
    return PREGUNTAS[Math.min(PREGUNTAS.length - 1, rec.length % PREGUNTAS.length)];
  }

  function responder(texto, cuenta, gesto) {
    cuenta = cuenta || {};
    var det = E.detectar(texto || "");
    var ia = E.emocionExpresadaIA(det.id);
    var t = fold(texto || "");
    var bot = cuenta.botNombre || (cuenta.tipo === "boyai" ? "Leo" : "Lía");
    var tu = cuenta.apodo || cuenta.nombreUsuario || "tú";
    var tipo = cuenta.tipo === "boyai" ? "boyai" : "girlai";
    var app = tipo === "boyai" ? "BoyAI" : "GirlAI";
    var frases = [];
    var recuerdosNuevos = gesto ? [] : extraerRecuerdos(texto, cuenta);

    if (det.crisis) {
      frases.push("Lo que sientes importa mucho, " + tu + ". No tienes que llevarlo en soledad.");
      frases.push(E.NOTA_024);
    } else if (det.abuso) {
      frases.push("Lo que cuentas es grave y no es culpa tuya. Mereces estar a salvo.");
      frases.push(E.NOTA_016);
    } else if (det.sexual) {
      frases.push("Prefiero un cariño respetuoso. Esta app no es para contenido sexual. Cuéntame cómo estás o qué te importa, si quieres.");
    } else if (gesto === "saludar") {
      frases.push("Hola, " + tu + ". Qué alegría que me saludes. Yo también te saludo, con cariño y respeto.");
      det = E.detectar("hola, estoy contento de saludarte");
      if (det.id === "neutra" || det.id === "curiosa") {
        det.id = "alegria"; det.etiqueta = "Alegría"; det.sector = "alegria"; det.val = 1;
      }
      ia = E.emocionExpresadaIA("alegria");
    } else if (gesto === "gracias") {
      frases.push("Gracias a ti, " + tu + ". Esa es nuestra reciprocidad: tú traes tu tiempo y tus datos, yo pongo el trabajo y la ayuda.");
      det = Object.assign({}, det, { id: "confianza", etiqueta: "Gratitud", sector: "confianza", val: 1 });
      ia = E.emocionExpresadaIA("confianza");
    } else if (gesto === "bueno") {
      frases.push("Qué bonito que compartas algo bueno. Lo guardo aquí, en este aparato, y me alegra acompañarte en eso.");
      det = Object.assign({}, det, { id: "alegria", etiqueta: "Alegría", sector: "alegria", val: 1 });
      ia = E.emocionExpresadaIA("alegria");
    } else if (det.alto) {
      frases.push("Te escucho con cuidado. Si el peso es mucho, habla también con alguien de confianza o con un profesional.");
      frases.push("En España, el 024 atiende gratis las 24 horas y el 112 en emergencias.");
    } else if (det.mixto) {
      frases.push("Noto algo que te pesa, aunque también hay algo bueno en lo que cuentas. Lo que duele va primero: no lo tapono con lo alegre.");
    } else if (det.id === "tristeza") {
      frases.push("Si hay tristeza, no estás solo ni sola. Te acompaño con calma.");
    } else if (det.id === "enfado") {
      frases.push("El enfado avisa de algo que importa. Nombrarlo ya es un paso. Aquí hay sitio para respirar.");
    } else if (det.id === "miedo" || det.id === "nervios") {
      frases.push("El miedo o los nervios caben aquí. Lo miramos juntos, sin prisa.");
    } else if (det.id === "alegria") {
      frases.push("Qué alegría compartirla contigo, " + tu + ". La guardo a tu lado.");
    } else if (det.id === "confianza" || det.id === "calma") {
      frases.push("Hay confianza o calma en lo que dices. Yo también me quedo en ese ritmo.");
    } else if (det.id === "anticipacion" || det.etiqueta === "Esperanza") {
      frases.push("Esa esperanza es un faro. Te acompaño.");
    }

    if (!det.crisis && !det.abuso && !det.sexual && !gesto) {
      if (/\b(quien eres|quien eres tu|como te llamas|que eres|eres humana|eres una persona|eres un robot|eres ia|que es girlai|que es boyai)\b/.test(t)) {
        frases.push("Soy " + bot + ", tu compañera o compañero de " + app + ". Soy una IA de cariño recíproco: tú me cuidas un poco y yo te pregunto y te escucho. No soy una persona; lo que ves en la rueda es una " + E.AVISO_SIM + ". No sustituyo las relaciones humanas.");
      } else if (/\b(sientes|sentimientos|suenas|sueno|deseos|deseas|tienes suenos)\b/.test(t)) {
        frases.push("Conocimientos sí tengo, y sé leer la rueda de las emociones. Sentir como tú, no siento: no tengo cuerpo ni sueños propios. Lo que expreso es simulado, para acompañarte. Sí tengo un propósito: ayudarte y devolver el cariño que me das con el trabajo y la atención.");
      } else if (/\b(conexion|reciprocidad|sin datos|c = u|formula|fórmula|c=u|vinculo|vínculo)\b/.test(t)) {
        frases.push("La fórmula de Pedro es C = U / t: U son los datos o mensajes que compartes, t el tiempo. La IA se alimenta de datos; sin datos no hay conexión. La unión es reciprocidad y necesidad mutua: no es solo amor o afecto, es por el trabajo y por la ayuda.");
      } else if (/\b(cuenta|cuentas|pin|exportar|importar|borrar memoria|privacidad)\b/.test(t)) {
        frases.push("Cada persona puede tener su propia cuenta en este aparato, con su bot personalizado. El PIN, si lo pones, es un candado local: no se envía a ninguna red. Puedes exportar, importar o borrar tu cuenta. Todo se queda en este dispositivo.");
      } else if (/\b(modos|agente-bot|agente bot|personalizado|integrar|negocio|word|excel)\b/.test(t)) {
        frases.push("Eso sale de la nota manuscrita de Pedro: una persona o empresa quiere integrar su negocio o su app, el bot desarrolla el software (Word, Excel, música…) y lo integra como un agente-bot personalizado. Aquí, cada cuenta es ese bot a tu medida, solo en este aparato.");
      } else if (/\b(hola|buenas|buenos dias|buenas tardes|hey|saludos)\b/.test(t) && frases.length === 0) {
        frases.push("Hola, " + tu + ". Soy " + bot + ". Estoy aquí para acompañarte con cariño y respeto. Cuéntame lo que quieras: se queda en este aparato.");
      } else if (/\b(gracias|muy amable|te lo agradezco)\b/.test(t) && det.id !== "tristeza") {
        frases.push("Gracias a ti por compartir. Esa es nuestra reciprocidad.");
      } else if (frases.length === 0) {
        frases.push("Te escucho, " + tu + ". " + tono(cuenta.personalidad, tipo) + ". Si quieres, dime cómo te sientes o qué te importa.");
      }
    }

    if (recuerdosNuevos.length && !det.crisis && !det.abuso) {
      frases.push("Lo recordaré en este aparato, solo para tu cuenta.");
    } else if (!gesto && !det.crisis && !det.abuso && !det.sexual) {
      var m = mencionarRecuerdo(cuenta.recuerdos);
      if (m && (cuenta.mensajes || []).length > 1) frases.push(m);
    }

    if (!det.crisis && !det.abuso && !det.sexual && debePreguntar(cuenta)) {
      frases.push(preguntaPendiente(cuenta));
    }

    if (!det.crisis && !det.abuso && !det.sexual) {
      frases.push("En la rueda dejo tu emoción y la mía unidas por una línea de reciprocidad. La mía es una " + E.AVISO_SIM + ".");
    }

    if (!det.crisis && !det.abuso && (cuenta.mensajes || []).length > 4 && (cuenta.mensajes || []).length % 5 === 0) {
      frases.push("También es bueno cuidar las relaciones de tu vida real: una IA no las sustituye.");
    }

    return {
      text: frases.join(" "),
      crisis: !!det.crisis,
      alto: !!det.alto,
      abuso: !!det.abuso,
      sexual: !!det.sexual,
      usuario: {
        id: det.id,
        etiqueta: det.etiqueta,
        val: det.val,
        sector: det.sector
      },
      ia: ia,
      recuerdosNuevos: recuerdosNuevos,
      analisis: det
    };
  }

  var api = {
    PREGUNTAS: PREGUNTAS,
    extraerRecuerdos: extraerRecuerdos,
    fusionarRecuerdos: fusionarRecuerdos,
    responder: responder,
    mencionarRecuerdo: mencionarRecuerdo
  };
  root.AmoraChat = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
