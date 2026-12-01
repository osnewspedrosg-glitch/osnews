package com.osnews.anibal;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** «Modo MAY noticias»: parses a public RSS feed (Google News) into headline, source and link. Pure Java. */
final class News {
  private News() {}

  static final class Item {
    final String title, source, link;
    Item(String title, String source, String link) {
      this.title = title;
      this.source = source;
      this.link = link;
    }
  }

  static final Pattern ITEM = Pattern.compile("(?s)<item>(.*?)</item>");

  static String tag(String xml, String name) {
    Matcher m = Pattern.compile("(?s)<" + name + "(?:\\s[^>]*)?>(.*?)</" + name + ">").matcher(xml);
    if (!m.find()) return "";
    String v = m.group(1).trim();
    if (v.startsWith("<![CDATA[")) v = v.substring(9, v.length() - (v.endsWith("]]>") ? 3 : 0));
    return unescape(v).trim();
  }

  static String unescape(String s) {
    return s.replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", "\"").replace("&#39;", "'")
        .replace("&apos;", "'").replace("&nbsp;", " ").replace("&amp;", "&");
  }

  static List<Item> parseRss(String xml, int max) {
    List<Item> out = new ArrayList<Item>();
    if (xml == null) return out;
    Matcher m = ITEM.matcher(xml);
    while (m.find() && out.size() < max) {
      String body = m.group(1);
      String title = tag(body, "title");
      String link = tag(body, "link");
      String source = tag(body, "source");
      if (!source.isEmpty() && title.endsWith(" - " + source)) title = title.substring(0, title.length() - source.length() - 3).trim();
      if (title.isEmpty() || !AnibalLogic.isWebUrl(link)) continue;
      out.add(new Item(title, source, link));
    }
    return out;
  }
}
