package com.osnews.anibal;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Understands the bot's Spanish commands with simple rules, on the device. No AI model and no network:
 * anything it does not understand is answered honestly ("no lo sé") with an offer to search or ask Grok.
 */
final class BotBrain {
  private BotBrain() {}

  enum Type {
    HELP, OPEN, NEW_TAB, INCOGNITO, SEARCH, SUMMARY, READ, STOP_READING, BOOKMARK, BOOKMARKS, HISTORY, TABS,
    CLOSE_TAB, BACK, FORWARD, RELOAD, HOME, FACTCHECK, GROK, SUGGEST, FIND, DESKTOP, SHARE, DOWNLOADS,
    SETTINGS, AGENDA, WISHES, NEWS, TRANSLATE, COMPARE, READER, FOCUS, DATES, ASK_PAGE, GREETING, THANKS, WHO, UNKNOWN
  }

  static final class Cmd {
    final Type type;
    final String arg;
    Cmd(Type type, String arg) {
      this.type = type;
      this.arg = arg == null ? "" : arg.trim();
    }
    @Override public String toString() {
      return type + (arg.isEmpty() ? "" : ":" + arg);
    }
  }

  /** Known names the user may say instead of an address. Keys are folded (no accents, lowercase). */
  static final Map<String, String> SITES = new LinkedHashMap<String, String>();
  static {
    String s = Smart.SITE;
    SITES.put("osnews tv world", s + "tv-world/");
    SITES.put("tv world", s + "tv-world/");
    SITES.put("tv world ligera", s + "tv-world/ligera/");
    SITES.put("osnews", s + "anibal/");
    SITES.put("inicio", s + "anibal/");
    SITES.put("azum", s + "azum/");
    SITES.put("museos", s + "museos/");
    SITES.put("canales", s + "canales/");
    SITES.put("debates", s + "chat-debate/");
    SITES.put("eva", s + "eva-robot/");
    SITES.put("girlai", s + "girlai/");
    SITES.put("boyai", s + "boyai/");
    SITES.put("x osnews", "https://x.com/Osnewsmaygrok");
    SITES.put("efe", "https://efe.com/");
    SITES.put("agencia efe", "https://efe.com/");
    SITES.put("rtve", "https://www.rtve.es/noticias/");
    SITES.put("el pais", "https://elpais.com/");
    SITES.put("el mundo", "https://www.elmundo.es/");
    SITES.put("abc", "https://www.abc.es/");
    SITES.put("la verdad", "https://www.laverdad.es/");
    SITES.put("europa press", "https://www.europapress.es/");
    SITES.put("eldiario", "https://www.eldiario.es/");
    SITES.put("20 minutos", "https://www.20minutos.es/");
    SITES.put("bbc", "https://www.bbc.com/mundo");
    SITES.put("euronews", "https://es.euronews.com/");
    SITES.put("france 24", "https://www.france24.com/es/");
    SITES.put("dw", "https://www.dw.com/es/");
    SITES.put("reuters", "https://www.reuters.com/");
    SITES.put("maldita", "https://maldita.es/");
    SITES.put("newtral", "https://www.newtral.es/");
    SITES.put("wikipedia", "https://es.wikipedia.org/");
    SITES.put("rae", "https://dle.rae.es/");
    SITES.put("aemet", "https://www.aemet.es/");
    SITES.put("el tiempo", "https://www.aemet.es/");
    SITES.put("youtube", "https://www.youtube.com/");
    SITES.put("x", "https://x.com/");
    SITES.put("twitter", "https://x.com/");
    SITES.put("grok", "https://grok.com/");
    SITES.put("starlink", "https://www.starlink.com/");
  }

  static final Pattern P_NEW_TAB = Pattern.compile(
      "^(?:abre(?:me)?|abrir|crea|pon(?:me)?)\\s+(?:una\\s+)?(?:nueva\\s+)?pestana(?:\\s+nueva)?(?:\\s+(?:con|de|en|para|a)\\s+(.+)|\\s+(.+))?$");
  static final Pattern P_INCOG = Pattern.compile(
      "^(?:abre(?:me)?|abrir|modo|nueva|pon)?\\s*(?:una\\s+)?(?:nueva\\s+)?(?:pestana\\s+)?(?:de\\s+|en\\s+)?(?:incognito|privad[ao])(?:\\s+(?:con|de|en)\\s+(.+))?$");
  static final Pattern P_OPEN = Pattern.compile("^(?:abre(?:me)?|abrir|ve\\s+a|vete\\s+a|ir\\s+a|llevame\\s+a|entra\\s+en|carga|visita|pon(?:me)?)\\s+(.+)$");
  static final Pattern P_SEARCH = Pattern.compile("^(?:busca(?:me)?|buscar|googlea|encuentra)\\s+(?:en\\s+internet\\s+|en\\s+la\\s+web\\s+)?(.+)$");
  static final Pattern P_GROK = Pattern.compile("^(?:pregunta(?:le)?\\s+a\\s+grok|preguntar\\s+a\\s+grok|grok|dile\\s+a\\s+grok|consulta\\s+a\\s+grok)[\\s,:]*(.*)$");
  static final Pattern P_FIND = Pattern.compile("^(?:busca|encuentra|buscar)\\s+(?:en\\s+(?:la|esta)\\s+pagina|aqui)\\s+(.+)$");

  static Cmd parse(String raw) {
    String t = Smart.fold(raw).trim()
        .replaceAll("^[¿¡\\s]+", "")
        .replaceAll("[.!\\s]+$", "")
        .replaceAll("^(?:oye|hola|por favor|porfa|may|eva|bot|anibal)[,\\s]+", "")
        .replaceAll("[,\\s]+(?:por favor|porfa)$", "")
        .trim();
    String orig = raw == null ? "" : raw.trim();
    if (t.isEmpty()) return new Cmd(Type.HELP, "");

    if (t.matches("^(?:hola|buenas|buenos dias|buenas tardes|buenas noches|hey|que tal)$")) return new Cmd(Type.GREETING, "");
    if (t.matches("^(?:gracias|muchas gracias|vale gracias|genial|perfecto)$")) return new Cmd(Type.THANKS, "");
    if (t.matches("^(?:ayuda|help|que sabes hacer\\??|que puedes hacer\\??|comandos|como funcionas\\??)$")) return new Cmd(Type.HELP, "");
    if (t.matches("^(?:quien eres\\??|que eres\\??|como te llamas\\??)$")) return new Cmd(Type.WHO, "");

    Matcher m = P_FIND.matcher(t);
    if (m.matches()) return new Cmd(Type.FIND, tail(orig, m.group(1)));
    m = P_GROK.matcher(t);
    if (m.matches()) return new Cmd(Type.GROK, tail(orig, m.group(1)));
    m = P_INCOG.matcher(t);
    if (m.matches()) return new Cmd(Type.INCOGNITO, target(m.group(1)));
    m = P_NEW_TAB.matcher(t);
    if (m.matches()) return new Cmd(Type.NEW_TAB, target(m.group(1) != null ? m.group(1) : m.group(2)));

    if (t.matches("^(?:(?:mi\\s+|ver\\s+(?:la\\s+|mi\\s+)?|abre\\s+(?:la\\s+|mi\\s+)?)?agenda|mis\\s+fechas|fechas)$")) return new Cmd(Type.AGENDA, "");
    if (t.matches("^(?:(?:mis\\s+|ver\\s+(?:mis\\s+)?)?(?:deseos|ofertas))$")) return new Cmd(Type.WISHES, "");
    if (t.matches("^(?:noticias|titulares|modo\\s+may(?:\\s+noticias)?|que\\s+pasa\\s+hoy|noticias\\s+de\\s+hoy|dame\\s+las\\s+noticias)\\??$")) return new Cmd(Type.NEWS, "");
    if (t.matches("^(?:traduce(?:la|me)?(?:\\s+(?:esta|la)\\s+pagina)?|traducir(?:\\s+pagina)?)$")) return new Cmd(Type.TRANSLATE, "");
    if (t.matches("^(?:compara(?:r)?\\s+(?:las\\s+)?fuentes|otras\\s+fuentes|que\\s+dicen\\s+otros(?:\\s+medios)?)\\??$")) return new Cmd(Type.COMPARE, "");
    if (t.matches("^(?:lectura\\s+facil|modo\\s+lectura|letra\\s+grande)$")) return new Cmd(Type.READER, "");
    if (t.matches("^(?:modo\\s+concentracion|concentracion|bloquea\\s+distracciones)$")) return new Cmd(Type.FOCUS, "");
    if (t.matches("^(?:(?:hay\\s+)?fechas(?:\\s+en\\s+esta\\s+pagina)?|guarda\\s+la\\s+fecha)\\??$")) return new Cmd(Type.DATES, "");
    Cmd ml = multi(t, orig);
    if (ml != null) return ml;

    if (t.matches("^(?:resume(?:la|me)?(?:\\s+(?:esta|la)\\s+pagina)?|resumen(?:\\s+de\\s+(?:esta|la)\\s+pagina)?|haz(?:me)?\\s+un\\s+resumen.*|de\\s+que\\s+va(?:\\s+esta\\s+pagina)?\\??)$"))
      return new Cmd(Type.SUMMARY, "");
    if (t.matches("^(?:para(?:\\s+de\\s+leer)?|calla(?:te)?|silencio|deja\\s+de\\s+leer|stop)$")) return new Cmd(Type.STOP_READING, "");
    if (t.matches("^(?:lee(?:me)?(?:la)?(?:\\s+(?:esta|la)\\s+pagina)?(?:\\s+en\\s+voz\\s+alta)?|leer(?:\\s+en\\s+voz\\s+alta)?)$")) return new Cmd(Type.READ, "");
    if (t.matches("^(?:guarda(?:la|me)?(?:\\s+(?:esta|la)\\s+pagina)?(?:\\s+en\\s+marcadores)?|marca(?:\\s+(?:esta|la)\\s+pagina)?|anade(?:la)?\\s+a\\s+marcadores|marcador)$"))
      return new Cmd(Type.BOOKMARK, "");
    if (t.matches("^(?:(?:mis\\s+|ver\\s+|abre\\s+)?marcadores|favoritos)$")) return new Cmd(Type.BOOKMARKS, "");
    if (t.matches("^(?:(?:mi\\s+|ver\\s+|abre\\s+(?:el\\s+)?)?historial)$")) return new Cmd(Type.HISTORY, "");
    if (t.matches("^(?:(?:mis\\s+|ver\\s+(?:las\\s+)?)?pestanas|cambia(?:r)?\\s+de\\s+pestana)$")) return new Cmd(Type.TABS, "");
    if (t.matches("^(?:cierra(?:r)?\\s+(?:esta\\s+|la\\s+)?pestana)$")) return new Cmd(Type.CLOSE_TAB, "");
    if (t.matches("^(?:atras|vuelve(?:\\s+atras)?|volver|pagina\\s+anterior)$")) return new Cmd(Type.BACK, "");
    if (t.matches("^(?:adelante|siguiente|pagina\\s+siguiente)$")) return new Cmd(Type.FORWARD, "");
    if (t.matches("^(?:recarga(?:r)?(?:\\s+la\\s+pagina)?|actualiza(?:r)?)$")) return new Cmd(Type.RELOAD, "");
    if (t.matches("^(?:inicio|pagina\\s+de\\s+inicio|ve\\s+al\\s+inicio|casa)$")) return new Cmd(Type.HOME, "");
    if (t.matches("^(?:(?:es\\s+)?fiable|es\\s+verdad|es\\s+cierto|es\\s+bulo|verifica(?:la|r)?(?:\\s+esta\\s+pagina)?|comprueba(?:\\s+si\\s+es\\s+verdad)?|(?:esta\\s+)?(?:pagina|noticia)\\s+es\\s+fiable)\\??$"))
      return new Cmd(Type.FACTCHECK, "");
    if (t.matches("^(?:sugerencias|recomiendame(?:\\s+algo)?|que\\s+me\\s+recomiendas\\??|que\\s+leo\\??|sugiere(?:me)?\\s+algo)$")) return new Cmd(Type.SUGGEST, "");
    if (t.matches("^(?:version\\s+(?:de\\s+)?escritorio|modo\\s+escritorio|vista\\s+de\\s+(?:escritorio|ordenador)|version\\s+movil)$")) return new Cmd(Type.DESKTOP, "");
    if (t.matches("^(?:comparte(?:la)?(?:\\s+esta\\s+pagina)?|compartir)$")) return new Cmd(Type.SHARE, "");
    if (t.matches("^(?:descargas|mis\\s+descargas|ver\\s+descargas)$")) return new Cmd(Type.DOWNLOADS, "");
    if (t.matches("^(?:ajustes|configuracion|opciones)$")) return new Cmd(Type.SETTINGS, "");

    m = P_SEARCH.matcher(t);
    if (m.matches()) return new Cmd(Type.SEARCH, tail(orig, m.group(1)));
    m = P_OPEN.matcher(t);
    if (m.matches()) return new Cmd(Type.OPEN, target(m.group(1)));

    if (orig.endsWith("?") || orig.endsWith("？") || orig.endsWith("؟") || t.matches("^(?:what|who|when|where|how|why|which|qui|quoi|quand|ou|comment|pourquoi|wer|was|wann|wo|wie|warum|o\\s+que|quem|quando|onde|porque|chi|cosa|quando|dove|perche|ماذا|من|متى|أين|كيف|لماذا)\\b.*") || t.matches("^(?:que|quien|quienes|cuando|donde|como|por\\s+que|cuanto|cuanta|cuantos|cuantas|cual|cuales|dime|explica(?:me)?)\\b.*"))
      return new Cmd(Type.ASK_PAGE, orig);
    if (AnibalLogic.isWebUrl(orig) || AnibalLogic.isBareHost(orig)) return new Cmd(Type.OPEN, orig);
    return new Cmd(Type.UNKNOWN, orig);
  }

  /** Recovers the original (accented) text of the tail the regex matched on the folded text. */
  static String tail(String orig, String foldedTail) {
    if (foldedTail == null || foldedTail.isEmpty()) return "";
    String o = orig.replaceAll("[.!\\s]+$", "").trim();
    if (o.length() >= foldedTail.length()) {
      String cand = o.substring(o.length() - foldedTail.length());
      if (Smart.fold(cand).equals(foldedTail)) return cand.trim();
    }
    return foldedTail;
  }

  static String target(String s) {
    if (s == null) return "";
    return s.trim().replaceAll("^(?:la\\s+(?:web|pagina)\\s+de\\s+|la\\s+web\\s+|la\\s+pagina\\s+|el\\s+|la\\s+)", "").trim();
  }

  /** URL for something the user named: a known site, an address, or null if it should be searched. */
  static String siteUrl(String name) {
    if (name == null) return null;
    String n = Smart.fold(name).trim();
    if (n.isEmpty()) return null;
    String known = SITES.get(n);
    if (known != null) return known;
    if (AnibalLogic.isWebUrl(name.trim())) return name.trim();
    if (AnibalLogic.isBareHost(n)) return "https://" + n;
    return null;
  }


  /** Simple commands in the 8 languages (folded). Matched as the whole text or as its start. */
  static final Object[][] PHRASES = {
      {Type.SUMMARY, "summarize|summarise|summary|summarize this page|resume|resumer|resume la page|resume cette page|zusammenfassen|zusammenfassung|fasse zusammen|resumir|resumo|resuma|resuma a pagina|riassumi|riassunto|riassumi la pagina|لخص|لخص الصفحة|ملخص|总结|摘要|总结这个页面"},
      {Type.READ, "read|read aloud|read it|lis|lire|lis la page|vorlesen|lies vor|ler|leia|le em voz alta|leggi|leggi ad alta voce|اقرأ|اقرا|朗读|读出来"},
      {Type.STOP_READING, "stop reading|stop|tais-toi|arrete|stopp|hor auf|para de ler|pare|basta|smetti|توقف|停止|别读了"},
      {Type.BOOKMARK, "bookmark|save this page|save page|bookmark this|ajoute aux favoris|enregistre la page|lesezeichen|seite speichern|guardar pagina|salvar pagina|adicionar aos favoritos|segnalibro|salva la pagina|احفظ الصفحة|收藏|保存页面"},
      {Type.BOOKMARKS, "bookmarks|my bookmarks|favoris|mes favoris|lesezeichen anzeigen|favoritos|meus favoritos|preferiti|i miei segnalibri|المفضلة|书签"},
      {Type.HISTORY, "history|historique|verlauf|historico|cronologia|السجل|历史|历史记录"},
      {Type.TABS, "tabs|my tabs|onglets|mes onglets|tabs anzeigen|abas|separadores|schede|علامات التبويب|标签页"},
      {Type.CLOSE_TAB, "close tab|close this tab|ferme l'onglet|ferme cet onglet|tab schliessen|fechar aba|fechar separador|chiudi scheda|chiudi la scheda|اغلق علامة التبويب|关闭标签|关闭标签页"},
      {Type.BACK, "back|go back|retour|zuruck|voltar|indietro|رجوع|返回|后退"},
      {Type.FORWARD, "forward|avancer|vorwarts|avancar|avanti|للأمام|前进"},
      {Type.RELOAD, "reload|refresh|recharger|actualiser|neu laden|aktualisieren|recarregar|atualizar|ricarica|aggiorna|اعادة تحميل|刷新"},
      {Type.HOME, "home|start page|accueil|startseite|inicio|pagina inicial|home page|الرئيسية|主页|首页"},
      {Type.FACTCHECK, "is it reliable|is this true|fact check|fact-check|est-ce fiable|c'est vrai|verifier|ist das wahr|faktencheck|e verdade|e confiavel|verificar|e vero|e affidabile|verifica|هل هذا صحيح|تحقق|是真的吗|核实|可靠吗"},
      {Type.SUGGEST, "suggestions|recommend something|what should i read|suggestions pour moi|que me conseilles-tu|vorschlage|empfiehl mir etwas|sugestoes|recomenda-me algo|suggerimenti|consigliami qualcosa|اقتراحات|推荐|给我推荐"},
      {Type.DESKTOP, "desktop site|desktop mode|version ordinateur|site pour ordinateur|desktop-version|desktopversion|versao para computador|versione desktop|نسخة سطح المكتب|桌面版"},
      {Type.SHARE, "share|share this page|partager|teilen|compartilhar|partilhar|condividi|شارك|分享"},
      {Type.DOWNLOADS, "downloads|my downloads|telechargements|herunterladen|downloads anzeigen|transferencias|scaricati|download|التنزيلات|下载"},
      {Type.SETTINGS, "settings|parametres|reglages|einstellungen|configuracoes|definicoes|impostazioni|الإعدادات|الاعدادات|设置"},
      {Type.AGENDA, "agenda|my agenda|calendar|my dates|mon agenda|kalender|termine|minha agenda|la mia agenda|التقويم|المفكرة|日程|我的日程"},
      {Type.WISHES, "my wishes|my deals|deals|mes envies|offres|meine wunsche|angebote|meus desejos|ofertas|i miei desideri|offerte|عروض|رغباتي|心愿单|优惠"},
      {Type.NEWS, "news|headlines|today's news|actualites|les titres|nachrichten|schlagzeilen|noticias|manchetes|notizie|titoli|اخبار|الأخبار|新闻|头条"},
      {Type.TRANSLATE, "translate|translate this page|traduire|traduis la page|ubersetzen|ubersetze die seite|traduzir|traduza a pagina|traduci|traduci la pagina|ترجم|ترجم الصفحة|翻译|翻译页面"},
      {Type.COMPARE, "compare sources|other sources|comparer les sources|autres sources|quellen vergleichen|andere quellen|comparar fontes|outras fontes|confronta le fonti|altre fonti|قارن المصادر|مصادر أخرى|比较来源|其他来源"},
      {Type.READER, "reader mode|easy reading|big text|lecture facile|mode lecture|leichte lesbarkeit|lesemodus|leitura facil|modo leitura|lettura facile|modalita lettura|قراءة سهلة|阅读模式|简易阅读"},
      {Type.FOCUS, "focus mode|focus|mode concentration|konzentrationsmodus|fokus|modo concentracao|modalita concentrazione|وضع التركيز|专注模式"},
      {Type.DATES, "dates on this page|any dates|dates dans la page|daten auf der seite|datas nesta pagina|date nella pagina|تواريخ الصفحة|页面日期"},
      {Type.INCOGNITO, "incognito|private tab|new private tab|navigation privee|onglet prive|privater tab|inkognito|aba anonima|navegacao privada|scheda in incognito|navigazione in incognito|تصفح خفي|无痕|隐身模式"},
      {Type.HELP, "help|what can you do|aide|que sais-tu faire|hilfe|was kannst du|ajuda|o que sabes fazer|o que voce faz|aiuto|cosa sai fare|مساعدة|ماذا تستطيع|帮助|你能做什么"},
      {Type.GREETING, "hello|hi|hey|good morning|bonjour|salut|bonsoir|hallo|guten morgen|guten tag|ola|bom dia|boa tarde|ciao|buongiorno|buonasera|مرحبا|السلام عليكم|你好|您好|早上好"},
      {Type.THANKS, "thanks|thank you|merci|danke|obrigado|obrigada|grazie|شكرا|谢谢"},
      {Type.WHO, "who are you|what are you|qui es-tu|wer bist du|quem es tu|quem e voce|chi sei|من أنت|你是谁"},
  };

  static final String[][] PREFIXES = {
      {"NEW_TAB", "new tab with |open a new tab with |new tab |nouvel onglet avec |ouvre un nouvel onglet avec |nouvel onglet |neuer tab mit |offne einen neuen tab mit |neuer tab |nova aba com |novo separador com |abre um separador com |nova aba |nuova scheda con |apri una nuova scheda con |nuova scheda |علامة تبويب جديدة مع |新标签页打开|新标签打开|新标签 "},
      {"GROK", "ask grok |ask grok about |demande a grok |frag grok |pergunta ao grok |pergunte ao grok |chiedi a grok |اسأل جروك |اسأل grok |问grok|问 grok "},
      {"FIND", "find on page |find in page |cherche dans la page |suche auf der seite |procura na pagina |cerca nella pagina |ابحث في الصفحة |在页面中查找"},
      {"SEARCH", "search for |search |look up |find |google |cherche |recherche |suche nach |suche |such |pesquisa |pesquise |procura |procure |cerca |ابحث عن |ابحث |搜索|搜|查找|查一下"},
      {"OPEN", "open |go to |visit |take me to |ouvre |va sur |aller sur |aller a |offne |gehe zu |geh zu |abra |abre |vai para |ir para |apri |vai su |vai a |افتح |اذهب الى |اذهب إلى |打开|去"},
  };

  static Cmd multi(String t, String orig) {
    for (Object[] row : PHRASES) {
      for (String raw : ((String) row[1]).split("\\|")) {
        String ph = Smart.fold(raw);
        if (t.equals(ph) || t.equals(ph + "?") || (ph.matches(".*[\\u0600-\\u06ff\\u4e00-\\u9fff].*") && t.startsWith(ph) && t.length() <= ph.length() + 6)) {
          return new Cmd((Type) row[0], "");
        }
      }
    }
    for (String[] row : PREFIXES) {
      for (String rawPx : row[1].split("\\|")) {
        String px = Smart.fold(rawPx);
        if (px.trim().isEmpty()) continue;
        if (t.startsWith(px) && t.length() > px.length()) {
          String rest = tail(orig, t.substring(px.length()).trim());
          Type ty = Type.valueOf(row[0]);
          if (ty == Type.OPEN || ty == Type.NEW_TAB) rest = target(rest);
          return new Cmd(ty, rest);
        }
      }
    }
    return null;
  }

  static final String HELP_TEXT =
      "Puedo hacer esto (escribe o pulsa 🎤):\n"
      + "• «abre una pestaña con EFE» · «ve a rtve» · «busca precio de la luz»\n"
      + "• «resume esta página» · «léela en voz alta» · «para»\n"
      + "• Preguntas sobre la página: «¿quién gana?» (respondo con frases copiadas de la página)\n"
      + "• «guarda esta página» · «marcadores» · «historial» · «pestañas» · «cierra pestaña»\n"
      + "• «¿es fiable?» (abro verificadores; yo no doy veredictos)\n"
      + "• «pregunta a Grok …» (abre Grok con tu propia cuenta para respuestas de IA de verdad)\n"
      + "• «incógnito» · «versión de escritorio» · «sugerencias» · «atrás» · «recarga»\n"
      + "Todo se queda en este dispositivo. Si no sé algo, te lo digo.";
}
