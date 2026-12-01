package com.osnews.anibal;

/** Aníbal texts, part 1: browser chrome. Order: es, en, fr, de, pt, it, ar, zh. */
final class I18nText1 {
  private I18nText1() {}

  static void k(String... a) {
    I18n.k(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8]);
  }

  static void load() {
    k("url_hint", "Escribe una dirección o busca en toda la web", "Type an address or search the whole web", "Saisissez une adresse ou cherchez sur tout le web", "Adresse eingeben oder im ganzen Web suchen", "Escreve um endereço ou pesquisa em toda a web", "Scrivi un indirizzo o cerca in tutto il web", "اكتب عنوانًا أو ابحث في الويب كله", "输入网址或搜索整个网络");
    k("go", "Ir", "Go", "OK", "Los", "Ir", "Vai", "اذهب", "前往");
    k("back", "Atrás", "Back", "Retour", "Zurück", "Voltar", "Indietro", "رجوع", "后退");
    k("forward", "Adelante", "Forward", "Avancer", "Vorwärts", "Avançar", "Avanti", "للأمام", "前进");
    k("reload", "Recargar", "Reload", "Recharger", "Neu laden", "Recarregar", "Ricarica", "إعادة تحميل", "刷新");
    k("stop", "Detener", "Stop", "Arrêter", "Stopp", "Parar", "Ferma", "إيقاف", "停止");
    k("home", "Inicio", "Home", "Accueil", "Start", "Início", "Home", "الرئيسية", "主页");
    k("tabs", "Pestañas", "Tabs", "Onglets", "Tabs", "Separadores", "Schede", "علامات التبويب", "标签页");
    k("menu", "Menú", "Menu", "Menu", "Menü", "Menu", "Menu", "القائمة", "菜单");
    k("voice_search", "Búsqueda por voz", "Voice search", "Recherche vocale", "Sprachsuche", "Pesquisa por voz", "Ricerca vocale", "البحث الصوتي", "语音搜索");
    k("bot", "MAY", "MAY", "MAY", "MAY", "MAY", "MAY", "MAY", "MAY");
    k("summary_short", "Resumir", "Summary", "Résumer", "Zusammenfassen", "Resumir", "Riassumi", "تلخيص", "摘要");
    k("share_osnews", "Compartir en OSNews", "Share on OSNews", "Partager sur OSNews", "Auf OSNews teilen", "Partilhar no OSNews", "Condividi su OSNews", "شارك على OSNews", "分享到 OSNews");
    k("bookmarks", "Marcadores", "Bookmarks", "Favoris", "Lesezeichen", "Marcadores", "Segnalibri", "المفضلة", "书签");
    k("bookmark", "Marcar", "Bookmark", "Favori", "Merken", "Marcar", "Salva", "حفظ", "收藏");
    k("bookmarked", "Marcada", "Saved", "Enregistré", "Gemerkt", "Marcada", "Salvata", "محفوظة", "已收藏");
    k("find_hint", "Buscar en la página", "Find in page", "Rechercher dans la page", "Auf Seite suchen", "Procurar na página", "Trova nella pagina", "ابحث في الصفحة", "在页面中查找");
    k("bot_hint", "Escribe o habla: «abre EFE», «resume»…", "Type or speak: “open BBC”, “summarize”…", "Écrivez ou parlez : « ouvre France 24 », « résume »…", "Schreiben oder sprechen: „öffne DW“, „zusammenfassen“…", "Escreve ou fala: «abre RTP», «resume»…", "Scrivi o parla: «apri RAI», «riassumi»…", "اكتب أو تحدث: «افتح الجزيرة»، «لخص»…", "输入或说话：“打开 新华网”、“总结”…");
    k("send", "Enviar", "Send", "Envoyer", "Senden", "Enviar", "Invia", "إرسال", "发送");
    k("account", "Cuenta", "Account", "Compte", "Konto", "Conta", "Account", "الحساب", "账户");
    k("accounts", "Cuentas de este dispositivo", "Accounts on this device", "Comptes de cet appareil", "Konten auf diesem Gerät", "Contas deste dispositivo", "Account di questo dispositivo", "الحسابات على هذا الجهاز", "本设备上的账户");
    k("bot_title", "MAY · tu bot", "MAY · your bot", "MAY · ton bot", "MAY · dein Bot", "MAY · o teu bot", "MAY · il tuo bot", "MAY · روبوتك", "MAY · 你的机器人");
    k("bot_voice", "Voz del bot", "Bot voice", "Voix du bot", "Bot-Stimme", "Voz do bot", "Voce del bot", "صوت الروبوت", "机器人语音");
    k("voice_on", "El bot leerá sus respuestas en voz alta", "The bot will read its answers aloud", "Le bot lira ses réponses à voix haute", "Der Bot liest seine Antworten vor", "O bot vai ler as respostas em voz alta", "Il bot leggerà le risposte ad alta voce", "سيقرأ الروبوت إجاباته بصوت عالٍ", "机器人将朗读回答");
    k("voice_off", "Voz del bot desactivada", "Bot voice off", "Voix du bot désactivée", "Bot-Stimme aus", "Voz do bot desligada", "Voce del bot disattivata", "تم إيقاف صوت الروبوت", "机器人语音已关闭");
    k("incognito_on", "Pestaña de incógnito: no se guarda historial ni caché de esta pestaña", "Incognito tab: no history or cache is kept for this tab", "Onglet privé : ni historique ni cache pour cet onglet", "Inkognito-Tab: kein Verlauf und kein Cache für diesen Tab", "Separador anónimo: sem histórico nem cache neste separador", "Scheda in incognito: nessuna cronologia né cache per questa scheda", "علامة تبويب خفية: لا يُحفظ سجل ولا ذاكرة مؤقتة لها", "无痕标签页：不保存此标签页的历史和缓存");
    k("no_voice", "Este dispositivo no tiene reconocimiento de voz instalado", "This device has no speech recognition installed", "Aucune reconnaissance vocale installée sur cet appareil", "Keine Spracherkennung auf diesem Gerät installiert", "Este dispositivo não tem reconhecimento de voz", "Nessun riconoscimento vocale installato su questo dispositivo", "لا يوجد تعرف على الكلام مثبت على هذا الجهاز", "此设备未安装语音识别");
    k("no_tts", "No hay voz (texto a voz) disponible en este dispositivo", "No text-to-speech available on this device", "Pas de synthèse vocale sur cet appareil", "Keine Sprachausgabe auf diesem Gerät", "Sem voz (texto para fala) neste dispositivo", "Nessuna sintesi vocale su questo dispositivo", "لا يوجد تحويل نص إلى كلام على هذا الجهاز", "此设备没有文字转语音");
    k("no_tts_lang", "Falta la voz de este idioma: instálala en Ajustes de Android > Texto a voz", "The voice for this language is missing: install it in Android Settings > Text-to-speech", "Voix manquante pour cette langue : installez-la dans Paramètres Android > Synthèse vocale", "Stimme für diese Sprache fehlt: in Android-Einstellungen > Sprachausgabe installieren", "Falta a voz deste idioma: instala-a em Definições Android > Texto para voz", "Manca la voce per questa lingua: installala in Impostazioni Android > Sintesi vocale", "صوت هذه اللغة غير مثبت: ثبّته من إعدادات أندرويد > تحويل النص إلى كلام", "缺少该语言的语音：请在 Android 设置 > 文字转语音 中安装");
    k("download_started", "Descarga iniciada", "Download started", "Téléchargement lancé", "Download gestartet", "Transferência iniciada", "Download avviato", "بدأ التنزيل", "开始下载");
    k("download_failed", "No se ha podido iniciar la descarga", "The download could not start", "Impossible de lancer le téléchargement", "Download konnte nicht starten", "Não foi possível iniciar a transferência", "Impossibile avviare il download", "تعذر بدء التنزيل", "无法开始下载");
    k("cannot_open", "No hay una aplicación para abrir esto", "No app can open this", "Aucune application pour ouvrir ceci", "Keine App kann dies öffnen", "Nenhuma aplicação pode abrir isto", "Nessuna app può aprirlo", "لا يوجد تطبيق لفتح هذا", "没有可打开此内容的应用");
    k("bookmark_added", "Marcador guardado en este dispositivo", "Bookmark saved on this device", "Favori enregistré sur cet appareil", "Lesezeichen auf diesem Gerät gespeichert", "Marcador guardado neste dispositivo", "Segnalibro salvato su questo dispositivo", "تم حفظ الإشارة على هذا الجهاز", "书签已保存在本设备");
    k("bookmark_removed", "Marcador quitado", "Bookmark removed", "Favori retiré", "Lesezeichen entfernt", "Marcador removido", "Segnalibro rimosso", "تمت إزالة الإشارة", "书签已删除");
    k("bookmarks_title", "Marcadores (mantén pulsado para quitar)", "Bookmarks (long-press to remove)", "Favoris (appui long pour retirer)", "Lesezeichen (lange drücken zum Entfernen)", "Marcadores (toque longo para remover)", "Segnalibri (tieni premuto per rimuovere)", "المفضلة (اضغط مطولًا للإزالة)", "书签（长按删除）");
    k("bookmarks_empty", "Aún no hay marcadores. Pulsa «☆ Marcar» en una página.", "No bookmarks yet. Tap “☆ Bookmark” on a page.", "Pas encore de favoris. Touchez « ☆ Favori » sur une page.", "Noch keine Lesezeichen. Tippe auf „☆ Merken“.", "Ainda sem marcadores. Toca em «☆ Marcar» numa página.", "Nessun segnalibro. Tocca «☆ Salva» su una pagina.", "لا توجد إشارات بعد. اضغط «☆ حفظ» في صفحة.", "还没有书签。在页面上点“☆ 收藏”。");
    k("bookmark_remove_q", "¿Quitar este marcador?", "Remove this bookmark?", "Retirer ce favori ?", "Dieses Lesezeichen entfernen?", "Remover este marcador?", "Rimuovere questo segnalibro?", "إزالة هذه الإشارة؟", "删除此书签？");
    k("history", "Historial", "History", "Historique", "Verlauf", "Histórico", "Cronologia", "السجل", "历史记录");
    k("history_title", "Historial (solo en este dispositivo)", "History (only on this device)", "Historique (seulement sur cet appareil)", "Verlauf (nur auf diesem Gerät)", "Histórico (só neste dispositivo)", "Cronologia (solo su questo dispositivo)", "السجل (على هذا الجهاز فقط)", "历史记录（仅在本设备）");
    k("history_empty", "El historial está vacío.", "History is empty.", "L'historique est vide.", "Der Verlauf ist leer.", "O histórico está vazio.", "La cronologia è vuota.", "السجل فارغ.", "历史记录为空。");
    k("history_clear", "Borrar historial", "Clear history", "Effacer l'historique", "Verlauf löschen", "Apagar histórico", "Cancella cronologia", "مسح السجل", "清除历史记录");
    k("history_clear_q", "¿Borrar todo el historial de Aníbal? No se puede deshacer.", "Clear all of Aníbal's history? This cannot be undone.", "Effacer tout l'historique d'Aníbal ? Action irréversible.", "Gesamten Aníbal-Verlauf löschen? Nicht rückgängig zu machen.", "Apagar todo o histórico do Aníbal? Não pode ser desfeito.", "Cancellare tutta la cronologia di Aníbal? Non si può annullare.", "مسح كل سجل Aníbal؟ لا يمكن التراجع.", "清除 Aníbal 的全部历史记录？无法撤销。");
    k("history_cleared", "Historial borrado", "History cleared", "Historique effacé", "Verlauf gelöscht", "Histórico apagado", "Cronologia cancellata", "تم مسح السجل", "历史记录已清除");
    k("remove", "Quitar", "Remove", "Retirer", "Entfernen", "Remover", "Rimuovi", "إزالة", "删除");
    k("cancel", "Cancelar", "Cancel", "Annuler", "Abbrechen", "Cancelar", "Annulla", "إلغاء", "取消");
    k("close", "Cerrar", "Close", "Fermer", "Schließen", "Fechar", "Chiudi", "إغلاق", "关闭");
    k("ok", "Aceptar", "OK", "OK", "OK", "OK", "OK", "موافق", "确定");
    k("yes", "Sí", "Yes", "Oui", "Ja", "Sim", "Sì", "نعم", "是");
    k("no", "No", "No", "Non", "Nein", "Não", "No", "لا", "否");
    k("save", "Guardar", "Save", "Enregistrer", "Speichern", "Guardar", "Salva", "حفظ", "保存");
    k("saved", "Guardado", "Saved", "Enregistré", "Gespeichert", "Guardado", "Salvato", "تم الحفظ", "已保存");
    k("skip", "Omitir", "Skip", "Passer", "Überspringen", "Saltar", "Salta", "تخطي", "跳过");
    k("add", "Añadir", "Add", "Ajouter", "Hinzufügen", "Adicionar", "Aggiungi", "إضافة", "添加");
    k("edit", "Editar", "Edit", "Modifier", "Bearbeiten", "Editar", "Modifica", "تعديل", "编辑");
    k("delete", "Borrar", "Delete", "Supprimer", "Löschen", "Apagar", "Elimina", "حذف", "删除");
    k("deleted", "Borrado", "Deleted", "Supprimé", "Gelöscht", "Apagado", "Eliminato", "تم الحذف", "已删除");
    k("create", "Crear", "Create", "Créer", "Erstellen", "Criar", "Crea", "إنشاء", "创建");
    k("start", "Empezar", "Start", "Démarrer", "Starten", "Começar", "Avvia", "ابدأ", "开始");
    k("continue", "Seguir", "Continue", "Continuer", "Weiter", "Continuar", "Continua", "متابعة", "继续");
    k("allow", "Permitir", "Allow", "Autoriser", "Erlauben", "Permitir", "Consenti", "سماح", "允许");
    k("open", "Abrir", "Open", "Ouvrir", "Öffnen", "Abrir", "Apri", "فتح", "打开");
    k("error", "Ha habido un error", "Something went wrong", "Une erreur s'est produite", "Ein Fehler ist aufgetreten", "Ocorreu um erro", "Si è verificato un errore", "حدث خطأ", "出错了");
    k("copied", "Copiado", "Copied", "Copié", "Kopiert", "Copiado", "Copiato", "تم النسخ", "已复制");
    k("on", "Activado", "On", "Activé", "An", "Ligado", "Attivo", "مفعل", "开启");
    k("off", "Desactivado", "Off", "Désactivé", "Aus", "Desligado", "Disattivo", "معطل", "关闭");
    k("auto", "Automático (idioma del dispositivo)", "Automatic (device language)", "Automatique (langue de l'appareil)", "Automatisch (Gerätesprache)", "Automático (idioma do dispositivo)", "Automatico (lingua del dispositivo)", "تلقائي (لغة الجهاز)", "自动（设备语言）");
    k("new_tab", "Nueva pestaña", "New tab", "Nouvel onglet", "Neuer Tab", "Novo separador", "Nuova scheda", "علامة تبويب جديدة", "新标签页");
    k("new_incognito", "Nueva pestaña de incógnito", "New incognito tab", "Nouvel onglet privé", "Neuer Inkognito-Tab", "Novo separador anónimo", "Nuova scheda in incognito", "علامة تبويب خفية جديدة", "新建无痕标签页");
    k("tabs_title", "Pestañas ({0}) · mantén pulsado para cerrar", "Tabs ({0}) · long-press to close", "Onglets ({0}) · appui long pour fermer", "Tabs ({0}) · lange drücken zum Schließen", "Separadores ({0}) · toque longo para fechar", "Schede ({0}) · tieni premuto per chiudere", "علامات التبويب ({0}) · اضغط مطولًا للإغلاق", "标签页（{0}）· 长按关闭");
    k("tab_closed", "Pestaña cerrada", "Tab closed", "Onglet fermé", "Tab geschlossen", "Separador fechado", "Scheda chiusa", "تم إغلاق علامة التبويب", "标签页已关闭");
    k("tab_opened", "Pestaña nueva abierta", "New tab opened", "Nouvel onglet ouvert", "Neuer Tab geöffnet", "Novo separador aberto", "Nuova scheda aperta", "تم فتح علامة تبويب جديدة", "已打开新标签页");
    k("open_new_tab", "Abrir en pestaña nueva", "Open in new tab", "Ouvrir dans un nouvel onglet", "In neuem Tab öffnen", "Abrir em novo separador", "Apri in nuova scheda", "فتح في علامة تبويب جديدة", "在新标签页中打开");
    k("open_incognito", "Abrir en incógnito", "Open in incognito", "Ouvrir en privé", "Inkognito öffnen", "Abrir em anónimo", "Apri in incognito", "فتح في وضع خفي", "在无痕模式中打开");
    k("opened_bg", "Abierta en segundo plano", "Opened in background", "Ouvert en arrière-plan", "Im Hintergrund geöffnet", "Aberto em segundo plano", "Aperta in background", "فُتحت في الخلفية", "已在后台打开");
    k("copy_link", "Copiar enlace", "Copy link", "Copier le lien", "Link kopieren", "Copiar ligação", "Copia link", "نسخ الرابط", "复制链接");
    k("share", "Compartir", "Share", "Partager", "Teilen", "Partilhar", "Condividi", "مشاركة", "分享");
    k("download_image", "Descargar imagen", "Download image", "Télécharger l'image", "Bild herunterladen", "Transferir imagem", "Scarica immagine", "تنزيل الصورة", "下载图片");
    k("choose_file", "Elige un archivo", "Choose a file", "Choisissez un fichier", "Datei auswählen", "Escolhe um ficheiro", "Scegli un file", "اختر ملفًا", "选择文件");
    k("downloads", "Descargas", "Downloads", "Téléchargements", "Downloads", "Transferências", "Download", "التنزيلات", "下载");
  }
}
