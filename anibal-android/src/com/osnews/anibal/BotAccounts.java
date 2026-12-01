package com.osnews.anibal;

import android.content.SharedPreferences;
import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Local bot accounts (like GirlAI/BoyAI): each person on this device has an own bot with its name,
 * an optional PIN (only its salted SHA-256 hash is stored) and the conversation. Stored only in the app's
 * private SharedPreferences (allowBackup=false); nothing is sent anywhere.
 */
final class BotAccounts {
  static final int MAX_ACCOUNTS = 12;
  static final int MAX_CHAT = 60;
  static final String KEY = "bot_accounts";

  static final class Account {
    String id, name, bot, salt, pin;
    long created;
    final List<String[]> chat = new ArrayList<String[]>(); // {"u"|"b", text}

    boolean hasPin() {
      return pin != null && !pin.isEmpty();
    }
  }

  final SharedPreferences prefs;
  final List<Account> list = new ArrayList<Account>();
  String activeId;

  BotAccounts(SharedPreferences prefs) {
    this.prefs = prefs;
    load();
  }

  void load() {
    list.clear();
    try {
      JSONObject root = new JSONObject(prefs.getString(KEY, "{}"));
      activeId = root.optString("active", null);
      JSONArray arr = root.optJSONArray("accounts");
      if (arr != null) for (int i = 0; i < arr.length(); i++) list.add(fromJson(arr.getJSONObject(i), true));
    } catch (Exception e) {
      list.clear();
    }
    if (active() == null && !list.isEmpty()) activeId = list.get(0).id;
  }

  void save() {
    try {
      JSONObject root = new JSONObject();
      root.put("active", activeId == null ? "" : activeId);
      JSONArray arr = new JSONArray();
      for (Account a : list) arr.put(toJson(a, true));
      root.put("accounts", arr);
      prefs.edit().putString(KEY, root.toString()).apply();
    } catch (Exception ignored) {}
  }

  static Account fromJson(JSONObject o, boolean withPin) {
    Account a = new Account();
    a.id = o.optString("id", newId());
    a.name = o.optString("name", "");
    a.bot = o.optString("bot", "MAY");
    a.created = o.optLong("created", System.currentTimeMillis());
    if (withPin) {
      a.salt = o.optString("salt", "");
      a.pin = o.optString("pin", "");
    }
    JSONArray c = o.optJSONArray("chat");
    if (c != null) for (int i = 0; i < c.length(); i++) {
      JSONObject m = c.optJSONObject(i);
      if (m != null) a.chat.add(new String[]{m.optString("r", "b"), m.optString("t", "")});
    }
    while (a.chat.size() > MAX_CHAT) a.chat.remove(0);
    return a;
  }

  static JSONObject toJson(Account a, boolean withPin) throws Exception {
    JSONObject o = new JSONObject();
    o.put("id", a.id);
    o.put("name", a.name);
    o.put("bot", a.bot);
    o.put("created", a.created);
    if (withPin) {
      o.put("salt", a.salt == null ? "" : a.salt);
      o.put("pin", a.pin == null ? "" : a.pin);
    }
    JSONArray c = new JSONArray();
    for (String[] m : a.chat) {
      JSONObject x = new JSONObject();
      x.put("r", m[0]);
      x.put("t", m[1]);
      c.put(x);
    }
    o.put("chat", c);
    return o;
  }

  /** Export file content: account and conversation, never the PIN. */
  static String exportJson(Account a) throws Exception {
    JSONObject o = new JSONObject();
    o.put("app", "Aníbal 2.0");
    o.put("type", "anibal-bot-account");
    o.put("account", toJson(a, false));
    return o.toString(2);
  }

  /** Imports an exported account as a new one (new id, no PIN). Returns null if the file is not valid. */
  Account importJson(String text) {
    try {
      JSONObject o = new JSONObject(text);
      if (!"anibal-bot-account".equals(o.optString("type"))) return null;
      if (list.size() >= MAX_ACCOUNTS) return null;
      Account a = fromJson(o.getJSONObject("account"), false);
      a.id = newId();
      if (a.name.trim().isEmpty()) return null;
      list.add(a);
      activeId = a.id;
      save();
      return a;
    } catch (Exception e) {
      return null;
    }
  }

  static String newId() {
    return Smart.newId();
  }

  Account active() {
    for (Account a : list) if (a.id.equals(activeId)) return a;
    return null;
  }

  Account create(String name, String bot, String pin) {
    if (list.size() >= MAX_ACCOUNTS) return null;
    Account a = new Account();
    a.id = newId();
    a.name = name.trim();
    a.bot = bot == null || bot.trim().isEmpty() ? "MAY" : bot.trim();
    a.created = System.currentTimeMillis();
    setPin(a, pin);
    list.add(a);
    activeId = a.id;
    save();
    return a;
  }

  void setPin(Account a, String pin) {
    if (Smart.validPin(pin)) {
      a.salt = newId();
      a.pin = Smart.hashPin(a.salt, pin);
    } else {
      a.salt = "";
      a.pin = "";
    }
  }

  boolean checkPin(Account a, String pin) {
    return !a.hasPin() || (pin != null && Smart.hashPin(a.salt, pin).equals(a.pin));
  }

  void add(Account a, String role, String text) {
    a.chat.add(new String[]{role, text});
    while (a.chat.size() > MAX_CHAT) a.chat.remove(0);
    save();
  }

  void delete(Account a) {
    list.remove(a);
    if (a.id.equals(activeId)) activeId = list.isEmpty() ? null : list.get(0).id;
    save();
  }
}
