package com.osnews.anibal;

import java.security.MessageDigest;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * On-device "smart" features of Aníbal 2.0, pure Java (no Android, no network, no AI model):
 * extractive summaries, extractive answers from the page text, fact-check search links,
 * section suggestions from local history, and PIN hashing for local bot accounts.
 * Nothing here invents text: every sentence it returns is copied from the page.
 */
final class Smart {
  private Smart() {}

  static final Set<String> STOP = new HashSet<String>(Arrays.asList((
      "a al algo algun alguna algunas alguno algunos ante antes aqui asi aun aunque cada como con contra cual cuales "
      + "cuando de del desde donde dos el ella ellas ellos en entre era eran es esa esas ese eso esos esta estaba "
      + "estan estar este esto estos fue fueron ha han hasta hay la las le les lo los mas me mi mientras muy nada ni "
      + "no nos o os otra otras otro otros para pero poco por porque que quien quienes se sea segun ser si sido sin "
      + "sobre solo son su sus tambien tan tanto te tiene tienen todo todos tras tu tus un una unas uno unos y ya yo "
      + "the of and to in is it that for on with as was are be this by from at or an have has not but "
      + "dime explica pagina esta este cual cuanto cuanta cuantos cuantas puedes sabes decir dice "
      + "what who when where why how which does did can could would should will about into than then them they their there "
      + "les des une est pour pas que qui dans sur avec plus par mais sont ont aux cette ces quoi quand comment pourquoi "
      + "der die das und ist nicht ein eine mit von den dem auf fur sich auch wie was wer wann warum wird sind "
      + "uma com nao para mais como por dos das sao foi pelo pela isso quem quando onde "
      + "che non per con una sono del della dei gli alla come anche piu chi cosa quando dove perche "
      + "في من على الى إلى عن مع هذا هذه التي الذي ما ماذا متى أين كيف لماذا هل").split(" ")));

  static boolean isCjk(char c) {
    return c >= 0x4e00 && c <= 0x9fff;
  }

  /** Lowercase, without accents. */
  static String fold(String s) {
    if (s == null) return "";
    String n = Normalizer.normalize(s.toLowerCase(Locale.ROOT), Normalizer.Form.NFD);
    return n.replaceAll("\\p{M}+", "");
  }

  /** Like fold() but keeps exactly one output char per input char, so offsets stay valid. */
  static String foldKeep(String s) {
    if (s == null) return "";
    StringBuilder b = new StringBuilder(s.length());
    for (int i = 0; i < s.length(); i++) {
      char c = s.charAt(i);
      String n = Normalizer.normalize(String.valueOf(c).toLowerCase(Locale.ROOT), Normalizer.Form.NFD).replaceAll("\\p{M}+", "");
      b.append(n.isEmpty() ? c : n.charAt(0));
    }
    return b.toString();
  }

  static List<String> tokens(String s) {
    List<String> out = new ArrayList<String>();
    for (String w : fold(s).split("[^\\p{L}\\p{N}]+")) {
      boolean cjk = false;
      for (int i = 0; i < w.length(); i++) if (isCjk(w.charAt(i))) { cjk = true; break; }
      if (cjk) {
        // Chinese has no spaces: use character bigrams of each run.
        for (int i = 0; i + 1 < w.length(); i++) {
          if (isCjk(w.charAt(i)) && isCjk(w.charAt(i + 1))) out.add(w.substring(i, i + 2));
        }
        continue;
      }
      if (w.length() >= 3 && !STOP.contains(w)) out.add(w);
    }
    return out;
  }

  /** Very small Spanish stemmer: enough to match "elecciones" with "elección". */
  static String stem(String w) {
    String[] suf = {"aciones", "iciones", "amente", "mente", "acion", "icion", "ciones", "cion", "idades", "idad",
        "ismos", "ismo", "istas", "ista", "es", "s"};
    for (String x : suf) {
      if (w.length() > x.length() + 3 && w.endsWith(x)) return w.substring(0, w.length() - x.length());
    }
    return w;
  }

  /** Splits page text into readable sentences (drops menus, very short or very long lines). */
  static List<String> sentences(String text) {
    List<String> out = new ArrayList<String>();
    if (text == null) return out;
    for (String block : text.split("\\n+")) {
      String b = block.trim().replaceAll("\\s+", " ");
      boolean cjkBlock = b.length() > 0 && countCjk(b) * 3 > b.length();
      if (b.length() < (cjkBlock ? 15 : 40)) continue;
      for (String s : b.split("(?<=[.!?…])\\s+(?=[\\p{Lu}¿¡\"«(\\p{InArabic}])|(?<=[。！？؟])")) {
        String t = s.trim();
        boolean cjk = countCjk(t) * 3 > t.length();
        if (cjk ? (t.length() >= 12 && t.length() <= 200)
            : (t.length() >= 40 && t.length() <= 450 && t.split(" ").length >= 6)) out.add(t);
      }
    }
    return out;
  }

  static int countCjk(String s) {
    int n = 0;
    for (int i = 0; i < s.length(); i++) if (isCjk(s.charAt(i))) n++;
    return n;
  }

  /**
   * Extractive summary: the n most representative sentences of the page, in their original order.
   * Score = frequency of the sentence's content words in the whole text, with a small bonus for early
   * sentences. Copies sentences literally; returns an empty list if the page has no readable text.
   */
  static List<String> summarize(String text, int n) {
    List<String> sents = sentences(text);
    List<String> out = new ArrayList<String>();
    if (sents.isEmpty() || n <= 0) return out;
    Map<String, Integer> freq = new HashMap<String, Integer>();
    for (String s : sents) for (String w : tokens(s)) {
      String k = stem(w);
      Integer c = freq.get(k);
      freq.put(k, c == null ? 1 : c + 1);
    }
    final double[] score = new double[sents.size()];
    for (int i = 0; i < sents.size(); i++) {
      List<String> tk = tokens(sents.get(i));
      if (tk.isEmpty()) continue;
      double sum = 0;
      for (String w : tk) sum += freq.get(stem(w));
      score[i] = sum / Math.sqrt(tk.size()) * (i < 3 ? 1.25 : i < 8 ? 1.1 : 1.0);
    }
    List<Integer> idx = new ArrayList<Integer>();
    for (int i = 0; i < sents.size(); i++) idx.add(i);
    Collections.sort(idx, (a, b) -> Double.compare(score[b], score[a]));
    List<Integer> pick = new ArrayList<Integer>();
    Set<String> seen = new HashSet<String>();
    for (int i : idx) {
      if (pick.size() >= n) break;
      String key = fold(sents.get(i));
      if (seen.contains(key)) continue;
      seen.add(key);
      pick.add(i);
    }
    Collections.sort(pick);
    for (int i : pick) out.add(sents.get(i));
    return out;
  }

  /**
   * Extractive answer: up to max sentences of the page that share the most content words with the question.
   * Returns an empty list when nothing in the page matches (the bot then says it does not know).
   */
  static List<String> answer(String question, String text, int max) {
    List<String> out = new ArrayList<String>();
    Set<String> q = new HashSet<String>();
    for (String w : tokens(question)) q.add(stem(w));
    if (q.isEmpty()) return out;
    List<String> sents = sentences(text);
    final double[] score = new double[sents.size()];
    for (int i = 0; i < sents.size(); i++) {
      Set<String> hit = new HashSet<String>();
      for (String w : tokens(sents.get(i))) {
        String k = stem(w);
        if (q.contains(k)) hit.add(k);
      }
      score[i] = hit.size();
    }
    int need = q.size() >= 3 ? 2 : 1;
    List<Integer> idx = new ArrayList<Integer>();
    for (int i = 0; i < sents.size(); i++) if (score[i] >= need) idx.add(i);
    Collections.sort(idx, (a, b) -> score[b] != score[a] ? Double.compare(score[b], score[a]) : a - b);
    for (int i : idx) {
      if (out.size() >= max) break;
      out.add(sents.get(i));
    }
    return out;
  }

  /** Fact-checkers searched for the page title. Aníbal never gives a verdict itself. */
  static final String[][] FACT_CHECKERS = {
      {"Maldita.es", "maldita.es"},
      {"Newtral", "newtral.es"},
      {"EFE Verifica", "verifica.efe.com"},
      {"AFP Factual", "factual.afp.com"},
  };

  static String cleanTitle(String title) {
    String t = title == null ? "" : title.trim().replaceAll("\\s+", " ");
    t = t.replaceAll("\\s+[|·–—-]\\s+[^|·–—-]{2,40}$", "");
    if (t.length() > 120) t = t.substring(0, 120);
    return t;
  }

  static String factCheckUrl(String engine, String site, String title) {
    return AnibalLogic.searchUrl(engine, "site:" + site + " " + cleanTitle(title));
  }

  /** An OSNews section the user may like, with the reason (derived only from local history). */
  static final class Suggestion {
    final String name, url, reason;
    Suggestion(String name, String url, String reason) {
      this.name = name;
      this.url = url;
      this.reason = reason;
    }
  }

  static final String SITE = "https://osnewspedrosg-glitch.github.io/osnews/";

  // name, url, reason, comma-separated host or word hints
  static final String[][] SECTIONS = {
      {"OSNews TV World", SITE + "tv-world/", "lees noticias",
          "rtve,efe,euronews,france24,dw.com,reuters,apnews,bbc,cnn,elpais,elmundo,abc.es,lavanguardia,eldiario,20minutos,noticias,news,tv-world"},
      {"Canales OSNews", SITE + "canales/", "sigues medios de otros países",
          "aljazeera,cgtn,nhk,lemonde,spiegel,corriere,canales"},
      {"Debates OSNews", SITE + "chat-debate/", "te interesan la política y la IA",
          "grok.com,x.com,twitter,congreso,parlamento,politica,debate,chatgpt,gemini,copilot"},
      {"Museos OSNews", SITE + "museos/", "visitas cultura y diccionarios",
          "wikipedia,rae.es,cervantes,museo,prado,louvre,museos"},
      {"OSNews Book", SITE + "osnews-book/", "lees libros",
          "gutenberg,libro,book,cervantesvirtual,osnews-book"},
      {"Azum", SITE + "azum/", "usas asistentes y bots", "azum,bot,asistente"},
      {"Vídeos OSNews", SITE + "anibal/#videos-osnews", "ves vídeos", "youtube,youtu.be,vimeo,video"},
      {"Huerto ternario", SITE + "huerto-ternario/", "te interesan el campo y el huerto",
          "huerto,agricultura,agro,campo,riego,huerto-ternario"},
  };

  /** Up to max sections ordered by how often local history matches them. Empty if there is no signal. */
  static List<Suggestion> suggest(List<AnibalLogic.Entry> history, int max) {
    Map<Integer, Integer> hits = new LinkedHashMap<Integer, Integer>();
    for (AnibalLogic.Entry e : history) {
      String hay = fold(e.url + " " + e.title);
      for (int i = 0; i < SECTIONS.length; i++) {
        for (String hint : SECTIONS[i][3].split(",")) {
          if (hay.contains(hint)) {
            Integer c = hits.get(i);
            hits.put(i, c == null ? 1 : c + 1);
            break;
          }
        }
      }
    }
    List<Integer> order = new ArrayList<Integer>(hits.keySet());
    final Map<Integer, Integer> h = hits;
    Collections.sort(order, (a, b) -> h.get(b) - h.get(a));
    List<Suggestion> out = new ArrayList<Suggestion>();
    for (int i : order) {
      if (out.size() >= max) break;
      out.add(new Suggestion(SECTIONS[i][0], SECTIONS[i][1], SECTIONS[i][2]));
    }
    return out;
  }

  /** PIN: 4 to 8 digits. */
  static boolean validPin(String pin) {
    return pin != null && pin.matches("\\d{4,8}");
  }

  static String hashPin(String salt, String pin) {
    try {
      MessageDigest md = MessageDigest.getInstance("SHA-256");
      byte[] d = md.digest(("anibal:" + salt + ":" + pin).getBytes("UTF-8"));
      StringBuilder b = new StringBuilder();
      for (byte x : d) b.append(String.format(Locale.US, "%02x", x & 0xff));
      return b.toString();
    } catch (Exception e) {
      throw new IllegalStateException(e);
    }
  }

  /** Splits a long text into chunks no longer than max, at sentence or word boundaries (for TTS). */
  static List<String> chunks(String text, int max) {
    List<String> out = new ArrayList<String>();
    if (text == null) return out;
    String rest = text.trim();
    while (rest.length() > max) {
      int cut = Math.max(rest.lastIndexOf(". ", max), rest.lastIndexOf("\n", max));
      if (cut < max / 3) cut = rest.lastIndexOf(' ', max);
      if (cut <= 0) cut = max;
      out.add(rest.substring(0, cut + 1).trim());
      rest = rest.substring(cut + 1).trim();
    }
    if (!rest.isEmpty()) out.add(rest);
    return out;
  }

  /** Random 16-hex-char id for local accounts, events and wishes. */
  static String newId() {
    byte[] b = new byte[8];
    new java.security.SecureRandom().nextBytes(b);
    StringBuilder s = new StringBuilder();
    for (byte x : b) s.append(String.format(Locale.US, "%02x", x & 0xff));
    return s.toString();
  }
}
