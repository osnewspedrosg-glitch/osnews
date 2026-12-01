package com.osnews.anibal;

import java.util.LinkedHashSet;
import java.util.Locale;
import java.util.Set;

/** «Modo concentración»: sites chosen by the user are blocked until a time. Pure Java. */
final class Focus {
  private Focus() {}

  /** "youtube.com, https://www.x.com/home tiktok" -> "youtube.com,x.com,tiktok.com" */
  static String normalize(String raw) {
    Set<String> out = new LinkedHashSet<String>();
    if (raw != null) for (String p : raw.split("[,;\\s]+")) {
      String s = p.trim().toLowerCase(Locale.US);
      if (s.isEmpty()) continue;
      if (AnibalLogic.isWebUrl(s)) s = AnibalLogic.hostOf(s);
      else {
        int slash = s.indexOf('/');
        if (slash > 0) s = s.substring(0, slash);
        if (s.startsWith("www.")) s = s.substring(4);
        if (s.indexOf('.') < 0 && s.matches("[a-z0-9-]+")) s = s + ".com";
      }
      if (s != null && s.matches("[a-z0-9.-]+\\.[a-z]{2,}")) out.add(s);
    }
    StringBuilder b = new StringBuilder();
    for (String s : out) {
      if (b.length() > 0) b.append(',');
      b.append(s);
    }
    return b.toString();
  }

  static boolean isBlockedNow(String sites, long until, String host, long now) {
    if (sites == null || sites.isEmpty() || host == null || now >= until) return false;
    String h = host.toLowerCase(Locale.US);
    if (h.startsWith("www.")) h = h.substring(4);
    for (String s : sites.split(",")) if (!s.isEmpty() && AnibalLogic.hostMatches(h, s)) return true;
    return false;
  }
}
