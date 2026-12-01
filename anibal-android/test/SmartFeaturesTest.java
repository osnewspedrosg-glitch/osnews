package com.osnews.anibal;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.Set;

/** Plain JVM checks for the Aníbal 2.0 on-device features (run: ./build.sh test). */
public class SmartFeaturesTest {
  static int fails = 0, n = 0;

  static void eq(Object want, Object got, String what) {
    n++;
    if (want == null ? got != null : !want.equals(got)) {
      fails++;
      System.out.println("FAIL " + what + "\n  want: " + want + "\n  got:  " + got);
    }
  }

  static void yes(boolean b, String what) { eq(true, b, what); }

  static Calendar day(int y, int m, int d) {
    Calendar c = Calendar.getInstance();
    c.clear();
    c.set(y, m - 1, d, 12, 0, 0);
    return c;
  }

  static String cmd(String s) { return String.valueOf(BotBrain.parse(s)); }
  static String type(String s) { return BotBrain.parse(s).type.toString(); }

  public static void main(String[] a) {
    // --- search engines and address bar
    eq("https://duckduckgo.com/?q=precio+luz", AnibalLogic.searchUrl("duckduckgo", "precio luz"), "duckduckgo");
    yes(AnibalLogic.searchUrl("google", "a b").startsWith("https://www.google.com/search?q=a+b"), "google");
    yes(AnibalLogic.searchUrl("bing", "x").startsWith("https://www.bing.com/search?q=x"), "bing");
    yes(AnibalLogic.searchUrl("brave", "x").startsWith("https://search.brave.com/search?q=x"), "brave");
    eq("duckduckgo", AnibalLogic.engineId("nope"), "unknown engine");
    eq("https://elpais.com", AnibalLogic.resolveInput("elpais.com", "duckduckgo"), "bare host");
    eq("https://x.com/a", AnibalLogic.resolveInput("https://x.com/a", "duckduckgo"), "full url");
    yes(AnibalLogic.resolveInput("qué tiempo hace", "duckduckgo").startsWith("https://duckduckgo.com/?q="), "query → search");
    eq("precio luz", AnibalLogic.searchQueryOf("https://duckduckgo.com/?q=precio%20luz"), "query back");

    // --- blocker
    Set<String> bl = AnibalLogic.parseBlocklist("# c\ndoubleclick.net\n\n  googlesyndication.com \n");
    yes(AnibalLogic.isBlocked("ad.doubleclick.net", bl), "block subdomain");
    yes(AnibalLogic.isBlocked("doubleclick.net", bl), "block domain");
    yes(!AnibalLogic.isBlocked("notdoubleclick.net", bl), "no false suffix");
    yes(!AnibalLogic.isBlocked("elpais.com", bl), "allow news");
    yes(AnibalLogic.desktopUa("Mozilla/5.0 (Linux; Android 14; Pixel) Mobile Safari").indexOf("Mobile") < 0, "desktop UA");
    yes(AnibalLogic.goatcounterUrl("app/anibal/start", "Aníbal").startsWith("https://osnews-may.goatcounter.com/count?p="), "goatcounter url");

    // --- summary and answers (extractive)
    String text = "El Ayuntamiento de Cartagena aprobó ayer un plan para proteger el Mar Menor. "
        + "El plan incluye 12 millones de euros para filtros verdes. "
        + "La oposición criticó que llega tarde. "
        + "Los filtros verdes se instalarán en la rambla del Albujón antes de 2027. "
        + "El alcalde dijo que el Mar Menor es la prioridad.";
    List<String> sum = Smart.summarize(text, 2);
    eq(2, sum.size(), "summary size");
    for (String s : sum) yes(text.contains(s), "summary sentence copied verbatim");
    List<String> ans = Smart.answer("¿Cuánto dinero incluye el plan?", text, 1);
    yes(!ans.isEmpty() && ans.get(0).contains("12 millones"), "answer money");
    eq(0, Smart.answer("¿Quién ganó el mundial de 1930?", text, 1).size(), "no invented answer");
    eq(0, Smart.summarize("", 3).size(), "empty summary");
    yes(Smart.factCheckUrl("duckduckgo", "maldita.es", "Titular X - El País").contains("site%3Amaldita.es"), "fact check site");
    yes(Smart.validPin("1234") && !Smart.validPin("12") && !Smart.validPin("abcd"), "pin rule");
    yes(!Smart.hashPin("s", "1234").contains("1234") && Smart.hashPin("s", "1234").equals(Smart.hashPin("s", "1234")), "pin hash");
    eq(16, Smart.newId().length(), "newId");
    List<AnibalLogic.Entry> hist = new ArrayList<AnibalLogic.Entry>();
    for (int i = 0; i < 5; i++) AnibalLogic.addHistory(hist, "https://www.youtube.com/watch?v=" + i, "vídeo " + i, i, 100);
    yes(!Smart.suggest(hist, 3).isEmpty(), "local tastes suggest");

    // --- bot commands, several languages
    eq("NEW_TAB", type("abre una pestaña con EFE"), "es new tab");
    yes(cmd("abre una pestaña con EFE").contains("efe"), "es new tab efe url");
    eq("SEARCH", type("busca precio de la luz"), "es search");
    yes(cmd("busca precio de la luz").endsWith("precio de la luz"), "es search arg");
    eq("SUMMARY", type("resume esta página"), "es summary");
    eq("BOOKMARK", type("guarda esta página"), "es bookmark");
    eq("READ", type("léela en voz alta"), "es read");
    eq("STOP_READING", type("para"), "es stop");
    eq("SEARCH", type("search electricity prices"), "en search");
    eq("SUMMARY", type("summarize this page"), "en summary");
    eq("SEARCH", type("cherche prix de l'électricité"), "fr search");
    eq("SUMMARY", type("résume"), "fr summary");
    eq("HELP", type("ayuda"), "help");
    eq("NEWS", type("noticias"), "news");
    eq("FACTCHECK", type("¿es fiable?"), "fact check");
    eq("GROK", type("pregunta a grok qué pasa en el Mar Menor"), "grok");
    eq("TRANSLATE", type("traduce la página"), "translate");
    eq("AGENDA", type("agenda"), "agenda view");

    String[][] multi = {{"suche Strompreis", "SEARCH:Strompreis"}, {"zusammenfassen", "SUMMARY"},
        {"pesquisa preço da luz", "SEARCH:preço da luz"}, {"riassumi", "SUMMARY"},
        {"cerca prezzo della luce", "SEARCH:prezzo della luce"}, {"ابحث عن أسعار الكهرباء", "SEARCH:أسعار الكهرباء"},
        {"لخص", "SUMMARY"}, {"搜索 电价", "SEARCH:电价"}, {"总结", "SUMMARY"}, {"新闻", "NEWS"}, {"Nachrichten", "NEWS"},
        {"أخبار", "NEWS"}, {"hola", "GREETING"}, {"quién eres", "WHO"}, {"modo concentración", "FOCUS"},
        {"lectura fácil", "READER"}, {"compara fuentes", "COMPARE"}, {"incógnito", "INCOGNITO"},
        {"¿quién ganó el partido?", "ASK_PAGE:¿quién ganó el partido?"}};
    for (String[] m : multi) eq(m[1], cmd(m[0]), "bot " + m[0]);

    // --- agenda: bot ↔ agenda ↔ web
    Agenda.Event ev = Agenda.parseSave("apunta el cumple de mi madre el 12 de marzo");
    yes(ev != null, "agenda parse");
    if (ev != null) {
      eq(3, ev.month, "agenda month");
      eq(12, ev.day, "agenda day");
      eq(Agenda.Kind.BIRTHDAY, Agenda.kindOf(ev.title), "agenda kind");
      eq("mother", Agenda.whoOf(ev.title), "agenda who");
      eq("regalos para una madre", Agenda.searchFor(ev, "es"), "gift search es");
      eq("gifts for a mother", Agenda.searchFor(ev, "en"), "gift search en");
    }
    Agenda.Event en = Agenda.parseSave("note mom's birthday on March 12");
    yes(en != null && en.month == 3 && en.day == 12, "agenda english");
    Agenda.Event yearly = new Agenda.Event("1", "cumpleaños de mi madre", 0, 3, 12, "anibal");
    eq(3, Agenda.daysUntil(yearly, day(2027, 3, 9)), "days until");
    eq(0, Agenda.daysUntil(yearly, day(2027, 3, 12)), "today");
    yes(Agenda.daysUntil(yearly, day(2027, 3, 13)) > 300, "next year");
    List<Agenda.Event> evs = new ArrayList<Agenda.Event>();
    evs.add(yearly);
    eq(1, Agenda.upcoming(evs, day(2027, 3, 9), 7).size(), "upcoming in 7 days");
    eq(0, Agenda.upcoming(evs, day(2027, 1, 9), 7).size(), "not upcoming yet");
    List<Agenda.FoundDate> fd = Agenda.findDates("El concierto será el 14 de febrero de 2027 y la feria el 2027-05-03.");
    eq(2, fd.size(), "find dates");
    yes(Agenda.futureDatesInPage("Fue el 1 de enero de 2020.", day(2026, 12, 1), 5).isEmpty(), "past dates ignored");

    // --- deals
    Deals.Wish w = Deals.parseWish("quiero comprarme un portátil por menos de 600 €");
    yes(w != null, "wish parse");
    if (w != null) {
      eq("portátil", w.query, "wish query");
      eq(600, w.budget, "wish budget");
      List<Deals.Link> ls = Deals.links(w, "es", "duckduckgo");
      yes(ls.size() >= 5, "es store links");
      boolean idealo = false, pcc = false;
      for (Deals.Link l : ls) {
        if (l.url.contains("idealo.es")) idealo = true;
        if (l.url.contains("pccomponentes")) pcc = true;
        yes(!l.url.contains("tag=") && !l.url.contains("affid") && !l.url.contains("utm_"), "no affiliate " + l.url);
      }
      yes(idealo && pcc, "idealo + pccomponentes");
      List<Deals.Link> r1 = Deals.rotate(w, "es", "duckduckgo", 3);
      List<Deals.Link> r2 = Deals.rotate(w, "es", "duckduckgo", 3);
      yes(!r1.get(0).url.equals(r2.get(0).url), "rotation changes");
    }
    yes(Deals.parseWish("I want to buy a laptop under 600 €") != null, "wish english");
    yes(Deals.isStop("ya está"), "stop wish");
    yes(!Deals.isStop("quiero un portátil"), "not stop");

    // --- focus, guardian, help, news
    String sites = Focus.normalize("https://www.X.com/home, youtube.com ;tiktok.com");
    yes(Focus.isBlockedNow(sites, 2000, "mobile.x.com", 1000), "focus blocks");
    yes(!Focus.isBlockedNow(sites, 2000, "mobile.x.com", 3000), "focus expired");
    yes(!Focus.isBlockedNow(sites, 2000, "elpais.com", 1000), "focus other site");
    yes(Guardian.isCheckout("https://www.amazon.es/gp/buy/spc/handlers/display.html"), "checkout amazon");
    yes(Guardian.isCheckout("https://tienda.es/checkout"), "checkout generic");
    yes(!Guardian.isCheckout("https://elpais.com/"), "not checkout");
    eq(5, Guardian.daysUntilPayday(day(2026, 12, 20), 25), "payday same month");
    eq(0, Guardian.daysUntilPayday(day(2026, 12, 25), 25), "payday today");
    eq(26, Guardian.daysUntilPayday(day(2026, 12, 30), 25), "payday next month");
    yes(Help.isDistress("no quiero vivir"), "distress es");
    yes(Help.isDistress("I want to kill myself"), "distress en");
    yes(!Help.isDistress("busca recetas de cocina"), "no distress");
    String rss = "<rss><channel><item><title>Titular uno &amp; dos - EFE</title><link>https://news.google.com/a</link>"
        + "<source url=\"https://efe.com\">EFE</source></item><item><title>Otro - RTVE</title><link>https://n/b</link>"
        + "<source>RTVE</source></item></channel></rss>";
    List<News.Item> items = News.parseRss(rss, 5);
    eq(2, items.size(), "rss items");
    eq("Titular uno & dos", items.get(0).title, "rss title clean");
    eq("EFE", items.get(0).source, "rss source");

    // --- 8 languages
    String[] langs = {"es", "en", "fr", "de", "pt", "it", "ar", "zh"};
    for (String l : langs) {
      yes(I18n.supported(l), "lang " + l);
      yes(!I18n.t(l, "bot_help").isEmpty() && !I18n.t(l, "gift_mother").isEmpty(), "texts " + l);
      yes(I18n.newsRss(l).startsWith("https://news.google.com/rss"), "news " + l);
    }
    eq("es", I18n.fromLocale("xx"), "fallback lang");
    eq("zh-CN", I18n.translateLang("zh"), "zh translate");
    eq("En 3 días", "En " + I18n.f("es", "in_days", 3).replace("dentro de ", "").replace(" días", "") + " días", "format");

    System.out.println((fails == 0 ? "OK " : "FAILED ") + (n - fails) + "/" + n + " smart feature checks");
    if (fails > 0) System.exit(1);
  }
}
