package com.osnews.anibal;

import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Aníbal 2.0 texts in the 8 OSNews languages (same set as the start page and the other OSNews apps):
 * es, en, fr, de, pt, it, ar, zh. Pure Java. Placeholders: {0}, {1}, {2}. Texts live in I18nText*.java.
 */
final class I18n {
  private I18n() {}

  static final String[] LANGS = {"es", "en", "fr", "de", "pt", "it", "ar", "zh"};
  static final String[] NAMES = {"Español", "English", "Français", "Deutsch", "Português", "Italiano", "العربية", "中文"};

  static int idx(String lang) {
    for (int i = 0; i < LANGS.length; i++) if (LANGS[i].equals(lang)) return i;
    return 0;
  }

  static boolean supported(String lang) {
    for (String l : LANGS) if (l.equals(lang)) return true;
    return false;
  }

  static String fromLocale(String language) {
    String l = language == null ? "" : language.toLowerCase(Locale.ROOT);
    return supported(l) ? l : "es";
  }

  static String name(String lang) {
    return NAMES[idx(lang)];
  }

  static final Map<String, String[]> T = new HashMap<String, String[]>();
  private static boolean loaded;

  static synchronized void ensure() {
    if (loaded) return;
    loaded = true;
    I18nText1.load();
    I18nText2.load();
    I18nText3.load();
    I18nText4.load();
  }

  static void k(String key, String es, String en, String fr, String de, String pt, String it, String ar, String zh) {
    T.put(key, new String[]{es, en, fr, de, pt, it, ar, zh});
  }

  static String t(String lang, String key) {
    ensure();
    String[] row = T.get(key);
    if (row == null) return key;
    String v = row[idx(lang)];
    return v == null || v.isEmpty() ? row[0] : v;
  }

  static String f(String lang, String key, Object... args) {
    String s = t(lang, key);
    for (int i = 0; i < args.length; i++) s = s.replace("{" + i + "}", String.valueOf(args[i]));
    return s;
  }

  static String wikiLang(String lang) {
    return LANGS[idx(lang)];
  }

  static String translateLang(String lang) {
    return "zh".equals(lang) ? "zh-CN" : LANGS[idx(lang)];
  }

  static final String[] SPEECH = {"es-ES", "en-GB", "fr-FR", "de-DE", "pt-PT", "it-IT", "ar-SA", "zh-CN"};

  static String speechTag(String lang) {
    return SPEECH[idx(lang)];
  }

  // Google News editions: hl, gl, ceid, country
  static final String[][] NEWS = {
      {"es", "ES", "ES:es", "España"}, {"en-GB", "GB", "GB:en", "United Kingdom"}, {"fr", "FR", "FR:fr", "France"},
      {"de", "DE", "DE:de", "Deutschland"}, {"pt-PT", "PT", "PT:pt-150", "Portugal"}, {"it", "IT", "IT:it", "Italia"},
      {"ar", "EG", "EG:ar", "مصر / العالم العربي"}, {"zh-CN", "CN", "CN:zh-Hans", "中国"}};

  static String newsParams(String lang) {
    String[] n = NEWS[idx(lang)];
    return "hl=" + n[0] + "&gl=" + n[1] + "&ceid=" + n[2];
  }

  static String newsSearchUrl(String lang, String q) {
    return "https://news.google.com/search?q=" + AnibalLogic.enc(q) + "&" + newsParams(lang);
  }

  static String newsRss(String lang) {
    return "https://news.google.com/rss?" + newsParams(lang);
  }

  static String newsEdition(String lang) {
    return NAMES[idx(lang)] + " · " + NEWS[idx(lang)][3];
  }

  static final String[][] MONTHS_SHORT = {
      {"ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"},
      {"Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"},
      {"janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."},
      {"Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sept.", "Okt.", "Nov.", "Dez."},
      {"jan.", "fev.", "mar.", "abr.", "mai.", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."},
      {"gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"},
      {"يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"},
      null};

  static String formatDate(String lang, int month, int day) {
    if (month < 1 || month > 12) return "";
    String l = LANGS[idx(lang)];
    if ("zh".equals(l)) return month + "月" + day + "日";
    if ("en".equals(l)) return MONTHS_SHORT[1][month - 1] + " " + day;
    if ("de".equals(l)) return day + ". " + MONTHS_SHORT[3][month - 1];
    return day + " " + MONTHS_SHORT[idx(lang)][month - 1];
  }
}
