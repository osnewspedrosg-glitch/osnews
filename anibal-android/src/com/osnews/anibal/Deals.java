package com.osnews.anibal;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * «Buscar ofertas»: a purchase wish the user tells the bot ("quiero comprarme un portátil, máximo 600 €")
 * becomes a local wish; Aníbal then shows rotating offer SEARCH LINKS (price comparators and store searches)
 * until the user says "ya está". Links only: no affiliate codes, no ads, never buys anything.
 */
final class Deals {
  private Deals() {}

  static final class Wish {
    String id, query;
    int budget; // 0 = no budget
    int rotation;
    long created;
    Wish(String id, String query, int budget, long created) {
      this.id = id;
      this.query = query;
      this.budget = budget;
      this.created = created;
    }
  }

  static final class Link {
    final String name, url;
    Link(String name, String url) {
      this.name = name;
      this.url = url;
    }
  }

  static final Pattern P_WISH = Pattern.compile(
      "^(?:quiero\\s+(?:comprar(?:me)?|un[ao]?|una)|me\\s+quiero\\s+comprar|busco|necesito\\s+(?:comprar(?:me)?)?|buscame\\s+ofertas\\s+de|ofertas\\s+de|"
      + "i\\s+want\\s+to\\s+buy|i\\s+want|i\\s+need|looking\\s+for|find\\s+(?:me\\s+)?deals\\s+(?:on|for)|deals\\s+on|"
      + "je\\s+veux\\s+acheter|je\\s+cherche|je\\s+veux|"
      + "ich\\s+will\\s+(?:mir\\s+)?|ich\\s+mochte\\s+(?:mir\\s+)?|ich\\s+suche|angebote\\s+fur|"
      + "quero\\s+comprar|eu\\s+quero|procuro|"
      + "voglio\\s+comprare|voglio|cerco|offerte\\s+(?:di|per)|"
      + "اريد\\s+شراء|أريد\\s+شراء|ابحث\\s+عن|"
      + "我想买|我要买|想买)\\s*(.+)$");

  static final Pattern P_BUDGET = Pattern.compile(
      "(?:(?:por\\s+)?(?:menos\\s+de|maximo|max\\.?|hasta|under|below|max|moins\\s+de|jusqu'a|unter|bis|ate|menos\\s+de|sotto|fino\\s+a|meno\\s+di|اقل\\s+من|أقل\\s+من|以内|不超过)\\s*)?"
      + "(\\d{2,6})\\s*(?:€|eur|euros?|\\$|usd|dolares|dollars|元|يورو)");

  static final Pattern P_STOP = Pattern.compile(
      "^(?:ya\\s+esta|ya\\s+lo\\s+he\\s+comprado|ya\\s+lo\\s+compre|para\\s+(?:las\\s+)?ofertas|deja\\s+de\\s+buscar(?:\\s+ofertas)?|no\\s+quiero\\s+mas\\s+ofertas|"
      + "done|stop\\s+(?:the\\s+)?deals|i\\s+bought\\s+it|c'est\\s+bon|arrete\\s+les\\s+offres|fertig|genug|schon\\s+gekauft|ja\\s+esta|ja\\s+comprei|basta(?:\\s+offerte)?|l'ho\\s+comprato|"
      + "توقف|اشتريته|好了|买到了|别找了)$");

  /** Parses a purchase wish, or null. Words like "un/una" are kept out of the search query. */
  static Wish parseWish(String text) {
    if (text == null) return null;
    String raw = text.trim().replaceAll("[.!]+$", "");
    boolean zh = raw.matches(".*[\\u4e00-\\u9fff].*");
    String f = zh ? raw : Smart.foldKeep(raw);
    Matcher m = P_WISH.matcher(f);
    if (!m.matches()) return null;
    String rest = m.group(1);
    int budget = 0;
    Matcher b = P_BUDGET.matcher(rest);
    if (b.find()) {
      budget = Integer.parseInt(b.group(1));
      rest = (rest.substring(0, b.start()) + " " + rest.substring(b.end())).trim();
    }
    rest = rest.replaceAll("^(?:un|una|unos|unas|a|an|un|une|ein|eine|einen|um|uma|uno|una)\\s+", "")
        .replaceAll("[,\\s]+(?:por|de|para|for|pour|fur|per|por)?\\s*$", "")
        .replaceAll("\\s+", " ").trim();
    if (rest.length() < 2 || rest.length() > 80) return null;
    // keep the original accents if the folded text maps 1:1
    if (!zh) rest = recoverAccents(raw, rest);
    return new Wish(Smart.newId(), rest, budget, System.currentTimeMillis());
  }

  static String recoverAccents(String raw, String folded) {
    String r = raw.replaceAll("\\s+", " ");
    String fr = Smart.foldKeep(r);
    int i = fr.indexOf(folded);
    if (i >= 0) return r.substring(i, i + folded.length());
    return folded;
  }

  static boolean isStop(String text) {
    return text != null && P_STOP.matcher(Smart.fold(text).replaceAll("[.!]+$", "").trim()).matches();
  }

  /** Offer search links for the wish (country stores chosen by language). */
  static List<Link> links(Wish w, String lang, String engine) {
    String q = w.query;
    String qb = w.budget > 0 ? q + " " + I18n.f(lang, "under_budget", w.budget) : q;
    String e = AnibalLogic.enc(q);
    List<Link> out = new ArrayList<Link>();
    String l = lang == null ? "es" : lang;
    switch (l) {
      case "en":
        out.add(new Link("Google Shopping", "https://www.google.com/search?tbm=shop&hl=en&q=" + AnibalLogic.enc(qb)));
        out.add(new Link("idealo.co.uk", "https://www.idealo.co.uk/mscat.html?q=" + e));
        out.add(new Link("Amazon.co.uk", "https://www.amazon.co.uk/s?k=" + e + priceAmazon(w)));
        out.add(new Link("Currys", "https://www.currys.co.uk/search?q=" + e));
        out.add(new Link("eBay", "https://www.ebay.co.uk/sch/i.html?_nkw=" + e + (w.budget > 0 ? "&_udhi=" + w.budget : "")));
        break;
      case "fr":
        out.add(new Link("Google Shopping", "https://www.google.fr/search?tbm=shop&hl=fr&q=" + AnibalLogic.enc(qb)));
        out.add(new Link("idealo.fr", "https://www.idealo.fr/prechcat.html?q=" + e));
        out.add(new Link("Amazon.fr", "https://www.amazon.fr/s?k=" + e + priceAmazon(w)));
        out.add(new Link("Fnac", "https://www.fnac.com/SearchResult/ResultList.aspx?Search=" + e));
        out.add(new Link("Darty", "https://www.darty.com/nav/recherche?text=" + e));
        break;
      case "de":
        out.add(new Link("Google Shopping", "https://www.google.de/search?tbm=shop&hl=de&q=" + AnibalLogic.enc(qb)));
        out.add(new Link("idealo.de", "https://www.idealo.de/preisvergleich/MainSearchProductCategory.html?q=" + e));
        out.add(new Link("geizhals.de", "https://geizhals.de/?fs=" + e));
        out.add(new Link("Amazon.de", "https://www.amazon.de/s?k=" + e + priceAmazon(w)));
        out.add(new Link("MediaMarkt", "https://www.mediamarkt.de/de/search.html?query=" + e));
        break;
      case "pt":
        out.add(new Link("Google Shopping", "https://www.google.pt/search?tbm=shop&hl=pt&q=" + AnibalLogic.enc(qb)));
        out.add(new Link("KuantoKusta", "https://www.kuantokusta.pt/search?q=" + e));
        out.add(new Link("Worten", "https://www.worten.pt/search?query=" + e));
        out.add(new Link("Fnac.pt", "https://www.fnac.pt/SearchResult/ResultList.aspx?Search=" + e));
        out.add(new Link("Amazon.es", "https://www.amazon.es/s?k=" + e + priceAmazon(w)));
        break;
      case "it":
        out.add(new Link("Google Shopping", "https://www.google.it/search?tbm=shop&hl=it&q=" + AnibalLogic.enc(qb)));
        out.add(new Link("idealo.it", "https://www.idealo.it/cerca.html?q=" + e));
        out.add(new Link("Trovaprezzi", "https://www.trovaprezzi.it/categoria.aspx?libera=" + e));
        out.add(new Link("Amazon.it", "https://www.amazon.it/s?k=" + e + priceAmazon(w)));
        out.add(new Link("MediaWorld", "https://www.mediaworld.it/it/search.html?query=" + e));
        break;
      case "ar":
        out.add(new Link("Google Shopping", "https://www.google.com/search?tbm=shop&hl=ar&q=" + AnibalLogic.enc(qb)));
        out.add(new Link("Amazon.ae", "https://www.amazon.ae/s?k=" + e + priceAmazon(w)));
        out.add(new Link("Noon", "https://www.noon.com/uae-en/search/?q=" + e));
        out.add(new Link("Jumia", "https://www.jumia.com.eg/catalog/?q=" + e));
        out.add(new Link("eBay", "https://www.ebay.com/sch/i.html?_nkw=" + e + (w.budget > 0 ? "&_udhi=" + w.budget : "")));
        break;
      case "zh":
        out.add(new Link("Google 购物", "https://www.google.com/search?tbm=shop&hl=zh-CN&q=" + AnibalLogic.enc(qb)));
        out.add(new Link("京东 JD", "https://search.jd.com/Search?keyword=" + e));
        out.add(new Link("淘宝 Taobao", "https://s.taobao.com/search?q=" + e));
        out.add(new Link("什么值得买", "https://search.smzdm.com/?s=" + e));
        out.add(new Link("AliExpress", "https://www.aliexpress.com/wholesale?SearchText=" + e));
        break;
      default:
        out.add(new Link("Google Shopping", "https://www.google.es/search?tbm=shop&hl=es&q=" + AnibalLogic.enc(qb)));
        out.add(new Link("idealo.es", "https://www.idealo.es/resultados.html?q=" + e));
        out.add(new Link("PcComponentes", "https://www.pccomponentes.com/buscar/?query=" + e));
        out.add(new Link("Amazon.es", "https://www.amazon.es/s?k=" + e + priceAmazon(w)));
        out.add(new Link("MediaMarkt", "https://www.mediamarkt.es/es/search.html?query=" + e));
        out.add(new Link("El Corte Inglés", "https://www.elcorteingles.es/search/?s=" + e));
        out.add(new Link("Wallapop", "https://es.wallapop.com/app/search?keywords=" + e + (w.budget > 0 ? "&max_sale_price=" + w.budget : "")));
        break;
    }
    out.add(new Link(AnibalLogic.engineName(engine), AnibalLogic.searchUrl(engine, I18n.t(lang, "deals_word") + " " + qb)));
    return out;
  }

  static String priceAmazon(Wish w) {
    return w.budget > 0 ? "&rh=p_36%3A-" + (w.budget * 100) : "";
  }

  /** The next `n` links in the rotation (advances the wish's rotation). */
  static List<Link> rotate(Wish w, String lang, String engine, int n) {
    List<Link> all = links(w, lang, engine);
    List<Link> out = new ArrayList<Link>();
    for (int i = 0; i < Math.min(n, all.size()); i++) out.add(all.get((w.rotation + i) % all.size()));
    w.rotation = (w.rotation + n) % all.size();
    return out;
  }
}
