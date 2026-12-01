package com.osnews.anibal;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.GregorianCalendar;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Aníbal's local agenda, pure Java: dates the user tells the bot ("apunta el cumple de mi madre el 12 de marzo"),
 * dates found in a page, upcoming-event cards, and the gift/plan search they lead to. 8 languages.
 * Nothing leaves the device; the search is a plain link in the user's chosen engine (no affiliates, no ads).
 */
final class Agenda {
  private Agenda() {}

  enum Kind { BIRTHDAY, ANNIVERSARY, OTHER }

  static final class Event {
    String id, title, source; // source: "anibal" or "calendar"
    int year, month, day; // year 0 = every year
    Event(String id, String title, int year, int month, int day, String source) {
      this.id = id;
      this.title = title == null ? "" : title.trim();
      this.year = year;
      this.month = month;
      this.day = day;
      this.source = source == null ? "anibal" : source;
    }
  }

  /** A found date. year 0 if it was not written. */
  static final class FoundDate {
    final int year, month, day, start, end;
    FoundDate(int year, int month, int day, int start, int end) {
      this.year = year;
      this.month = month;
      this.day = day;
      this.start = start;
      this.end = end;
    }
  }

  // Month names (folded: lowercase, no accents) per language; index 0 = January.
  static final String[][] MONTHS = {
      {"enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre|setiembre", "octubre", "noviembre", "diciembre"},
      {"january|jan", "february|feb", "march|mar", "april|apr", "may", "june|jun", "july|jul", "august|aug", "september|sept|sep", "october|oct", "november|nov", "december|dec"},
      {"janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"},
      {"januar|jan", "februar|feb", "marz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"},
      {"janeiro", "fevereiro", "marco", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"},
      {"gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"},
      {"يناير|كانون الثاني", "فبراير|شباط", "مارس|آذار", "أبريل|ابريل|نيسان", "مايو|أيار", "يونيو|حزيران", "يوليو|تموز", "أغسطس|اغسطس|آب", "سبتمبر|أيلول", "أكتوبر|اكتوبر|تشرين الأول", "نوفمبر|تشرين الثاني", "ديسمبر|كانون الأول"},
  };

  static int monthOf(String word) {
    String w = Smart.fold(word).replace(".", "");
    for (String[] lang : MONTHS) {
      for (int i = 0; i < 12; i++) {
        for (String alt : lang[i].split("\\|")) if (Smart.fold(alt).equals(w)) return i + 1;
      }
    }
    return 0;
  }

  static String monthAlternation() {
    StringBuilder b = new StringBuilder();
    List<String> all = new ArrayList<String>();
    for (String[] lang : MONTHS) for (String m : lang) for (String a0 : m.split("\\|")) { String a = Smart.fold(a0); if (!all.contains(a)) all.add(a); }
    Collections.sort(all, (x, y) -> y.length() - x.length()); // longest first
    for (String a : all) {
      if (b.length() > 0) b.append('|');
      b.append(Pattern.quote(a));
    }
    return b.toString();
  }

  static final String MON = monthAlternation();
  // 12 de marzo (de 2027) · 12 marzo · 12 March 2027 · 12. März · 12 mars
  static final Pattern P_DMY = Pattern.compile(
      "(?<![\\p{L}\\d])(\\d{1,2})(?:º|er|\\.)?\\s*(?:de\\s+|di\\s+)?(" + MON + ")\\.?(?:\\s*(?:de\\s+|del\\s+|,\\s*)?(\\d{4}))?(?![\\p{L}])");
  // March 12(, 2027) · Mar 12th
  static final Pattern P_MDY = Pattern.compile(
      "(?<![\\p{L}])(" + MON + ")\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s+(\\d{4}))?(?![\\p{L}\\d])");
  // 2027年3月12日 · 3月12日
  static final Pattern P_ZH = Pattern.compile("(?:(\\d{4})年)?(\\d{1,2})月(\\d{1,2})[日号]");
  // 12/03/2027 or 12-03-2027 (day first, as in Spain); ISO 2027-03-12
  static final Pattern P_NUM = Pattern.compile("(?<!\\d)(\\d{1,2})[/.-](\\d{1,2})[/.-](\\d{4})(?!\\d)");
  static final Pattern P_ISO = Pattern.compile("(?<!\\d)(\\d{4})-(\\d{2})-(\\d{2})(?!\\d)");

  static boolean valid(int y, int m, int d) {
    if (m < 1 || m > 12 || d < 1 || d > 31) return false;
    int max = new GregorianCalendar(y == 0 ? 2024 : y, m - 1, 1).getActualMaximum(Calendar.DAY_OF_MONTH);
    return d <= max && (y == 0 || (y >= 1900 && y <= 2200));
  }

  /** All dates written in the text (any of the 8 languages), in order. Works on folded text. */
  static List<FoundDate> findDates(String text) {
    List<FoundDate> out = new ArrayList<FoundDate>();
    if (text == null) return out;
    String t = Smart.foldKeep(text);
    Matcher m = P_DMY.matcher(t);
    while (m.find()) add(out, m.group(3), monthOf(m.group(2)), m.group(1), m.start(), m.end());
    m = P_MDY.matcher(t);
    while (m.find()) add(out, m.group(3), monthOf(m.group(1)), m.group(2), m.start(), m.end());
    m = P_ZH.matcher(t);
    while (m.find()) add(out, m.group(1), parse(m.group(2)), m.group(3), m.start(), m.end());
    m = P_ISO.matcher(t);
    while (m.find()) add(out, m.group(1), parse(m.group(2)), m.group(3), m.start(), m.end());
    m = P_NUM.matcher(t);
    while (m.find()) add(out, m.group(3), parse(m.group(2)), m.group(1), m.start(), m.end());
    Collections.sort(out, (a, b) -> a.start - b.start);
    // drop overlaps
    List<FoundDate> clean = new ArrayList<FoundDate>();
    int lastEnd = -1;
    for (FoundDate f : out) if (f.start >= lastEnd) {
      clean.add(f);
      lastEnd = f.end;
    }
    return clean;
  }

  static int parse(String s) {
    try {
      return Integer.parseInt(s);
    } catch (Exception e) {
      return 0;
    }
  }

  static void add(List<FoundDate> out, String y, int m, String d, int s, int e) {
    int yy = y == null ? 0 : parse(y), dd = parse(d);
    if (valid(yy, m, dd)) out.add(new FoundDate(yy, m, dd, s, e));
  }

  /** Days from today until the next occurrence of the event (0 = today); -1 if it is in the past. */
  static int daysUntil(Event e, Calendar today) {
    Calendar t = (Calendar) today.clone();
    t.set(Calendar.HOUR_OF_DAY, 12);
    t.set(Calendar.MINUTE, 0);
    t.set(Calendar.SECOND, 0);
    t.set(Calendar.MILLISECOND, 0);
    int y = e.year == 0 ? t.get(Calendar.YEAR) : e.year;
    Calendar d = new GregorianCalendar(y, e.month - 1, Math.min(e.day, 28));
    d.set(Calendar.DAY_OF_MONTH, Math.min(e.day, d.getActualMaximum(Calendar.DAY_OF_MONTH)));
    d.set(Calendar.HOUR_OF_DAY, 12);
    if (e.year == 0 && d.before(t)) d.add(Calendar.YEAR, 1);
    long diff = Math.round((d.getTimeInMillis() - t.getTimeInMillis()) / 86400000.0);
    return diff < 0 ? -1 : (int) diff;
  }

  /** Events within the next `days` days, soonest first. */
  static List<Event> upcoming(List<Event> events, Calendar today, int days) {
    List<Event> out = new ArrayList<Event>();
    for (Event e : events) {
      int n = daysUntil(e, today);
      if (n >= 0 && n <= days) out.add(e);
    }
    final Calendar td = today;
    Collections.sort(out, (a, b) -> daysUntil(a, td) - daysUntil(b, td));
    return out;
  }

  static final String[] BIRTHDAY = {"cumple", "cumpleanos", "birthday", "bday", "anniversaire de naissance", "geburtstag",
      "aniversario de nascimento", "compleanno", "عيد ميلاد", "ميلاد", "生日", "santo", "onomastica"};
  static final String[] ANNIV = {"aniversario", "anniversary", "anniversaire", "jahrestag", "hochzeitstag", "anniversario",
      "ذكرى", "周年", "纪念日", "boda"};

  static Kind kindOf(String title) {
    String t = Smart.fold(title);
    for (String k : BIRTHDAY) if (t.contains(k)) return Kind.BIRTHDAY;
    for (String k : ANNIV) if (t.contains(k)) return Kind.ANNIVERSARY;
    return Kind.OTHER;
  }

  // who -> keywords in the 8 languages (folded)
  static final String[][] WHO = {
      {"mother", "madre", "mama", "mother", "mom", "mum", "mere", "maman", "mutter", "mutti", "mae", "mamae", "امي", "أمي", "ام ", "妈妈", "母亲"},
      {"father", "padre", "papa", "father", "dad", "pere", "vater", "pai", "ابي", "أبي", "爸爸", "父亲"},
      {"grandmother", "abuela", "grandma", "grandmother", "grand-mere", "mamie", "oma", "grossmutter", "avo", "avó", "nonna", "جدتي", "奶奶", "外婆"},
      {"grandfather", "abuelo", "grandpa", "grandfather", "grand-pere", "papi", "opa", "grossvater", "avo", "nonno", "جدي", "爷爷", "外公"},
      {"wife", "mujer", "esposa", "wife", "femme", "epouse", "ehefrau", "frau", "esposa", "moglie", "زوجتي", "妻子", "老婆"},
      {"husband", "marido", "esposo", "husband", "mari", "ehemann", "mann", "marito", "زوجي", "丈夫", "老公"},
      {"partner", "novia", "novio", "pareja", "girlfriend", "boyfriend", "partner", "copine", "copain", "freundin", "freund", "namorada", "namorado", "fidanzata", "fidanzato", "حبيبتي", "女朋友", "男朋友"},
      {"daughter", "hija", "daughter", "fille", "tochter", "filha", "figlia", "ابنتي", "女儿"},
      {"son", "hijo", "son", "fils", "sohn", "filho", "figlio", "ابني", "儿子"},
      {"sister", "hermana", "sister", "soeur", "schwester", "irma", "sorella", "اختي", "أختي", "姐姐", "妹妹"},
      {"brother", "hermano", "brother", "frere", "bruder", "irmao", "fratello", "اخي", "أخي", "哥哥", "弟弟"},
      {"friend", "amiga", "amigo", "friend", "amie", "ami", "freundin", "freund", "amica", "amico", "صديق", "朋友"},
  };

  /** Who the event is for ("mother", "father", ... or "" if unknown). */
  static String whoOf(String title) {
    String t = " " + Smart.fold(title) + " ";
    for (String[] w : WHO) {
      for (int i = 1; i < w.length; i++) {
        String k = w[i];
        boolean cjkOrAr = !k.matches("[a-z\\- ]+");
        if (cjkOrAr ? t.contains(k) : Pattern.compile("(?<![a-z])" + Pattern.quote(k) + "(?![a-z])").matcher(t).find()) return w[0];
      }
    }
    return "";
  }

  /** Text for a search about the event, e.g. "regalos para una madre". Null if there is nothing useful to search. */
  static String searchFor(Event e, String lang) {
    Kind k = kindOf(e.title);
    String who = whoOf(e.title);
    if (k == Kind.BIRTHDAY) {
      if (!who.isEmpty()) return I18n.t(lang, "gift_" + who);
      return I18n.t(lang, "gift_generic");
    }
    if (k == Kind.ANNIVERSARY) return I18n.t(lang, "anniv_ideas");
    return null;
  }

  static final Pattern P_SAVE_VERB = Pattern.compile(
      "^(?:apunta(?:me)?|anota(?:me)?|agenda|guarda(?:me)?\\s+(?:en\\s+(?:la|mi)\\s+agenda\\s+)?|recuerdame|recuerda(?:me)?|pon\\s+en\\s+(?:la|mi)\\s+agenda|"
      + "add|note|save|remember|remind\\s+me\\s+(?:of|about)?|put|"
      + "note|ajoute|enregistre|rappelle-moi|"
      + "notiere|speichere|erinnere\\s+mich\\s+an|trag\\s+ein|"
      + "anota|marca|lembra-me|lembre-me\\s+de|guarda|"
      + "segna|annota|ricordami|salva|"
      + "سجل|احفظ|ذكرني\\s+ب|"
      + "记下|记住|提醒我|添加)\\s*[:,]?\\s*(.+)$");

  /** "apunta el cumple de mi madre el 12 de marzo" -> Event, or null if there is no date or nothing to save. */
  static Event parseSave(String text) {
    if (text == null) return null;
    String raw = text.trim();
    String f = Smart.foldKeep(raw);
    boolean zh = raw.matches(".*[\\u4e00-\\u9fff].*");
    Matcher v = P_SAVE_VERB.matcher(zh ? raw : f);
    if (!v.matches()) return null;
    String rest = raw.substring(raw.length() - v.group(1).length());
    List<FoundDate> ds = findDates(rest);
    if (ds.isEmpty()) return null;
    FoundDate d = ds.get(0);
    String title = (rest.substring(0, d.start) + " " + rest.substring(d.end)).trim();
    title = title.replaceAll("(?i)\\s+(?:el|la|le|il|am|on|em|no|في|日)\\s*$", "")
        .replaceAll("(?i)^(?:que\\s+|el\\s+|la\\s+|the\\s+|le\\s+|il\\s+|das\\s+|den\\s+|o\\s+|a\\s+)", "")
        .replaceAll("[\\s,.:;]+$", "").trim();
    if (title.isEmpty()) return null;
    Kind k = kindOf(title);
    int year = (k == Kind.OTHER) ? d.year : 0; // birthdays and anniversaries repeat every year
    if (k == Kind.OTHER && year == 0) year = -1; // caller fills in the next occurrence's year
    return new Event(Smart.newId(), title, year, d.month, d.day, "anibal");
  }

  /** Year of the next occurrence of month/day from today (for one-off events written without a year). */
  static int nextYear(int month, int day, Calendar today) {
    int y = today.get(Calendar.YEAR);
    Event probe = new Event("x", "", y, month, day, "x");
    return daysUntil(probe, today) < 0 ? y + 1 : y;
  }

  /** Future dates (within a year) found in a page, for the "¿Lo guardo en tu agenda?" offer. */
  static List<FoundDate> futureDatesInPage(String text, Calendar today, int max) {
    List<FoundDate> out = new ArrayList<FoundDate>();
    for (FoundDate d : findDates(text)) {
      int y = d.year == 0 ? nextYear(d.month, d.day, today) : d.year;
      int n = daysUntil(new Event("x", "", y, d.month, d.day, "x"), today);
      if (n >= 0 && n <= 366) {
        boolean dup = false;
        for (FoundDate o : out) if (o.month == d.month && o.day == d.day) dup = true;
        if (!dup) out.add(new FoundDate(y, d.month, d.day, d.start, d.end));
      }
      if (out.size() >= max) break;
    }
    return out;
  }

  /** Short context around a found date (for the save offer title). */
  static String contextAround(String text, FoundDate d, int span) {
    int s = Math.max(0, d.start - span), e = Math.min(text.length(), d.end + span);
    return text.substring(s, e).replaceAll("\\s+", " ").trim();
  }
}
