package com.osnews.anibal;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.app.DatePickerDialog;
import android.app.DownloadManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.res.ColorStateList;
import android.content.res.Configuration;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.PorterDuff;
import android.graphics.Typeface;
import android.graphics.drawable.ColorDrawable;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.os.Message;
import android.provider.CalendarContract;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import android.text.InputType;
import android.text.TextUtils;
import android.util.TypedValue;
import android.view.ContextMenu;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.webkit.CookieManager;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebStorage;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.HorizontalScrollView;
import android.widget.ImageButton;
import android.widget.LinearLayout;
import android.widget.ListView;
import android.widget.ProgressBar;
import android.widget.ScrollView;
import android.widget.SeekBar;
import android.widget.TextView;
import android.widget.Toast;
import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URISyntaxException;
import java.net.URL;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Aníbal 2.0 · navegador OSNews con bot (MAY). Tabs, address bar with any search engine, downloads, find in page,
 * desktop mode, incognito, ad/tracker blocking, file upload, reader mode, translate, and an on-device bot with
 * local accounts, agenda and offer searches. Everything stays on the device; no keys, no servers, no cost.
 * Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok.
 */
public class MainActivity extends Activity {
  static final String VERSION = "2.0";
  static final String HOME = "https://osnewspedrosg-glitch.github.io/osnews/anibal/";
  static final String OSNEWS_SITE = "https://osnewspedrosg-glitch.github.io/osnews/";
  static final String X_PACKAGE = "com.twitter.android";
  static final String GROK_PACKAGE = "ai.x.grok";
  static final String GROK_URL = "https://grok.com/";
  static final String PREFS = "anibal";
  static final String K_THEME = "theme", K_BOOKMARKS = "bookmarks", K_HISTORY = "history", K_ENGINE = "engine",
      K_LANG = "lang", K_BLOCK = "blocker", K_COUNTER = "counter", K_VOICE = "bot_voice", K_RESTORE = "restore",
      K_SESSION = "session", K_AGENDA = "agenda", K_CALENDAR = "calendar_read", K_WISHES = "wishes",
      K_COUNT_DAY = "count_day", K_GUARD = "guardian", K_BUDGET = "budget", K_SPENT = "spent", K_SPENT_MONTH = "spent_month",
      K_FOCUS_SITES = "focus_sites", K_FOCUS_UNTIL = "focus_until", K_NEWS_MORNING = "news_morning", K_NEWS_DAY = "news_day";
  static final int REQ_STORAGE = 1001, REQ_FILE = 1002, REQ_VOICE_BAR = 1003, REQ_VOICE_BOT = 1004,
      REQ_EXPORT = 1005, REQ_IMPORT = 1006, REQ_CALENDAR = 1007;

  /** One browser tab. */
  static final class Tab {
    WebView web;
    boolean incognito, desktop, loading;
    int progress, blocked;
    String lastQuery;
  }

  interface TextCb {
    void on(String text);
  }

  SharedPreferences prefs;
  boolean dark = true;
  String lang = "es";
  final List<AnibalLogic.Entry> bookmarks = new ArrayList<AnibalLogic.Entry>();
  final List<AnibalLogic.Entry> history = new ArrayList<AnibalLogic.Entry>();
  final List<Tab> tabs = new ArrayList<Tab>();
  final List<Agenda.Event> agenda = new ArrayList<Agenda.Event>();
  final List<Agenda.Event> calendarEvents = new ArrayList<Agenda.Event>();
  final List<Deals.Wish> wishes = new ArrayList<Deals.Wish>();
  final Set<String> guardianAsked = new HashSet<String>();
  Set<String> blocklist = new HashSet<String>();
  int cur = -1;
  String baseUa;
  final Handler ui = new Handler(Looper.getMainLooper());

  EditText address, findText, botInput;
  ProgressBar progress;
  ImageButton btnBack, btnForward, btnReload;
  Button btnBookmark, btnTabs;
  View bottomBar, toolbar, findBar, botPanel, engineBar;
  FrameLayout webContainer, fullscreen;
  LinearLayout botLog, botChips;
  ScrollView botScroll;
  TextView findCount, botTitle;
  Button botVoiceBtn;
  View customView;
  WebChromeClient.CustomViewCallback customCb;

  boolean userEditing;
  long lastGoAt;
  String pendingUrl, pendingUa, pendingCd, pendingMime;
  ValueCallback<Uri[]> fileCb;
  TextToSpeech tts;
  boolean ttsReady;
  BotAccounts bots;
  final Set<String> unlocked = new HashSet<String>();
  BotAccounts.Account exportAccount;
  int colBg, colBar, colField, colText, colMuted, colAccent;

  // ---------------------------------------------------------------- i18n

  String tr(String key) {
    return I18n.t(lang, key);
  }

  String trf(String key, Object... args) {
    return I18n.f(lang, key, args);
  }

  void toast(String s) {
    Toast.makeText(this, s, Toast.LENGTH_SHORT).show();
  }

  String pickLang() {
    String p = prefs.getString(K_LANG, "auto");
    if (I18n.supported(p)) return p;
    return I18n.fromLocale(Locale.getDefault().getLanguage());
  }

  // ---------------------------------------------------------------- lifecycle

  @Override
  protected void onCreate(Bundle saved) {
    prefs = getSharedPreferences(PREFS, MODE_PRIVATE);
    dark = AnibalLogic.effectiveDark(prefs.getString(K_THEME, "system"), systemNight());
    lang = pickLang();
    setTheme(dark ? android.R.style.Theme_DeviceDefault_NoActionBar
        : android.R.style.Theme_DeviceDefault_Light_NoActionBar);
    super.onCreate(saved);
    setContentView(R.layout.activity_main);
    getWindow().getDecorView().setLayoutDirection("ar".equals(lang) ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
    loadList(K_BOOKMARKS, bookmarks);
    loadList(K_HISTORY, history);
    loadAgenda();
    loadWishes();
    bots = new BotAccounts(prefs);
    blocklist = loadBlocklist();

    address = findViewById(R.id.address);
    progress = findViewById(R.id.progress);
    btnBack = findViewById(R.id.btn_back);
    btnForward = findViewById(R.id.btn_forward);
    btnReload = findViewById(R.id.btn_reload);
    btnBookmark = findViewById(R.id.btn_bookmark);
    btnTabs = findViewById(R.id.btn_tabs);
    bottomBar = findViewById(R.id.bottom_bar);
    toolbar = findViewById(R.id.toolbar);
    findBar = findViewById(R.id.find_bar);
    findText = findViewById(R.id.find_text);
    findCount = findViewById(R.id.find_count);
    webContainer = findViewById(R.id.web_container);
    fullscreen = findViewById(R.id.fullscreen);
    botPanel = findViewById(R.id.bot_panel);
    botLog = findViewById(R.id.bot_log);
    botChips = findViewById(R.id.bot_chips);
    botScroll = findViewById(R.id.bot_scroll);
    botInput = findViewById(R.id.bot_input);
    botTitle = findViewById(R.id.bot_title);
    botVoiceBtn = findViewById(R.id.bot_voice);
    buildEngineBar();
    applyTexts();
    applyPalette();
    wireUi();

    String incoming = incomingUrl(getIntent());
    boolean restored = false;
    if (prefs.getBoolean(K_RESTORE, true)) restored = restoreSession();
    if (incoming != null) newTab(incoming, false, true);
    else if (!restored) newTab(HOME, false, true);
    if (prefs.getBoolean(K_CALENDAR, false)) readCalendar();
    countUsage("/app/anibal-android/abrir", "Aníbal " + VERSION + " app · abrir");
    ui.postDelayed(this::morningNewsIfDue, 2500);
  }

  void wireUi() {
    btnBack.setOnClickListener(v -> {
      WebView w = web();
      if (w != null && w.canGoBack()) w.goBack();
    });
    btnForward.setOnClickListener(v -> {
      WebView w = web();
      if (w != null && w.canGoForward()) w.goForward();
    });
    btnReload.setOnClickListener(v -> {
      Tab t = tab();
      if (t == null) return;
      if (t.loading) t.web.stopLoading(); else t.web.reload();
    });
    findViewById(R.id.btn_home).setOnClickListener(v -> load(HOME));
    findViewById(R.id.btn_go).setOnClickListener(v -> goFromBar());
    findViewById(R.id.btn_mic).setOnClickListener(v -> startVoice(REQ_VOICE_BAR));
    btnTabs.setOnClickListener(v -> showTabs());
    findViewById(R.id.btn_menu).setOnClickListener(v -> showMenu());
    address.setOnEditorActionListener((v, action, ev) -> {
      if (isImeGo(action, ev)) {
        goFromBar();
        return true;
      }
      return false;
    });
    address.setOnFocusChangeListener((v, has) -> {
      userEditing = has;
      bottomBar.setVisibility(has ? View.GONE : View.VISIBLE);
    });
    address.setOnClickListener(v -> userEditing = true);

    findViewById(R.id.btn_bot).setOnClickListener(v -> toggleBot());
    findViewById(R.id.btn_summary).setOnClickListener(v -> summarizePage());
    findViewById(R.id.btn_grok).setOnClickListener(v -> askGrokDialog());
    btnBookmark.setOnClickListener(v -> toggleBookmark());
    findViewById(R.id.btn_share_x).setOnClickListener(v -> shareToOsnewsX());
    findViewById(R.id.btn_bookmarks).setOnClickListener(v -> showBookmarks());

    findText.setOnEditorActionListener((v, a, ev) -> {
      WebView w = web();
      if (w != null) w.findNext(true);
      return true;
    });
    findText.addTextChangedListener(new android.text.TextWatcher() {
      public void beforeTextChanged(CharSequence s, int a, int b, int c) {}
      public void onTextChanged(CharSequence s, int a, int b, int c) {}
      public void afterTextChanged(android.text.Editable s) {
        WebView w = web();
        if (w == null) return;
        if (s.length() == 0) {
          w.clearMatches();
          findCount.setText("");
        } else {
          w.findAllAsync(s.toString());
        }
      }
    });
    findViewById(R.id.find_next).setOnClickListener(v -> {
      WebView w = web();
      if (w != null) w.findNext(true);
    });
    findViewById(R.id.find_prev).setOnClickListener(v -> {
      WebView w = web();
      if (w != null) w.findNext(false);
    });
    findViewById(R.id.find_close).setOnClickListener(v -> closeFind());

    findViewById(R.id.bot_close).setOnClickListener(v -> hideBot());
    findViewById(R.id.bot_account).setOnClickListener(v -> showAccounts());
    botVoiceBtn.setOnClickListener(v -> {
      boolean on = !prefs.getBoolean(K_VOICE, false);
      prefs.edit().putBoolean(K_VOICE, on).apply();
      updateVoiceBtn();
      if (!on) stopSpeaking();
      toast(on ? tr("voice_on") : tr("voice_off"));
    });
    findViewById(R.id.bot_send).setOnClickListener(v -> sendBot());
    findViewById(R.id.bot_mic).setOnClickListener(v -> startVoice(REQ_VOICE_BOT));
    botInput.setOnEditorActionListener((v, a, ev) -> {
      if (isImeGo(a, ev)) {
        sendBot();
        return true;
      }
      return false;
    });
    updateVoiceBtn();
    buildChips();
  }

  void applyTexts() {
    address.setHint(tr("url_hint"));
    ((Button) findViewById(R.id.btn_go)).setText(tr("go"));
    ((Button) findViewById(R.id.btn_bot)).setText("🤖 " + tr("bot"));
    ((Button) findViewById(R.id.btn_summary)).setText(tr("summary_short"));
    ((Button) findViewById(R.id.btn_grok)).setText("Grok");
    ((Button) findViewById(R.id.btn_share_x)).setText(tr("share_osnews"));
    ((Button) findViewById(R.id.btn_bookmarks)).setText(tr("bookmarks"));
    findText.setHint(tr("find_hint"));
    botInput.setHint(tr("bot_hint"));
    ((Button) findViewById(R.id.bot_send)).setText(tr("send"));
    ((Button) findViewById(R.id.bot_account)).setText(tr("account"));
    btnBack.setContentDescription(tr("back"));
    btnForward.setContentDescription(tr("forward"));
    findViewById(R.id.btn_home).setContentDescription(tr("home"));
    btnTabs.setContentDescription(tr("tabs"));
    findViewById(R.id.btn_menu).setContentDescription(tr("menu"));
    findViewById(R.id.btn_mic).setContentDescription(tr("voice_search"));
    updateBotTitle();
  }

  @Override
  protected void onNewIntent(Intent intent) {
    super.onNewIntent(intent);
    setIntent(intent);
    String incoming = incomingUrl(intent);
    if (incoming != null) {
      userEditing = false;
      address.clearFocus();
      newTab(incoming, false, true);
    }
  }

  @Override
  protected void onPause() {
    saveSession();
    Tab t = tab();
    if (t != null) t.web.onPause();
    super.onPause();
  }

  @Override
  protected void onResume() {
    super.onResume();
    Tab t = tab();
    if (t != null) t.web.onResume();
  }

  @Override
  protected void onDestroy() {
    for (Tab t : tabs) {
      if (t.incognito) wipeIncognito(t);
      t.web.destroy();
    }
    tabs.clear();
    if (tts != null) tts.shutdown();
    super.onDestroy();
  }

  @Override
  public void onBackPressed() {
    if (customView != null) {
      hideCustomView();
      return;
    }
    if (botPanel.getVisibility() == View.VISIBLE) {
      hideBot();
      return;
    }
    if (findBar.getVisibility() == View.VISIBLE) {
      closeFind();
      return;
    }
    WebView w = web();
    if (w != null && w.canGoBack()) {
      w.goBack();
      return;
    }
    moveTaskToBack(true);
  }

  /** URL to open from another app: VIEW of an http(s) link, or SEND of text with a link. */
  String incomingUrl(Intent intent) {
    if (intent == null) return null;
    String action = intent.getAction();
    if (Intent.ACTION_VIEW.equals(action)) {
      Uri data = intent.getData();
      String u = data == null ? null : data.toString();
      return AnibalLogic.isWebUrl(u) ? u : null;
    }
    if (Intent.ACTION_SEND.equals(action)) {
      String text = intent.getStringExtra(Intent.EXTRA_TEXT);
      if (TextUtils.isEmpty(text)) return null;
      String u = AnibalLogic.extractUrl(text);
      if (u != null) return u;
      String q = text.trim();
      if (q.length() > 300) q = q.substring(0, 300);
      return AnibalLogic.resolveInput(q, engine());
    }
    return null;
  }

  boolean systemNight() {
    int night = getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
    return night == Configuration.UI_MODE_NIGHT_YES;
  }

  String engine() {
    return AnibalLogic.engineId(prefs.getString(K_ENGINE, "duckduckgo"));
  }

  int dp(int v) {
    return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics());
  }

  // ---------------------------------------------------------------- look

  void applyPalette() {
    colBg = Color.parseColor(dark ? "#0B1220" : "#F4F7FB");
    colBar = Color.parseColor(dark ? "#141C2E" : "#FFFFFF");
    colField = Color.parseColor(dark ? "#1A2438" : "#E6ECF5");
    colText = Color.parseColor(dark ? "#EEF3FF" : "#0B1220");
    colMuted = Color.parseColor(dark ? "#9AA8C3" : "#4A5670");
    colAccent = Color.parseColor(dark ? "#3DD6C6" : "#0D7D72");
    Tab t = tab();
    int bar = (t != null && t.incognito) ? Color.parseColor("#2A1F3D") : colBar;
    getWindow().setStatusBarColor(bar);
    getWindow().setNavigationBarColor(colBar);
    View decor = getWindow().getDecorView();
    int flags = decor.getSystemUiVisibility();
    if (dark || (t != null && t.incognito)) {
      flags &= ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
      if (Build.VERSION.SDK_INT >= 26) flags &= ~View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
    } else {
      flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
      if (Build.VERSION.SDK_INT >= 26) flags |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
    }
    decor.setSystemUiVisibility(flags);
    findViewById(R.id.root).setBackgroundColor(colBg);
    toolbar.setBackgroundColor(bar);
    bottomBar.setBackgroundColor(colBar);
    findBar.setBackgroundColor(colBar);
    botPanel.setBackgroundColor(colBar);
    if (engineBar != null) engineBar.setBackgroundColor(colBar);
    webContainer.setBackgroundColor(colBg);
    for (EditText e : new EditText[]{address, findText, botInput}) {
      e.setBackground(round(colField, 10));
      e.setTextColor(colText);
      e.setHintTextColor(colMuted);
    }
    for (int id : new int[]{R.id.btn_go, R.id.bot_send}) {
      Button b = findViewById(id);
      b.setBackground(round(colAccent, 10));
      b.setTextColor(dark ? colBg : Color.WHITE);
    }
    progress.setProgressTintList(ColorStateList.valueOf(colAccent));
    for (int id : new int[]{R.id.btn_back, R.id.btn_forward, R.id.btn_reload, R.id.btn_home}) {
      ImageButton b = findViewById(id);
      if (dark || (t != null && t.incognito)) b.clearColorFilter(); else b.setColorFilter(colText, PorterDuff.Mode.SRC_IN);
    }
    int[] texts = {R.id.btn_bot, R.id.btn_summary, R.id.btn_grok, R.id.btn_bookmark, R.id.btn_bookmarks, R.id.btn_tabs,
        R.id.btn_menu, R.id.btn_mic, R.id.find_prev, R.id.find_next, R.id.find_close, R.id.bot_account, R.id.bot_voice,
        R.id.bot_close, R.id.bot_mic};
    for (int id : texts) ((Button) findViewById(id)).setTextColor(colText);
    if (t != null && t.incognito) {
      for (int id : new int[]{R.id.btn_tabs, R.id.btn_menu, R.id.btn_mic}) ((Button) findViewById(id)).setTextColor(Color.WHITE);
    }
    ((Button) findViewById(R.id.btn_share_x)).setTextColor(colAccent);
    ((Button) findViewById(R.id.btn_bot)).setTextColor(colAccent);
    findCount.setTextColor(colMuted);
    botTitle.setTextColor(colText);
  }

  GradientDrawable round(int color, int radiusDp) {
    GradientDrawable g = new GradientDrawable();
    g.setColor(color);
    g.setCornerRadius(dp(radiusDp));
    return g;
  }

  /** OSNews pages follow Aníbal's theme and language; the start page also gets the local cards. */
  void applyPageTheme(WebView v, String url) {
    if (v == null || url == null || !url.startsWith(OSNEWS_SITE)) return;
    v.evaluateJavascript("(function(){try{document.documentElement.setAttribute('data-theme','" + (dark ? "dark" : "light")
        + "');var k='anibal-lang';if(localStorage.getItem(k)!=='" + lang + "'){localStorage.setItem(k,'" + lang
        + "');}}catch(e){}})();", null);
  }

  // ---------------------------------------------------------------- tabs

  Tab tab() {
    return cur >= 0 && cur < tabs.size() ? tabs.get(cur) : null;
  }

  WebView web() {
    Tab t = tab();
    return t == null ? null : t.web;
  }

  Tab newTab(String url, boolean incognito, boolean select) {
    Tab t = new Tab();
    t.incognito = incognito;
    t.web = createWebView(t);
    int at = cur < 0 ? tabs.size() : cur + 1;
    tabs.add(at, t);
    if (select) selectTab(at);
    else if (at <= cur) cur++;
    if (url != null) loadIn(t, url);
    updateTabsButton();
    if (incognito && select) toast(tr("incognito_on"));
    return t;
  }

  void selectTab(int i) {
    if (i < 0 || i >= tabs.size()) return;
    Tab old = tab();
    if (old != null) {
      old.web.onPause();
      webContainer.removeView(old.web);
    }
    cur = i;
    Tab t = tabs.get(i);
    if (t.web.getParent() != null) ((ViewGroup) t.web.getParent()).removeView(t.web);
    webContainer.addView(t.web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    t.web.onResume();
    if (!userEditing) showUrl(t.web.getUrl());
    showProgress(t);
    updateNav();
    updateTabsButton();
    updateEngineBar();
    applyPalette();
    closeFind();
  }

  void closeTab(int i) {
    if (i < 0 || i >= tabs.size()) return;
    Tab t = tabs.get(i);
    if (i == cur) webContainer.removeView(t.web);
    if (t.incognito) wipeIncognito(t);
    t.web.destroy();
    tabs.remove(i);
    if (tabs.isEmpty()) {
      cur = -1;
      newTab(HOME, false, true);
      return;
    }
    if (i < cur) cur--;
    else if (i == cur) {
      cur = -1;
      selectTab(Math.min(i, tabs.size() - 1));
      return;
    }
    updateTabsButton();
  }

  void wipeIncognito(Tab t) {
    try {
      t.web.clearHistory();
      t.web.clearCache(true);
      t.web.clearFormData();
    } catch (Exception ignored) {}
  }

  void updateTabsButton() {
    Tab t = tab();
    String n = String.valueOf(Math.min(tabs.size(), 99));
    btnTabs.setText((t != null && t.incognito) ? "🕶" + n : n);
  }

  void showTabs() {
    List<String> labels = new ArrayList<String>();
    for (int i = 0; i < tabs.size(); i++) {
      Tab t = tabs.get(i);
      String title = t.web.getTitle();
      String url = t.web.getUrl();
      if (TextUtils.isEmpty(title)) title = url == null ? tr("new_tab") : url;
      labels.add((i == cur ? "● " : "") + (t.incognito ? "🕶 " : "") + title + (url == null ? "" : "\n" + url));
    }
    ArrayAdapter<String> ad = new ArrayAdapter<String>(this, android.R.layout.simple_list_item_1, labels);
    final AlertDialog dlg = new AlertDialog.Builder(this)
        .setTitle(trf("tabs_title", tabs.size()))
        .setAdapter(ad, (d, which) -> selectTab(which))
        .setPositiveButton(tr("new_tab"), (d, w) -> newTab(HOME, false, true))
        .setNeutralButton(tr("new_incognito"), (d, w) -> newTab(HOME, true, true))
        .setNegativeButton(tr("close"), null)
        .create();
    dlg.setOnShowListener(d -> {
      ListView lv = dlg.getListView();
      if (lv != null) lv.setOnItemLongClickListener((p, v, pos, id) -> {
        closeTab(pos);
        dlg.dismiss();
        toast(tr("tab_closed"));
        return true;
      });
    });
    dlg.show();
  }

  /** Non-incognito tab URLs are restored next time (setting «Restaurar pestañas»). */
  void saveSession() {
    try {
      JSONArray arr = new JSONArray();
      int sel = 0, k = 0;
      for (int i = 0; i < tabs.size(); i++) {
        Tab t = tabs.get(i);
        String u = t.web.getUrl();
        if (t.incognito || !AnibalLogic.isWebUrl(u)) continue;
        if (i == cur) sel = k;
        JSONObject o = new JSONObject();
        o.put("u", u);
        o.put("d", t.desktop);
        arr.put(o);
        k++;
      }
      JSONObject s = new JSONObject();
      s.put("tabs", arr);
      s.put("cur", sel);
      prefs.edit().putString(K_SESSION, prefs.getBoolean(K_RESTORE, true) ? s.toString() : "").apply();
    } catch (Exception ignored) {}
  }

  boolean restoreSession() {
    try {
      String raw = prefs.getString(K_SESSION, "");
      if (raw.isEmpty()) return false;
      JSONObject s = new JSONObject(raw);
      JSONArray arr = s.getJSONArray("tabs");
      if (arr.length() == 0) return false;
      for (int i = 0; i < arr.length() && i < 30; i++) {
        JSONObject o = arr.getJSONObject(i);
        String u = o.getString("u");
        if (!AnibalLogic.isWebUrl(u)) continue;
        Tab t = newTab(null, false, false);
        t.desktop = o.optBoolean("d", false);
        applyUa(t);
        loadIn(t, u);
      }
      if (tabs.isEmpty()) return false;
      cur = -1;
      selectTab(Math.max(0, Math.min(s.optInt("cur", 0), tabs.size() - 1)));
      return true;
    } catch (Exception e) {
      return false;
    }
  }

  // ---------------------------------------------------------------- web views

  WebView createWebView(final Tab t) {
    WebView w = new WebView(this);
    WebSettings s = w.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(!t.incognito || true);
    s.setDatabaseEnabled(true);
    s.setLoadWithOverviewMode(true);
    s.setUseWideViewPort(true);
    s.setBuiltInZoomControls(true);
    s.setDisplayZoomControls(false);
    s.setSupportMultipleWindows(true);
    s.setJavaScriptCanOpenWindowsAutomatically(false);
    s.setMediaPlaybackRequiresUserGesture(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setGeolocationEnabled(false);
    s.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
    if (baseUa == null) baseUa = s.getUserAgentString();
    t.web = w;
    applyUa(t);
    if (t.incognito) {
      s.setCacheMode(WebSettings.LOAD_NO_CACHE);
      s.setSaveFormData(false);
    }
    CookieManager.getInstance().setAcceptCookie(true);
    CookieManager.getInstance().setAcceptThirdPartyCookies(w, !t.incognito);
    w.setBackgroundColor(colBg);

    w.setWebViewClient(new WebViewClient() {
      @Override
      public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
        return handleUrl(t, req.getUrl().toString());
      }

      @Override
      public boolean shouldOverrideUrlLoading(WebView v, String url) {
        return handleUrl(t, url);
      }

      @Override
      public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
        String host = req.getUrl().getHost();
        if (req.isForMainFrame()) {
          if (Focus.isBlockedNow(prefs.getString(K_FOCUS_SITES, ""), prefs.getLong(K_FOCUS_UNTIL, 0), host,
              System.currentTimeMillis())) {
            return htmlResponse(focusPage(host));
          }
          return null;
        }
        if (prefs.getBoolean(K_BLOCK, true) && AnibalLogic.isBlocked(host, blocklist)) {
          t.blocked++;
          return new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
        }
        return null;
      }

      @Override
      public void onPageStarted(WebView v, String url, Bitmap fav) {
        t.loading = true;
        t.blocked = 0;
        if (t == tab()) {
          if (!userEditing) showUrl(url);
          updateNav();
          updateEngineBar();
        }
        applyPageTheme(v, url);
      }

      @Override
      public void onPageFinished(WebView v, String url) {
        t.loading = false;
        if (t == tab()) {
          if (!userEditing) showUrl(url);
          updateNav();
          updateEngineBar();
        }
        applyPageTheme(v, url);
        if (!t.incognito) recordHistory(url, v.getTitle());
        if (url != null && url.startsWith(HOME)) injectStartCards(v);
        if (t == tab()) maybeGuardian(url);
      }

      @Override
      public void doUpdateVisitedHistory(WebView v, String url, boolean reload) {
        if (t == tab()) {
          if (!userEditing) showUrl(url);
          updateNav();
        }
      }
    });

    w.setWebChromeClient(new WebChromeClient() {
      @Override
      public void onReceivedTitle(WebView v, String title) {
        if (!t.incognito) recordHistory(v.getUrl(), title);
      }

      @Override
      public void onProgressChanged(WebView v, int p) {
        t.progress = p;
        if (t == tab()) showProgress(t);
      }

      @Override
      public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUser, Message result) {
        if (!isUser) return false; // simple popup blocker: only windows opened by a tap
        Tab nt = newTab(null, t.incognito, true);
        WebView.WebViewTransport tr = (WebView.WebViewTransport) result.obj;
        tr.setWebView(nt.web);
        result.sendToTarget();
        return true;
      }

      @Override
      public void onCloseWindow(WebView window) {
        for (int i = 0; i < tabs.size(); i++) if (tabs.get(i).web == window) {
          closeTab(i);
          return;
        }
      }

      @Override
      public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params) {
        if (fileCb != null) fileCb.onReceiveValue(null);
        fileCb = cb;
        try {
          Intent i = params.createIntent();
          i.addCategory(Intent.CATEGORY_OPENABLE);
          if (params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
          startActivityForResult(Intent.createChooser(i, tr("choose_file")), REQ_FILE);
          return true;
        } catch (Exception e) {
          fileCb = null;
          toast(tr("cannot_open"));
          return false;
        }
      }

      @Override
      public void onShowCustomView(View view, CustomViewCallback callback) {
        if (customView != null) {
          callback.onCustomViewHidden();
          return;
        }
        customView = view;
        customCb = callback;
        fullscreen.addView(view, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        fullscreen.setVisibility(View.VISIBLE);
        findViewById(R.id.root).setVisibility(View.GONE);
      }

      @Override
      public void onHideCustomView() {
        hideCustomView();
      }
    });

    w.setDownloadListener((url, ua, cd, mime, len) -> maybeDownload(url, ua, cd, mime));
    w.setFindListener((active, count, done) -> {
      if (t == tab() && findBar.getVisibility() == View.VISIBLE) {
        findCount.setText(count == 0 ? "0/0" : (active + 1) + "/" + count);
      }
    });
    registerForContextMenu(w);
    return w;
  }

  void applyUa(Tab t) {
    WebSettings s = t.web.getSettings();
    s.setUserAgentString(t.desktop ? AnibalLogic.desktopUa(baseUa) : baseUa + " AnibalOSNews/" + VERSION);
    s.setUseWideViewPort(true);
    s.setLoadWithOverviewMode(true);
  }

  void hideCustomView() {
    if (customView == null) return;
    fullscreen.removeView(customView);
    fullscreen.setVisibility(View.GONE);
    findViewById(R.id.root).setVisibility(View.VISIBLE);
    customView = null;
    if (customCb != null) customCb.onCustomViewHidden();
    customCb = null;
  }

  WebResourceResponse htmlResponse(String html) {
    try {
      return new WebResourceResponse("text/html", "utf-8", new ByteArrayInputStream(html.getBytes("UTF-8")));
    } catch (Exception e) {
      return null;
    }
  }

  String focusPage(String host) {
    long left = Math.max(0, prefs.getLong(K_FOCUS_UNTIL, 0) - System.currentTimeMillis()) / 60000 + 1;
    return "<!doctype html><meta name=viewport content='width=device-width,initial-scale=1'><body style='font-family:sans-serif;"
        + "background:#0B1220;color:#EEF3FF;padding:24px;text-align:center'><h2>🎯 " + esc(tr("focus_title")) + "</h2><p>"
        + esc(trf("focus_blocked", host == null ? "" : host, left)) + "</p><p style='color:#9AA8C3'>Aníbal · OSNews</p></body>";
  }

  static String esc(String s) {
    return s == null ? "" : s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;").replace("'", "&#39;");
  }

  void showProgress(Tab t) {
    if (t.progress >= 100 || !t.loading) {
      progress.setVisibility(View.INVISIBLE);
      progress.setProgress(0);
    } else {
      progress.setVisibility(View.VISIBLE);
      progress.setProgress(t.progress);
    }
    btnReload.setImageResource(t.loading ? android.R.drawable.ic_menu_close_clear_cancel : R.drawable.ic_reload);
    btnReload.setContentDescription(t.loading ? tr("stop") : tr("reload"));
  }

  @Override
  public void onCreateContextMenu(ContextMenu menu, View v, ContextMenu.ContextMenuInfo info) {
    super.onCreateContextMenu(menu, v, info);
    if (!(v instanceof WebView)) return;
    WebView.HitTestResult r = ((WebView) v).getHitTestResult();
    final String extra = r.getExtra();
    if (extra == null || !AnibalLogic.isWebUrl(extra)) return;
    int type = r.getType();
    menu.setHeaderTitle(extra.length() > 80 ? extra.substring(0, 80) + "…" : extra);
    final boolean incog = tab() != null && tab().incognito;
    menu.add(tr("open_new_tab")).setOnMenuItemClickListener(m -> {
      newTab(extra, incog, false);
      toast(tr("opened_bg"));
      return true;
    });
    menu.add(tr("open_incognito")).setOnMenuItemClickListener(m -> {
      newTab(extra, true, true);
      return true;
    });
    menu.add(tr("copy_link")).setOnMenuItemClickListener(m -> {
      copy(extra);
      return true;
    });
    menu.add(tr("share")).setOnMenuItemClickListener(m -> {
      shareText(extra);
      return true;
    });
    if (type == WebView.HitTestResult.IMAGE_TYPE || type == WebView.HitTestResult.SRC_IMAGE_ANCHOR_TYPE) {
      menu.add(tr("download_image")).setOnMenuItemClickListener(m -> {
        maybeDownload(extra, baseUa, null, null);
        return true;
      });
    }
  }

  @Override
  protected void onActivityResult(int req, int res, Intent data) {
    super.onActivityResult(req, res, data);
    if (req == REQ_FILE) {
      if (fileCb != null) {
        Uri[] out = null;
        if (res == RESULT_OK && data != null) {
          if (data.getClipData() != null) {
            ClipData c = data.getClipData();
            out = new Uri[c.getItemCount()];
            for (int i = 0; i < c.getItemCount(); i++) out[i] = c.getItemAt(i).getUri();
          } else if (data.getData() != null) {
            out = new Uri[]{data.getData()};
          }
        }
        fileCb.onReceiveValue(out);
        fileCb = null;
      }
    } else if ((req == REQ_VOICE_BAR || req == REQ_VOICE_BOT) && res == RESULT_OK && data != null) {
      ArrayList<String> r = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
      if (r == null || r.isEmpty()) return;
      String said = r.get(0);
      if (req == REQ_VOICE_BAR) {
        address.setText(said);
        goFromBar();
      } else {
        handleBot(said);
      }
    } else if (req == REQ_EXPORT && res == RESULT_OK && data != null && data.getData() != null && exportAccount != null) {
      try (OutputStream os = getContentResolver().openOutputStream(data.getData())) {
        os.write(BotAccounts.exportJson(exportAccount).getBytes("UTF-8"));
        toast(tr("exported"));
      } catch (Exception e) {
        toast(tr("error"));
      }
      exportAccount = null;
    } else if (req == REQ_IMPORT && res == RESULT_OK && data != null && data.getData() != null) {
      try (InputStream is = getContentResolver().openInputStream(data.getData())) {
        String text = readAll(is, 2_000_000);
        BotAccounts.Account a = bots.importJson(text);
        if (a == null) toast(tr("import_bad"));
        else {
          unlocked.add(a.id);
          toast(trf("imported", a.name));
          reloadBotLog();
        }
      } catch (Exception e) {
        toast(tr("import_bad"));
      }
    }
  }

  static String readAll(InputStream is, int max) throws Exception {
    BufferedReader r = new BufferedReader(new InputStreamReader(is, "UTF-8"));
    StringBuilder b = new StringBuilder();
    char[] buf = new char[4096];
    int n;
    while ((n = r.read(buf)) > 0 && b.length() < max) b.append(buf, 0, n);
    return b.toString();
  }

  @Override
  public void onRequestPermissionsResult(int code, String[] perms, int[] grant) {
    super.onRequestPermissionsResult(code, perms, grant);
    boolean ok = grant.length > 0 && grant[0] == PackageManager.PERMISSION_GRANTED;
    if (code == REQ_STORAGE && pendingUrl != null) {
      if (ok) enqueueDownload(pendingUrl, pendingUa, pendingCd, pendingMime);
      else toast(tr("download_failed"));
      pendingUrl = pendingUa = pendingCd = pendingMime = null;
    } else if (code == REQ_CALENDAR) {
      prefs.edit().putBoolean(K_CALENDAR, ok).apply();
      if (ok) {
        readCalendar();
        toast(tr("calendar_on"));
      } else {
        toast(tr("calendar_denied"));
      }
    }
  }

  // ---------------------------------------------------------------- navigation

  void load(String url) {
    Tab t = tab();
    if (t == null) newTab(url, false, true);
    else loadIn(t, url);
  }

  void loadIn(Tab t, String url) {
    userEditing = false;
    if (handleUrl(t, url)) return;
    t.web.loadUrl(url);
  }

  void goFromBar() {
    long now = android.os.SystemClock.uptimeMillis();
    if (lastGoAt != 0 && now - lastGoAt < 400) return;
    lastGoAt = now;
    hideKeyboard(address);
    address.clearFocus();
    String q = address.getText() == null ? "" : address.getText().toString().trim();
    userEditing = false;
    if (TextUtils.isEmpty(q)) return;
    String lower = q.toLowerCase(Locale.US);
    if (lower.startsWith("javascript:") || lower.startsWith("data:") || lower.startsWith("file:") || lower.startsWith("content:")) {
      return;
    }
    searchOrOpen(q);
  }

  /** Opens an address or searches in the chosen engine (whole web). Shows 024/112 help if the words suggest distress. */
  void searchOrOpen(String q) {
    Tab t = tab();
    if (t == null) t = newTab(null, false, true);
    String url = AnibalLogic.resolveInput(q, engine());
    if (url == null) return;
    boolean isSearch = !AnibalLogic.isWebUrl(q) && !AnibalLogic.isBareHost(q);
    t.lastQuery = isSearch ? q : null;
    if (isSearch && Help.isDistress(q)) showHelpLines();
    loadIn(t, url);
  }

  boolean handleUrl(Tab t, String url) {
    if (url == null) return true;
    String lower = url.toLowerCase(Locale.US);
    if (lower.startsWith("anibal://")) {
      handleInternal(lower.substring(9));
      return true;
    }
    if (AnibalLogic.opensOutsideAnibal(url)) {
      openExternal(url);
      return true;
    }
    if (lower.startsWith("http://") || lower.startsWith("https://") || lower.startsWith("about:")) return false;
    if (lower.startsWith("tel:") || lower.startsWith("mailto:") || lower.startsWith("sms:") || lower.startsWith("smsto:")
        || lower.startsWith("geo:") || lower.startsWith("market:") || lower.startsWith("whatsapp:") || lower.startsWith("tg:")) {
      openExternal(url);
      return true;
    }
    if (lower.startsWith("intent:")) {
      openIntentUri(t, url);
      return true;
    }
    if (lower.startsWith("javascript:") || lower.startsWith("data:") || lower.startsWith("file:") || lower.startsWith("content:")
        || lower.startsWith("blob:")) {
      return false;
    }
    if (lower.contains(":") && !AnibalLogic.isBareHost(url)) {
      openExternal(url);
      return true;
    }
    return false;
  }

  /** Links in the start-page cards (anibal://bot, agenda, wishes, news, settings). */
  void handleInternal(String what) {
    if (what.startsWith("bot")) openBot();
    else if (what.startsWith("agenda")) showAgenda();
    else if (what.startsWith("wishes")) showWishes();
    else if (what.startsWith("news")) mayNews();
    else if (what.startsWith("settings")) showSettings();
  }

  void openIntentUri(Tab t, String url) {
    try {
      Intent intent = Intent.parseUri(url, Intent.URI_INTENT_SCHEME);
      if (intent == null) return;
      intent.addCategory(Intent.CATEGORY_BROWSABLE);
      intent.setComponent(null);
      intent.setSelector(null);
      String fallback = intent.getStringExtra("browser_fallback_url");
      try {
        startActivity(intent);
      } catch (ActivityNotFoundException e) {
        if (fallback != null && AnibalLogic.isWebUrl(fallback)) t.web.loadUrl(fallback);
        else if (intent.getPackage() != null) openExternal("market://details?id=" + intent.getPackage());
        else toast(tr("cannot_open"));
      }
    } catch (URISyntaxException e) {
      toast(tr("cannot_open"));
    }
  }

  void openExternal(String url) {
    try {
      Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
      i.addCategory(Intent.CATEGORY_BROWSABLE);
      startActivity(i);
    } catch (ActivityNotFoundException e) {
      toast(tr("cannot_open"));
    }
  }

  void showUrl(String url) {
    if (url == null) return;
    String q = AnibalLogic.searchQueryOf(url);
    if (q != null) {
      address.setText(q);
      return;
    }
    address.setText(url.startsWith(HOME) ? "" : url);
  }

  void updateNav() {
    updateBookmarkButton();
    WebView w = web();
    boolean b = w != null && w.canGoBack(), f = w != null && w.canGoForward();
    btnBack.setEnabled(b);
    btnForward.setEnabled(f);
    btnBack.setAlpha(b ? 1f : 0.35f);
    btnForward.setAlpha(f ? 1f : 0.35f);
    Tab t = tab();
    if (t != null) showProgress(t);
  }

  void hideKeyboard(View v) {
    InputMethodManager imm = (InputMethodManager) getSystemService(INPUT_METHOD_SERVICE);
    if (imm != null && v != null) imm.hideSoftInputFromWindow(v.getWindowToken(), 0);
  }

  boolean isImeGo(int action, KeyEvent ev) {
    if (action == EditorInfo.IME_ACTION_GO || action == EditorInfo.IME_ACTION_SEARCH
        || action == EditorInfo.IME_ACTION_DONE || action == EditorInfo.IME_ACTION_SEND) {
      return ev == null || ev.getAction() != KeyEvent.ACTION_UP;
    }
    if (action == EditorInfo.IME_ACTION_UNSPECIFIED || action == EditorInfo.IME_ACTION_NONE) {
      if (ev == null) return false;
      int code = ev.getKeyCode();
      if (code != KeyEvent.KEYCODE_ENTER && code != KeyEvent.KEYCODE_NUMPAD_ENTER) return false;
      return ev.getAction() == KeyEvent.ACTION_DOWN;
    }
    return false;
  }

  String currentUrl() {
    WebView w = web();
    String u = w == null ? null : w.getUrl();
    return AnibalLogic.isWebUrl(u) ? u : null;
  }

  String currentTitle() {
    WebView w = web();
    String t = w == null ? null : w.getTitle();
    return t == null ? "" : t;
  }

  // ---------------------------------------------------------------- multi-engine bar

  /** Under the address bar on results pages: one tap repeats the search in another engine, Wikipedia or news. */
  void buildEngineBar() {
    HorizontalScrollView hs = new HorizontalScrollView(this);
    hs.setHorizontalScrollBarEnabled(false);
    LinearLayout row = new LinearLayout(this);
    row.setOrientation(LinearLayout.HORIZONTAL);
    row.setPadding(dp(4), 0, dp(4), 0);
    hs.addView(row);
    String[][] engines = {{"duckduckgo", "DuckDuckGo"}, {"google", "Google"}, {"bing", "Bing"}, {"brave", "Brave"},
        {"wikipedia", "Wikipedia"}, {"news", "news"}, {"translate", "translate"}};
    for (final String[] e : engines) {
      Button b = new Button(this, null, android.R.attr.borderlessButtonStyle);
      b.setAllCaps(false);
      b.setTextSize(12);
      b.setMinWidth(0);
      b.setMinimumWidth(0);
      b.setPadding(dp(10), 0, dp(10), 0);
      b.setText(e[0].equals("news") ? tr("news") : e[0].equals("translate") ? tr("translate_query") : e[1]);
      b.setTag(e[0]);
      b.setOnClickListener(v -> searchWith(e[0]));
      row.addView(b, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(36)));
    }
    LinearLayout root = findViewById(R.id.root);
    root.addView(hs, root.indexOfChild(progress) + 1,
        new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
    engineBar = hs;
    engineBar.setVisibility(View.GONE);
  }

  void updateEngineBar() {
    if (engineBar == null) return;
    Tab t = tab();
    String u = t == null ? null : t.web.getUrl();
    boolean show = t != null && t.lastQuery != null && u != null && AnibalLogic.isResultsPage(u);
    engineBar.setVisibility(show ? View.VISIBLE : View.GONE);
    if (show) {
      LinearLayout row = (LinearLayout) ((HorizontalScrollView) engineBar).getChildAt(0);
      for (int i = 0; i < row.getChildCount(); i++) ((Button) row.getChildAt(i)).setTextColor(colText);
    }
  }

  void searchWith(String id) {
    Tab t = tab();
    if (t == null || t.lastQuery == null) return;
    String q = t.lastQuery;
    String url;
    if ("wikipedia".equals(id)) url = "https://" + I18n.wikiLang(lang) + ".wikipedia.org/w/index.php?search=" + AnibalLogic.enc(q);
    else if ("news".equals(id)) url = I18n.newsSearchUrl(lang, q);
    else if ("translate".equals(id)) url = "https://translate.google.com/?sl=auto&tl=" + I18n.translateLang(lang) + "&text=" + AnibalLogic.enc(q) + "&op=translate";
    else url = AnibalLogic.searchUrl(id, q);
    t.web.loadUrl(url);
  }

  // ---------------------------------------------------------------- downloads

  void maybeDownload(String url, String ua, String cd, String mime) {
    if (!AnibalLogic.isWebUrl(url)) {
      toast(tr("download_failed"));
      return;
    }
    if (Build.VERSION.SDK_INT < 29
        && checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
      pendingUrl = url;
      pendingUa = ua;
      pendingCd = cd;
      pendingMime = mime;
      requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, REQ_STORAGE);
      return;
    }
    enqueueDownload(url, ua, cd, mime);
  }

  void enqueueDownload(String url, String ua, String cd, String mime) {
    try {
      String name = URLUtil.guessFileName(url, cd, mime);
      DownloadManager.Request req = new DownloadManager.Request(Uri.parse(url));
      if (!TextUtils.isEmpty(mime)) req.setMimeType(mime);
      Tab t = tab();
      if (t == null || !t.incognito) {
        String cookie = CookieManager.getInstance().getCookie(url);
        if (cookie != null) req.addRequestHeader("cookie", cookie);
      }
      if (!TextUtils.isEmpty(ua)) req.addRequestHeader("User-Agent", ua);
      req.setTitle(name);
      req.setDescription("Aníbal · OSNews");
      req.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
      req.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, name);
      DownloadManager dm = (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
      dm.enqueue(req);
      toast(tr("download_started") + ": " + name);
    } catch (Exception e) {
      toast(tr("download_failed"));
    }
  }

  void showDownloads() {
    try {
      startActivity(new Intent(DownloadManager.ACTION_VIEW_DOWNLOADS));
    } catch (ActivityNotFoundException e) {
      toast(tr("cannot_open"));
    }
  }

  // ---------------------------------------------------------------- bookmarks & history

  void toggleBookmark() {
    String url = currentUrl();
    if (url == null) return;
    boolean on = AnibalLogic.toggleBookmark(bookmarks, url, currentTitle(), System.currentTimeMillis());
    saveList(K_BOOKMARKS, bookmarks);
    toast(on ? tr("bookmark_added") : tr("bookmark_removed"));
    updateBookmarkButton();
  }

  void updateBookmarkButton() {
    if (btnBookmark == null) return;
    boolean on = AnibalLogic.isBookmarked(bookmarks, currentUrl());
    btnBookmark.setText(on ? "★ " + tr("bookmarked") : "☆ " + tr("bookmark"));
  }

  void recordHistory(String url, String title) {
    if (!AnibalLogic.isWebUrl(url) || url.startsWith(AnibalLogic.X_INTENT)) return;
    if (AnibalLogic.addHistory(history, url, title, System.currentTimeMillis(), AnibalLogic.MAX_HISTORY)) {
      saveList(K_HISTORY, history);
    }
    updateBookmarkButton();
  }

  void showBookmarks() {
    if (bookmarks.isEmpty()) {
      toast(tr("bookmarks_empty"));
      return;
    }
    ArrayAdapter<String> ad = new ArrayAdapter<String>(this, android.R.layout.simple_list_item_1, AnibalLogic.labels(bookmarks));
    final AlertDialog dlg = new AlertDialog.Builder(this)
        .setTitle(tr("bookmarks_title"))
        .setAdapter(ad, (d, which) -> openEntry(bookmarks, which))
        .setNegativeButton(tr("close"), null)
        .create();
    dlg.setOnShowListener(d -> {
      ListView lv = dlg.getListView();
      if (lv == null) return;
      lv.setOnItemLongClickListener((parent, view, pos, id) -> {
        if (pos < 0 || pos >= bookmarks.size()) return true;
        final AnibalLogic.Entry e = bookmarks.get(pos);
        new AlertDialog.Builder(this)
            .setTitle(tr("bookmark_remove_q"))
            .setMessage(AnibalLogic.label(e))
            .setPositiveButton(tr("remove"), (d2, w) -> {
              bookmarks.remove(e);
              saveList(K_BOOKMARKS, bookmarks);
              updateBookmarkButton();
              dlg.dismiss();
              toast(tr("bookmark_removed"));
            })
            .setNegativeButton(tr("cancel"), null)
            .show();
        return true;
      });
    });
    dlg.show();
  }

  void showHistory() {
    if (history.isEmpty()) {
      toast(tr("history_empty"));
      return;
    }
    ArrayAdapter<String> ad = new ArrayAdapter<String>(this, android.R.layout.simple_list_item_1, AnibalLogic.labels(history));
    new AlertDialog.Builder(this)
        .setTitle(tr("history_title"))
        .setAdapter(ad, (d, which) -> openEntry(history, which))
        .setPositiveButton(tr("history_clear"), (d, w) -> confirmClearHistory())
        .setNegativeButton(tr("close"), null)
        .show();
  }

  void confirmClearHistory() {
    new AlertDialog.Builder(this)
        .setMessage(tr("history_clear_q"))
        .setPositiveButton(tr("history_clear"), (d, w) -> {
          history.clear();
          saveList(K_HISTORY, history);
          for (Tab t : tabs) t.web.clearHistory();
          updateNav();
          toast(tr("history_cleared"));
        })
        .setNegativeButton(tr("cancel"), null)
        .show();
  }

  void openEntry(List<AnibalLogic.Entry> list, int which) {
    if (which < 0 || which >= list.size()) return;
    String u = list.get(which).url;
    if (AnibalLogic.isWebUrl(u)) load(u);
  }

  void loadList(String key, List<AnibalLogic.Entry> out) {
    out.clear();
    try {
      JSONArray arr = new JSONArray(prefs.getString(key, "[]"));
      for (int i = 0; i < arr.length(); i++) {
        JSONObject o = arr.getJSONObject(i);
        String u = o.optString("u", "");
        if (AnibalLogic.isWebUrl(u)) out.add(new AnibalLogic.Entry(u, o.optString("t", ""), o.optLong("at", 0)));
      }
    } catch (Exception ignored) {
      out.clear();
    }
  }

  void saveList(String key, List<AnibalLogic.Entry> list) {
    try {
      JSONArray arr = new JSONArray();
      for (AnibalLogic.Entry e : list) {
        JSONObject o = new JSONObject();
        o.put("u", e.url);
        o.put("t", e.title == null ? "" : e.title);
        o.put("at", e.at);
        arr.put(o);
      }
      prefs.edit().putString(key, arr.toString()).apply();
    } catch (Exception ignored) {}
  }

  Set<String> loadBlocklist() {
    try (InputStream is = getAssets().open("blocklist.txt")) {
      return AnibalLogic.parseBlocklist(readAll(is, 2_000_000));
    } catch (Exception e) {
      return new HashSet<String>();
    }
  }

  // ---------------------------------------------------------------- menu

  void showMenu() {
    final List<String> labels = new ArrayList<String>();
    final List<Runnable> acts = new ArrayList<Runnable>();
    Tab t = tab();
    item(labels, acts, "➕ " + tr("new_tab"), () -> newTab(HOME, false, true));
    item(labels, acts, "🕶 " + tr("new_incognito"), () -> newTab(HOME, true, true));
    item(labels, acts, "🤖 " + tr("bot_open"), this::openBot);
    item(labels, acts, "📰 " + tr("may_news"), this::mayNews);
    item(labels, acts, "📝 " + tr("summarize"), this::summarizePage);
    item(labels, acts, "📖 " + tr("easy_read"), this::readerMode);
    item(labels, acts, "🔊 " + tr("read_aloud"), this::readPageAloud);
    item(labels, acts, "🌐 " + tr("translate_page"), this::translatePage);
    item(labels, acts, "🗞 " + tr("compare_sources"), this::compareSources);
    item(labels, acts, "✅ " + tr("is_reliable"), this::factCheck);
    item(labels, acts, "✨ " + tr("ask_grok"), this::askGrokDialog);
    item(labels, acts, "🔎 " + tr("find_in_page"), this::openFind);
    item(labels, acts, "📅 " + tr("agenda"), this::showAgenda);
    item(labels, acts, "🏷 " + tr("my_wishes"), this::showWishes);
    item(labels, acts, "💶 " + tr("guardian"), this::showGuardianSettings);
    item(labels, acts, "🎯 " + tr("focus_mode"), this::showFocus);
    item(labels, acts, "⭐ " + tr("bookmarks"), this::showBookmarks);
    item(labels, acts, "🕘 " + tr("history"), this::showHistory);
    item(labels, acts, "⬇ " + tr("downloads"), this::showDownloads);
    item(labels, acts, (t != null && t.desktop ? "☑ " : "☐ ") + tr("desktop_site"), this::toggleDesktop);
    item(labels, acts, "🔍 " + tr("zoom"), this::showZoom);
    item(labels, acts, "📤 " + tr("share"), () -> {
      String u = currentUrl();
      if (u != null) shareText(currentTitle() + "\n" + u);
    });
    item(labels, acts, "↗ " + tr("open_with"), this::openWithOtherApp);
    item(labels, acts, "🏺 OSNews", this::showOsnewsLinks);
    item(labels, acts, "⚙ " + tr("settings"), this::showSettings);
    item(labels, acts, "ℹ " + tr("about"), this::showAbout);
    String blocked = t == null ? "" : "  ·  🛡 " + trf("blocked_n", t.blocked);
    new AlertDialog.Builder(this)
        .setTitle("Aníbal " + VERSION + blocked)
        .setItems(labels.toArray(new String[0]), (d, w) -> acts.get(w).run())
        .setNegativeButton(tr("close"), null)
        .show();
  }

  static void item(List<String> labels, List<Runnable> acts, String label, Runnable r) {
    labels.add(label);
    acts.add(r);
  }

  void showSettings() {
    final List<String> labels = new ArrayList<String>();
    final List<Runnable> acts = new ArrayList<Runnable>();
    item(labels, acts, tr("language") + ": " + (prefs.getString(K_LANG, "auto").equals("auto") ? tr("auto") + " (" + I18n.name(lang) + ")" : I18n.name(lang)), this::chooseLanguage);
    item(labels, acts, tr("search_engine") + ": " + AnibalLogic.engineName(engine()), this::chooseEngine);
    item(labels, acts, tr("theme") + ": " + themeLabel(prefs.getString(K_THEME, "system")), this::chooseTheme);
    item(labels, acts, tr("blocker") + ": " + onOff(prefs.getBoolean(K_BLOCK, true)), () -> toggle(K_BLOCK, true));
    item(labels, acts, tr("counter") + ": " + onOff(prefs.getBoolean(K_COUNTER, true)), () -> toggle(K_COUNTER, true));
    item(labels, acts, tr("bot_voice") + ": " + onOff(prefs.getBoolean(K_VOICE, false)), () -> {
      toggle(K_VOICE, false);
      updateVoiceBtn();
    });
    item(labels, acts, tr("restore_tabs") + ": " + onOff(prefs.getBoolean(K_RESTORE, true)), () -> toggle(K_RESTORE, true));
    item(labels, acts, tr("calendar_read") + ": " + onOff(prefs.getBoolean(K_CALENDAR, false)), this::toggleCalendar);
    item(labels, acts, tr("news_morning") + ": " + onOff(prefs.getBoolean(K_NEWS_MORNING, false)), () -> toggle(K_NEWS_MORNING, false));
    item(labels, acts, tr("guardian") + ": " + onOff(prefs.getBoolean(K_GUARD, true)), () -> toggle(K_GUARD, true));
    item(labels, acts, tr("clear_data"), this::clearData);
    new AlertDialog.Builder(this)
        .setTitle(tr("settings"))
        .setItems(labels.toArray(new String[0]), (d, w) -> acts.get(w).run())
        .setNegativeButton(tr("close"), null)
        .show();
  }

  String onOff(boolean b) {
    return b ? tr("on") : tr("off");
  }

  void toggle(String key, boolean def) {
    boolean v = !prefs.getBoolean(key, def);
    prefs.edit().putBoolean(key, v).apply();
    toast(onOff(v));
  }

  void chooseLanguage() {
    final String[] ids = new String[I18n.LANGS.length + 1];
    String[] names = new String[ids.length];
    ids[0] = "auto";
    names[0] = tr("auto");
    for (int i = 0; i < I18n.LANGS.length; i++) {
      ids[i + 1] = I18n.LANGS[i];
      names[i + 1] = I18n.name(I18n.LANGS[i]);
    }
    String cur = prefs.getString(K_LANG, "auto");
    int checked = 0;
    for (int i = 0; i < ids.length; i++) if (ids[i].equals(cur)) checked = i;
    new AlertDialog.Builder(this)
        .setTitle(tr("language"))
        .setSingleChoiceItems(names, checked, (d, w) -> {
          d.dismiss();
          prefs.edit().putString(K_LANG, ids[w]).apply();
          saveSession();
          recreate();
        })
        .setNegativeButton(tr("cancel"), null)
        .show();
  }

  void chooseEngine() {
    String cur = engine();
    int checked = 0;
    for (int i = 0; i < AnibalLogic.ENGINE_IDS.length; i++) if (AnibalLogic.ENGINE_IDS[i].equals(cur)) checked = i;
    new AlertDialog.Builder(this)
        .setTitle(tr("search_engine"))
        .setSingleChoiceItems(AnibalLogic.ENGINE_NAMES, checked, (d, w) -> {
          d.dismiss();
          prefs.edit().putString(K_ENGINE, AnibalLogic.ENGINE_IDS[w]).apply();
          toast(AnibalLogic.ENGINE_NAMES[w]);
        })
        .setNegativeButton(tr("cancel"), null)
        .show();
  }

  String themeLabel(String m) {
    return "dark".equals(m) ? tr("theme_dark") : "light".equals(m) ? tr("theme_light") : tr("theme_system");
  }

  void chooseTheme() {
    final String[] modes = {"system", "light", "dark"};
    String cur = prefs.getString(K_THEME, "system");
    int checked = 0;
    for (int i = 0; i < modes.length; i++) if (modes[i].equals(cur)) checked = i;
    String[] labels = {tr("theme_system"), tr("theme_light"), tr("theme_dark")};
    new AlertDialog.Builder(this)
        .setTitle(tr("theme"))
        .setSingleChoiceItems(labels, checked, (d, which) -> {
          d.dismiss();
          prefs.edit().putString(K_THEME, modes[which]).apply();
          if (AnibalLogic.effectiveDark(modes[which], systemNight()) != dark) {
            saveSession();
            recreate();
          }
        })
        .setNegativeButton(tr("cancel"), null)
        .show();
  }

  void clearData() {
    final String[] items = {tr("history"), tr("cache"), tr("cookies")};
    final boolean[] sel = {true, true, false};
    new AlertDialog.Builder(this)
        .setTitle(tr("clear_data"))
        .setMultiChoiceItems(items, sel, (d, w, c) -> sel[w] = c)
        .setPositiveButton(tr("clear"), (d, w) -> {
          if (sel[0]) {
            history.clear();
            saveList(K_HISTORY, history);
            for (Tab t : tabs) t.web.clearHistory();
          }
          if (sel[1]) for (Tab t : tabs) t.web.clearCache(true);
          if (sel[2]) {
            CookieManager.getInstance().removeAllCookies(null);
            WebStorage.getInstance().deleteAllData();
          }
          toast(tr("cleared"));
        })
        .setNegativeButton(tr("cancel"), null)
        .show();
  }

  void showAbout() {
    String msg = trf("about_text", VERSION) + "\n\n" + tr("credit");
    new AlertDialog.Builder(this)
        .setTitle("Aníbal " + VERSION + " · OSNews")
        .setIcon(R.drawable.logo_amphora)
        .setMessage(msg)
        .setPositiveButton(tr("ok"), null)
        .show();
  }

  /** OSNews quick buttons (also on the start page). */
  void showOsnewsLinks() {
    final String[][] links = {
        {tr("start_page"), HOME},
        {"OSNews TV World", OSNEWS_SITE + "tv-world/"},
        {tr("debates"), OSNEWS_SITE + "chat-debate/"},
        {"Canal Cocina (X @Osnewsmaygrok)", "https://x.com/search?q=from%3AOsnewsmaygrok%20cocina&f=live"},
        {"YouTube OSNews", "https://www.youtube.com/channel/UCsyOKlZTaQ-6auoVQa_2Dhg"},
        {"YouTube OSNews World", "https://www.youtube.com/@OSNewsWorld"},
        {"X @Osnewsmaygrok", "https://x.com/Osnewsmaygrok"},
        {"Eva Robot", OSNEWS_SITE + "eva-robot/"},
        {"GirlAI / BoyAI", OSNEWS_SITE + "girlai-boyai/"},
        {"Bot Universitario", OSNEWS_SITE + "bot-universitario/"},
        {"Ol&e", OSNEWS_SITE + "oley/"},
        {"ChipTriDigital", OSNEWS_SITE + "chiptridigital-psg0672/"},
        {"Azum", OSNEWS_SITE + "azum/"},
        {tr("museums"), OSNEWS_SITE + "museos/"},
        {"OSNews Book", OSNEWS_SITE + "osnews-book/"},
    };
    String[] names = new String[links.length];
    for (int i = 0; i < links.length; i++) names[i] = links[i][0];
    new AlertDialog.Builder(this)
        .setTitle("🏺 OSNews")
        .setItems(names, (d, w) -> newTab(links[w][1], false, true))
        .setNegativeButton(tr("close"), null)
        .show();
  }

  // ---------------------------------------------------------------- page tools

  void openFind() {
    findBar.setVisibility(View.VISIBLE);
    findText.requestFocus();
    InputMethodManager imm = (InputMethodManager) getSystemService(INPUT_METHOD_SERVICE);
    if (imm != null) imm.showSoftInput(findText, 0);
    if (findText.length() > 0) {
      WebView w = web();
      if (w != null) w.findAllAsync(findText.getText().toString());
    }
  }

  void closeFind() {
    if (findBar.getVisibility() != View.VISIBLE) return;
    findBar.setVisibility(View.GONE);
    hideKeyboard(findText);
    WebView w = web();
    if (w != null) w.clearMatches();
  }

  void findInPage(String text) {
    findText.setText(text);
    openFind();
  }

  void toggleDesktop() {
    Tab t = tab();
    if (t == null) return;
    t.desktop = !t.desktop;
    applyUa(t);
    t.web.reload();
    toast(t.desktop ? tr("desktop_on") : tr("desktop_off"));
  }

  void showZoom() {
    final WebView w = web();
    if (w == null) return;
    final TextView label = new TextView(this);
    label.setGravity(Gravity.CENTER);
    label.setTextSize(16);
    final SeekBar bar = new SeekBar(this);
    bar.setMax(150);
    int z = w.getSettings().getTextZoom();
    bar.setProgress(Math.max(0, Math.min(150, z - 50)));
    label.setText(z + " %");
    bar.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
      public void onProgressChanged(SeekBar s, int p, boolean u) {
        int v = 50 + (p / 10) * 10;
        label.setText(v + " %");
        w.getSettings().setTextZoom(v);
      }
      public void onStartTrackingTouch(SeekBar s) {}
      public void onStopTrackingTouch(SeekBar s) {}
    });
    LinearLayout box = new LinearLayout(this);
    box.setOrientation(LinearLayout.VERTICAL);
    box.setPadding(dp(20), dp(12), dp(20), 0);
    box.addView(label);
    box.addView(bar);
    new AlertDialog.Builder(this)
        .setTitle(tr("zoom"))
        .setView(box)
        .setPositiveButton(tr("ok"), null)
        .setNeutralButton("100 %", (d, x) -> w.getSettings().setTextZoom(100))
        .show();
  }

  void shareText(String text) {
    Intent i = new Intent(Intent.ACTION_SEND);
    i.setType("text/plain");
    i.putExtra(Intent.EXTRA_TEXT, text);
    try {
      startActivity(Intent.createChooser(i, tr("share")));
    } catch (ActivityNotFoundException e) {
      toast(tr("cannot_open"));
    }
  }

  void openWithOtherApp() {
    String u = currentUrl();
    if (u == null) return;
    try {
      startActivity(Intent.createChooser(new Intent(Intent.ACTION_VIEW, Uri.parse(u)), tr("open_with")));
    } catch (ActivityNotFoundException e) {
      toast(tr("cannot_open"));
    }
  }

  void copy(String text) {
    ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
    if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("Aníbal", text));
    toast(tr("copied"));
  }

  /** «Compartir en OSNews»: an X post draft with the source link; the user reviews and posts it in X. */
  void shareToOsnewsX() {
    String url = currentUrl();
    if (url == null) url = HOME;
    String title = Smart.cleanTitle(currentTitle());
    String text = (title.isEmpty() ? "" : "📰 " + title + "\n") + tr("x_source") + " · #OSNews";
    final String intentUrl = AnibalLogic.xIntentUrl(text, url);
    new AlertDialog.Builder(this)
        .setTitle(tr("share_osnews"))
        .setMessage(text + "\n" + url + "\n\n" + tr("x_you_post"))
        .setPositiveButton(tr("open_x"), (d, w) -> {
          Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(intentUrl));
          i.setPackage(X_PACKAGE);
          try {
            startActivity(i);
          } catch (ActivityNotFoundException e) {
            toast(tr("share_x_web"));
            newTab(intentUrl, false, true);
          }
        })
        .setNegativeButton(tr("cancel"), null)
        .show();
  }

  void translatePage() {
    String u = currentUrl();
    if (u == null) return;
    load("https://translate.google.com/translate?sl=auto&tl=" + I18n.translateLang(lang) + "&u=" + AnibalLogic.enc(u));
  }

  /** Same headline in other countries' editions of Google News and in the 8 languages. */
  void compareSources() {
    final String title = Smart.cleanTitle(currentTitle());
    if (title.isEmpty()) {
      toast(tr("no_title"));
      return;
    }
    final String[] ids = I18n.LANGS;
    String[] names = new String[ids.length + 1];
    for (int i = 0; i < ids.length; i++) names[i] = "🗞 " + I18n.newsEdition(ids[i]);
    names[ids.length] = "🌐 " + tr("translate_title");
    new AlertDialog.Builder(this)
        .setTitle(tr("compare_sources"))
        .setItems(names, (d, w) -> {
          if (w == ids.length) {
            newTab("https://translate.google.com/?sl=auto&tl=" + I18n.translateLang(lang) + "&text=" + AnibalLogic.enc(title) + "&op=translate", false, true);
          } else {
            newTab(I18n.newsSearchUrl(ids[w], title), false, true);
          }
        })
        .setNegativeButton(tr("close"), null)
        .show();
  }

  /** «¿Es fiable?»: opens fact-checker searches for the page title. Aníbal never gives a verdict. */
  void factCheck() {
    final String title = currentTitle();
    if (Smart.cleanTitle(title).isEmpty()) {
      toast(tr("no_title"));
      return;
    }
    String[] names = new String[Smart.FACT_CHECKERS.length];
    for (int i = 0; i < names.length; i++) names[i] = "✅ " + Smart.FACT_CHECKERS[i][0];
    new AlertDialog.Builder(this)
        .setTitle(tr("is_reliable"))
        .setMessage(tr("factcheck_note"))
        .setItems(names, (d, w) -> newTab(Smart.factCheckUrl(engine(), Smart.FACT_CHECKERS[w][1], title), false, true))
        .setNegativeButton(tr("close"), null)
        .show();
  }

  static final String PAGE_TEXT_JS = "(function(){try{var n=document.querySelector('article')||document.querySelector('main')"
      + "||document.querySelector('[role=main]')||document.body;if(!n)return '';var t=n.innerText||'';"
      + "if(t.length<500&&document.body)t=document.body.innerText||'';return t.slice(0,120000);}catch(e){return '';}})()";

  void pageText(final TextCb cb) {
    WebView w = web();
    if (w == null) {
      cb.on("");
      return;
    }
    w.evaluateJavascript(PAGE_TEXT_JS, raw -> {
      String text = "";
      try {
        if (raw != null && !"null".equals(raw)) text = new JSONArray("[" + raw + "]").getString(0);
      } catch (Exception ignored) {}
      cb.on(text);
    });
  }

  void summarizePage() {
    openBot();
    final String title = currentTitle();
    pageText(text -> {
      List<String> s = Smart.summarize(text, 5);
      if (s.isEmpty()) {
        botSay(tr("summary_none"), null);
        return;
      }
      StringBuilder b = new StringBuilder(tr("summary_label")).append("\n");
      if (!title.isEmpty()) b.append("«").append(Smart.cleanTitle(title)).append("»\n");
      for (String x : s) b.append("• ").append(x).append("\n");
      List<String[]> acts = new ArrayList<String[]>();
      acts.add(new String[]{"🔊 " + tr("read_aloud"), "speak:" + TextUtils.join(" ", s)});
      acts.add(new String[]{"✨ " + tr("ask_grok"), "grok:" + tr("grok_summary_q")});
      acts.add(new String[]{"✅ " + tr("is_reliable"), "factcheck"});
      botSay(b.toString().trim(), acts);
      offerPageDates(text);
    });
  }

  void readPageAloud() {
    pageText(text -> {
      List<String> s = Smart.sentences(text);
      if (s.isEmpty()) {
        toast(tr("summary_none"));
        return;
      }
      StringBuilder b = new StringBuilder();
      for (int i = 0; i < s.size() && b.length() < 20000; i++) b.append(s.get(i)).append(' ');
      speak(b.toString());
    });
  }

  /** «Lectura fácil»: the page text big and clean, with read-aloud. */
  void readerMode() {
    final String title = Smart.cleanTitle(currentTitle());
    pageText(text -> {
      List<String> s = Smart.sentences(text);
      if (s.isEmpty()) {
        toast(tr("summary_none"));
        return;
      }
      StringBuilder b = new StringBuilder();
      int n = 0;
      for (String x : s) {
        b.append(x).append(++n % 3 == 0 ? "\n\n" : " ");
        if (b.length() > 60000) break;
      }
      final String body = b.toString().trim();
      final TextView tv = new TextView(this);
      tv.setText((title.isEmpty() ? "" : title + "\n\n") + body);
      tv.setTextSize(21);
      tv.setLineSpacing(0, 1.35f);
      tv.setTextColor(colText);
      tv.setTextIsSelectable(true);
      tv.setPadding(dp(18), dp(14), dp(18), dp(24));
      ScrollView sv = new ScrollView(this);
      sv.setBackgroundColor(colBg);
      sv.addView(tv);
      final AlertDialog d = new AlertDialog.Builder(this)
          .setView(sv)
          .setPositiveButton("🔊 " + tr("read_aloud"), null)
          .setNeutralButton("A+", null)
          .setNegativeButton(tr("close"), (x, y) -> stopSpeaking())
          .create();
      d.setOnShowListener(x -> {
        d.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v -> speak(title + ". " + body));
        d.getButton(AlertDialog.BUTTON_NEUTRAL).setOnClickListener(v -> {
          float sz = tv.getTextSize() / getResources().getDisplayMetrics().scaledDensity;
          tv.setTextSize(sz >= 32 ? 18 : sz + 3);
        });
      });
      d.show();
      if (d.getWindow() != null) d.getWindow().setLayout(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT);
    });
  }

  // ---------------------------------------------------------------- voice

  void startVoice(int req) {
    Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
    i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
    i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, I18n.speechTag(lang));
    i.putExtra(RecognizerIntent.EXTRA_PROMPT, req == REQ_VOICE_BOT ? tr("bot_hint") : tr("url_hint"));
    try {
      startActivityForResult(i, req);
    } catch (ActivityNotFoundException e) {
      toast(tr("no_voice"));
    }
  }

  void speak(final String text) {
    if (text == null || text.trim().isEmpty()) return;
    if (tts == null) {
      tts = new TextToSpeech(this, status -> {
        ttsReady = status == TextToSpeech.SUCCESS;
        if (ttsReady) speakNow(text);
        else toast(tr("no_tts"));
      });
      return;
    }
    if (ttsReady) speakNow(text);
  }

  void speakNow(String text) {
    Locale loc = Locale.forLanguageTag(I18n.speechTag(lang));
    int r = tts.setLanguage(loc);
    if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) toast(tr("no_tts_lang"));
    int max = Math.min(3500, TextToSpeech.getMaxSpeechInputLength() - 10);
    boolean first = true;
    for (String c : Smart.chunks(text.replaceAll("https?://\\S+", ""), max)) {
      tts.speak(c, first ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD, null, "anibal" + c.hashCode());
      first = false;
    }
  }

  void stopSpeaking() {
    if (tts != null) tts.stop();
  }

  // ---------------------------------------------------------------- Grok

  void askGrokDialog() {
    final EditText q = new EditText(this);
    q.setHint(tr("grok_hint"));
    q.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES | InputType.TYPE_TEXT_FLAG_MULTI_LINE);
    FrameLayout box = new FrameLayout(this);
    box.setPadding(dp(20), dp(8), dp(20), 0);
    box.addView(q);
    new AlertDialog.Builder(this)
        .setTitle(tr("ask_grok"))
        .setMessage(tr("grok_note"))
        .setView(box)
        .setPositiveButton(tr("ask"), (d, w) -> askGrok(q.getText().toString()))
        .setNeutralButton(tr("open_grok"), (d, w) -> openGrok(null))
        .setNegativeButton(tr("cancel"), null)
        .show();
  }

  /** Copies question + page link and opens Grok (app or grok.com) so the user asks with their own account. */
  void askGrok(String question) {
    String q = question == null ? "" : question.trim();
    String url = currentUrl();
    String prompt = q;
    if (url != null && !url.startsWith(HOME)) {
      prompt = (q.isEmpty() ? tr("grok_default_q") : q) + "\n\n" + tr("page") + ": " + Smart.cleanTitle(currentTitle()) + "\n" + url;
    }
    if (prompt.isEmpty()) {
      openGrok(null);
      return;
    }
    copy(prompt);
    openGrok(prompt);
  }

  void openGrok(String prompt) {
    String u = prompt == null ? GROK_URL : GROK_URL + "?q=" + AnibalLogic.enc(prompt);
    Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(u));
    i.setPackage(GROK_PACKAGE);
    try {
      startActivity(i);
      if (prompt != null) toast(tr("grok_pasted"));
    } catch (ActivityNotFoundException e) {
      newTab(u, false, true);
      if (prompt != null) toast(tr("grok_pasted"));
    }
  }

  // ---------------------------------------------------------------- Guardián del gasto

  void maybeGuardian(String url) {
    if (!prefs.getBoolean(K_GUARD, true) || !Guardian.isCheckout(url)) return;
    String host = AnibalLogic.hostOf(url);
    if (host == null || guardianAsked.contains(host)) return;
    guardianAsked.add(host);
    Calendar now = Calendar.getInstance();
    resetSpentIfNewMonth(now);
    int days = Guardian.daysUntilPayday(now, 25);
    int budget = prefs.getInt(K_BUDGET, 0), spent = prefs.getInt(K_SPENT, 0);
    StringBuilder m = new StringBuilder(tr("guard_q")).append("\n\n").append(trf("guard_days", days));
    if (budget > 0) m.append("\n").append(trf("guard_budget", budget, spent, Math.max(0, budget - spent)));
    else m.append("\n").append(tr("guard_set_budget"));
    new AlertDialog.Builder(this)
        .setTitle("💶 " + tr("guardian"))
        .setMessage(m.toString())
        .setPositiveButton(tr("guard_need"), (d, w) -> askSpent())
        .setNegativeButton(tr("guard_whim"), (d, w) -> {
          WebView wv = web();
          if (wv != null && wv.canGoBack()) wv.goBack();
          toast(tr("guard_saved"));
        })
        .setNeutralButton(tr("guard_budget_btn"), (d, w) -> showGuardianSettings())
        .show();
  }

  void resetSpentIfNewMonth(Calendar now) {
    String month = now.get(Calendar.YEAR) + "-" + now.get(Calendar.MONTH);
    if (!month.equals(prefs.getString(K_SPENT_MONTH, ""))) {
      prefs.edit().putString(K_SPENT_MONTH, month).putInt(K_SPENT, 0).apply();
    }
  }

  void askSpent() {
    final EditText e = new EditText(this);
    e.setInputType(InputType.TYPE_CLASS_NUMBER);
    e.setHint(tr("guard_amount_hint"));
    FrameLayout box = new FrameLayout(this);
    box.setPadding(dp(20), dp(8), dp(20), 0);
    box.addView(e);
    new AlertDialog.Builder(this)
        .setTitle(tr("guard_amount"))
        .setView(box)
        .setPositiveButton(tr("ok"), (d, w) -> {
          try {
            int v = Integer.parseInt(e.getText().toString().trim());
            if (v > 0 && v < 1_000_000) prefs.edit().putInt(K_SPENT, prefs.getInt(K_SPENT, 0) + v).apply();
          } catch (Exception ignored) {}
        })
        .setNegativeButton(tr("skip"), null)
        .show();
  }

  void showGuardianSettings() {
    resetSpentIfNewMonth(Calendar.getInstance());
    final EditText e = new EditText(this);
    e.setInputType(InputType.TYPE_CLASS_NUMBER);
    int budget = prefs.getInt(K_BUDGET, 0);
    if (budget > 0) e.setText(String.valueOf(budget));
    e.setHint(tr("guard_budget_hint"));
    FrameLayout box = new FrameLayout(this);
    box.setPadding(dp(20), dp(8), dp(20), 0);
    box.addView(e);
    int days = Guardian.daysUntilPayday(Calendar.getInstance(), 25);
    new AlertDialog.Builder(this)
        .setTitle("💶 " + tr("guardian"))
        .setMessage(tr("guard_explain") + "\n\n" + trf("guard_days", days) + "\n" + trf("guard_spent", prefs.getInt(K_SPENT, 0)))
        .setView(box)
        .setPositiveButton(tr("save"), (d, w) -> {
          int v = 0;
          try {
            v = Integer.parseInt(e.getText().toString().trim());
          } catch (Exception ignored) {}
          prefs.edit().putInt(K_BUDGET, Math.max(0, v)).apply();
          toast(tr("saved"));
        })
        .setNeutralButton(tr("guard_reset"), (d, w) -> prefs.edit().putInt(K_SPENT, 0).apply())
        .setNegativeButton(tr("cancel"), null)
        .show();
  }

  // ---------------------------------------------------------------- Modo concentración

  void showFocus() {
    long until = prefs.getLong(K_FOCUS_UNTIL, 0);
    final EditText sites = new EditText(this);
    sites.setHint(tr("focus_sites_hint"));
    sites.setText(prefs.getString(K_FOCUS_SITES, ""));
    final EditText mins = new EditText(this);
    mins.setInputType(InputType.TYPE_CLASS_NUMBER);
    mins.setHint(tr("focus_minutes"));
    mins.setText("30");
    LinearLayout box = new LinearLayout(this);
    box.setOrientation(LinearLayout.VERTICAL);
    box.setPadding(dp(20), dp(8), dp(20), 0);
    box.addView(sites);
    box.addView(mins);
    boolean active = until > System.currentTimeMillis();
    String msg = tr("focus_explain") + (active ? "\n\n" + trf("focus_active", (until - System.currentTimeMillis()) / 60000 + 1) : "");
    new AlertDialog.Builder(this)
        .setTitle("🎯 " + tr("focus_mode"))
        .setMessage(msg)
        .setView(box)
        .setPositiveButton(tr("start"), (d, w) -> {
          int m = 30;
          try {
            m = Integer.parseInt(mins.getText().toString().trim());
          } catch (Exception ignored) {}
          m = Math.max(1, Math.min(m, 24 * 60));
          String list = Focus.normalize(sites.getText().toString());
          prefs.edit().putString(K_FOCUS_SITES, list).putLong(K_FOCUS_UNTIL, System.currentTimeMillis() + m * 60000L).apply();
          toast(trf("focus_started", m));
        })
        .setNeutralButton(tr("stop"), (d, w) -> {
          prefs.edit().putLong(K_FOCUS_UNTIL, 0).apply();
          toast(tr("focus_stopped"));
        })
        .setNegativeButton(tr("cancel"), null)
        .show();
  }

  // ---------------------------------------------------------------- Ayuda 024 / 112

  void showHelpLines() {
    new AlertDialog.Builder(this)
        .setTitle(tr("help_title"))
        .setMessage(tr("help_text"))
        .setPositiveButton(tr("call_024"), (d, w) -> openExternal("tel:024"))
        .setNeutralButton(tr("call_112"), (d, w) -> openExternal("tel:112"))
        .setNegativeButton(tr("continue"), null)
        .show();
  }

  // ---------------------------------------------------------------- usage counter

  /** Anonymous GoatCounter hit (account osnews-may), at most once a day per event; can be turned off in settings. */
  void countUsage(final String path, final String title) {
    if (!prefs.getBoolean(K_COUNTER, true)) return;
    Calendar c = Calendar.getInstance();
    String day = c.get(Calendar.YEAR) + "-" + c.get(Calendar.DAY_OF_YEAR);
    String key = K_COUNT_DAY + path;
    if (day.equals(prefs.getString(key, ""))) return;
    prefs.edit().putString(key, day).apply();
    final String ua = baseUa != null ? baseUa : WebSettings.getDefaultUserAgent(this);
    new Thread(() -> {
      try {
        HttpURLConnection h = (HttpURLConnection) new URL(AnibalLogic.goatcounterUrl(path, title)).openConnection();
        h.setConnectTimeout(8000);
        h.setReadTimeout(8000);
        h.setRequestProperty("User-Agent", ua);
        h.getResponseCode();
        h.disconnect();
      } catch (Exception ignored) {}
    }).start();
  }

  // ---------------------------------------------------------------- bot panel (MAY)

  void toggleBot() {
    if (botPanel.getVisibility() == View.VISIBLE) hideBot(); else openBot();
  }

  void openBot() {
    ensureAccount(() -> {
      View content = findViewById(R.id.content);
      int h = content.getHeight();
      ViewGroup.LayoutParams lp = botPanel.getLayoutParams();
      lp.height = h > 0 ? (int) (h * 0.66f) : ViewGroup.LayoutParams.MATCH_PARENT;
      botPanel.setLayoutParams(lp);
      botPanel.setVisibility(View.VISIBLE);
      updateBotTitle();
      if (botLog.getChildCount() == 0) reloadBotLog();
      countUsage("/app/anibal-android/bot", "Aníbal " + VERSION + " app · bot");
    });
  }

  void hideBot() {
    botPanel.setVisibility(View.GONE);
    hideKeyboard(botInput);
  }

  void updateBotTitle() {
    BotAccounts.Account a = bots == null ? null : bots.active();
    botTitle.setText(a == null ? tr("bot_title") : "🏺 " + a.bot + " · " + a.name);
  }

  void updateVoiceBtn() {
    botVoiceBtn.setText(prefs.getBoolean(K_VOICE, false) ? "🔊" : "🔇");
  }

  void reloadBotLog() {
    botLog.removeAllViews();
    BotAccounts.Account a = bots.active();
    updateBotTitle();
    if (a == null) return;
    if (a.chat.isEmpty()) {
      greet(a);
      return;
    }
    for (String[] m : a.chat) addBubble(m[1], "u".equals(m[0]), null);
    scrollBot();
  }

  void greet(BotAccounts.Account a) {
    StringBuilder b = new StringBuilder(trf("greeting", a.name, a.bot));
    List<Smart.Suggestion> sug = Smart.suggest(history, 3);
    List<String[]> acts = new ArrayList<String[]>();
    if (!sug.isEmpty()) {
      b.append("\n\n").append(tr("tastes_intro"));
      for (Smart.Suggestion s : sug) {
        b.append("\n• ").append(s.name).append(" (").append(trf("because", tr("taste_" + sectionKey(s)))).append(")");
        acts.add(new String[]{s.name, "tab:" + s.url});
      }
    }
    for (Agenda.Event e : Agenda.upcoming(allEvents(), Calendar.getInstance(), 7)) {
      b.append("\n\n").append(eventLine(e));
      String q = Agenda.searchFor(e, lang);
      if (q != null) acts.add(new String[]{"🎁 " + q, "search:" + q});
    }
    botSay(b.toString(), acts);
  }

  static String sectionKey(Smart.Suggestion s) {
    for (int i = 0; i < Smart.SECTIONS.length; i++) if (Smart.SECTIONS[i][0].equals(s.name)) return String.valueOf(i);
    return "0";
  }

  void buildChips() {
    botChips.removeAllViews();
    String[][] chips = {
        {"📝 " + tr("summarize"), "summary"}, {"✅ " + tr("is_reliable"), "factcheck"}, {"✨ Grok", "grokdlg"},
        {"☆ " + tr("bookmark"), "bookmark"}, {"➕ " + tr("new_tab"), "newtab"}, {"🔊 " + tr("read_aloud"), "read"},
        {"📰 " + tr("may_news"), "news"}, {"📅 " + tr("agenda"), "agenda"}, {"🏷 " + tr("my_wishes"), "wishes"},
        {"💡 " + tr("suggestions"), "suggest"}, {"❓ " + tr("help"), "help"}};
    for (final String[] c : chips) {
      Button b = new Button(this, null, android.R.attr.borderlessButtonStyle);
      b.setAllCaps(false);
      b.setText(c[0]);
      b.setTextSize(12);
      b.setMinWidth(0);
      b.setMinimumWidth(0);
      b.setPadding(dp(10), 0, dp(10), 0);
      b.setTextColor(colText);
      b.setOnClickListener(v -> runAction(c[1]));
      botChips.addView(b, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(38)));
    }
  }

  void sendBot() {
    String text = botInput.getText() == null ? "" : botInput.getText().toString().trim();
    if (text.isEmpty()) return;
    botInput.setText("");
    handleBot(text);
  }

  void addBubble(String text, boolean user, List<String[]> actions) {
    LinearLayout wrap = new LinearLayout(this);
    wrap.setOrientation(LinearLayout.VERTICAL);
    wrap.setGravity(user ? Gravity.END : Gravity.START);
    TextView tv = new TextView(this);
    tv.setText(text);
    tv.setTextSize(15);
    tv.setTextIsSelectable(true);
    tv.setTextColor(user ? (dark ? colBg : Color.WHITE) : colText);
    tv.setBackground(round(user ? colAccent : colField, 14));
    tv.setPadding(dp(12), dp(8), dp(12), dp(8));
    LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
    lp.topMargin = dp(6);
    lp.gravity = user ? Gravity.END : Gravity.START;
    wrap.addView(tv, lp);
    if (actions != null && !actions.isEmpty()) {
      HorizontalScrollView hs = new HorizontalScrollView(this);
      hs.setHorizontalScrollBarEnabled(false);
      LinearLayout row = new LinearLayout(this);
      row.setOrientation(LinearLayout.HORIZONTAL);
      for (final String[] a : actions) {
        Button b = new Button(this, null, android.R.attr.borderlessButtonStyle);
        b.setAllCaps(false);
        b.setTextSize(12);
        b.setText(a[0]);
        b.setTextColor(colAccent);
        b.setMinWidth(0);
        b.setMinimumWidth(0);
        b.setPadding(dp(8), 0, dp(8), 0);
        b.setOnClickListener(v -> runAction(a[1]));
        row.addView(b, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(38)));
      }
      hs.addView(row);
      wrap.addView(hs);
    }
    botLog.addView(wrap, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
    scrollBot();
  }

  void scrollBot() {
    botScroll.post(() -> botScroll.fullScroll(View.FOCUS_DOWN));
  }

  /** The bot answers: shown, stored in the active local account, and read aloud if voice is on. */
  void botSay(String text, List<String[]> actions) {
    if (botPanel.getVisibility() != View.VISIBLE) {
      botPanel.setVisibility(View.VISIBLE);
      View content = findViewById(R.id.content);
      ViewGroup.LayoutParams lp = botPanel.getLayoutParams();
      if (content.getHeight() > 0) lp.height = (int) (content.getHeight() * 0.66f);
      botPanel.setLayoutParams(lp);
    }
    addBubble(text, false, actions);
    BotAccounts.Account a = bots.active();
    if (a != null) bots.add(a, "b", text);
    if (prefs.getBoolean(K_VOICE, false)) speak(text);
  }

  void runAction(String a) {
    if (a.startsWith("open:")) load(a.substring(5));
    else if (a.startsWith("tab:")) newTab(a.substring(4), false, true);
    else if (a.startsWith("search:")) {
      Tab t = newTab(null, false, true);
      t.lastQuery = a.substring(7);
      loadIn(t, AnibalLogic.searchUrl(engine(), t.lastQuery));
    } else if (a.startsWith("grok:")) askGrok(a.substring(5));
    else if (a.startsWith("speak:")) speak(a.substring(6));
    else if (a.startsWith("tel:")) openExternal(a);
    else if (a.startsWith("cal:")) {
      Agenda.Event e = findEvent(a.substring(4));
      if (e != null) confirmAddToDeviceCalendar(e);
    } else if (a.startsWith("date:")) {
      String[] p = a.substring(5).split("\\|", 2);
      String[] ymd = p[0].split("-");
      showEventEditor(null, p.length > 1 ? p[1] : "", Integer.parseInt(ymd[0]), Integer.parseInt(ymd[1]), Integer.parseInt(ymd[2]));
    } else if (a.startsWith("wishstop:")) stopWish(a.substring(9));
    else switch (a) {
      case "summary": summarizePage(); break;
      case "factcheck": factCheck(); break;
      case "grokdlg": askGrokDialog(); break;
      case "bookmark": toggleBookmark(); break;
      case "newtab": newTab(HOME, false, true); break;
      case "read": readPageAloud(); break;
      case "news": mayNews(); break;
      case "agenda": showAgenda(); break;
      case "wishes": showWishes(); break;
      case "suggest": handleBot(tr("cmd_suggest")); break;
      case "help": botSay(tr("bot_help"), null); break;
      default: break;
    }
  }

  void handleBot(String text) {
    if (botPanel.getVisibility() != View.VISIBLE) openBot();
    BotAccounts.Account acc = bots.active();
    if (acc == null) return;
    addBubble(text, true, null);
    bots.add(acc, "u", text);

    if (Help.isDistress(text)) {
      List<String[]> acts = new ArrayList<String[]>();
      acts.add(new String[]{"📞 024", "tel:024"});
      acts.add(new String[]{"🚑 112", "tel:112"});
      botSay(tr("help_text"), acts);
      return;
    }
    if (Deals.isStop(text) && !wishes.isEmpty()) {
      Deals.Wish w = wishes.get(wishes.size() - 1);
      stopWish(w.id);
      return;
    }
    Agenda.Event ev = Agenda.parseSave(text);
    if (ev != null) {
      if (ev.year == -1) ev.year = Agenda.nextYear(ev.month, ev.day, Calendar.getInstance());
      agenda.add(ev);
      saveAgenda();
      List<String[]> acts = new ArrayList<String[]>();
      acts.add(new String[]{"📆 " + tr("add_device_calendar"), "cal:" + ev.id});
      acts.add(new String[]{"📅 " + tr("agenda"), "agenda"});
      String q = Agenda.searchFor(ev, lang);
      if (q != null) acts.add(new String[]{"🎁 " + q, "search:" + q});
      botSay(trf("saved_event", ev.title, I18n.formatDate(lang, ev.month, ev.day)) + (ev.year == 0 ? " (" + tr("every_year") + ")" : " " + ev.year)
          + "\n" + tr("local_only"), acts);
      return;
    }
    Deals.Wish wish = Deals.parseWish(text);
    if (wish != null) {
      wishes.add(wish);
      List<String[]> acts = linksToActions(Deals.rotate(wish, lang, engine(), 4));
      acts.add(new String[]{"✋ " + tr("wish_stop"), "wishstop:" + wish.id});
      saveWishes();
      botSay(trf("wish_saved", wish.query + (wish.budget > 0 ? " (≤ " + wish.budget + " €)" : "")) + "\n" + tr("wish_note"), acts);
      return;
    }

    final BotBrain.Cmd c = BotBrain.parse(text);
    switch (c.type) {
      case GREETING: botSay(trf("hello", acc.name), null); break;
      case THANKS: botSay(tr("you_welcome"), null); break;
      case WHO: botSay(trf("who", acc.bot, acc.name), null); break;
      case HELP: botSay(tr("bot_help"), null); break;
      case OPEN: {
        String u = BotBrain.siteUrl(c.arg);
        if (u != null) {
          load(u);
          botSay(trf("opening", c.arg), null);
        } else {
          searchOrOpen(c.arg);
          botSay(trf("searching", c.arg, AnibalLogic.engineName(engine())), null);
        }
        break;
      }
      case NEW_TAB:
      case INCOGNITO: {
        boolean inc = c.type == BotBrain.Type.INCOGNITO;
        if (c.arg.isEmpty()) newTab(HOME, inc, true);
        else {
          String u = BotBrain.siteUrl(c.arg);
          Tab t = newTab(null, inc, true);
          if (u == null) t.lastQuery = c.arg;
          loadIn(t, u != null ? u : AnibalLogic.searchUrl(engine(), c.arg));
        }
        botSay(inc ? tr("incognito_on") : (c.arg.isEmpty() ? tr("tab_opened") : trf("opening", c.arg)), null);
        break;
      }
      case SEARCH:
        searchOrOpen(c.arg);
        botSay(trf("searching", c.arg, AnibalLogic.engineName(engine())), null);
        break;
      case SUMMARY: summarizePage(); break;
      case READ: readPageAloud(); botSay(tr("reading"), null); break;
      case STOP_READING: stopSpeaking(); botSay(tr("stopped"), null); break;
      case BOOKMARK: {
        String u = currentUrl();
        if (u == null) botSay(tr("no_page"), null);
        else {
          if (!AnibalLogic.isBookmarked(bookmarks, u)) toggleBookmark();
          botSay(trf("bookmark_saved", Smart.cleanTitle(currentTitle())), null);
        }
        break;
      }
      case BOOKMARKS: showBookmarks(); break;
      case HISTORY: showHistory(); break;
      case TABS: showTabs(); break;
      case CLOSE_TAB: closeTab(cur); botSay(tr("tab_closed"), null); break;
      case BACK: btnBack.performClick(); break;
      case FORWARD: btnForward.performClick(); break;
      case RELOAD: if (web() != null) web().reload(); break;
      case HOME: load(HOME); break;
      case FACTCHECK: {
        List<String[]> acts = new ArrayList<String[]>();
        String title = currentTitle();
        for (String[] f : Smart.FACT_CHECKERS) acts.add(new String[]{"✅ " + f[0], "tab:" + Smart.factCheckUrl(engine(), f[1], title)});
        botSay(tr("factcheck_note"), acts);
        break;
      }
      case GROK: askGrok(c.arg); botSay(tr("grok_pasted"), null); break;
      case SUGGEST: {
        List<Smart.Suggestion> sug = Smart.suggest(history, 4);
        if (sug.isEmpty()) botSay(tr("no_tastes"), null);
        else {
          StringBuilder b = new StringBuilder(tr("tastes_intro"));
          List<String[]> acts = new ArrayList<String[]>();
          for (Smart.Suggestion s : sug) {
            b.append("\n• ").append(s.name).append(" (").append(trf("because", tr("taste_" + sectionKey(s)))).append(")");
            acts.add(new String[]{s.name, "tab:" + s.url});
          }
          botSay(b.toString(), acts);
        }
        break;
      }
      case FIND: hideBot(); findInPage(c.arg); break;
      case DESKTOP: toggleDesktop(); break;
      case SHARE: shareToOsnewsX(); break;
      case DOWNLOADS: showDownloads(); break;
      case SETTINGS: showSettings(); break;
      case AGENDA: showAgenda(); break;
      case WISHES: showWishes(); break;
      case NEWS: mayNews(); break;
      case TRANSLATE: translatePage(); break;
      case COMPARE: compareSources(); break;
      case READER: readerMode(); break;
      case FOCUS: showFocus(); break;
      case DATES: pageText(t -> {
        if (!offerPageDates(t)) botSay(tr("no_dates"), null);
      }); break;
      case ASK_PAGE: {
        final String q = c.arg;
        pageText(t -> {
          List<String> ans = Smart.answer(q, t, 3);
          List<String[]> acts = new ArrayList<String[]>();
          acts.add(new String[]{"✨ " + tr("ask_grok"), "grok:" + q});
          acts.add(new String[]{"🔎 " + tr("search_web"), "search:" + q});
          if (ans.isEmpty()) {
            botSay(tr("answer_none"), acts);
          } else {
            StringBuilder b = new StringBuilder(tr("answer_label"));
            for (String s : ans) b.append("\n«").append(s).append("»");
            botSay(b.toString(), acts);
          }
        });
        break;
      }
      default: {
        List<String[]> acts = new ArrayList<String[]>();
        acts.add(new String[]{"🔎 " + tr("search_web"), "search:" + c.arg});
        acts.add(new String[]{"✨ " + tr("ask_grok"), "grok:" + c.arg});
        botSay(tr("unknown"), acts);
      }
    }
  }

  List<String[]> linksToActions(List<Deals.Link> links) {
    List<String[]> acts = new ArrayList<String[]>();
    for (Deals.Link l : links) acts.add(new String[]{"🛒 " + l.name, "tab:" + l.url});
    return acts;
  }

  // ---------------------------------------------------------------- local accounts

  void ensureAccount(final Runnable then) {
    BotAccounts.Account a = bots.active();
    if (a == null) {
      showCreateAccount(then);
      return;
    }
    if (a.hasPin() && !unlocked.contains(a.id)) {
      askPin(a, () -> {
        unlocked.add(a.id);
        reloadBotLog();
        then.run();
      });
      return;
    }
    then.run();
  }

  void askPin(final BotAccounts.Account a, final Runnable ok) {
    final EditText pin = new EditText(this);
    pin.setInputType(InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_VARIATION_PASSWORD);
    pin.setHint("PIN");
    FrameLayout box = new FrameLayout(this);
    box.setPadding(dp(20), dp(8), dp(20), 0);
    box.addView(pin);
    new AlertDialog.Builder(this)
        .setTitle(trf("pin_for", a.name))
        .setView(box)
        .setPositiveButton(tr("ok"), (d, w) -> {
          if (bots.checkPin(a, pin.getText().toString())) ok.run();
          else toast(tr("pin_wrong"));
        })
        .setNeutralButton(tr("accounts"), (d, w) -> showAccounts())
        .setNegativeButton(tr("cancel"), null)
        .show();
  }

  void showCreateAccount(final Runnable then) {
    if (bots.list.size() >= BotAccounts.MAX_ACCOUNTS) {
      toast(trf("max_accounts", BotAccounts.MAX_ACCOUNTS));
      return;
    }
    LinearLayout box = new LinearLayout(this);
    box.setOrientation(LinearLayout.VERTICAL);
    box.setPadding(dp(20), dp(8), dp(20), 0);
    final EditText name = new EditText(this);
    name.setHint(tr("your_name"));
    name.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_WORDS);
    final EditText bot = new EditText(this);
    bot.setHint(tr("bot_name"));
    bot.setText("MAY");
    final EditText pin = new EditText(this);
    pin.setHint(tr("pin_optional"));
    pin.setInputType(InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_VARIATION_PASSWORD);
    box.addView(name);
    box.addView(bot);
    box.addView(pin);
    new AlertDialog.Builder(this)
        .setTitle(tr("new_account"))
        .setMessage(tr("account_privacy"))
        .setView(box)
        .setPositiveButton(tr("create"), (d, w) -> {
          String n = name.getText().toString().trim();
          if (n.isEmpty()) n = tr("guest");
          String p = pin.getText().toString().trim();
          if (!p.isEmpty() && !Smart.validPin(p)) {
            toast(tr("pin_rule"));
            return;
          }
          BotAccounts.Account a = bots.create(n, bot.getText().toString(), p);
          if (a == null) return;
          unlocked.add(a.id);
          botLog.removeAllViews();
          updateBotTitle();
          if (then != null) then.run();
          reloadBotLog();
        })
        .setNegativeButton(tr("cancel"), null)
        .show();
  }

  void showAccounts() {
    final List<BotAccounts.Account> list = bots.list;
    String[] names = new String[list.size()];
    for (int i = 0; i < list.size(); i++) {
      BotAccounts.Account a = list.get(i);
      names[i] = (a.id.equals(bots.activeId) ? "● " : "") + a.name + " · " + a.bot + (a.hasPin() ? " 🔒" : "");
    }
    new AlertDialog.Builder(this)
        .setTitle(tr("accounts"))
        .setItems(names, (d, w) -> accountOptions(list.get(w)))
        .setPositiveButton(tr("new_account"), (d, w) -> showCreateAccount(null))
        .setNeutralButton(tr("import"), (d, w) -> {
          Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
          i.addCategory(Intent.CATEGORY_OPENABLE);
          i.setType("*/*");
          try {
            startActivityForResult(i, REQ_IMPORT);
          } catch (ActivityNotFoundException e) {
            toast(tr("cannot_open"));
          }
        })
        .setNegativeButton(tr("close"), null)
        .show();
  }

  void accountOptions(final BotAccounts.Account a) {
    String[] opts = {tr("use_account"), tr("export"), tr("change_pin"), tr("clear_chat"), tr("delete_account")};
    new AlertDialog.Builder(this)
        .setTitle(a.name + " · " + a.bot)
        .setItems(opts, (d, w) -> {
          Runnable r;
          switch (w) {
            case 0:
              r = () -> {
                bots.activeId = a.id;
                bots.save();
                unlocked.add(a.id);
                reloadBotLog();
              };
              break;
            case 1:
              r = () -> {
                exportAccount = a;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("application/json");
                i.putExtra(Intent.EXTRA_TITLE, "anibal-bot-" + a.name.replaceAll("[^\\p{L}\\p{N}]+", "-") + ".json");
                try {
                  startActivityForResult(i, REQ_EXPORT);
                } catch (ActivityNotFoundException e) {
                  toast(tr("cannot_open"));
                }
              };
              break;
            case 2:
              r = () -> changePin(a);
              break;
            case 3:
              r = () -> {
                a.chat.clear();
                bots.save();
                if (a.id.equals(bots.activeId)) reloadBotLog();
              };
              break;
            default:
              r = () -> new AlertDialog.Builder(this)
                  .setTitle(tr("delete_account"))
                  .setMessage(trf("delete_account_q", a.name))
                  .setPositiveButton(tr("delete"), (d2, w2) -> {
                    bots.delete(a);
                    unlocked.remove(a.id);
                    botLog.removeAllViews();
                    updateBotTitle();
                    toast(tr("deleted"));
                  })
                  .setNegativeButton(tr("cancel"), null)
                  .show();
          }
          if (a.hasPin() && !unlocked.contains(a.id)) askPin(a, () -> {
            unlocked.add(a.id);
            r.run();
          });
          else r.run();
        })
        .setNegativeButton(tr("close"), null)
        .show();
  }

  void changePin(final BotAccounts.Account a) {
    final EditText pin = new EditText(this);
    pin.setInputType(InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_VARIATION_PASSWORD);
    pin.setHint(tr("pin_optional"));
    FrameLayout box = new FrameLayout(this);
    box.setPadding(dp(20), dp(8), dp(20), 0);
    box.addView(pin);
    new AlertDialog.Builder(this)
        .setTitle(tr("change_pin"))
        .setMessage(tr("pin_rule"))
        .setView(box)
        .setPositiveButton(tr("save"), (d, w) -> {
          String p = pin.getText().toString().trim();
          if (!p.isEmpty() && !Smart.validPin(p)) {
            toast(tr("pin_rule"));
            return;
          }
          bots.setPin(a, p);
          bots.save();
          toast(p.isEmpty() ? tr("pin_removed") : tr("saved"));
        })
        .setNegativeButton(tr("cancel"), null)
        .show();
  }

  // ---------------------------------------------------------------- agenda

  List<Agenda.Event> allEvents() {
    List<Agenda.Event> all = new ArrayList<Agenda.Event>(agenda);
    all.addAll(calendarEvents);
    return all;
  }

  Agenda.Event findEvent(String id) {
    for (Agenda.Event e : agenda) if (e.id.equals(id)) return e;
    for (Agenda.Event e : calendarEvents) if (e.id.equals(id)) return e;
    return null;
  }

  String eventLine(Agenda.Event e) {
    int n = Agenda.daysUntil(e, Calendar.getInstance());
    String when = n == 0 ? tr("today") : n == 1 ? tr("tomorrow") : trf("in_days", n);
    return "📅 " + I18n.formatDate(lang, e.month, e.day) + " (" + when + ") · " + e.title;
  }

  void loadAgenda() {
    agenda.clear();
    try {
      JSONArray arr = new JSONArray(prefs.getString(K_AGENDA, "[]"));
      for (int i = 0; i < arr.length(); i++) {
        JSONObject o = arr.getJSONObject(i);
        Agenda.Event e = new Agenda.Event(o.getString("id"), o.getString("t"), o.optInt("y", 0), o.getInt("m"), o.getInt("d"), "anibal");
        if (Agenda.valid(e.year, e.month, e.day)) agenda.add(e);
      }
    } catch (Exception ignored) {}
  }

  void saveAgenda() {
    try {
      JSONArray arr = new JSONArray();
      for (Agenda.Event e : agenda) {
        JSONObject o = new JSONObject();
        o.put("id", e.id);
        o.put("t", e.title);
        o.put("y", e.year);
        o.put("m", e.month);
        o.put("d", e.day);
        arr.put(o);
      }
      prefs.edit().putString(K_AGENDA, arr.toString()).apply();
    } catch (Exception ignored) {}
  }

  void showAgenda() {
    final List<Agenda.Event> list = new ArrayList<Agenda.Event>(allEvents());
    final Calendar today = Calendar.getInstance();
    java.util.Collections.sort(list, (a, b) -> {
      int da = Agenda.daysUntil(a, today), db = Agenda.daysUntil(b, today);
      if (da < 0) da = 100000;
      if (db < 0) db = 100000;
      return da - db;
    });
    String[] names = new String[list.size()];
    for (int i = 0; i < list.size(); i++) {
      Agenda.Event e = list.get(i);
      names[i] = ("calendar".equals(e.source) ? "📆 " : "📅 ") + I18n.formatDate(lang, e.month, e.day)
          + (e.year == 0 ? " (" + tr("every_year") + ")" : " " + e.year) + " · " + e.title;
    }
    AlertDialog.Builder b = new AlertDialog.Builder(this)
        .setTitle("📅 " + tr("agenda"))
        .setPositiveButton(tr("add"), (d, w) -> showEventEditor(null, "", 0, 0, 0))
        .setNegativeButton(tr("close"), null);
    if (list.isEmpty()) b.setMessage(tr("agenda_empty"));
    else b.setItems(names, (d, w) -> eventOptions(list.get(w)));
    b.show();
  }

  void eventOptions(final Agenda.Event e) {
    final List<String> labels = new ArrayList<String>();
    final List<Runnable> acts = new ArrayList<Runnable>();
    final String q = Agenda.searchFor(e, lang);
    if (q != null) item(labels, acts, "🎁 " + q, () -> runAction("search:" + q));
    item(labels, acts, "🔎 " + tr("search_web") + ": " + e.title, () -> runAction("search:" + e.title));
    if ("anibal".equals(e.source)) {
      item(labels, acts, "✏ " + tr("edit"), () -> showEventEditor(e, e.title, e.year, e.month, e.day));
      item(labels, acts, "📆 " + tr("add_device_calendar"), () -> confirmAddToDeviceCalendar(e));
      item(labels, acts, "🗑 " + tr("delete"), () -> new AlertDialog.Builder(this)
          .setMessage(trf("delete_event_q", e.title))
          .setPositiveButton(tr("delete"), (d, w) -> {
            agenda.remove(e);
            saveAgenda();
            toast(tr("deleted"));
          })
          .setNegativeButton(tr("cancel"), null)
          .show());
    }
    new AlertDialog.Builder(this)
        .setTitle(eventLine(e))
        .setItems(labels.toArray(new String[0]), (d, w) -> acts.get(w).run())
        .setNegativeButton(tr("close"), null)
        .show();
  }

  /** Add or edit an agenda date (stored only in Aníbal). year 0 = every year. */
  void showEventEditor(final Agenda.Event existing, String title, int year, int month, int day) {
    final Calendar now = Calendar.getInstance();
    final int[] ymd = {year > 0 ? year : now.get(Calendar.YEAR), month > 0 ? month : now.get(Calendar.MONTH) + 1,
        day > 0 ? day : now.get(Calendar.DAY_OF_MONTH)};
    LinearLayout box = new LinearLayout(this);
    box.setOrientation(LinearLayout.VERTICAL);
    box.setPadding(dp(20), dp(8), dp(20), 0);
    final EditText t = new EditText(this);
    t.setHint(tr("event_title_hint"));
    t.setText(title);
    t.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES);
    final Button date = new Button(this);
    date.setAllCaps(false);
    final android.widget.CheckBox yearly = new android.widget.CheckBox(this);
    yearly.setText(tr("every_year"));
    yearly.setChecked(existing != null ? existing.year == 0 : (year == 0 && month > 0) || Agenda.kindOf(title) != Agenda.Kind.OTHER);
    final Runnable refresh = () -> date.setText("📅 " + I18n.formatDate(lang, ymd[1], ymd[2]) + " " + ymd[0]);
    refresh.run();
    date.setOnClickListener(v -> new DatePickerDialog(this, (dp, y, m, d) -> {
      ymd[0] = y;
      ymd[1] = m + 1;
      ymd[2] = d;
      refresh.run();
    }, ymd[0], ymd[1] - 1, ymd[2]).show());
    box.addView(t);
    box.addView(date);
    box.addView(yearly);
    new AlertDialog.Builder(this)
        .setTitle(existing == null ? tr("add_event") : tr("edit"))
        .setMessage(tr("local_only"))
        .setView(box)
        .setPositiveButton(tr("save"), (d, w) -> {
          String tt = t.getText().toString().trim();
          if (tt.isEmpty()) {
            toast(tr("event_title_hint"));
            return;
          }
          int y = yearly.isChecked() ? 0 : ymd[0];
          Agenda.Event e = existing;
          if (e == null) {
            e = new Agenda.Event(BotAccounts.newId(), tt, y, ymd[1], ymd[2], "anibal");
            agenda.add(e);
          } else {
            e.title = tt;
            e.year = y;
            e.month = ymd[1];
            e.day = ymd[2];
          }
          saveAgenda();
          toast(tr("saved"));
          final Agenda.Event fe = e;
          new AlertDialog.Builder(this)
              .setMessage(tr("also_device_calendar_q"))
              .setPositiveButton(tr("yes"), (d2, w2) -> addToDeviceCalendar(fe))
              .setNegativeButton(tr("no"), null)
              .show();
        })
        .setNegativeButton(tr("cancel"), null)
        .show();
  }

  void confirmAddToDeviceCalendar(final Agenda.Event e) {
    new AlertDialog.Builder(this)
        .setTitle(tr("add_device_calendar"))
        .setMessage(trf("device_calendar_q", e.title, I18n.formatDate(lang, e.month, e.day)))
        .setPositiveButton(tr("yes"), (d, w) -> addToDeviceCalendar(e))
        .setNegativeButton(tr("no"), null)
        .show();
  }

  /** Opens the calendar app's own "new event" screen; the user confirms there. Aníbal never writes silently. */
  void addToDeviceCalendar(Agenda.Event e) {
    Calendar c = Calendar.getInstance();
    int y = e.year > 0 ? e.year : Agenda.nextYear(e.month, e.day, c);
    Calendar start = new java.util.GregorianCalendar(java.util.TimeZone.getTimeZone("UTC"));
    start.clear();
    start.set(y, e.month - 1, e.day);
    Intent i = new Intent(Intent.ACTION_INSERT).setData(CalendarContract.Events.CONTENT_URI)
        .putExtra(CalendarContract.Events.TITLE, e.title)
        .putExtra(CalendarContract.EXTRA_EVENT_ALL_DAY, true)
        .putExtra(CalendarContract.EXTRA_EVENT_BEGIN_TIME, start.getTimeInMillis())
        .putExtra(CalendarContract.EXTRA_EVENT_END_TIME, start.getTimeInMillis() + 86400000L)
        .putExtra(CalendarContract.Events.DESCRIPTION, "Aníbal · OSNews");
    if (e.year == 0) i.putExtra(CalendarContract.Events.RRULE, "FREQ=YEARLY");
    try {
      startActivity(i);
    } catch (ActivityNotFoundException ex) {
      toast(tr("no_calendar_app"));
    }
  }

  void toggleCalendar() {
    if (prefs.getBoolean(K_CALENDAR, false)) {
      prefs.edit().putBoolean(K_CALENDAR, false).apply();
      calendarEvents.clear();
      toast(tr("off"));
      return;
    }
    new AlertDialog.Builder(this)
        .setTitle(tr("calendar_read"))
        .setMessage(tr("calendar_explain"))
        .setPositiveButton(tr("allow"), (d, w) -> {
          if (checkSelfPermission(Manifest.permission.READ_CALENDAR) == PackageManager.PERMISSION_GRANTED) {
            prefs.edit().putBoolean(K_CALENDAR, true).apply();
            readCalendar();
            toast(tr("calendar_on"));
          } else {
            requestPermissions(new String[]{Manifest.permission.READ_CALENDAR}, REQ_CALENDAR);
          }
        })
        .setNegativeButton(tr("cancel"), null)
        .show();
  }

  /** Reads the next 60 days of the device calendar into memory only (never stored or sent). */
  void readCalendar() {
    calendarEvents.clear();
    if (checkSelfPermission(Manifest.permission.READ_CALENDAR) != PackageManager.PERMISSION_GRANTED) return;
    long now = System.currentTimeMillis();
    Uri.Builder b = CalendarContract.Instances.CONTENT_URI.buildUpon();
    android.content.ContentUris.appendId(b, now - 86400000L);
    android.content.ContentUris.appendId(b, now + 60L * 86400000L);
    String[] proj = {CalendarContract.Instances.TITLE, CalendarContract.Instances.BEGIN, CalendarContract.Instances.ALL_DAY};
    try (Cursor c = getContentResolver().query(b.build(), proj, null, null, CalendarContract.Instances.BEGIN + " ASC")) {
      if (c == null) return;
      int n = 0;
      while (c.moveToNext() && n < 200) {
        String title = c.getString(0);
        if (title == null || title.trim().isEmpty()) continue;
        Calendar cal = c.getInt(2) == 1
            ? new java.util.GregorianCalendar(java.util.TimeZone.getTimeZone("UTC"))
            : Calendar.getInstance();
        cal.setTimeInMillis(c.getLong(1));
        calendarEvents.add(new Agenda.Event("cal" + n, title, cal.get(Calendar.YEAR), cal.get(Calendar.MONTH) + 1,
            cal.get(Calendar.DAY_OF_MONTH), "calendar"));
        n++;
      }
    } catch (Exception ignored) {}
  }

  /** Reverse loop: dates in the open page → «¿Lo guardo en tu agenda?». Returns true if any was offered. */
  boolean offerPageDates(String text) {
    List<Agenda.FoundDate> ds = Agenda.futureDatesInPage(text, Calendar.getInstance(), 3);
    if (ds.isEmpty()) return false;
    String title = Smart.cleanTitle(currentTitle());
    StringBuilder b = new StringBuilder(tr("dates_found"));
    List<String[]> acts = new ArrayList<String[]>();
    for (Agenda.FoundDate d : ds) {
      b.append("\n• ").append(I18n.formatDate(lang, d.month, d.day)).append(" ").append(d.year);
      acts.add(new String[]{"📅 " + I18n.formatDate(lang, d.month, d.day), "date:" + d.year + "-" + d.month + "-" + d.day + "|" + title});
    }
    botSay(b.toString(), acts);
    return true;
  }

  // ---------------------------------------------------------------- wishes (offers)

  void loadWishes() {
    wishes.clear();
    try {
      JSONArray arr = new JSONArray(prefs.getString(K_WISHES, "[]"));
      for (int i = 0; i < arr.length(); i++) {
        JSONObject o = arr.getJSONObject(i);
        Deals.Wish w = new Deals.Wish(o.getString("id"), o.getString("q"), o.optInt("b", 0), o.optLong("c", 0));
        w.rotation = o.optInt("r", 0);
        wishes.add(w);
      }
    } catch (Exception ignored) {}
  }

  void saveWishes() {
    try {
      JSONArray arr = new JSONArray();
      for (Deals.Wish w : wishes) {
        JSONObject o = new JSONObject();
        o.put("id", w.id);
        o.put("q", w.query);
        o.put("b", w.budget);
        o.put("c", w.created);
        o.put("r", w.rotation);
        arr.put(o);
      }
      prefs.edit().putString(K_WISHES, arr.toString()).apply();
    } catch (Exception ignored) {}
  }

  void stopWish(String id) {
    for (int i = 0; i < wishes.size(); i++) if (wishes.get(i).id.equals(id)) {
      Deals.Wish w = wishes.remove(i);
      saveWishes();
      botSay(trf("wish_stopped", w.query), null);
      return;
    }
  }

  void showWishes() {
    if (wishes.isEmpty()) {
      new AlertDialog.Builder(this).setTitle("🏷 " + tr("my_wishes")).setMessage(tr("wishes_empty"))
          .setPositiveButton(tr("ok"), null).show();
      return;
    }
    String[] names = new String[wishes.size()];
    for (int i = 0; i < wishes.size(); i++) {
      Deals.Wish w = wishes.get(i);
      names[i] = "🏷 " + w.query + (w.budget > 0 ? " (≤ " + w.budget + " €)" : "");
    }
    new AlertDialog.Builder(this)
        .setTitle("🏷 " + tr("my_wishes"))
        .setItems(names, (d, which) -> {
          final Deals.Wish w = wishes.get(which);
          final List<Deals.Link> links = Deals.links(w, lang, engine());
          String[] ln = new String[links.size() + 1];
          for (int i = 0; i < links.size(); i++) ln[i] = "🛒 " + links.get(i).name;
          ln[links.size()] = "✋ " + tr("wish_stop");
          new AlertDialog.Builder(this)
              .setTitle(w.query)
              .setMessage(tr("wish_note"))
              .setItems(ln, (d2, k) -> {
                if (k == links.size()) stopWish(w.id);
                else newTab(links.get(k).url, false, true);
              })
              .setNegativeButton(tr("close"), null)
              .show();
        })
        .setNegativeButton(tr("close"), null)
        .show();
  }

  // ---------------------------------------------------------------- start-page cards

  /** Personal cards on the OSNews start page, built on the device from local data only. */
  void injectStartCards(WebView v) {
    try {
      JSONArray cards = new JSONArray();
      Calendar today = Calendar.getInstance();
      for (Agenda.Event e : Agenda.upcoming(allEvents(), today, 7)) {
        JSONArray links = new JSONArray();
        String q = Agenda.searchFor(e, lang);
        if (q != null) links.put(link("🎁 " + q, AnibalLogic.searchUrl(engine(), q)));
        links.put(link(tr("agenda"), "anibal://agenda"));
        cards.put(card(eventLine(e) + (q != null ? " — " + trf("gift_q", q) : ""), links));
      }
      boolean rotated = false;
      for (Deals.Wish w : wishes) {
        JSONArray links = new JSONArray();
        for (Deals.Link l : Deals.rotate(w, lang, engine(), 3)) links.put(link("🛒 " + l.name, l.url));
        links.put(link("✋ " + tr("wish_stop"), "anibal://wishes"));
        cards.put(card("🏷 " + trf("wish_card", w.query + (w.budget > 0 ? " (≤ " + w.budget + " €)" : "")), links));
        rotated = true;
      }
      if (rotated) saveWishes();
      List<Smart.Suggestion> sug = Smart.suggest(history, 3);
      if (!sug.isEmpty()) {
        JSONArray links = new JSONArray();
        for (Smart.Suggestion s : sug) links.put(link(s.name, s.url));
        cards.put(card("💡 " + tr("tastes_intro"), links));
      }
      JSONArray main = new JSONArray();
      main.put(link("🤖 " + tr("bot_open"), "anibal://bot"));
      main.put(link("📰 " + tr("may_news"), "anibal://news"));
      main.put(link("📅 " + tr("agenda"), "anibal://agenda"));
      main.put(link("🏷 " + tr("my_wishes"), "anibal://wishes"));
      cards.put(card(tr("cards_note"), main));
      String js = "(function(d,T){try{var o=document.getElementById('anibal-cards');if(o)o.remove();"
          + "var b=document.createElement('section');b.id='anibal-cards';b.className='panel';"
          + "b.style.cssText='border:2px solid #3DD6C6;border-radius:14px;padding:12px;margin:12px 0';"
          + "var h=document.createElement('h2');h.textContent=T;b.appendChild(h);"
          + "d.forEach(function(c){var p=document.createElement('p');p.textContent=c.t;p.style.margin='8px 0 4px';b.appendChild(p);"
          + "var r=document.createElement('div');c.l.forEach(function(l){var a=document.createElement('a');a.href=l.u;a.textContent=l.n;"
          + "a.style.cssText='display:inline-block;margin:4px 8px 4px 0;padding:7px 11px;border-radius:10px;background:rgba(61,214,198,.18);text-decoration:none';"
          + "r.appendChild(a);});b.appendChild(r);});"
          + "var m=document.querySelector('main')||document.body;m.insertBefore(b,m.firstChild);}catch(e){}})("
          + cards.toString() + "," + JSONObject.quote("🏺 " + tr("cards_title")) + ");";
      v.evaluateJavascript(js, null);
    } catch (Exception ignored) {}
  }

  static JSONObject link(String n, String u) throws Exception {
    JSONObject o = new JSONObject();
    o.put("n", n);
    o.put("u", u);
    return o;
  }

  static JSONObject card(String t, JSONArray links) throws Exception {
    JSONObject o = new JSONObject();
    o.put("t", t);
    o.put("l", links);
    return o;
  }

  // ---------------------------------------------------------------- MAY noticias

  void morningNewsIfDue() {
    if (!prefs.getBoolean(K_NEWS_MORNING, false)) return;
    Calendar c = Calendar.getInstance();
    int h = c.get(Calendar.HOUR_OF_DAY);
    String day = c.get(Calendar.YEAR) + "-" + c.get(Calendar.DAY_OF_YEAR);
    if (h < 6 || h >= 13 || day.equals(prefs.getString(K_NEWS_DAY, ""))) return;
    prefs.edit().putString(K_NEWS_DAY, day).apply();
    mayNews();
  }

  /** Headlines from the public Google News RSS of the user's language, with source and link, read aloud. */
  void mayNews() {
    openBot();
    final String feed = I18n.newsRss(lang);
    final String ua = baseUa;
    new Thread(() -> {
      List<News.Item> items;
      try {
        HttpURLConnection h = (HttpURLConnection) new URL(feed).openConnection();
        h.setConnectTimeout(10000);
        h.setReadTimeout(10000);
        if (ua != null) h.setRequestProperty("User-Agent", ua);
        String xml;
        try (InputStream is = h.getInputStream()) {
          xml = readAll(is, 3_000_000);
        }
        items = News.parseRss(xml, 6);
      } catch (Exception e) {
        items = null;
      }
      final List<News.Item> fi = items;
      ui.post(() -> showNews(fi));
    }).start();
  }

  void showNews(List<News.Item> items) {
    if (items == null || items.isEmpty()) {
      botSay(tr("news_error"), null);
      return;
    }
    String time = new java.text.SimpleDateFormat("HH:mm", Locale.US).format(new java.util.Date());
    StringBuilder b = new StringBuilder(trf("news_title", time));
    StringBuilder spoken = new StringBuilder(trf("news_spoken_intro", time)).append(". ");
    List<String[]> acts = new ArrayList<String[]>();
    int i = 1;
    for (News.Item it : items) {
      b.append("\n").append(i).append(". ").append(it.title).append(it.source.isEmpty() ? "" : " — " + it.source);
      spoken.append(it.title).append(it.source.isEmpty() ? "" : ". " + trf("according_to", it.source)).append(". ");
      acts.add(new String[]{i + ". " + (it.source.isEmpty() ? tr("open") : it.source), "tab:" + it.link});
      i++;
    }
    b.append("\n\n").append(tr("news_note"));
    acts.add(0, new String[]{"🔊 " + tr("read_aloud"), "speak:" + spoken});
    botSay(b.toString(), acts);
    if (!prefs.getBoolean(K_VOICE, false)) speak(spoken.toString());
  }
}
