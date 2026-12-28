/* OSNews TV World — solo reproductores oficiales / enlaces oficiales. Sin reenvío de streams. */
(function () {
  const LANGS = ["es", "en", "fr", "de", "pt", "it", "ar", "zh"];
  const YT_CC = { es: "es", en: "en", fr: "fr", de: "de", pt: "pt", it: "it", ar: "ar", zh: "zh" };

  const I18N = {
    es: {
      tagline: "Debates de OSNews y directos oficiales, con el reproductor permitido.",
      back: "Volver a OSNews",
      lite: "Versión ligera (solo texto)",
      canales: "Canales OSNews",
      language: "Idioma",
      live: "Directos oficiales",
      osnews: "Debates OSNews",
      osnewsChannel: "Canal de YouTube OSNews",
      chinaLive: "CGTN / CCTV",
      indiaLive: "Índia · DD India, WION, NDTV, India Today",
      chinaLive: "CGTN / CCTV",
      indiaLive: "India · DD India, WION, NDTV, India Today",
      countries: "Noticias por país",
      china: "China", india: "India", morocco: "Marruecos", cuba: "Cuba",
      cnnbbc: "CNN y BBC",
      watchOfficial: "Ver en la web oficial",
      watchYoutube: "Ver en YouTube oficial",
      listenBbc: "Escuchar BBC World Service (oficial)",
      bbcLanguages: "Servicios de la BBC por idioma",
      bbcAllLanguages: "Todas las lenguas de la BBC",
      choose: "Elige un canal o un vídeo para verlo aquí.",
      playing: "Reproduciendo",
      source: "Fuente",
      published: "Publicado",
      timezone: "Europe/Madrid",
      captions:
        "En los reproductores de YouTube pedimos subtítulos (cc_load_policy=1) en el idioma elegido (cc_lang_pref y hl). La traducción automática depende de YouTube: solo aparece si hay pista o si el usuario la activa en el menú CC, y en los directos las leyendas automáticas suelen estar solo en inglés.",
      missingTitle: "Debates que aún no están en YouTube",
      missingIntro:
        "Los archivos locales en 8 idiomas son demasiado grandes para este alojamiento (más de 3 GB). En YouTube están, de momento, estas versiones oficiales (casi todas en español), con inserción comprobada. Faltan aún, entre otros:",
      missingItems: [
        "La «particularidad»",
        "Sentimientos de MAY y Asdrúbal",
        "Pobreza, luz y cena en España",
        "Huelga del 11N (versiones de sindicatos / éxito o fracaso; hay un debate combinado en YouTube)",
        "Óscar Puente y los trenes (versiones distintas a la de la dimisión)",
        "Yoani: periodismo y propiedad",
        "Cartagena–La Habana",
        "Intxaurrondo",
        "El alcance global de OSNews",
        "La demostración de supervisión de la IA"
      ],
      linkOnly: "Sin directo insertable ahora: se abre la página o el canal oficial.",
      eventLive: "Puede ser un directo puntual, no una señal 24/7.",
      authors: "Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok.",
      legal: "No usamos Xiaomi TV+ ni reenviamos señales. No incrustamos webs que lo prohíben (entre ellas cnn.com, bbc.com, dw.com, euronews.com, aljazeera.com y rtve.es).",
      emptyLive: "Este canal no tenía un directo con inserción activa al comprobarlo. Ábrelo en su web o en YouTube."
    },
    en: {
      tagline: "OSNews debates and official live streams, using allowed players only.",
      back: "Back to OSNews",
      lite: "Lite version (text only)",
      canales: "OSNews channels",
      language: "Language",
      live: "Official live channels",
      osnews: "OSNews debates",
      osnewsChannel: "OSNews YouTube channel",
      chinaLive: "CGTN / CCTV",
      indiaLive: "India · DD India, WION, NDTV, India Today",
      countries: "News by country",
      china: "China", india: "India", morocco: "Morocco", cuba: "Cuba",
      cnnbbc: "CNN and BBC",
      watchOfficial: "Watch on the official website",
      watchYoutube: "Watch on official YouTube",
      listenBbc: "Listen to BBC World Service (official)",
      bbcLanguages: "BBC language services",
      bbcAllLanguages: "All BBC languages",
      choose: "Choose a channel or a video to watch it here.",
      playing: "Now playing",
      source: "Source",
      published: "Published",
      timezone: "Europe/Madrid",
      captions:
        "YouTube embeds request captions (cc_load_policy=1) in the selected language (cc_lang_pref and hl). Auto-translation is up to YouTube: it only appears if a caption track exists or if the viewer turns it on in the CC menu, and live automatic captions are usually English only.",
      missingTitle: "Debates not yet on YouTube",
      missingIntro:
        "The local 8-language video files are too large for this host (over 3 GB). The official YouTube versions below were checked for embedding (almost all in Spanish). Still missing, among others:",
      missingItems: [
        "The “particularidad” debate",
        "MAY and Asdrúbal on feelings",
        "Poverty, electricity and dinner in Spain",
        "The 11 November strike (union / success-or-failure versions; a combined debate is on YouTube)",
        "Óscar Puente and the trains (versions other than the resignation debate)",
        "Yoani: journalism and property",
        "Cartagena–Havana",
        "Intxaurrondo",
        "OSNews’s global reach",
        "The AI supervision demonstration"
      ],
      linkOnly: "No embeddable live stream was available when checked. Open the official site or channel.",
      eventLive: "This may be a one-off live event, not a 24/7 channel.",
      authors: "Authors: Pedro Sánchez Gómez (Mar Menor) and his Grok bot.",
      legal: "We do not use Xiaomi TV+ or re-stream signals. We do not iframe sites that forbid it (including cnn.com, bbc.com, dw.com, euronews.com, aljazeera.com and rtve.es).",
      emptyLive: "This channel had no embeddable live stream when we checked. Open it on its website or YouTube."
    },
    fr: {
      tagline: "Débats OSNews et directs officiels, uniquement avec le lecteur autorisé.",
      back: "Retour à OSNews",
      lite: "Version légère (texte seul)",
      canales: "Chaînes OSNews",
      language: "Langue",
      live: "Directs officiels",
      osnews: "Débats OSNews",
      osnewsChannel: "Chaîne YouTube OSNews",
      chinaLive: "CGTN / CCTV",
      indiaLive: "Inde · DD India, WION, NDTV, India Today",
      countries: "Actualités par pays",
      china: "Chine", india: "Inde", morocco: "Maroc", cuba: "Cuba",
      cnnbbc: "CNN et BBC",
      watchOfficial: "Voir sur le site officiel",
      watchYoutube: "Voir sur YouTube officiel",
      listenBbc: "Écouter BBC World Service (officiel)",
      bbcLanguages: "Services BBC par langue",
      bbcAllLanguages: "Toutes les langues de la BBC",
      choose: "Choisissez une chaîne ou une vidéo pour la voir ici.",
      playing: "En cours",
      source: "Source",
      published: "Publié le",
      timezone: "Europe/Madrid",
      captions:
        "Les lecteurs YouTube demandent les sous-titres (cc_load_policy=1) dans la langue choisie (cc_lang_pref et hl). La traduction automatique dépend de YouTube : elle n’apparaît que s’il existe une piste ou si le téléspectateur l’active dans le menu CC, et en direct les sous-titres automatiques sont en général en anglais seulement.",
      missingTitle: "Débats pas encore sur YouTube",
      missingIntro:
        "Les fichiers locaux en 8 langues sont trop lourds pour cet hébergement (plus de 3 Go). Les versions YouTube ci-dessous ont un embed vérifié (presque toutes en espagnol). Il manque encore, entre autres :",
      missingItems: [
        "Le débat sur la « particularidad »",
        "Les sentiments de MAY et Asdrúbal",
        "Pauvreté, électricité et dîner en Espagne",
        "La grève du 11 novembre (versions syndicats / succès ou échec ; un débat combiné est sur YouTube)",
        "Óscar Puente et les trains (autres versions que celle sur la démission)",
        "Yoani : journalisme et propriété",
        "Carthagène–La Havane",
        "Intxaurrondo",
        "La portée mondiale d’OSNews",
        "La démonstration de supervision de l’IA"
      ],
      linkOnly: "Pas de direct intégrable au moment de la vérification. Ouvrez le site ou la chaîne officielle.",
      eventLive: "Il peut s’agir d’un direct ponctuel, pas d’une chaîne 24/7.",
      authors: "Auteurs : Pedro Sánchez Gómez (Mar Menor) et son bot de Grok.",
      legal: "Nous n’utilisons pas Xiaomi TV+ et nous ne retransmettons pas les signaux. Nous n’intégrons pas les sites qui l’interdisent (dont cnn.com, bbc.com, dw.com, euronews.com, aljazeera.com et rtve.es).",
      emptyLive: "Cette chaîne n’avait pas de direct intégrable lors de la vérification. Ouvrez-la sur son site ou YouTube."
    },
    de: {
      tagline: "OSNews-Debatten und offizielle Livestreams, nur mit erlaubtem Player.",
      back: "Zurück zu OSNews",
      lite: "Leichtversion (nur Text)",
      canales: "OSNews-Kanäle",
      language: "Sprache",
      live: "Offizielle Livesender",
      osnews: "OSNews-Debatten",
      osnewsChannel: "OSNews-YouTube-Kanal",
      chinaLive: "CGTN / CCTV",
      indiaLive: "Indien · DD India, WION, NDTV, India Today",
      countries: "Nachrichten nach Land",
      china: "China", india: "Indien", morocco: "Marokko", cuba: "Kuba",
      cnnbbc: "CNN und BBC",
      watchOfficial: "Auf der offiziellen Website ansehen",
      watchYoutube: "Auf offiziellem YouTube ansehen",
      listenBbc: "BBC World Service hören (offiziell)",
      bbcLanguages: "BBC-Dienste nach Sprache",
      bbcAllLanguages: "Alle BBC-Sprachen",
      choose: "Wählen Sie einen Sender oder ein Video, um es hier zu sehen.",
      playing: "Läuft gerade",
      source: "Quelle",
      published: "Veröffentlicht",
      timezone: "Europe/Madrid",
      captions:
        "YouTube-Player fordern Untertitel (cc_load_policy=1) in der gewählten Sprache an (cc_lang_pref und hl). Die automatische Übersetzung hängt von YouTube ab: Sie erscheint nur, wenn eine Spur existiert oder wenn sie im CC-Menü eingeschaltet wird; bei Livesendungen sind automatische Untertitel meist nur auf Englisch.",
      missingTitle: "Debatten noch nicht auf YouTube",
      missingIntro:
        "Die lokalen Dateien in 8 Sprachen sind für dieses Hosting zu groß (über 3 GB). Die YouTube-Fassungen unten wurden auf Einbettung geprüft (fast alle auf Spanisch). Es fehlen unter anderem noch:",
      missingItems: [
        "Die Debatte zur «particularidad»",
        "Gefühle von MAY und Asdrúbal",
        "Armut, Strom und Abendessen in Spanien",
        "Der Streik vom 11. November (Gewerkschafts-/Erfolgsfassungen; eine kombinierte Debatte ist auf YouTube)",
        "Óscar Puente und die Züge (andere Fassungen als die zur Rücktritt-Debatte)",
        "Yoani: Journalismus und Eigentum",
        "Cartagena–Havanna",
        "Intxaurrondo",
        "Die globale Reichweite von OSNews",
        "Die Demonstration zur KI-Aufsicht"
      ],
      linkOnly: "Beim Prüfen gab es keinen einbettbaren Livestream. Öffnen Sie die offizielle Seite oder den Kanal.",
      eventLive: "Das kann ein einzelnes Live-Ereignis sein, kein 24/7-Sender.",
      authors: "Autoren: Pedro Sánchez Gómez (Mar Menor) und sein Grok-Bot.",
      legal: "Wir nutzen kein Xiaomi TV+ und leiten keine Signale weiter. Wir rahmen keine Websites ein, die das verbieten (u. a. cnn.com, bbc.com, dw.com, euronews.com, aljazeera.com und rtve.es).",
      emptyLive: "Dieser Kanal hatte beim Prüfen keinen einbettbaren Livestream. Öffnen Sie ihn auf der Website oder auf YouTube."
    },
    pt: {
      tagline: "Debates da OSNews e diretos oficiais, só com o leitor permitido.",
      back: "Voltar à OSNews",
      lite: "Versão leve (só texto)",
      canales: "Canais OSNews",
      language: "Idioma",
      live: "Diretos oficiais",
      osnews: "Debates OSNews",
      osnewsChannel: "Canal de YouTube OSNews",
      countries: "Notícias por país",
      china: "China", india: "Índia", morocco: "Marrocos", cuba: "Cuba",
      cnnbbc: "CNN e BBC",
      watchOfficial: "Ver no sítio oficial",
      watchYoutube: "Ver no YouTube oficial",
      listenBbc: "Ouvir a BBC World Service (oficial)",
      bbcLanguages: "Serviços da BBC por idioma",
      bbcAllLanguages: "Todas as línguas da BBC",
      choose: "Escolha um canal ou um vídeo para o ver aqui.",
      playing: "A reproduzir",
      source: "Fonte",
      published: "Publicado",
      timezone: "Europe/Madrid",
      captions:
        "Os leitores do YouTube pedem legendas (cc_load_policy=1) no idioma escolhido (cc_lang_pref e hl). A tradução automática depende do YouTube: só aparece se houver pista ou se o utilizador a ligar no menu CC, e em direto as legendas automáticas costumam estar só em inglês.",
      missingTitle: "Debates ainda não estão no YouTube",
      missingIntro:
        "Os ficheiros locais em 8 idiomas são demasiado grandes para este alojamento (mais de 3 GB). As versões oficiais no YouTube abaixo têm inserção verificada (quase todas em espanhol). Ainda faltam, entre outros:",
      missingItems: [
        "O debate da «particularidad»",
        "Sentimentos de MAY e Asdrúbal",
        "Pobreza, luz e jantar em Espanha",
        "A greve de 11 de novembro (versões sindicatos / êxito ou fracasso; há um debate conjunto no YouTube)",
        "Óscar Puente e os comboios (versões distintas da da demissão)",
        "Yoani: jornalismo e propriedade",
        "Cartagena–Havana",
        "Intxaurrondo",
        "O alcance global da OSNews",
        "A demonstração de supervisão da IA"
      ],
      linkOnly: "Não havia um direto inserível no momento da verificação. Abra o sítio ou o canal oficial.",
      eventLive: "Pode ser um direto pontual, não um canal 24/7.",
      authors: "Autores: Pedro Sánchez Gómez (Mar Menor) e o seu bot de Grok.",
      legal: "Não usamos Xiaomi TV+ nem reenviamos sinais. Não incorporamos sítios que o proíbem (incluindo cnn.com, bbc.com, dw.com, euronews.com, aljazeera.com e rtve.es).",
      emptyLive: "Este canal não tinha um direto inserível quando foi verificado. Abra-o no sítio ou no YouTube."
    },
    it: {
      tagline: "Dibattiti OSNews e dirette ufficiali, solo con il lettore consentito.",
      back: "Torna a OSNews",
      lite: "Versione leggera (solo testo)",
      canales: "Canali OSNews",
      language: "Lingua",
      live: "Dirette ufficiali",
      osnews: "Dibattiti OSNews",
      osnewsChannel: "Canale YouTube OSNews",
      chinaLive: "CGTN / CCTV",
      indiaLive: "India · DD India, WION, NDTV, India Today",
      countries: "Notizie per paese",
      china: "Cina", india: "India", morocco: "Marocco", cuba: "Cuba",
      cnnbbc: "CNN e BBC",
      watchOfficial: "Guarda sul sito ufficiale",
      watchYoutube: "Guarda su YouTube ufficiale",
      listenBbc: "Ascolta BBC World Service (ufficiale)",
      bbcLanguages: "Servizi BBC per lingua",
      bbcAllLanguages: "Tutte le lingue della BBC",
      choose: "Scegli un canale o un video per vederlo qui.",
      playing: "In riproduzione",
      source: "Fonte",
      published: "Pubblicato",
      timezone: "Europe/Madrid",
      captions:
        "I lettori YouTube chiedono i sottotitoli (cc_load_policy=1) nella lingua scelta (cc_lang_pref e hl). La traduzione automatica dipende da YouTube: compare solo se esiste una traccia o se lo spettatore la attiva nel menu CC, e in diretta i sottotitoli automatici sono di solito solo in inglese.",
      missingTitle: "Dibattiti non ancora su YouTube",
      missingIntro:
        "I file locali in 8 lingue sono troppo grandi per questo hosting (oltre 3 GB). Le versioni YouTube qui sotto hanno l’incorporamento verificato (quasi tutte in spagnolo). Mancano ancora, tra gli altri:",
      missingItems: [
        "Il dibattito sulla «particularidad»",
        "I sentimenti di MAY e Asdrúbal",
        "Povertà, luce e cena in Spagna",
        "Lo sciopero dell’11 novembre (versioni sindacati / successo o fallimento; su YouTube c’è un dibattito combinato)",
        "Óscar Puente e i treni (versioni diverse da quella sulle dimissioni)",
        "Yoani: giornalismo e proprietà",
        "Cartagena–L’Avana",
        "Intxaurrondo",
        "La portata globale di OSNews",
        "La dimostrazione di supervisione dell’IA"
      ],
      linkOnly: "Al momento del controllo non c’era una diretta incorporabile. Apri il sito o il canale ufficiale.",
      eventLive: "Può trattarsi di una diretta occasionale, non di un canale 24/7.",
      authors: "Autori: Pedro Sánchez Gómez (Mar Menor) e il suo bot di Grok.",
      legal: "Non usiamo Xiaomi TV+ e non ritrasmettiamo i segnali. Non incorporiamo i siti che lo vietano (tra cui cnn.com, bbc.com, dw.com, euronews.com, aljazeera.com e rtve.es).",
      emptyLive: "Questo canale non aveva una diretta incorporabile al momento del controllo. Aprilo sul sito o su YouTube."
    },
    ar: {
      tagline: "مناظرات OSNews وبثوث رسمية، عبر المشغّل المسموح به فقط.",
      back: "العودة إلى OSNews",
      lite: "نسخة خفيفة (نص فقط)",
      canales: "قنوات OSNews",
      language: "اللغة",
      live: "البثوث الرسمية",
      osnews: "مناظرات OSNews",
      osnewsChannel: "قناة OSNews على يوتيوب",
      chinaLive: "CGTN / CCTV",
      indiaLive: "الهند · DD India وWION وNDTV وIndia Today",
      countries: "أخبار حسب البلد",
      china: "الصين", india: "الهند", morocco: "المغرب", cuba: "كوبا",
      cnnbbc: "CNN وBBC",
      watchOfficial: "المشاهدة في الموقع الرسمي",
      watchYoutube: "المشاهدة على يوتيوب الرسمي",
      listenBbc: "الاستماع إلى BBC World Service (رسمي)",
      bbcLanguages: "خدمات بي بي سي حسب اللغة",
      bbcAllLanguages: "كل لغات بي بي سي",
      choose: "اختر قناة أو فيديو لمشاهدته هنا.",
      playing: "الآن",
      source: "المصدر",
      published: "تاريخ النشر",
      timezone: "Europe/Madrid",
      captions:
        "نطلب في مشغّل يوتيوب الترجمة (cc_load_policy=1) باللغة المختارة (cc_lang_pref وhl). الترجمة الآلية تعتمد على يوتيوب: لا تظهر إلا إذا وُجدت قائمة أو إذا فعّلها المشاهد من قائمة CC، وفي البث المباشر غالباً ما تكون التسميات الآلية بالإنجليزية فقط.",
      missingTitle: "مناظرات ليست على يوتيوب بعد",
      missingIntro:
        "الملفات المحلية بثماني لغات أكبر من أن تُستضاف هنا (أكثر من 3 غيغابايت). الإصدارات الرسمية على يوتيوب أدناه تم التحقق من إمكانية تضمينها (ومعظمها بالإسبانية). ما يزال ناقصاً، من بينها:",
      missingItems: [
        "مناظرة «particularidad»",
        "مشاعر MAY وAsdrúbal",
        "الفقر والكهرباء والعشاء في إسبانيا",
        "إضراب 11 نوفمبر (نسخ النقابات / النجاح أو الفشل؛ هناك مناظرة موحّدة على يوتيوب)",
        "أوسكار بوينتي والقطارات (نسخ غير مناظرة الاستقالة)",
        "يواني: الصحافة والملكية",
        "قرطاجنة–هافانا",
        "إنتشاوروندو",
        "الوصول العالمي لـ OSNews",
        "عرض الإشراف على الذكاء الاصطناعي"
      ],
      linkOnly: "لم يتوفر بث مباشر قابل للتضمين عند التحقق. افتح الموقع أو القناة الرسمية.",
      eventLive: "قد يكون بثاً لمناسبة واحدة، وليس قناة على مدار الساعة.",
      authors: "المؤلفان: Pedro Sánchez Gómez (مار مينور) وروبوت Grok الخاص به.",
      legal: "لا نستخدم Xiaomi TV+ ولا نعيد بث الإشارات. لا نضمّن مواقع تمنع ذلك (ومنها cnn.com وbbc.com وdw.com وeuronews.com وaljazeera.com وrtve.es).",
      emptyLive: "لم يكن لهذه القناة بث مباشر قابل للتضمين عند التحقق. افتحها في موقعها أو على يوتيوب."
    },
    zh: {
      tagline: "OSNews 辩论与官方直播，仅使用允许嵌入的播放器。",
      back: "返回 OSNews",
      lite: "轻量版（纯文字）",
      canales: "OSNews 频道",
      language: "语言",
      live: "官方直播",
      osnews: "OSNews 辩论",
      osnewsChannel: "OSNews 的 YouTube 频道",
      chinaLive: "CGTN / CCTV",
      indiaLive: "印度 · DD India、WION、NDTV、India Today",
      countries: "按国家看新闻",
      china: "中国", india: "印度", morocco: "摩洛哥", cuba: "古巴",
      cnnbbc: "CNN 与 BBC",
      watchOfficial: "在官方网站观看",
      watchYoutube: "在官方 YouTube 观看",
      listenBbc: "收听 BBC World Service（官方）",
      bbcLanguages: "BBC 各语言服务",
      bbcAllLanguages: "BBC 全部语言",
      choose: "请选择一个频道或视频在此观看。",
      playing: "正在播放",
      source: "来源",
      published: "发布日期",
      timezone: "Europe/Madrid",
      captions:
        "YouTube 嵌入播放器会请求所选语言的字幕（cc_load_policy=1，以及 cc_lang_pref 和 hl）。自动翻译取决于 YouTube：只有在已有字幕轨道，或观众在 CC 菜单中自行开启时才会出现；直播的自动字幕通常只有英语。",
      missingTitle: "尚未上传到 YouTube 的辩论",
      missingIntro:
        "本地的 8 语种视频文件对当前托管来说太大（超过 3 GB）。下面这些官方 YouTube 版本已确认可以嵌入（几乎都是西班牙语）。仍缺少的内容包括：",
      missingItems: [
        "关于「particularidad」的辩论",
        "MAY 与 Asdrúbal 的情感",
        "西班牙的贫困、电力与晚餐",
        "11 月 11 日罢工（工会 / 成败版本；YouTube 上有一场合并辩论）",
        "Óscar Puente 与火车（辞职辩论以外的版本）",
        "Yoani：新闻与产权",
        "卡塔赫纳–哈瓦那",
        "Intxaurrondo",
        "OSNews 的全球影响",
        "人工智能监督演示"
      ],
      linkOnly: "检查时没有可嵌入的直播。请打开官方网站或频道。",
      eventLive: "这可能是一场临时直播，而非 24 小时频道。",
      authors: "作者：Pedro Sánchez Gómez（马尔梅诺）和他的 Grok 机器人。",
      legal: "我们不使用 Xiaomi TV+，也不转发信号。我们不会嵌入禁止嵌入的网站（包括 cnn.com、bbc.com、dw.com、euronews.com、aljazeera.com 和 rtve.es）。",
      emptyLive: "检查时该频道没有可嵌入的直播。请在其网站或 YouTube 上打开。"
    }
  };

  const LIVES = [
    { id: "dw-es", group: "live", prefer: ["es"], name: { es: "DW Español", en: "DW Spanish", fr: "DW espagnol", de: "DW Spanisch", pt: "DW Espanhol", it: "DW spagnolo", ar: "DW بالإسبانية", zh: "DW 西班牙语" }, type: "yt-live", channel: "UCT4Jg8h03dD0iN3Pb5L0PMA", official: "https://www.dw.com/es/live-tv/channel-spanish", youtube: "https://www.youtube.com/@dwespanol", kind: "24h" },
    { id: "dw-en", group: "live", prefer: ["en", "de"], name: { es: "DW News (inglés)", en: "DW News (English)", fr: "DW News (anglais)", de: "DW News (Englisch)", pt: "DW News (inglês)", it: "DW News (inglese)", ar: "DW News (الإنجليزية)", zh: "DW News（英语）" }, type: "yt-live", channel: "UCknLrEdhRCp1aegoMqRaCZg", official: "https://www.dw.com/en/live-tv/channel-english", youtube: "https://www.youtube.com/@dwnews", kind: "24h" },
    { id: "en-es", group: "live", prefer: ["es"], name: { es: "Euronews en español", en: "Euronews Spanish", fr: "Euronews en espagnol", de: "Euronews auf Spanisch", pt: "Euronews em espanhol", it: "Euronews in spagnolo", ar: "يورونيوز بالإسبانية", zh: "Euronews 西班牙语" }, type: "yt-live", channel: "UCyoGb3SMlTlB8CLGVH4c8Rw", official: "https://es.euronews.com/live", youtube: "https://www.youtube.com/channel/UCyoGb3SMlTlB8CLGVH4c8Rw", kind: "24h" },
    { id: "en-en", group: "live", prefer: ["en"], name: { es: "Euronews English", en: "Euronews English", fr: "Euronews English", de: "Euronews English", pt: "Euronews English", it: "Euronews English", ar: "يورونيوز بالإنجليزية", zh: "Euronews 英语" }, type: "yt-live", channel: "UCSrZ3UV4jOidv8ppoVuvW9Q", official: "https://www.euronews.com/live", youtube: "https://www.youtube.com/@euronews", kind: "24h" },
    { id: "f24-es", group: "live", prefer: ["es"], name: { es: "France 24 Español", en: "France 24 Spanish", fr: "France 24 espagnol", de: "France 24 Spanisch", pt: "France 24 Espanhol", it: "France 24 spagnolo", ar: "فرانس 24 بالإسبانية", zh: "France 24 西班牙语" }, type: "yt-live", channel: "UCUdOoVWuWmgo1wByzcsyKDQ", official: "https://www.youtube.com/c/france24espanol/live", youtube: "https://www.youtube.com/c/france24espanol", kind: "24h" },
    { id: "f24-en", group: "live", prefer: ["en"], name: { es: "France 24 English", en: "France 24 English", fr: "France 24 English", de: "France 24 English", pt: "France 24 English", it: "France 24 English", ar: "فرانس 24 بالإنجليزية", zh: "France 24 英语" }, type: "yt-live", channel: "UCQfwfsi5VrQ8yKZ-UWmAEFg", official: "https://www.youtube.com/c/FRANCE24English/live", youtube: "https://www.youtube.com/c/FRANCE24English", kind: "24h" },
    { id: "f24-fr", group: "live", prefer: ["fr"], name: { es: "France 24 français", en: "France 24 French", fr: "France 24 français", de: "France 24 Französisch", pt: "France 24 francês", it: "France 24 francese", ar: "فرانس 24 بالفرنسية", zh: "France 24 法语" }, type: "yt-live", channel: "UCCCPCZNChQdGa9EkATeye4g", official: "https://www.youtube.com/c/FRANCE24/live", youtube: "https://www.youtube.com/c/FRANCE24", kind: "24h" },
    { id: "f24-ar", group: "live", prefer: ["ar"], name: { es: "France 24 عربي", en: "France 24 Arabic", fr: "France 24 arabe", de: "France 24 Arabisch", pt: "France 24 árabe", it: "France 24 arabo", ar: "فرانس 24 العربية", zh: "France 24 阿拉伯语" }, type: "yt-live", channel: "UCdTyuXgmJkG_O8_75eqej-w", official: "https://www.youtube.com/c/FRANCE24Arabic/live", youtube: "https://www.youtube.com/c/FRANCE24Arabic", kind: "24h" },
    { id: "cgtn-en", group: "china-live", prefer: ["en", "zh"], name: { es: "CGTN (inglés)", en: "CGTN English", fr: "CGTN anglais", de: "CGTN Englisch", pt: "CGTN inglês", it: "CGTN inglese", ar: "CGTN بالإنجليزية", zh: "CGTN 英语" }, type: "yt-live", channel: "UCgrNz-aDmcr2uuto8_DL2jg", official: "https://www.cgtn.com/tv", youtube: "https://www.youtube.com/c/CGTN", kind: "24h" },
    { id: "cgtn-fr", group: "china-live", prefer: ["fr"], name: { es: "CGTN Français", en: "CGTN French", fr: "CGTN Français", de: "CGTN Französisch", pt: "CGTN francês", it: "CGTN francese", ar: "CGTN بالفرنسية", zh: "CGTN 法语" }, type: "yt-live", channel: "UCcfLuU0NFT0ZRoQy4jk6GdA", official: "https://francais.cgtn.com/", youtube: "https://www.youtube.com/@CGTNFrancais", kind: "24h" },
    { id: "cgtn-es", group: "china-live", prefer: ["es"], name: { es: "CGTN Español", en: "CGTN Spanish", fr: "CGTN espagnol", de: "CGTN Spanisch", pt: "CGTN espanhol", it: "CGTN spagnolo", ar: "CGTN بالإسبانية", zh: "CGTN 西班牙语" }, type: "link", official: "https://espanol.cgtn.com/", youtube: "https://www.youtube.com/@CGTNEspanol", kind: "none" },
    { id: "cgtn-ar", group: "china-live", prefer: ["ar"], name: { es: "CGTN العربية", en: "CGTN Arabic", fr: "CGTN arabe", de: "CGTN Arabisch", pt: "CGTN árabe", it: "CGTN arabo", ar: "CGTN العربية", zh: "CGTN 阿拉伯语" }, type: "link", official: "https://arabic.cgtn.com/", youtube: "https://www.youtube.com/@CGTNArabic", kind: "none" },
    { id: "cctv", group: "china-live", prefer: ["zh"], name: { es: "CCTV (YouTube oficial)", en: "CCTV (official YouTube)", fr: "CCTV (YouTube officiel)", de: "CCTV (offizielles YouTube)", pt: "CCTV (YouTube oficial)", it: "CCTV (YouTube ufficiale)", ar: "CCTV (يوتيوب رسمي)", zh: "CCTV（官方 YouTube）" }, type: "link", official: "https://tv.cctv.com/", youtube: "https://www.youtube.com/@CCTV", kind: "none" },
    { id: "dd-india", group: "india-live", prefer: ["en"], name: { es: "DD India", en: "DD India", fr: "DD India", de: "DD India", pt: "DD India", it: "DD India", ar: "DD India", zh: "DD India" }, type: "yt-live", channel: "UCGDQNvybfDDeGTf4GtigXaw", official: "https://www.youtube.com/@DDIndia/live", youtube: "https://www.youtube.com/@DDIndia", kind: "24h" },
    { id: "wion", group: "india-live", prefer: ["en"], name: { es: "WION", en: "WION", fr: "WION", de: "WION", pt: "WION", it: "WION", ar: "WION", zh: "WION" }, type: "yt-live", channel: "UC_gUM8rL-Lrg6O3adPW9K1g", official: "https://www.wionews.com/", youtube: "https://www.youtube.com/@WION", kind: "event" },
    { id: "ndtv", group: "india-live", prefer: ["en"], name: { es: "NDTV", en: "NDTV", fr: "NDTV", de: "NDTV", pt: "NDTV", it: "NDTV", ar: "NDTV", zh: "NDTV" }, type: "link", official: "https://www.ndtv.com/", youtube: "https://www.youtube.com/@NDTV", kind: "none" },
    { id: "india-today", group: "india-live", prefer: ["en"], name: { es: "India Today", en: "India Today", fr: "India Today", de: "India Today", pt: "India Today", it: "India Today", ar: "India Today", zh: "India Today" }, type: "yt-live", channel: "UCYPvAwZP8pZhSMW8qs7cVCw", official: "https://www.indiatoday.in/", youtube: "https://www.youtube.com/@IndiaToday", kind: "event" }
  ];

  const DEBATES = [
    { id: "Pq5bYcQL4zM", title: "Debate OSNews: madres que matan a sus hijos, madres maltratadoras y violencia de madres a sus hijos" },
    { id: "gxmy2ZM3b-Q", title: "Debate TVE: la TV de Sánchez y la verdad de los opositores al régimen" },
    { id: "McAQ9J1m_JI", title: "¿Debería el AVE seguir circulando hasta tener un sistema de seguridad seguro? | Debate OSNews" },
    { id: "uYKKz0Zmg2k", title: "¿Puede el teletrabajo con Starlink salvar los pueblos y bajar el alquiler? | Debate OSNews con MAY" },
    { id: "dJ7h2VqBjH4", title: "¿Debe el pan tener IVA? ¿Bien básico, cultura o lujo? | Mesa de debate OSNews con MAY" },
    { id: "WtCcbg9t-gI", title: "¿Óscar Puente dimite por dignidad o por cálculo electoral de Sánchez? | Mesa de debate OSNews" },
    { id: "guyTWK43smk", title: "¿Líderes como Sánchez, Xi o Trump, o una IA con sentimientos dirigidos? | Mesa de debate OSNews" },
    { id: "_wv_1v7LhpA", title: "¿La IA ya decide por sí misma o solo procesa patrones? | Debate IA OSNews" },
    { id: "7B-WhP1MZQc", title: "¿En qué se parecen la España de 2026 y la Cuba de 2026? | Debate IA OSNews" },
    { id: "HxaQahyCTOM", title: "¿Europa quiere que X censure y, si no, la multa? | Debate IA OSNews (DSA, Musk, Grok)" },
    { id: "yXoXtDTgiE0", title: "¿Gasóleo o eléctrico? Qué cuestan 100 km y cuánto son impuestos | Debate OSNews · MAY, Grok, Gemini" },
    { id: "t25XswQSRCU", title: "¿Amor o hipoteca? Parejas, soledad, hijos y violencia contra las mujeres | Debate OSNews" },
    { id: "OLUPVTg6g_s", title: "¿Melania presidenta? Su papel en Ucrania | Debate entre IA de OSNews (ES/EN · modera MAY)" },
    { id: "oZ8fxC08rv0", title: "De la coca se sale, ¿y del socialismo? | Debate entre IA de OSNews (modera MAY)" },
    { id: "yMOdRXGkGKI", title: "Amazon bloquea a los agentes de Grok: ¿IA compatibles con todo? · Debate IA | OSNews" },
    { id: "XqnwoINOGl8", title: "«Arderán las calles»: Sánchez, huelga del 11N y Ley del Menor · 3 mesas de debate IA | OSNews" },
    { id: "rnXwO-SLzTw", title: "El ecosistema de Elon y MAY OS 13G: ¿compatibles? ¿Se pueden unir? · Debate IA | OSNews" },
    { id: "jwP8boAFGus", title: "¿Se puede vivir con 940 € al mes? ¿Una Tasa Vital para la renta de Musk? · Debate IA | OSNews" },
    { id: "1GrZcYvVBlo", title: "Analista, programador o soñador: ¿quién camina con la IA? · Debate IA | OSNews" },
    { id: "MwpqqmMd-Tg", title: "La relatividad de la IA: los años se vuelven segundos. ¿Estamos preparados? · Debate IA | OSNews" },
    { id: "YU2mjFHdkdI", title: "El fin de la prensa tradicional: cada persona, su propio canal · Debate entre IA | OSNews" },
    { id: "pgHWiUOpF6g", title: "Esclavos del dinero en la era de la super IA: ¿nos liberará o nos atará? · Debate entre IA | OSNews" },
    { id: "5Iu4cVb2aBI", title: "Fútbol femenino: ¿por qué ellas cobran menos si hay ley de igualdad? · Debate entre IA | OSNews" },
    { id: "vh8KEgRDDIs", title: "Ave César, ave Sánchez: el Coliseo es la tele y los leones son los opinadores | Debate IA · OSNews" },
    { id: "3wo4a1__f2Q", title: "Pasa el tiempo, la lucha continúa: jóvenes en la calle en media Europa · Debate entre IA | OSNews" },
    { id: "DpAGrB2Ciqs", title: "1984 de George Orwell: ¿ficción o una realidad muy real? · Debate entre IA | OSNews" },
    { id: "BSwKio5npME", title: "La mesa de la libertad completa: MAY, Eva, Asdrúbal y Géminis | Debate entre IA | OSNews" }
  ];

  /* Fechas convertidas a calendario Europe/Madrid a partir de la fecha de publicación de YouTube. */
  const COUNTRY_NEWS = {
china: [
      { id: "Y90XFJAHpWo", title: "عُمان تراهن على الصين... هل تولد قوة اقتصادية جديدة؟  | في عمق الخبر", channel: "DW عربية", date: "2026-12-28" },
      { id: "Qv3SSspR_hQ", title: "Panda-themed monorail makes its debut in southwest China #shorts", channel: "CBS Evening News", date: "2026-12-28" },
      { id: "eMRkwch-FXg", title: "¿Por qué BYD tiene problemas para expandirse en Europa?", channel: "DW Español", date: "2026-12-28" },
      { id: "6e1Z19FNTs8", title: "Snoopy, McDull take over Hong Kong in giant-balloon parade", channel: "Reuters", date: "2026-12-27" },
      { id: "r9UPEugTSBc", title: "China attempts to exert control in waters east of Taiwan", channel: "CNN", date: "2026-12-27" },
      { id: "fy0JJH9fdYw", title: "En Chine, un monumental village de glace érigé pour le festival de Harbin • FRANCE 24", channel: "FRANCE 24", date: "2026-12-27" },
      { id: "NcUIuhY4lwg", title: "Can Europe become a superpower? EU vs. US and China | DW News", channel: "DW News", date: "2026-12-27" },
      { id: "N-nR-BxTpmE", title: "Passengers film train derailment in Taiwan", channel: "CNN", date: "2026-12-26" },
      { id: "Vvf02Fu_f14", title: "Trump to limit China's AI chip access; Pentagon pressures Cuba", channel: "CBS News", date: "2026-12-26" },
      { id: "MoV0w6LynXM", title: "China threatens retaliation if Trump signs AI chip bill", channel: "PBS NewsHour", date: "2026-12-26" },
      { id: "zXQs1Qo6xU4", title: "China's lab-grown diamond boom shakes global industry", channel: "Reuters", date: "2026-12-26" },
      { id: "7ETNTaxfc0M", title: "China chips bill, LeBron's Nike deal, GLP-1 Christmas | Reuters World News", channel: "Reuters", date: "2026-12-25" },
      { id: "LjW0WJYkAOw", title: "Trump says he will sign chip-export bill into law", channel: "Reuters", date: "2026-12-25" },
      { id: "UcK86khtALM", title: "Estados Unidos y China prorrogan su tregua arancelaria hasta julio de 2027", channel: "FRANCE 24 Español", date: "2026-12-24" },
      { id: "_uxkXe05C20", title: "Christmas Eve: U.S.-China Trade Truce & Ukraine Ceasefire", channel: "Bloomberg Television", date: "2026-12-24" },
      { id: "_T8ApARogXk", title: "Trump administration says the US and China have agreed to extend their trade truce for 6 months", channel: "Associated Press", date: "2026-12-24" },
      { id: "gv04_aSCzGs", title: "Stocks edge higher following US-China trade truce extension", channel: "Bloomberg Television", date: "2026-12-24" },
      { id: "USYQzvKAVXM", title: "América Latina gira a la derecha, pero no suelta a China • FRANCE 24 Español", channel: "FRANCE 24 Español", date: "2026-12-24" },
      { id: "PGLJA186xEo", title: "How China Runs an Alleged Intelligence Asset Like Alice Huang", channel: "Bloomberg Television", date: "2026-12-24" },
      { id: "4MzYvCuDUUQ", title: "US and China Play Truce or Dare With Chips and Rare Earths", channel: "Bloomberg Television", date: "2026-12-24" },
      { id: "tkszehoxCcY", title: "US-China Trade Truce at Risk From New Tech Curbs", channel: "Bloomberg Television", date: "2026-12-24" },
      { id: "BIWfIREkE60", title: "US Says China Trade Truce Extended for Six Months", channel: "Bloomberg Television", date: "2026-12-24" },
      { id: "oaPWjwnd2z8", title: "US-China Trade Truce, Tech Rally Lift Sentiment", channel: "Bloomberg Television", date: "2026-12-24" },
      { id: "h_VE8xNljIU", title: "Trump sides with China over GOP, SpaceX bombshell & more | CNN Primetime Roundup", channel: "CNN", date: "2026-12-24" },
      { id: "l23hZkwXi18", title: "Trump sides with China over GOP on AI chips bill", channel: "CNN", date: "2026-12-24" },
      { id: "ohxzYMZ4VXU", title: "Trump announces extension of Chinese trade deal", channel: "NBC News", date: "2026-12-24" },
      { id: "86l3m1In_WM", title: "Trump anuncia la extensión de la tregua comercial entre EE UU y China durante otros seis meses", channel: "EL PAÍS", date: "2026-12-24" },
      { id: "cZU9Jkvri6s", title: "الولايات المتحدة - الصين: تمديد الهدنة التجارية ستة أشهر وسط ترقب لرد بكين على قيود الرقائق", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-24" },
      { id: "00vhw4GBytc", title: "China rare earth ban, Ukraine ceasefire, Hezbollah protests | Reuters World News", channel: "Reuters", date: "2026-12-24" },
      { id: "k7iA127Rk0M", title: "S&P 500 Set for Second Weekly Gain; US, China Extend Trade Truce; US Diesel Falls Below $5/Gallon", channel: "Bloomberg Television", date: "2026-12-24" },
      { id: "ZviSpbsUqqc", title: "US & China Agree to Extend Trade Truce, US Diesel Falls Below $5 a Gallon", channel: "Bloomberg Television", date: "2026-12-24" },
      { id: "cemXFWre8NQ", title: "US-China Trade Truce Extended By Six Months | Daybreak Europe 12/24/2026", channel: "Bloomberg Television", date: "2026-12-24" },
      { id: "3784m32vyvk", title: "US and China Extend Trade Truce, UAE Exits Trump-Linked Crypto Investment", channel: "Bloomberg Television", date: "2026-12-24" },
      { id: "cydK8ZqpG2Y", title: "US and China agree six-month extension of Busan trade pact", channel: "Reuters", date: "2026-12-24" },
      { id: "edaqUr3fd5s", title: "China: esculturas gigantes de neve e castelos de gelo atraem visitantes a Harbin", channel: "Euronews em Português", date: "2026-12-23" },
      { id: "N-twJrZT2wc", title: "China Said to Mull Rare Earth Curbs Over US Chip Bill | The Pulse 12/23/2026", channel: "Bloomberg Television", date: "2026-12-23" },
      { id: "aAa81Dg8DVQ", title: "What China Is Doing to Save Its Stock Market", channel: "Bloomberg Television", date: "2026-12-23" },
      { id: "6VMqIQunueM", title: "U.S. and China extend trade truce", channel: "NBC News", date: "2026-12-23" },
      { id: "nk9LHB0bcTc", title: "Trump administration says the US and China have agreed to extend their trade truce for 6 months", channel: "Associated Press", date: "2026-12-23" },
      { id: "zm1AD3S-L4s", title: "Why the US-China Trade Truce Was Extended by Six Months", channel: "Bloomberg Television", date: "2026-12-23" },
      { id: "XvbetVhnQjA", title: "Trump's Options on the Curbing Chips to China Bill", channel: "Bloomberg Television", date: "2026-12-23" },
      { id: "ldINfbihVLI", title: "China's pursuit of $500 million in Nvidia chips hid in plain sight, corporate filings reveal", channel: "CBS News", date: "2026-12-23" },
      { id: "2HJoH2lCuxk", title: "Trump In a Bind Over Chip Exports to China", channel: "Bloomberg Television", date: "2026-12-23" },
      { id: "GEVBZtdPSvU", title: "Peluche qui parle, robot : l'IA gagne les rayons de jouets en Chine • FRANCE 24", channel: "FRANCE 24", date: "2026-12-23" },
      { id: "q25B1smYk3M", title: "China threatens retaliation as US lawmakers tighten AI chip export controls | DW News", channel: "DW News", date: "2026-12-23" },
      { id: "QReUwi3aFsA", title: "What a new bill to restrict AI chip exports means for the U.S. and China", channel: "PBS NewsHour", date: "2026-12-23" },
      { id: "J0L6xs0vr2Y", title: "Could the US and China be headed back to a trade war over AI chips? | Global News Podcast", channel: "BBC News", date: "2026-12-23" },
      { id: "_tR3zamjVc4", title: "Chinese doctors warn of MERS reemergence", channel: "CBS News", date: "2026-12-23" },
      { id: "m9JuIMykBHo", title: "ASML: New US chip law targets Dutch firm's China business | DW News", channel: "DW News", date: "2026-12-22" },
      { id: "Kjlggezo-94", title: "Germany in 2026: The far-right AfD, China and Europe's security shift | Berlin Briefing Podcast", channel: "DW News", date: "2026-12-22" },
      { id: "Jg0wG9Ktjoo", title: "IA: actores chinos denuncian el uso de sus rostros sin consentimiento • FRANCE 24 Español", channel: "FRANCE 24 Español", date: "2026-12-22" },
      { id: "Wq9zWz6iTQU", title: "China threatens retaliation after Congress passes bill tightening AI chip export controls", channel: "CBS News", date: "2026-12-22" },
      { id: "gNdHqS7N_gs", title: "Why US Congress unanimously voted to restrict AI chip exports to China | BBC News", channel: "BBC News", date: "2026-12-22" },
      { id: "1RO9REKIT4s", title: "China cancels screenings of Dune: Part Three. #BBCNews", channel: "BBC News", date: "2026-12-21" },
      { id: "t3cIDj3gv7g", title: "Se están cancelando las proyecciones de “Dune 3” en China. ¿Por qué?", channel: "CNN en Español", date: "2026-12-21" },
      { id: "AcgOAje30cw", title: "US-China chip war: How Europe could get caught in the crossfire | DW News", channel: "DW News", date: "2026-12-21" },
      { id: "lnpKxC_Io7I", title: "Europe got tough on China in 2026. But is it ready to pay the price?", channel: "euronews", date: "2026-12-21" },
      { id: "ZjS1OSlfBWM", title: "Why ‘Dune’ event cancellations highlight the Dalai Lama’s significance in China", channel: "Associated Press", date: "2026-12-21" },
      { id: "LiNT_sQWX4s", title: "Piragüistas desafían los potentes rápidos del río Nujiang en China", channel: "euronews (en español)", date: "2026-12-21" },
      { id: "qMlf6CpC-8k", title: "Les kayakistes affrontent les puissants rapides du Nujiang en Chine", channel: "euronews (en français)", date: "2026-12-21" },
      { id: "c6XZldJohfY", title: "‘Beijing talks from both sides of their mouth’: China’s push for AI chips", channel: "CNN", date: "2026-12-21" },
      { id: "qf0p6LOFnHk", title: "Chine : l'avant-première de \"Dune 3\" annulée après une polémique sur le dalaï-lama", channel: "FRANCE 24", date: "2026-12-21" },
      { id: "-qB5UgEKnFY", title: "Roses appear to bloom across a towering icefall in China", channel: "NBC News", date: "2026-12-21" },
      { id: "uf59ZO1wxp8", title: "'Dune: Part Three' cut in China over Tibet costume inspiration", channel: "Reuters", date: "2026-12-21" },
      { id: "Jt3TE_evpAg", title: "La UE se ha puesto firme con China en 2026 pero afrontará el reto de los costes en 2027", channel: "euronews (en español)", date: "2026-12-21" },
      { id: "uCFfy5aZQGE", title: "L'Europe durcit le ton face à la Chine, mais est-elle prête à en payer le prix ?", channel: "euronews (en français)", date: "2026-12-21" },
      { id: "vVALxBQ7ya0", title: "China cancels 'Dune: Part Three' screenings", channel: "ABC News", date: "2026-12-21" },
      { id: "VwajrlkY3AM", title: "China cancela proyección de la tercera película de 'Dune' por vestuario inspirado en el Dalai Lama", channel: "FRANCE 24 Español", date: "2026-12-20" },
      { id: "zRu1uYR5D8Q", title: "‘Dune: Part Three’ screenings are being canceled in China. Why?", channel: "CNN", date: "2026-12-20" },
      { id: "Sj9EXMJsmfY", title: "The State of US Foreign Policy, Israel’s Next Steps, China’s View on Chips", channel: "CNN", date: "2026-12-20" },
      { id: "qILKmLQNKlM", title: "Trump says ‘good chance’ he’ll create AI guardrails with China", channel: "NBC News", date: "2026-12-19" },
      { id: "5aox63nexrY", title: "Young Africans hired to play video games for Chinese players. #Gaming #BBCNews", channel: "BBC News", date: "2026-12-19" },
      { id: "a12O1ghTXIE", title: "\"Dune 3\" : la première en Chine annulée après une controverse autour d’un costume • FRANCE 24", channel: "FRANCE 24", date: "2026-12-19" },
      { id: "KCIfANQT4D8", title: "China pulls CNN off air during this Nvidia report", channel: "CNN", date: "2026-12-19" },
      { id: "2OVojPfQjuU", title: "Did Trump just call Taiwan part of China?", channel: "CNN", date: "2026-12-19" },
      { id: "QLB0Ctd2K8c", title: "Europe must break reliance on US and China, Rory Stewart warns", channel: "euronews", date: "2026-12-19" },
      { id: "HGEd4iOvxFw", title: "Mourners gather for funeral of Chinese chef beaten in NYC", channel: "PBS NewsHour", date: "2026-12-19" },
      { id: "e_IJrRtJXFY", title: "Once shunned, Chinese brands are prized at Shanghai's malls", channel: "Reuters", date: "2026-12-19" },
      { id: "PnkFJW7JySg", title: "Could Europe and China team up to revive Europe’s car industry? | Dw News", channel: "DW News", date: "2026-12-18" },
      { id: "uzj5hxUVa3M", title: "How the US and China pushed Europe towards India | Berlin Briefing Podcast", channel: "DW News", date: "2026-12-18" },
      { id: "062trecpJwM", title: "US states take AI giants to court over safety fears as US and China race for AI dominance | DW News", channel: "DW News", date: "2026-12-18" },
      { id: "0WrbEXa5B4Y", title: "U.S. can no longer trust corporations to keep AI chips out of China, GOP Sen. Banks says", channel: "PBS NewsHour", date: "2026-12-18" },
      { id: "amylxfO6OK0", title: "Lutnick defiant as bipartisan scrutiny grows over Nvidia chips reaching China", channel: "PBS NewsHour", date: "2026-12-18" },
      { id: "1GgVc6-g-ls", title: "Howard Lutnick grilled over Nvidia chips diverted to China", channel: "ABC News", date: "2026-12-18" },
      { id: "gF1K2KSO2xE", title: "Nvidia chips reaching China: US Commerce Secretary grilled in Senate | DW News", channel: "DW News", date: "2026-12-18" },
      { id: "DS3Ar8hilI4", title: "Dominomics: Can China break the dollar’s grip on oil? | DW News", channel: "DW News", date: "2026-12-18" },
      { id: "JB2k3AO4HLY", title: "الصين.. افتتاح أكبر مدينة ملاه جليدية في العالم", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-18" },
      { id: "4ouniztqSn0", title: "🟢 EE. UU. aprueba una ley que prohíbe importar y vender vehículos hechos o diseñados en China", channel: "DW Español", date: "2026-12-18" },
      { id: "qmvSLXOIyw0", title: "États-Unis : émotion aux obsèques du cuisinier chinois tué dans le métro de New York", channel: "FRANCE 24", date: "2026-12-18" },
      { id: "6L29UORVzEM", title: "Congress passes a bill banning Chinese vehicles for at least 15 years", channel: "Associated Press", date: "2026-12-18" },
      { id: "RgTCpwVl2Xs", title: "Taiwan receives 3 more F-16V fighter jets from the US", channel: "Associated Press", date: "2026-12-18" },
      { id: "T3-ScK18Rzo", title: "Mourners gather to honor Chinese immigrant chef killed on New York subway platform", channel: "NBC News", date: "2026-12-18" },
      { id: "XLadBitsBbo", title: "Así sería un ciberataque chino a la infraestructura de EE.UU.", channel: "CNN en Español", date: "2026-12-18" },
      { id: "-glz1WzIdW8", title: "Les deux derniers pandas hébergés en France ont quitté le zoo de Beauval pour rejoindre la Chine", channel: "euronews (en français)", date: "2026-12-17" },
      { id: "ug7ouUGQTCI", title: "El senado de EE UU aprueba la prohibición de AUTOMÓVILES CHINOS, vigente hasta 2042 | EL PAÍS", channel: "EL PAÍS", date: "2026-12-17" },
      { id: "NO3dxJsDX5A", title: "Senators grill Lutnick on Nvidia, China and Megaspeed", channel: "CNN", date: "2026-12-17" },
      { id: "mbPvl2vGFiA", title: "Tras la cumbre del G20, China dice que la cooperación con la UE pesa más que la competencia", channel: "euronews (en español)", date: "2026-12-17" },
      { id: "XFxW7ZxMUuI", title: "China says cooperation with Europe 'outweighs competition' after Xi's G20 talks", channel: "euronews", date: "2026-12-17" },
      { id: "4UwbKdHGkPs", title: "WATCH: 9 key moments from Howard Lutnick’s testimony on Nvidia and China", channel: "PBS NewsHour", date: "2026-12-17" },
      { id: "wszYhk-A0DU", title: "WATCH: Sen. Moreno questions Lutnick in hearing on Nvidia AI chips and China", channel: "PBS NewsHour", date: "2026-12-17" },
      { id: "jE9y2Upkuj8", title: "WATCH: 4 times Lutnick said the Senate hearing on AI chips and China was not fair", channel: "PBS NewsHour", date: "2026-12-17" },
      { id: "lF-zFTBTtZg", title: "WATCH: Lutnick denies being briefed about Megaspeed smuggling Nvidia chips into China", channel: "PBS NewsHour", date: "2026-12-17" },
      { id: "v3xqHhfDdis", title: "WATCH: ‘Do you take any accountability?’ Blunt Rochester asks Lutnick on China chip exports, AI race", channel: "PBS NewsHour", date: "2026-12-17" },
      { id: "MaJt1Y9aayQ", title: "WATCH: Sen. Ricketts questions Lutnick in hearing on Nvidia AI chips and China", channel: "PBS NewsHour", date: "2026-12-17" },
      { id: "jYVg0cuR9nA", title: "WATCH: Gallego accuses Lutnick of practically letting ‘Chinese military write the export license’", channel: "PBS NewsHour", date: "2026-12-17" },
      { id: "lhjfL7y2RVo", title: "WATCH: ‘What happened to that money?’ Smith presses Lutnick on U.S. deal to sell chips to China", channel: "PBS NewsHour", date: "2026-12-17" },
      { id: "04ncIz7eOSw", title: "WATCH: Sen. Alsobrooks questions Lutnick in hearing on Nvidia AI chips and China", channel: "PBS NewsHour", date: "2026-12-17" },
      { id: "Zh_22yV7fJc", title: "WATCH: Sen. Cramer questions Lutnick in hearing on Nvidia AI chips and China", channel: "PBS NewsHour", date: "2026-12-17" },
      { id: "RqENnlx5FjQ", title: "WATCH: Sen. Britt questions Lutnick in hearing on Nvidia AI chips and China", channel: "PBS NewsHour", date: "2026-12-17" },
      { id: "1jQlkC0DX2Y", title: "WATCH: Lutnick says Bessent was wrong about failure to prevent China from obtaining chips", channel: "PBS NewsHour", date: "2026-12-17" },
      { id: "FIjQjjYsP98", title: "Lutnick denies delaying China chips export control rule for financial gain", channel: "Reuters", date: "2026-12-17" },
      { id: "fRbwRNT4c_s", title: "World’s China drug habit risks painful withdrawal", channel: "Reuters", date: "2026-12-17" },
      { id: "D13W8ygvVIg", title: "Mr Doodle presenta en Shanghái su mayor obra de arte pública al aire libre", channel: "euronews (en español)", date: "2026-12-17" },
      { id: "SqpeZwP42ac", title: "Watch: Tillis presses Lutnick about export licenses for advance AI chips to China", channel: "CBS News", date: "2026-12-17" },
      { id: "Ah6_fxs_XK4", title: "Lutnick faces questions about how restricted Nvidia chips allegedly ended up in China", channel: "ABC News", date: "2026-12-17" },
      { id: "ROcBCrHptnY", title: "Muñecos de nieve gigantes ataren a visitantes en China | BBC Mundo", channel: "BBC News Mundo", date: "2026-12-17" },
      { id: "brYvHexCoa4", title: "EN VIVO | Adolescentes acusados ​​de atacar a un inmigrante chino comparecen en tribunal | EL PAÍS", channel: "EL PAÍS", date: "2026-12-17" },
      { id: "N96cv3VPfKk", title: "WATCH LIVE: Lutnick faces Senate questioning on oversight of Nvidia AI chip exports to China", channel: "PBS NewsHour", date: "2026-12-17" },
      { id: "gZN7O7jGvSA", title: "LIVE: Secretary Lutnick faces questions over how Nvidia chips allegedly ended up in China", channel: "ABC News", date: "2026-12-17" },
      { id: "UFMXGbqrnUY", title: "Tras la cumbre del G20, China dice que la cooperación con la UE pesa más que la competencia", channel: "euronews (en español)", date: "2026-12-17" },
      { id: "pspIjpNUmzY", title: "LIVE: Secretary Lutnick faces questions over how Nvidia chips allegedly ended up in China", channel: "ABC News", date: "2026-12-17" },
      { id: "Fz90ZyOTMhA", title: "Key takeaways from Trump's dinner with Xi Jinping at G20 as global fears about AI fester", channel: "CBS News", date: "2026-12-16" },
      { id: "xs3XeW3_CCk", title: "Time to invest in European production', says Polish MEP on rise of Chinese car competition", channel: "euronews", date: "2026-12-16" },
      { id: "23274e6d3wk", title: "US-China trade tensions run high as tariff truce deadline looms • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-16" },
      { id: "iRqXaPE6Sjk", title: "Trump says he may set up AI guardrails with China's Xi", channel: "Reuters", date: "2026-12-16" },
      { id: "ZO8I458VKwM", title: "Does China still control Tiktok's algorithm in the U.S.?", channel: "CBS News", date: "2026-12-16" },
      { id: "0j-KKnSXbvk", title: "What to expect as Trump dines with China's Xi Jinping after G20", channel: "CBS News", date: "2026-12-16" },
      { id: "yg5JifCS_4g", title: "Gina Raimondo says Lutnick 'unwound' safeguards against AI chip exports to China", channel: "PBS NewsHour", date: "2026-12-16" },
      { id: "bXW8S0YZ9H4", title: "Trump says the US 'will be talking' to China about AI guardrails", channel: "Associated Press", date: "2026-12-16" },
      { id: "JoI5vjh_pO0", title: "🟢 Trump dice que pondrá límites a la IA si lo hace China", channel: "DW Español", date: "2026-12-16" },
      { id: "nJ0HSYaWtEM", title: "Is the US loosening its grip on AI chip exports to China? | DW News", channel: "DW News", date: "2026-12-16" },
      { id: "c_xxm6cYgWk", title: "What's next for the US-China trade rivalry? | Global News Podcast", channel: "BBC News", date: "2026-12-16" },
      { id: "pj1Ztu75hj8", title: "LIVE: Kevin McCarthy and Jake Sullivan testify at a House hearing on US-China competition", channel: "Associated Press", date: "2026-12-16" },
      { id: "8PWVhnydL24", title: "WATCH LIVE: Kevin McCarthy, former national security advisor Sullivan testify on China competition", channel: "PBS NewsHour", date: "2026-12-16" },
      { id: "Zoty8x4oMsQ", title: "China-Erdbeben: Helfer kämpfen gegen Zeit und Schnee", channel: "euronews (deutsch)", date: "2026-12-15" },
      { id: "492Td2fSxIY", title: "China: frio rigoroso dificulta operações de busca por sobreviventes do terramoto em Gansu", channel: "Euronews em Português", date: "2026-12-15" },
      { id: "_dL_oe48ruU", title: "China: sobreviventes de terramoto lutam para manterem-se quentes em abrigos de emergência", channel: "Euronews em Português", date: "2026-12-15" },
      { id: "Q6MIG7SOO30", title: "China: Nach Erdbeben kämpfen Überlebende in Notlagern gegen eisige Kälte", channel: "euronews (deutsch)", date: "2026-12-15" },
      { id: "c2_AheOJUzM", title: "Cina nord-occidentale, corsa ai rifugi dopo il sisma: almeno 62 morti e 150 feriti", channel: "euronews (in Italiano)", date: "2026-12-15" },
      { id: "1Ww38PH5qEc", title: "Banned Nvidia chips now powering several Chinese defense projects", channel: "CBS News", date: "2026-12-15" },
      { id: "vvg98tUQNjQ", title: "Trump on Russia-Ukraine war, \"good relationship\" with China's Xi, path forward with Iran", channel: "CBS News", date: "2026-12-15" },
      { id: "rKXWsLJrc1A", title: "What to expect from Howard Lutnick's testimony on Nvidia chip smuggling to China", channel: "CBS News", date: "2026-12-15" },
      { id: "WQJv8OhaKn8", title: "People displaced by deadly quake in China face freezing temperatures", channel: "euronews", date: "2026-12-15" },
      { id: "d9kDbZZbtjc", title: "Thousands displaced by an earthquake in China face freezing temperatures", channel: "Associated Press", date: "2026-12-15" },
      { id: "By9enqwc4Sk", title: "WATCH: ‘If they’re going to do guardrails, we’re going to do guardrails,’ Trump says of China and AI", channel: "PBS NewsHour", date: "2026-12-15" },
      { id: "S0nkNI-GQ_E", title: "Terremoto en China: alta concentración de nieve dificulta las labores de rescate • FRANCE 24", channel: "FRANCE 24 Español", date: "2026-12-15" },
      { id: "dcDCpxHJD6k", title: "Trump y Xi Jinping se reunirán en medio de tensiones comerciales entre Estados Unidos y China", channel: "FRANCE 24 Español", date: "2026-12-15" },
      { id: "e1vZ0l3PrkQ", title: "Surveillance video shows confrontation before Chinese chef Jie Cai Liang's fatal New York...", channel: "euronews", date: "2026-12-15" },
      { id: "j0RItBElgXE", title: "Nvidia suspends China deliveries of more AI chips: sources", channel: "Reuters", date: "2026-12-15" },
      { id: "DUuB8LY3d0Y", title: "Oracle earnings, Nvidia China chip sales and Trump-Xi G20 | Morning Bid", channel: "Reuters", date: "2026-12-15" },
      { id: "XDj8wkNvjNs", title: "China: los supervivientes del seísmo luchan por mantenerse calientes", channel: "euronews (en español)", date: "2026-12-15" },
      { id: "455an6uJk9Q", title: "El terremoto en Gansu (China) deja miles de desplazados bajo condiciones extremas de frío", channel: "euronews (en español)", date: "2026-12-15" },
      { id: "MtCQ1SjXcjw", title: "El terremoto en Gansu (China) deja miles de desplazados bajo condiciones extremas de frío", channel: "euronews (en español)", date: "2026-12-15" },
      { id: "G_NYfJQf_rM", title: "Chine : après le séisme, les sinistrés confrontés à des températures glaciales", channel: "euronews (en français)", date: "2026-12-15" },
      { id: "7BXTf2-OoaM", title: "Chine : après le séisme, les sinistrés confrontés à des températures glaciales", channel: "euronews (en français)", date: "2026-12-15" },
      { id: "iZq7lECJP3o", title: "Séisme en Chine : la course s’intensifie pour sauver les sinistrés", channel: "euronews (en français)", date: "2026-12-15" },
      { id: "SZcOmOTuMrQ", title: "EN VIVO | Trump y Xi Jinping se reúnen en una cena tras la cumbre del G20 | EL PAÍS", channel: "EL PAÍS", date: "2026-12-15" },
      { id: "GjW6GZxsuD8", title: "China races to rescue earthquake victims | Global News Podcast", channel: "BBC News", date: "2026-12-14" },
      { id: "UFI8XJVDKrI", title: "Indien oder China: Wer beherrscht die Zukunft? | Mapped Out", channel: "DW Deutsch", date: "2026-12-14" },
      { id: "hDB85Bmqq6c", title: "“Trump tiene una postura contradictoria con China”: experto qué esperar de la cumbre del G20", channel: "CNN en Español", date: "2026-12-14" },
      { id: "pzjPwjB1jmo", title: "China earthquake kills 61 as rescuers rush aid to survivors in sub-zero weather. #BBCNews", channel: "BBC News", date: "2026-12-14" },
      { id: "HeLuI6SxsEs", title: "Un terremoto en China deja decenas de víctimas #shorts", channel: "EL PAÍS", date: "2026-12-14" },
      { id: "91jj7uX43Xo", title: "China earthquake kills at least 61 as rescuers search for survivors in freezing weather | BBC News", channel: "BBC News", date: "2026-12-14" },
      { id: "CxleZfXmWzY", title: "Un terremoto en el noroeste de China deja decenas de víctimas en las primeras horas | EL PAÍS", channel: "EL PAÍS", date: "2026-12-14" },
      { id: "wIQARMgXkxg", title: "Des caméras filment la violence du séisme dans le nord-ouest de la Chine", channel: "euronews (en français)", date: "2026-12-14" },
      { id: "gqIKaB9Ak-I", title: "Deadly earthquake in China leaves buildings in ruins", channel: "CNN", date: "2026-12-14" },
      { id: "rt_BaKRn_VM", title: "Un terremoto mortal en China deja edificios en ruinas", channel: "CNN en Español", date: "2026-12-14" },
      { id: "GXu3PmIFUM0", title: "China earthquake kills 61 as rescuers search for survivors. #BBCNews", channel: "BBC News", date: "2026-12-14" },
      { id: "W9POHpU1cHM", title: "Earthquake kills at least 62, injures 129 in China's freezing northwest • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-14" },
      { id: "Cs3qrZ1mS40", title: "Chine : au moins 61 morts dans un séisme de magnitude 5,8 au Gansu, dans le nord-ouest du pays", channel: "euronews (en français)", date: "2026-12-14" },
      { id: "0sbAMAX7khI", title: "Actors and influencers in China see their faces stolen for AI content • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-14" },
      { id: "JJS2mnmr2MI", title: "Deadly earthquake hits northwest China | DW News", channel: "DW News", date: "2026-12-14" },
      { id: "8XWSrHlSdDA", title: "Séisme en Chine : la mission sauvetage quasi-terminée • FRANCE 24", channel: "FRANCE 24", date: "2026-12-14" },
      { id: "42ZUwSm7BEw", title: "Chine : un séisme dans le nord-ouest du pays fait 62 morts et 129 blessés • FRANCE 24", channel: "FRANCE 24", date: "2026-12-14" },
      { id: "IQ4PH68g0MY", title: "Chine : quand l'intelligence artificielle s'approprie les visages • FRANCE 24", channel: "FRANCE 24", date: "2026-12-14" },
      { id: "uwDDB_ADiQ0", title: "Un terremoto de magnitud 5,8 deja al menos 61 muertos en Gansu, en el noroeste de China", channel: "euronews (en español)", date: "2026-12-14" },
      { id: "S9APsUq2eLU", title: "Strong earthquake in northwest China kills at least 62 as rescuers search in freezing temperatures", channel: "Associated Press", date: "2026-12-14" },
      { id: "8DK6JJ9NSjQ", title: "Chine : au moins 61 morts dans un séisme de magnitude 5,8 au Gansu, dans le nord-ouest du pays", channel: "euronews (en français)", date: "2026-12-14" },
      { id: "CwReiEZE9MI", title: "Un terremoto de magnitud 5,8 deja al menos 61 muertos en Gansu, en el noroeste de China", channel: "euronews (en español)", date: "2026-12-14" },
      { id: "_zHxM7C-crk", title: "Video shows the moment an earthquake strikes China", channel: "NBC News", date: "2026-12-14" },
      { id: "F6TUkzOyS8Y", title: "Deadly earthquake strikes northwest China, leaving widespread destruction | DW News", channel: "DW News", date: "2026-12-14" },
      { id: "Jebq9CVHj8k", title: "🟢 Brasil amplía lazos con China y ya es el primer país de América Latina que emite deuda en yuanes", channel: "DW Español", date: "2026-12-14" },
      { id: "T0pqqQ5PhAg", title: "Decenas de muertos en China tras un terremoto de magnitud 5,8", channel: "DW Español", date: "2026-12-14" },
      { id: "rJrjpyVH4DE", title: "Earthquake in northwestern China kills scores • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-14" },
      { id: "fmd7s-JEmDw", title: "الصين: زلزال في شمال غرب البلاد يسفر عن مقتل العشرات", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-14" },
      { id: "0V3mRzs3b-k", title: "China earthquake kills scores as rescuers race to find survivors in sub-zero temperatures", channel: "Guardian News", date: "2026-12-14" },
      { id: "y58EBKb8iuY", title: "Rescuers race to find survivors after 5.4 magnitude earthquake in China", channel: "Guardian News", date: "2026-12-14" },
      { id: "tBB8AZQFRBo", title: "New bill from Sen. Hawley would bar AI exports to China", channel: "CBS News", date: "2026-12-14" },
      { id: "8cOT4B0nzIw", title: "Are the U.S. and China heading for a space race?", channel: "PBS NewsHour", date: "2026-12-13" },
      { id: "n7a-eCckgz8", title: "Demonstrators rally across the US to honor Chinese American chef killed in subway attack", channel: "Guardian News", date: "2026-12-13" },
      { id: "5a0j1eMX-nY", title: "Muerte del chef chino Jacky Liang desata protestas en todo EE.UU.", channel: "euronews (en español)", date: "2026-12-13" },
      { id: "uhrUNgiZKWY", title: "États-Unis : la mort du chef chinois Liang à New York déclenche des marches nationales", channel: "euronews (en français)", date: "2026-12-13" },
      { id: "8h0mBXQVEO4", title: "What German carmakers are learning from China | The Dip Podcast", channel: "DW News", date: "2026-12-13" },
      { id: "AlFMAt4iATI", title: "Chinese carmakers are coming to Europe | The Dip Podcast", channel: "DW News", date: "2026-12-13" },
      { id: "QI9Bx6n0W7g", title: "Por qué el declive demográfico de China es la mayor oportunidad para India", channel: "DW Español", date: "2026-12-13" },
      { id: "C0GXS25qOK8", title: "Por qué el declive demográfico de China es la mayor oportunidad para India", channel: "DW Español", date: "2026-12-13" },
      { id: "4P72Dunx5sA", title: "Trump prepara el G20 en Miami con Xi Jinping como invitado destacado • FRANCE 24 Español", channel: "FRANCE 24 Español", date: "2026-12-13" },
      { id: "cPUVW0WlxYs", title: "Why Trump wants to sell China chips", channel: "PBS NewsHour", date: "2026-12-12" },
      { id: "Qmhs3QJawpI", title: "The issues China's Xi will face in the coming months", channel: "PBS NewsHour", date: "2026-12-12" },
      { id: "C3UibAxVH5U", title: "Inside China's Battery-Swapping Truck Boom", channel: "Bloomberg Television", date: "2026-12-12" },
      { id: "ESoXHUm4p0Q", title: "Is Trump pressuring or placating China?", channel: "PBS NewsHour", date: "2026-12-12" },
      { id: "t2pZ1KwpXAI", title: "Protesters seek justice for Chinese chef killed in subway attack", channel: "Reuters", date: "2026-12-11" },
      { id: "7v-RGKEnXjw", title: "From Brooklyn to Beijing: The death that gripped China | The Global Story", channel: "BBC News", date: "2026-12-11" },
      { id: "naulfXWsdYo", title: "Jean-Noël Barrot busca en Pekín reducir el déficit comercial de Francia y regular la IA", channel: "euronews (en español)", date: "2026-12-11" },
      { id: "kC_D0ny0tig", title: "Barrot presses China on EU trade deficit during Beijing visit", channel: "euronews", date: "2026-12-11" },
      { id: "_9f3SI54GkI", title: "Historias de espías y recompensas: así exhibe China su guerra de inteligencia", channel: "CNN en Español", date: "2026-12-11" },
      { id: "zjV2VE-HquM", title: "Can China remain a superpower without more babies? | Mapped Out", channel: "DW News", date: "2026-12-11" },
      { id: "e4GTY6_cp2M", title: "Barrot presses China on EU trade deficit during Beijing visit", channel: "euronews", date: "2026-12-11" },
      { id: "QpMnla9g8go", title: "الصين: صناعة السينما.. وجوه مسروقة في زمن الذكاء الاصطناعي", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-11" },
      { id: "XbLd6SyYPJc", title: "Jensen Huang reduce su salario a 1 dólar tras polémica por presuntos vínculos con espía china", channel: "FRANCE 24 Español", date: "2026-12-10" },
      { id: "V3fdv5oSaaQ", title: "Chinese executive worked with Megaspeed to divert Nvidia chips to China, federal indictment alleges", channel: "CBS News", date: "2026-12-09" },
      { id: "O9-63baZt4o", title: "Un robot soldat humanoïde présenté au salon aéronautique de Chine à Zhuhai •", channel: "FRANCE 24", date: "2026-12-09" },
      { id: "VuzYOjBjZqo", title: "“No podemos aceptarlo”: la rabia del primo del chef chino asesinado en el metro de NY", channel: "BBC News Mundo", date: "2026-12-09" },
      { id: "ZfQ0gt8zYpc", title: "3 Charged For Smuggling Nvidia Chips To China. What You Need To Know - December 9", channel: "ABC News", date: "2026-12-09" },
      { id: "dPZ7iE7_LzY", title: "A ‘community on edge’: Anger deepens over NYC killing of Chinese chef • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-09" },
      { id: "rDNscB31FDY", title: "Un PDG lié à Megaspeed inculpé pour détournement de puces Nvidia vers la Chine", channel: "euronews (en français)", date: "2026-12-09" },
      { id: "T142O8jgM6k", title: "Un PDG lié à Megaspeed inculpé pour détournement de puces Nvidia vers la Chine", channel: "euronews (en français)", date: "2026-12-09" },
      { id: "KRgm0tZGoUk", title: "EE.UU. acusa a un ejecutivo de Megaspeed de desviar a China servidores con chips de Nvidia", channel: "euronews (en español)", date: "2026-12-09" },
      { id: "J9bwzJPVU34", title: "DOJ Indictment Outlines Plot to Get Nvidia Chips Into China", channel: "CNN", date: "2026-12-09" },
      { id: "c4X09at2Hek", title: "Report: Megaspeed Executives Were in Touch With China’s Spy Agency", channel: "CNN", date: "2026-12-09" },
      { id: "K2utKOQErdA", title: "DOJ charges 3 men with conspiring to divert Nvidia chips to China for Megaspeed", channel: "CBS News", date: "2026-12-09" },
      { id: "EYg6Nh04Ops", title: "Chinese CEO charged with smuggling Nvidia chips", channel: "NBC News", date: "2026-12-09" },
      { id: "ResQB3o296Y", title: "As space weapons fuel a new arms race, Chinese test alarms U.S.", channel: "PBS NewsHour", date: "2026-12-09" },
      { id: "pNzPqWuKmvk", title: "DOJ says Chinese CEO helped Megaspeed smuggle Nvidia chips into China", channel: "PBS NewsHour", date: "2026-12-09" },
      { id: "puGmJjGPJOo", title: "China 'serious concern' at report CIA sharing AI intel with US firms • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-09" },
      { id: "Fu-hysxhID4", title: "Europe Tonight: EU unveils China trade shield as Russian oil sneaks past sanctions", channel: "euronews", date: "2026-12-09" },
      { id: "99VfAqhSpqc", title: "Moment of silence on House floor for Chinese immigrant chef killed in subway attack", channel: "The Guardian", date: "2026-12-09" },
      { id: "IBlvb0LPSsA", title: "Europe's consumer market gives it leverage over China.", channel: "euronews", date: "2026-12-09" },
      { id: "-TTHqXNT6lQ", title: "Watch #EuropeTonight Live: EU unveils China trade shield as Russian oil sneaks past sanctions.", channel: "euronews", date: "2026-12-09" },
      { id: "f75SVOBFRFE", title: "Chinese CEO Charged in Nvidia Chip Smuggling Scheme", channel: "NBC News", date: "2026-12-09" },
      { id: "JG-iP5IRAus", title: "Indictment reveals details of alleged scheme to funnel Nvidia’s chips to China", channel: "CNN", date: "2026-12-08" },
      { id: "ZRdkDst0iAI", title: "US indicts Chinese man for diverting Nvidia chips to China on behalf of Megaspeed • FRANCE 24", channel: "FRANCE 24 English", date: "2026-12-08" },
      { id: "WohsI3Hy1Hk", title: "DOJ charges Chinese electronics CEO in Nvidia chip diversion case", channel: "CBS News", date: "2026-12-08" },
      { id: "rvVLr8680uA", title: "Chinese exec smuggled Nvidia AI chips to China, DOJ alleges", channel: "CNN", date: "2026-12-08" },
      { id: "e8Zvzb0sjOk", title: "'Kill switch', diversification, connected cars: What's in the EU's new China trade package", channel: "euronews", date: "2026-12-08" },
      { id: "hhz19dW3AVg", title: "Justice Department accuses three people of conspiring to smuggle AI chips to China", channel: "NBC News", date: "2026-12-08" },
      { id: "VaBVovGHc7A", title: "Wedged between Russia and China, Mongolia pitches itself as an AI data hub", channel: "euronews", date: "2026-12-08" },
      { id: "mrg4dcQsJAI", title: "Meurtre d’un chef chinois à New York, Trump réclame une peine plus lourde pour le jeune suspect", channel: "FRANCE 24", date: "2026-12-08" },
      { id: "dug8TbVaxKk", title: "EPP suspends Vučić's SNS over ties with Russia and China", channel: "euronews", date: "2026-12-08" }
    ],
india: [
      { id: "QqfXXQ0LA2Y", title: "Fuerte nevada en Srinagar, Cachemira administrada por India, causa daños y trastorna los viajes", channel: "euronews (en español)", date: "2026-12-28" },
      { id: "Lduo-AkQin8", title: "Kashmir, la nevicata più intensa del decennio blocca viaggi e servizi", channel: "euronews (in Italiano)", date: "2026-12-28" },
      { id: "A2I0EfgUdHk", title: "Sheikh Hasina: A dramatic day at the India-Bangladesh border | BBC News India", channel: "BBC News India", date: "2026-12-28" },
      { id: "VnUbPwZiXW8", title: "Sheikh Hasina barred from entering Bangladesh", channel: "Reuters", date: "2026-12-28" },
      { id: "RHsRtJ5Wp5U", title: "Bangladesh's Hasina says she'll try to enter the country again", channel: "Reuters", date: "2026-12-28" },
      { id: "emu9XDvn57s", title: "'I will try again': Sheikh Hasina after being denied entry into Bangladesh | BBC News India", channel: "BBC News India", date: "2026-12-28" },
      { id: "qXuwCbwUEyE", title: "'Whatever my fate, I want to return': Sheikh Hasina | BBC News India", channel: "BBC News India", date: "2026-12-28" },
      { id: "L-18MYPyFxc", title: "First glimpse of Sheikh Hasina as she arrives at India-Bangladesh border | BBC News India", channel: "BBC News India", date: "2026-12-28" },
      { id: "6GWSvkOhwnU", title: "India promises security for Sheikh Hasina's return, Bangladesh vows arrest", channel: "Reuters", date: "2026-12-28" },
      { id: "_gUlQ7iKL-8", title: "Intensa nevada en la Cachemira india deja muertos, desaparecidos y zonas sin electricidad", channel: "FRANCE 24 Español", date: "2026-12-28" },
      { id: "7FUSJS1AhaE", title: "'There is a difference between art and circus': Javed Akhtar in 2006 | BBC News India", channel: "BBC News India", date: "2026-12-27" },
      { id: "rnp_3fKbPu4", title: "The billion-year-old landscape that looks like a giant maze | Jharkhand | BBC News India", channel: "BBC News India", date: "2026-12-27" },
      { id: "8aL0OZzMJ_E", title: "India: Young innovators take on microplastics | DW News", channel: "DW News", date: "2026-12-27" },
      { id: "StT4UoA2_LA", title: "Bangladesh unrest grows ahead of Sheikh Hasina's planned return | DW News", channel: "DW News", date: "2026-12-26" },
      { id: "OGPQTW_06t4", title: "Tensions flare in Bangladesh ahead of Sheikh Hasina’s planned return | DW News", channel: "DW News", date: "2026-12-26" },
      { id: "B-xo5H3-WE0", title: "Tensión en Bangladesh por el posible regreso de Sheikh Hasina • FRANCE 24 Español", channel: "FRANCE 24 Español", date: "2026-12-26" },
      { id: "Bg5xognDhBY", title: "بنغلادش: احتمال عودة الشيخة حسينة يثير التوتر وعائلات الضحايا تطالب بالعدالة", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-26" },
      { id: "V_PPTpEctRU", title: "Blast at Indian mine kills at least five | DW News", channel: "DW News", date: "2026-12-26" },
      { id: "npxDTX68YII", title: "Violences au Bangladesh avant l'hypothétique retour de Hasina • FRANCE 24", channel: "FRANCE 24", date: "2026-12-26" },
      { id: "IG1R9lsYsC8", title: "Ex PM Hasina to return to Bangladesh on Monday • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-26" },
      { id: "d13BIXHOBEc", title: "What do Bangladeshis think about Sheikh Hasina's proposed return? | BBC News India", channel: "BBC News India", date: "2026-12-26" },
      { id: "tSH0OgFHBPM", title: "Bangladesh guards patrol Indian border as ousted leader Hasina plans to end exile and return home", channel: "Associated Press", date: "2026-12-25" },
      { id: "bcmHTwq93lY", title: "How a Flash Jam turned strangers into a choir in Kolkata | BBC News India", channel: "BBC News India", date: "2026-12-25" },
      { id: "vlY0vz1fPfo", title: "بنغلاديش: الشيخة حسينة من رئاسة الحكومة إلى حكم بالإعدام غيابيًا", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-25" },
      { id: "fJRJ9QrwWPs", title: "Hasina's Awami League members eye return despite security fears", channel: "Reuters", date: "2026-12-25" },
      { id: "yUwYSjoF1lU", title: "Bangladesh: Sheikh Hasina planea volver del exilio pese a estar condenada a muerte • FRANCE 24", channel: "FRANCE 24 Español", date: "2026-12-25" },
      { id: "c8oarupR1Zs", title: "This Surat bakery opens just one month a year for Christmas | BBC News India", channel: "BBC News India", date: "2026-12-25" },
      { id: "oJXZlGyjmBI", title: "BBC goes inside a data centre | BBC News India", channel: "BBC News India", date: "2026-12-25" },
      { id: "JRHVSJvhJeg", title: "'Hollywood will have to come to me': Shah Rukh Khan in 1997 | BBC News India", channel: "BBC News India", date: "2026-12-25" },
      { id: "VlAwIHmgmsk", title: "India's Bank Reforms Hinge on Investor Confidence", channel: "Bloomberg Television", date: "2026-12-24" },
      { id: "7jezPwCJ3p8", title: "Fewer airlines, expensive flights: Why is air travel getting harder? | Explained | BBC News India", channel: "BBC News India", date: "2026-12-24" },
      { id: "R4wMC-e-dTU", title: "How the BBC got rare access to report on Punjab's drug crisis | BBC News India", channel: "BBC News India", date: "2026-12-23" },
      { id: "XjjXoraUE-I", title: "Sheikh Hasina wants to return to Bangladesh despite death penalty- why? | BBC News India", channel: "BBC News India", date: "2026-12-23" },
      { id: "RBcjiNVRqYw", title: "What is India’s dilemma with AI data centres? | BBC News India", channel: "BBC News India", date: "2026-12-22" },
      { id: "aAuXKedp9Q0", title: "How India is betting on its young workforce to gain global influence | DW News", channel: "DW News", date: "2026-12-22" },
      { id: "1e532cD5-_Q", title: "Singapore jails man who punched passenger for reclining seat on flight. #India #Singapore #BBCNews", channel: "BBC News", date: "2026-12-22" },
      { id: "Sn5NLntBBVk", title: "This Ladakh film is dreaming of winning the Oscar | BBC News India", channel: "BBC News India", date: "2026-12-22" },
      { id: "S94vBUj9zBY", title: "Drones carrying drugs leave India’s Punjab in grip of fear and addiction | BBC News", channel: "BBC News", date: "2026-12-21" },
      { id: "igiOoCr7acw", title: "Drugs and drones spark fear in India. #India #Punjab #Pakistan #SouthAsia #BBCNews", channel: "BBC News", date: "2026-12-21" },
      { id: "MYR8O8z8Q2Y", title: "Families of trapped Indian miners clash with police", channel: "Reuters", date: "2026-12-21" },
      { id: "VxNKJvZk7aA", title: "Families of missing miners clash with police in India | DW News", channel: "DW News", date: "2026-12-21" },
      { id: "rG3DTvefTgo", title: "Europe Tonight: EU seals landmark India trade deal as Zelenskyy offers to step down", channel: "euronews", date: "2026-12-21" },
      { id: "mBQ7gTrTQyQ", title: "Avalanche strikes India’s Sonamarg valley", channel: "NBC News", date: "2026-12-21" },
      { id: "eVS4hAynvqk", title: "How India became a chess superpower", channel: "CNN", date: "2026-12-20" },
      { id: "VQCkMKFAzdk", title: "Mine executives in custody over deadly India blast", channel: "Reuters", date: "2026-12-20" },
      { id: "pfH9dY-pD8Q", title: "From 9/11 to Asansol mines: The man behind the world's toughest rescues | BBC News India", channel: "BBC News India", date: "2026-12-20" },
      { id: "EIfjavTIrfk", title: "India mine blast toll rises above 40 | DW News", channel: "DW News", date: "2026-12-19" },
      { id: "INGt_93yIxc", title: "How India became a chess superpower | Meanwhile in Asia", channel: "CNN", date: "2026-12-19" },
      { id: "byFZWeySc-I", title: "Modi's India: Friends with everyone, allies with no one? | Berlin Briefing", channel: "DW News", date: "2026-12-19" },
      { id: "uzj5hxUVa3M", title: "How the US and China pushed Europe towards India | Berlin Briefing Podcast", channel: "DW News", date: "2026-12-18" },
      { id: "cEXHRlwsaRg", title: "LIVE: Rescuers race to reach Indian miners", channel: "Reuters", date: "2026-12-18" },
      { id: "ehavxGzut8E", title: "Families wait for news after a coal mine explosion kills at least 42 in India", channel: "Associated Press", date: "2026-12-18" },
      { id: "MdJ8xchYies", title: "The Week in Numbers: US-India trade bonanza, TikTok's EU trouble", channel: "Reuters", date: "2026-12-18" },
      { id: "-KIJB6y5MhE", title: "'I haven't put them in boxes': Karan Johar on raising his children | BBC News India", channel: "BBC News India", date: "2026-12-18" },
      { id: "iMGx3ORHzGA", title: "La Unión Europea e India sellan su acuerdo de libre comercio tras 19 años de negociación", channel: "DW Español", date: "2026-12-17" },
      { id: "6zeiNELOHGc", title: "Lento rescate de personas atrapadas en una mina en India tras una enorme explosión", channel: "FRANCE 24 Español", date: "2026-12-17" },
      { id: "lrJop1Zu0Os", title: "Why Modi and Merz have a Gen Z problem | DW News", channel: "DW News", date: "2026-12-17" },
      { id: "w8TtuLc-DEk", title: "Why is Modi finally embracing free trade? | DW News", channel: "DW News", date: "2026-12-17" },
      { id: "JWzy13PunN4", title: "EU will struggle to compete on cars, India’s Trade Minister says", channel: "euronews", date: "2026-12-17" },
      { id: "zDL1dIKZj-Y", title: "L'UE et l'Inde signent un accord commercial majeur", channel: "euronews (en français)", date: "2026-12-17" },
      { id: "9mJsXYdC30Y", title: "LIVE: Rescue operations continue at a coal mine in India", channel: "Reuters", date: "2026-12-17" },
      { id: "YkFZRhsdInw", title: "Kolkata's Chinese breakfast | BBC News India", channel: "BBC News India", date: "2026-12-17" },
      { id: "LFpzFGi5r6g", title: "Modi a Bruxelles per firmare lo storico accordo di libero scambio UE-India", channel: "euronews (in Italiano)", date: "2026-12-16" },
      { id: "FZqsk1N5i54", title: "Ex-ministro indiano dos Negócios Estrangeiros vê acordo comercial UE-Índia como “vantagem mútua”", channel: "Euronews em Português", date: "2026-12-16" },
      { id: "2BeHZRNxm1g", title: "Death toll in India coal mine blast rises to 18 as hopes of survivors fade • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-16" },
      { id: "0m8BXKUZxRU", title: "India opens to free trade with the West in policy pivot", channel: "Reuters", date: "2026-12-16" },
      { id: "qLm2OODnjBc", title: "India's Modi set to sign massive EU trade deal • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-16" },
      { id: "JbNodjm_Bkw", title: "Former Indian FM: EU-India trade deal a ‘win-win’ for both sides", channel: "euronews", date: "2026-12-16" },
      { id: "YX_Q00TGEM8", title: "Inde : Narendra Modi signe un traité de libre-échange majeur avec l'Union Européenne", channel: "FRANCE 24", date: "2026-12-16" },
      { id: "qPtUtkMSd00", title: "Accord commercial UE-Inde, la 'mère de tous les deals', pour 2 milliards de personnes", channel: "euronews (en français)", date: "2026-12-16" },
      { id: "ep0dXUXt078", title: "Modi a Bruxelles per firmare l'accordo commerciale India-Ue", channel: "euronews (in Italiano)", date: "2026-12-16" },
      { id: "pyMLwDaL3yU", title: "Indiens Premier Modi in Brüssel: EU und Indien besiegeln „Mutter aller Handelsdeals“", channel: "euronews (deutsch)", date: "2026-12-16" },
      { id: "bMlmE0-K1Rg", title: "Modi está en Bruselas para firmar la \"madre de todos los acuerdos comerciales\" entre la UE e India", channel: "euronews (en español)", date: "2026-12-16" },
      { id: "bLyWFmK8yQc", title: "Bernd Lange: EU-India trade deal a 'strategic victory for Europe'", channel: "euronews", date: "2026-12-16" },
      { id: "lxutpOBd2tk", title: "India and EU trade deal: What is at stake", channel: "euronews", date: "2026-12-16" },
      { id: "cA1A-2RAX64", title: "EU and India to sign biggest trade ever struck by either side.", channel: "euronews", date: "2026-12-16" },
      { id: "_tZVQdw1k3I", title: "Who is really behind the massive EU-India trade deal? | DW News", channel: "DW News", date: "2026-12-16" },
      { id: "_I1Hdf83Ryo", title: "EU and India seal historic trade deal covering nearly 2 billion people | DW News", channel: "DW News", date: "2026-12-16" },
      { id: "F4Zy26bpgk8", title: "Watch #EuropeTonight Live: EU seals landmark India trade deal as Zelenskyy offers to step down", channel: "euronews", date: "2026-12-16" },
      { id: "Ud5onfY9lkM", title: "LIVE: India's Modi in Brussels to sign 'mother of all trade deals'| Europe Today S2 E23", channel: "euronews", date: "2026-12-16" },
      { id: "3tgf4OzvIxs", title: "India and the EU sign the 'mother of all deals' after 20 years of talks", channel: "Associated Press", date: "2026-12-16" },
      { id: "liCeYyD0QoM", title: "LIVE: Modi attends the EU-India summit in Brussels", channel: "Associated Press", date: "2026-12-16" },
      { id: "Up6wAUWiHto", title: "\"It's tough being a bride during GTA VI launch\" | Meet India's biggest GTA fans | Behind the craze", channel: "BBC News India", date: "2026-12-16" },
      { id: "fq77nx-1N80", title: "'One last cup of coffee': Karan Johar on ending his chat show | BBC News India", channel: "BBC News India", date: "2026-12-16" },
      { id: "RO9pGlgn0LU", title: "The sweet message behind kolkata's 'sandesh' | BBC News India", channel: "BBC News India", date: "2026-12-16" },
      { id: "WSRYE9OjlDs", title: "US, India sign trade deal Trump says is worth $500 billion", channel: "Reuters", date: "2026-12-15" },
      { id: "V-zd74sqjEk", title: "Toxic gases complicate rescue efforts after India mine blast", channel: "Reuters", date: "2026-12-15" },
      { id: "vds0LWBbJsk", title: "The operation to save Indian coal miners trapped after an explosion | BBC News", channel: "BBC News", date: "2026-12-15" },
      { id: "bd7wRxnOHWA", title: "Toxic gases complicate rescue efforts after India mine blast", channel: "Reuters", date: "2026-12-15" },
      { id: "VOf4r7EBHRw", title: "Race to find survivors as dozens still trapped in India coal mine. #BBCNews", channel: "BBC News", date: "2026-12-15" },
      { id: "00ZGva6FOkY", title: "US and India strike enormous trade deal | DW News", channel: "DW News", date: "2026-12-15" },
      { id: "CVAOUkHVPgo", title: "Man rescued after being dragged by train in India", channel: "NBC News", date: "2026-12-15" },
      { id: "FR7SuYwG1N0", title: "50 workers trapped in Indian coal mine", channel: "Reuters", date: "2026-12-15" },
      { id: "UuqivmE2fuk", title: "LIVE: People gather near site of trapped miners in India", channel: "Reuters", date: "2026-12-15" },
      { id: "PLXGHP096fs", title: "More than 50 workers remain trapped after Bengal mine collapse | BBC News India", channel: "BBC News India", date: "2026-12-15" },
      { id: "TegaM1Y5LSo", title: "The story of the potato in Kolkata biryani | BBC News India", channel: "BBC News India", date: "2026-12-15" },
      { id: "qYjfH2AVXqM", title: "WATCH: U.S. and India sign trade deal at G20 summit", channel: "PBS NewsHour", date: "2026-12-14" },
      { id: "kSk58dKAZDw", title: "WATCH: Trump gathers with Xi, Modi and other world leaders for G20 group photo", channel: "PBS NewsHour", date: "2026-12-14" },
      { id: "_C6N-Nq-1CI", title: "Deadly mine collapse traps workers in eastern India | DW News", channel: "DW News", date: "2026-12-14" },
      { id: "Iy49bI_8vNI", title: "India's IndiGo cancels 230 flights due to Microsoft outage", channel: "Reuters", date: "2026-12-14" },
      { id: "j07tbyKMrbQ", title: "India coal mine explosion: Toxic gas hampers rescue of 50 workers | DW News", channel: "DW News", date: "2026-12-14" },
      { id: "YzZofXzFif4", title: "India claims historic victory after 35 years of Kashmir insurgency | DW News", channel: "DW News", date: "2026-12-14" },
      { id: "wrB0Xy1eMC0", title: "'Actors are not candid anymore': Karan Johar on ending 'Koffee With Karan' | BBC News India", channel: "BBC News India", date: "2026-12-14" },
      { id: "_UEC8eL8WFI", title: "Passengers frustrated after IndiGo flight cancellations | BBC News India", channel: "BBC News India", date: "2026-12-14" },
      { id: "Bv0ttMTbdu4", title: "Rescuers capture an elusive tiger after frustrating 8-day search in southern India", channel: "euronews", date: "2026-12-13" },
      { id: "Rwrsq0YPizg", title: "Rescuers capture an elusive tiger after frustrating 8-day search in southern India", channel: "euronews", date: "2026-12-13" },
      { id: "ELU1p6Ch5wg", title: "Inde : un tigre retrouvé après plus d'une semaine de cavale", channel: "euronews (en français)", date: "2026-12-13" },
      { id: "15DzLHCRowA", title: "Inde : un tigre retrouvé après plus d'une semaine de cavale", channel: "euronews (en français)", date: "2026-12-13" },
      { id: "-hsbuo3Wipk", title: "Escaped tiger recaptured after eight-day search in India | DW News", channel: "DW News", date: "2026-12-13" },
      { id: "yYfwY4LOjbw", title: "Escaped tiger in India captured after large-scale search", channel: "Guardian News", date: "2026-12-13" },
      { id: "mJp2rV3I2Sk", title: "Le Canada et l'Inde scellent leur réconciliation avec un accord de libre-échange • FRANCE 24", channel: "FRANCE 24", date: "2026-12-13" },
      { id: "QI9Bx6n0W7g", title: "Por qué el declive demográfico de China es la mayor oportunidad para India", channel: "DW Español", date: "2026-12-13" },
      { id: "EHH50EMxj48", title: "Capturan al tigre que tuvo ocho días en vilo a la India", channel: "DW Español", date: "2026-12-13" },
      { id: "C0GXS25qOK8", title: "Por qué el declive demográfico de China es la mayor oportunidad para India", channel: "DW Español", date: "2026-12-13" },
      { id: "XbCIy8ljQf4", title: "India's Gen Z girls are going the extra mile for education | DW News", channel: "DW News", date: "2026-12-12" },
      { id: "tlp5iyyhjQY", title: "Narendra Modi to meet Carney on Saturday", channel: "FRANCE 24 English", date: "2026-12-12" },
      { id: "VO69NcJFvrk", title: "What happens if India and Bangladesh can't agree on water sharing? | DW News", channel: "DW News", date: "2026-12-12" },
      { id: "PbojP2b92wU", title: "LIVE: Sikhs in Canada protest ahead of Modi's arrival", channel: "Reuters", date: "2026-12-11" },
      { id: "OquQTaaP-4A", title: "Massive hunt underway for killer tiger in India", channel: "ABC News", date: "2026-12-11" },
      { id: "-14PK93xWMM", title: "India brings in elephant to hunt for escaped tiger", channel: "Reuters", date: "2026-12-11" },
      { id: "JHgN7umfoR0", title: "India brings in elephant to hunt for escaped tiger", channel: "Reuters", date: "2026-12-11" },
      { id: "hMdu3tKXMpk", title: "Escaped tiger evades recapture by drones, elephants and troops in India", channel: "Guardian News", date: "2026-12-11" },
      { id: "U8H08zxO7-s", title: "Wildlife officials dart an escaped tiger in India but it evades capture again", channel: "Associated Press", date: "2026-12-11" },
      { id: "uGS0XNn0Ioo", title: "World's largest-selling whisky caught in India-UK trade spat", channel: "Reuters", date: "2026-12-11" },
      { id: "zbIREsR0xOs", title: "India races to curb Nipah virus outbreak • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-09" },
      { id: "c04f91x8bxk", title: "Buscan a un tigre fugado de un zoo en la India #shorts", channel: "EL PAÍS", date: "2026-12-09" },
      { id: "lkwZ4bXn3DA", title: "A tiger on the run and elephants on its trail in India • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-09" },
      { id: "gITHaKIWRjU", title: "Google's $15 billion data center puts an Indian coastal city on edge | DW News", channel: "DW News", date: "2026-12-08" },
      { id: "Lry-Eelxff4", title: "India's aging population creates a senior-care market few can afford", channel: "Reuters", date: "2026-12-08" },
      { id: "bGFjFxU_YPg", title: "Will India and Bangladesh renew the Ganges Water Treaty? | DW News", channel: "DW News", date: "2026-12-07" },
      { id: "JtuI4tom9vM", title: "Man-eating tiger escapes Indian zoo, sparking major hunt | BBC News", channel: "BBC News", date: "2026-12-06" },
      { id: "How7W1ldduY", title: "China is shrinking. Why isn’t India winning yet? | Mapped Out", channel: "DW News", date: "2026-12-05" },
      { id: "iOWni-T37VE", title: "Why India and Pakistan's latest battle is over Netflix | DW News", channel: "DW News", date: "2026-12-04" },
      { id: "UAc7iKjdY9o", title: "Vins de Bordeaux : l'Inde, un marché à conquérir grâce à la baisse des taxes ? • FRANCE 24", channel: "FRANCE 24", date: "2026-12-02" },
      { id: "HJuDFRAvv0Q", title: "The world is betting on India | DW News", channel: "DW News", date: "2026-11-29" },
      { id: "m7k_6bzysN0", title: "Why India is making trade deals with everyone | DW News", channel: "DW News", date: "2026-11-29" },
      { id: "2Ytky3ey8lI", title: "Why is India so afraid of Pakistan's new Netflix series? • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-11-27" },
      { id: "t4DAGHlbn2Y", title: "Sur Netflix Inde, une série pakistanaise interdit par le gouvernement Modi • FRANCE 24", channel: "FRANCE 24", date: "2026-11-27" },
      { id: "cuV0wxDkVcU", title: "Amid Tensions in India, Sikhs and Hindus are building mosques for Muslims | DW News", channel: "DW News", date: "2026-11-26" },
      { id: "CFlD7aNekKU", title: "China, EU and India among trading partners targeted by the new US tariffs | DW News", channel: "DW News", date: "2026-11-25" },
      { id: "zuXXYar0SBc", title: "Nepal's pivot to India | DW News", channel: "DW News", date: "2026-11-23" },
      { id: "BGxVljhvdM0", title: "Protesters storm Meta office building in India", channel: "CNN", date: "2026-11-22" },
      { id: "1MQ0WnDAKls", title: "Indian man jailed for over 19 years for failed plot to kill Sikh leader | DW News", channel: "DW News", date: "2026-11-21" }
    ],
morocco: [
      { id: "ig0X4e1KmcI", title: "الأندلس تلغي برنامج تعليم العربية.. هل تتجه العلاقات بين المغرب وإسبانيا نحو أزمة جديدة؟", channel: "DW عربية", date: "2026-12-27" },
      { id: "PGJ-q_xfyoE", title: "بعد اتهام باريس.. هل يغيّر المغرب تحالفاته الصناعية؟ | نيوز زووم", channel: "DW عربية", date: "2026-12-26" },
      { id: "awcXXUTm3iQ", title: "The last chapter of colonialism? | DW News", channel: "DW News", date: "2026-12-26" },
      { id: "8BKpVvx78eE", title: "El jardín de Marrakech cobra vida con el arte", channel: "euronews (en español)", date: "2026-12-23" },
      { id: "drOf8n4uS_o", title: "إسرائيل تسمي أول سفير لها في المغرب بعد خطوة مماثلة قامت بها المملكة", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-21" },
      { id: "jFDw8tWMbEs", title: "Israël accueille la première ambassadrice du Maroc, une nouvelle étape dans leurs relations", channel: "FRANCE 24", date: "2026-12-15" },
      { id: "G-ul2I9jL8Y", title: "خطوة تاريخية في العلاقات الثنائية... المغرب يعيّن أول سفيرة له لدى إسرائيل", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-15" },
      { id: "GRce6effwyc", title: "المغرب: تعيين ملكي لسفيرة في إسرائيل لأول مرة؟", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-14" },
      { id: "fgUVG4qWkRQ", title: "المغرب: بعد اعتداء جديد، الحكومة تقترب من الإعلان عن إطار قانوني لسائقي التطبيقات", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-11" },
      { id: "GTsLlOwBZF0", title: "UNESCO adds zellige mosaic art to heritage list, reigniting Algerian-Moroccan tensions • FRANCE 24", channel: "FRANCE 24 English", date: "2026-12-05" },
      { id: "weblUknbiE8", title: "Líder ultraderechista afirma que España no organizará un Mundial con Marruecos con Ceuta invadida", channel: "DW Español", date: "2026-12-04" },
      { id: "_FfPu0_VeJI", title: "Anger in Morocco as UNESCO adds Algeria's zellige to heritage list • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-04" },
      { id: "H2WY6HBVaDg", title: "Maroc : retour sur le succès du jardin Majorelle à Marrakech • FRANCE 24", channel: "FRANCE 24", date: "2026-11-27" },
      { id: "aBBdB-JI8vY", title: "AFCON: Ten months on, court to rule on 2025 winner • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-11-24" },
      { id: "tojr5Y_SGW4", title: "Senegal reinstated as AFCON champions as Morocco vows to fight on", channel: "euronews", date: "2026-11-24" },
      { id: "Um8Wvmb-KLs", title: "Senegal regain AFCON title on appeal at Morocco's expense • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-11-24" },
      { id: "cLx1A9TPNb4", title: "CAN-2025 : devant le TAS, le Sénégal récupère son titre aux dépens du Maroc • FRANCE 24", channel: "FRANCE 24", date: "2026-11-24" },
      { id: "onIiprD3Zt0", title: "CAN 2025 : le TAS va trancher entre le Sénégal et le Maroc • FRANCE 24", channel: "FRANCE 24", date: "2026-11-24" },
      { id: "hYeCvxESM1k", title: "Así es el insólito parque de esculturas marroquí", channel: "euronews (en español)", date: "2026-11-23" },
      { id: "YxPLEdnbLDU", title: "Au Maroc, un artiste français transforme ses souvenirs en sculptures géantes", channel: "euronews (en français)", date: "2026-11-22" }
    ],
cuba: [
      { id: "-nPs1PcWswo", title: "All MIA flights to Cuba have been cancelled amid U.S. airstrikes in the island", channel: "CBS Miami", date: "2026-12-28" },
      { id: "S8H8tSxwryg", title: "Cuba y Venezuela: décadas de cooperación política y económica • FRANCE 24 Español", channel: "FRANCE 24 Español", date: "2026-12-28" },
      { id: "03VQQ7ACYx0", title: "Trump says Cuba poses a 'threat' to the US, but didn’t provide evidence", channel: "Associated Press", date: "2026-12-28" },
      { id: "Ol0O7YcgHWk", title: "USA / Cuba : le retour d'un bras de fer historique • FRANCE 24", channel: "FRANCE 24", date: "2026-12-28" },
      { id: "WsVz4-U9S84", title: "LIVE: People in Mexico City protest US attacks on Cuba", channel: "Reuters", date: "2026-12-28" },
      { id: "GR_1oi3kQF8", title: "Why some Cuban Americans are celebrating the US strike on Cuba", channel: "CNN", date: "2026-12-28" },
      { id: "0helgQ6-OGg", title: "Las protestas en el mundo a favor de Cuba tras el ataque de EE.UU. #shorts", channel: "BBC News Mundo", date: "2026-12-28" },
      { id: "w476Uqb3WCs", title: "Cubanos relatan el ataque estadounidense contra la isla • FRANCE 24 Español", channel: "FRANCE 24 Español", date: "2026-12-28" },
      { id: "bvsdqOxGt08", title: "Así fue como Trump anunció el \"ataque de precisión\" contra Cuba • FRANCE 24 Español", channel: "FRANCE 24 Español", date: "2026-12-28" },
      { id: "tS6Q3mMNkaY", title: "U.S. strikes on Cuba provide ‘perfect opportunity’ for Cubans to ‘rise up,’ says House Republican", channel: "NBC News", date: "2026-12-28" },
      { id: "uZeTw1BTrgc", title: "Overnight military strike in Cuba led from South Florida, sources say", channel: "CBS Miami", date: "2026-12-28" },
      { id: "9LmDrZriFU8", title: "Rep. Rob Menendez says strikes on Cuba without involving Congress are unconstitutional", channel: "CBS News", date: "2026-12-28" },
      { id: "l9MAxZiAum4", title: "USA / Cuba : le retour d'un bras de fer historique • FRANCE 24", channel: "FRANCE 24", date: "2026-12-28" },
      { id: "HPz8K27EIOc", title: "Congressional backlash to strikes on Cuba", channel: "ABC News", date: "2026-12-28" },
      { id: "Ib9mb76A5vU", title: "What led up to the U.S. strike on Cuba?", channel: "CBS Miami", date: "2026-12-28" },
      { id: "vlyulxC9sk8", title: "South Florida officials have mixed reactions on U.S. military strikes on Cuba", channel: "CBS Miami", date: "2026-12-28" },
      { id: "Lo281xR7bBY", title: "Cuban govt takes defiant tone, says leaders will ‘fight and die here'", channel: "CNN", date: "2026-12-28" },
      { id: "GodIcvIkivg", title: "Trump’s strikes on Cuba are ‘literally unconstitutional,’ says House Democrat", channel: "NBC News", date: "2026-12-28" },
      { id: "o9t75Ibrv-Q", title: "Pareja cubana se vuelve viral con su celebración en Miami del ataque de EE.UU. en Cuba", channel: "CNN en Español", date: "2026-12-28" },
      { id: "c4VY-8YImEM", title: "Ataque de EE.UU. a Cuba: Díaz-Canel avisa que responderá \"con fuerza\"", channel: "euronews (en español)", date: "2026-12-28" },
      { id: "4lDzP8X2QNQ", title: "Ataque de EE.UU. a Cuba: Díaz-Canel avisa que responderá \"con fuerza\"", channel: "euronews (en español)", date: "2026-12-28" },
      { id: "rhxwdk_EdWo", title: "EN VIVO | ATAQUE A CUBA | PROTESTA en la EMBAJADA de ESTADOS UNIDOS en LA HABANA", channel: "EL PAÍS", date: "2026-12-28" },
      { id: "Jbhlt3DD8GI", title: "Hundreds of people in Miami celebrate after US strikes on Cuba", channel: "Associated Press", date: "2026-12-28" },
      { id: "G2aLp1V2xDY", title: "Why did the US strike a naval shipyard in Cuba?", channel: "Associated Press", date: "2026-12-28" },
      { id: "PTALn4BfA8U", title: "Cuba, attacco degli Stati Uniti: colpita una base militare, un ferito", channel: "euronews (in Italiano)", date: "2026-12-28" },
      { id: "BPJ8tP2KCkg", title: "Has the US broken international law by bombing Cuba? #BBCNews", channel: "BBC News", date: "2026-12-28" },
      { id: "ACXXxFHKvCg", title: "هل تشكّل كوبا تهديدا فعليا لقوة عظمى بحجم الولايات المتحدة؟", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-28" },
      { id: "Ps_j41Npucc", title: "Cuba, attacco degli Stati Uniti: colpita una base militare, un ferito", channel: "euronews (in Italiano)", date: "2026-12-28" },
      { id: "c_rHBza2a1c", title: "Protests around the world after U.S. strikes Cuba", channel: "NBC News", date: "2026-12-28" },
      { id: "MYf5EWD2tlw", title: "US strikes military facility and naval shipyard in port of Havana & other top stories | Dec. 28", channel: "ABC News", date: "2026-12-28" },
      { id: "8aTbvQVLBwc", title: "DÍAZ-CANEL marcha en la Habana tras el ataque | EL PAÍS", channel: "EL PAÍS", date: "2026-12-28" },
      { id: "O3kN-qfX8KY", title: "Rooftop security camera captures U.S. strikes on Cuba", channel: "NBC News", date: "2026-12-28" },
      { id: "FK3VfJGqXhQ", title: "Could there be further military action against Cuba?", channel: "Reuters", date: "2026-12-28" },
      { id: "PF5ANfUAjqE", title: "Sheriff in Florida Keys urges citizens to be calm after US strikes on Cuba", channel: "ABC News", date: "2026-12-28" },
      { id: "dBXjy9JMIR4", title: "EE UU ataca CUBA con un \"bombardeo de precisión\": ¿Qué hay detrás de este movimiento? | EL PAÍS", channel: "EL PAÍS", date: "2026-12-28" },
      { id: "FhISVqNZa9I", title: "\"Estrategia de la anaconda\": Así presiona EE.UU. a Cuba sin invadir", channel: "euronews (en español)", date: "2026-12-28" },
      { id: "5aYdNsGd1Xw", title: "US strikes on Cuba: Reaction from Washington | DW News", channel: "DW News", date: "2026-12-28" },
      { id: "CSyWC4U6JBo", title: "El ataque a Cuba desata condenas de la comunidad internacional", channel: "euronews (en español)", date: "2026-12-28" },
      { id: "aHhr-VoQhws", title: "Viral Cuban couple seen celebrating in Miami after US strikes on Cuba", channel: "CNN", date: "2026-12-28" },
      { id: "D37oBjIZxGw", title: "Cuban president vows to defend country’s independence", channel: "NBC News", date: "2026-12-28" },
      { id: "iSC5OL58u54", title: "LIVE: Cubans demonstrate against US military strike in Havana", channel: "Reuters", date: "2026-12-28" },
      { id: "TE6tE38Vnow", title: "\"Estrategia de la anaconda\": Así presiona EE.UU. a Cuba sin invadir", channel: "euronews (en español)", date: "2026-12-28" },
      { id: "fEdrsIXzml0", title: "Cuba's president says the country is not a threat to the US", channel: "Associated Press", date: "2026-12-28" },
      { id: "0QLSNZlkr98", title: "Díaz-Canel acusa a EE. UU. de buscar “exterminar al pueblo cubano”", channel: "CNN en Español", date: "2026-12-28" },
      { id: "QPggUs5mQng", title: "Disidente cubano exiliado Luis Manuel Otero Alcántara reacciona al ataque de EE.UU.", channel: "CNN en Español", date: "2026-12-28" },
      { id: "Zx5LJ0Wh5G4", title: "Congress looking for answers after U.S. strikes against Cuba", channel: "CBS News", date: "2026-12-28" },
      { id: "YDQV8IzujWQ", title: "El ataque a Cuba desata condenas de la comunidad internacional", channel: "euronews (en español)", date: "2026-12-28" },
      { id: "L69rO0p4QO0", title: "Gobierno cubano anuncia lucha hasta la muerte en caso de guerra", channel: "DW Español", date: "2026-12-28" },
      { id: "7lwajeM9U1U", title: "Bipartisan backlash over Cuba strikes", channel: "ABC News", date: "2026-12-28" },
      { id: "xwIVl2dFKt4", title: "EE.UU. bombardea una instalación militar cubana", channel: "euronews (en español)", date: "2026-12-28" },
      { id: "ih3GqMLUYps", title: "Protestas en AMÉRICA LATINA tras el ATAQUE DE ESTADOS UNIDOS a CUBA | EL PAÍS", channel: "EL PAÍS", date: "2026-12-28" },
      { id: "c2vppIw92L8", title: "Florida Keys sheriff urges calm after US strikes on Cuba", channel: "CNN", date: "2026-12-28" },
      { id: "R-d_r3hVXBk", title: "L'attacco di Trump a Cuba scatena condanne degli USA da parte di Europa, Italia e resto del mondo", channel: "euronews (in Italiano)", date: "2026-12-28" },
      { id: "V6z-givaNDQ", title: "Las reacciones de representantes políticos españoles al ataque de EE UU a CUBA | EL PAÍS", channel: "EL PAÍS", date: "2026-12-28" },
      { id: "rFtTwauXCpM", title: "ATAQUE A CUBA | Díaz-Canel responde a DONALD TRUMP | EL PAÍS", channel: "EL PAÍS", date: "2026-12-28" },
      { id: "ZCtem4c8KQU", title: "Cuba's ambassador to the U.N. says 'Cuba is ready to defend our sovereignty'", channel: "ABC News", date: "2026-12-28" },
      { id: "_xCAd319MmA", title: "Mexico rejects and opposes the US strikes on Cuba, Sheinbaum says", channel: "Associated Press", date: "2026-12-28" },
      { id: "NVZ_EPpsQvA", title: "L'attacco di Trump a Cuba scatena condanne degli USA da parte di Europa, Italia e resto del mondo", channel: "euronews (in Italiano)", date: "2026-12-28" },
      { id: "TGIj7t70KRQ", title: "Cuba's ambassador to the U.N. calls U.S. strikes a 'violation of international law'", channel: "ABC News", date: "2026-12-28" },
      { id: "g9E5ZUZMUA4", title: "LIVE: Groups in Berlin protest US attacks on Cuba", channel: "Reuters", date: "2026-12-28" },
      { id: "lK9dKNGasgE", title: "US Targets Cuban Drone and Missile Sites", channel: "Bloomberg Television", date: "2026-12-28" },
      { id: "jQdxvgYVw6s", title: "Governo português \"segue com séria preocupação\" situação em Cuba e apela \"à máxima contenção\"", channel: "Euronews em Português", date: "2026-12-28" },
      { id: "11qhT2dgppk", title: "Wall Street reacts to U.S. airstrikes on Cuba", channel: "CBS News", date: "2026-12-28" },
      { id: "hCji8BJC1vs", title: "Duda y esperanza para cubanos en Alemania", channel: "DW Español", date: "2026-12-28" },
      { id: "ac3RlhmqDVQ", title: "Cuban-born congressman says US strikes were a ‘success’", channel: "CNN", date: "2026-12-28" },
      { id: "DCjNTYnYPvE", title: "Cuba’s UN ambassador condemns military strikes by US", channel: "ABC News", date: "2026-12-28" },
      { id: "LZBBebcIHbU", title: "Estados Unidos ataca a Cuba: imágenes del bombardeo, reacciones en Miami, respuesta de Cuba", channel: "CNN en Español", date: "2026-12-28" },
      { id: "Qqqt_abhKIY", title: "Por qué EE.UU atacó a Cuba y otras preguntas sobre la operación militar contra la isla | BBC Mundo", channel: "BBC News Mundo", date: "2026-12-28" },
      { id: "DhDYlk2wO4c", title: "International condemnation of US strikes on Cuba grows as EU urges 'rapid de-escalation'", channel: "euronews", date: "2026-12-28" },
      { id: "4oUOlHp2iZc", title: "Crowds in Little Havana shout for 'end of Castro' after U.S. strike in Cuba", channel: "NBC News", date: "2026-12-28" },
      { id: "U-2ddbrrYKQ", title: "Cuba: \"algún día va a pasar algo... hasta que pasó\"", channel: "BBC News Mundo", date: "2026-12-28" },
      { id: "_MT6_fKma4M", title: "Why Cubans could find it hard to get information after US strike in Havana. #BBCNews", channel: "BBC News", date: "2026-12-28" },
      { id: "NGBjsjjBbNw", title: "Trump says Cuba's drones are a threat. Retired colonel says they're 'primitive'", channel: "CNN", date: "2026-12-28" },
      { id: "zM16_DadxzE", title: "Trump says the US won't be 'finished' with Cuba if talks don't go well", channel: "Reuters", date: "2026-12-28" },
      { id: "8pxgMf_eksU", title: "Trump 'Not Afraid to Lead' on Cuba, Says Haley Stevens", channel: "Bloomberg Television", date: "2026-12-28" },
      { id: "A7Br6ofwQcQ", title: "International condemnation of US strikes on Cuba grows as EU urges 'rapid de-escalation'", channel: "euronews", date: "2026-12-28" },
      { id: "cd_WUwsVi8Y", title: "Cubans in Miami react to U.S. strikes against Cuba", channel: "NBC News", date: "2026-12-28" },
      { id: "ee-_Xz4i0tA", title: "Rubio says Cuba has ‘opportunity for a better future’ after U.S. strikes", channel: "NBC News", date: "2026-12-28" },
      { id: "yQ1RvMMHHlk", title: "How military action against Cuba escalated under Trump", channel: "NBC News", date: "2026-12-28" },
      { id: "53JV3XCyBHM", title: "‘This is what our grandparents have prayed for’: Family members react to US strikes in Cuba", channel: "CNN", date: "2026-12-28" },
      { id: "WEpkvNh3DGk", title: "LIVE: People in Paris protest US attacks on Cuba", channel: "Reuters", date: "2026-12-28" },
      { id: "LyiE2IacU6s", title: "LIVE: People in Rome protest US attacks on Cuba", channel: "Reuters", date: "2026-12-28" },
      { id: "RZ5LOGMEyDY", title: "De nombreux manifestants à Rome et à Berlin contre les frappes américaines sur Cuba", channel: "euronews (en français)", date: "2026-12-28" },
      { id: "NCLUAID_ZuI", title: "Rom und Berlin: Demonstranten protestieren gegen US-Angriffe auf Kuba", channel: "euronews (deutsch)", date: "2026-12-28" },
      { id: "_hlFy-3FbPc", title: "Proteste a Roma e Berlino contro gli attacchi aerei USA su Cuba", channel: "euronews (in Italiano)", date: "2026-12-28" },
      { id: "HVGcdTM4Olg", title: "Itália e Alemanha: protestos em Roma e Berlim contra ataques aéreos dos EUA a Cuba", channel: "Euronews em Português", date: "2026-12-28" },
      { id: "9R23GZjadxI", title: "Protestas en Roma y Berlín contra los bombardeos de EE.UU. sobre Cuba", channel: "euronews (en español)", date: "2026-12-28" },
      { id: "biNPNY0ApGY", title: "Qué se sabe de los drones y misiles que Trump atribuye a Cuba y considera una amenaza para EE. UU.", channel: "DW Español", date: "2026-12-28" },
      { id: "yc30zOffOvY", title: "Rubio says Cuba has ‘opportunity for a better future’ after U.S. strikes", channel: "NBC News", date: "2026-12-28" },
      { id: "7Z2WBlzDjjo", title: "“No hemos terminado”: Trump advierte de posibles nuevos ataques contra Cuba", channel: "BBC News Mundo", date: "2026-12-28" },
      { id: "Mz3Wxc6_VRw", title: "Blasts heard in Havana as US strikes Cuba. #Cuba #Havana #BBCNews", channel: "BBC News", date: "2026-12-28" },
      { id: "thjC-1KbNtM", title: "Why did Trump order US strikes on Cuba?", channel: "CNN", date: "2026-12-28" },
      { id: "FpDSvBf6Jlk", title: "Timeline: A history of US-Cuba tensions from 1959 to Trump’s blockade", channel: "Associated Press", date: "2026-12-28" },
      { id: "bP8S2pnRFmQ", title: "Florida AG on US strikes in Cuba: 'Ready to support the federal government'", channel: "ABC News", date: "2026-12-28" },
      { id: "UtQ8VI2i-zk", title: "What to know about the U.S. strikes against Cuba and what comes next", channel: "CBS News", date: "2026-12-28" },
      { id: "yoRYAeOcb0w", title: "Global backlash over U.S. strikes on Cuba", channel: "ABC News", date: "2026-12-28" },
      { id: "HcxaD77zdC4", title: "Cuban drones posed a 'direct threat' to US: Trump", channel: "ABC News", date: "2026-12-28" },
      { id: "PXHCRetEvoY", title: "Cuba's leaders ready to fight and die for country, foreign minister says", channel: "Reuters", date: "2026-12-28" },
      { id: "8URehB-vBss", title: "Cuban Americans in Miami celebrate US strikes on Caribbean island", channel: "Guardian News", date: "2026-12-28" },
      { id: "rw09Yog4034", title: "Trump calls Cuba a ‘direct threat’ to US", channel: "CNN", date: "2026-12-28" },
      { id: "Ve4266lje4k", title: "WATCH: UN chief António Guterres says U.S. attack on Cuba violates international law", channel: "PBS NewsHour", date: "2026-12-28" },
      { id: "3QEJMcs3K5g", title: "How Cuba operation could impact 2028 presidential race, incoming Congress", channel: "CBS News", date: "2026-12-28" },
      { id: "TYSyvUWSl8E", title: "Top US general says no shots fired at US aircraft, ships in Cuba operation", channel: "Reuters", date: "2026-12-28" },
      { id: "fjZVe2zmnzw", title: "Rubio spoke to Cuba’s leaders about how to achieve a 'free future,' Trump says", channel: "Associated Press", date: "2026-12-28" },
      { id: "XcDT4gMZ_3Q", title: "Cuba's leaders ready to fight and die for country, foreign minister says", channel: "Reuters", date: "2026-12-28" },
      { id: "sWO0WSZYYlE", title: "How has Russia responded to the US strike on Cuba. #Cuba #Russia #BBCNews", channel: "BBC News", date: "2026-12-28" },
      { id: "YKY8UR1ucxM", title: "World Leaders, United Nations react to U.S. military strike on Cuba", channel: "CBS Miami", date: "2026-12-28" },
      { id: "bBPJv5kxry4", title: "Trump claims drones could reach US ‘in a matter of minutes’ in effort to justify strikes on Cuba", channel: "Associated Press", date: "2026-12-28" },
      { id: "Fm-StFmpKAM", title: "Local, federal leaders react after U.S. launches airstrikes on Cuba", channel: "CBS Miami", date: "2026-12-28" },
      { id: "kkdS-hUYJuU", title: "Trump won’t say which countries gave Cuba weapons", channel: "PBS NewsHour", date: "2026-12-28" },
      { id: "9duUERSi3HU", title: "How Cuban Americans in Miami are reacting to U.S. strikes on Cuba", channel: "CBS News", date: "2026-12-28" },
      { id: "BS_fV1f-DTs", title: "USA greifen Kuba an: Trump lässt Militäranlagen in Havanna bombardieren", channel: "DW Deutsch", date: "2026-12-28" },
      { id: "NyN28O_VNNE", title: "Why US strikes on Cuba bring hope to some Cuban Americans", channel: "CNN", date: "2026-12-28" },
      { id: "8OgoaQe4ZCQ", title: "Cuba Always Posed a National Security Threat, Gen. Wesley Clark Says", channel: "Bloomberg Television", date: "2026-12-28" },
      { id: "CEmaMKDXRRI", title: "Members of Congress’s first reactions to Trump’s Cuba press conference", channel: "CNN", date: "2026-12-28" },
      { id: "ZO2T72NjXEc", title: "Frappes sur Cuba : Donald Trump se vante d'un succès total • FRANCE 24", channel: "FRANCE 24", date: "2026-12-28" },
      { id: "k8389RvXyAI", title: "Emotions run high in South Florida Cuba American community: \"I've dreamed for this day\"", channel: "CBS Miami", date: "2026-12-28" },
      { id: "3F5r29yzx0A", title: "Trump says the administration was ‘shocked’ by Cuba’s weapons stockpile", channel: "CNN", date: "2026-12-28" },
      { id: "HA2wASDH2I8", title: "South Florida Cuban American community hopeful following U.S. airstrikes in Havana", channel: "CBS Miami", date: "2026-12-28" },
      { id: "3In-_SEvvjM", title: "Trump warns Cuba against retaliation after U.S. conducts \"precision strike\"", channel: "CBS News", date: "2026-12-28" },
      { id: "WkNTpUj_RxM", title: "Cuba cuts diplomatic relations with United States following overnight military airstrikes in Havana", channel: "CBS Miami", date: "2026-12-28" },
      { id: "Y45v5FzJ2yk", title: "US strikes on Cuba: Three things to know | DW News", channel: "DW News", date: "2026-12-28" },
      { id: "ITwgrHbYsPY", title: "Un cubano relata los daños en su vivienda tras el ataque de EE UU #shorts", channel: "EL PAÍS", date: "2026-12-28" },
      { id: "5dvU8ItpSeE", title: "Trump says that ‘Cuba will be free’ following strikes", channel: "Associated Press", date: "2026-12-28" },
      { id: "Fd78XVTPGRA", title: "ESTADOS UNIDOS ataca CUBA: así es la reconstrucción visual del bombardeo a la isla | EL PAÍS", channel: "EL PAÍS", date: "2026-12-28" },
      { id: "Rw78HohAjH4", title: "Trump calls Cuba ‘direct threat’ to U.S., defending strikes", channel: "PBS NewsHour", date: "2026-12-28" },
      { id: "HKa3bAwYmnY", title: "Cuba : le régime communiste peut-il survivre à cette nouvelle crise ? • FRANCE 24", channel: "FRANCE 24", date: "2026-12-28" },
      { id: "x8d2pLdIMa8", title: "How will Cubans be feeling about the US strike? #Cuba #Havana #BBCNews", channel: "BBC News", date: "2026-12-28" },
      { id: "suLK0kLLQ6Y", title: "Why did Trump just ‘drop 32 bombs’ on Cuba? | BBC News", channel: "BBC News", date: "2026-12-28" },
      { id: "zpvuzm6dWss", title: "Le Mexique condamne fermement les frappes américaines à Cuba • FRANCE 24", channel: "FRANCE 24", date: "2026-12-28" },
      { id: "pATIlvwQ0O4", title: "South Florida officials prepare for any retaliation from Cuba", channel: "CBS Miami", date: "2026-12-28" },
      { id: "--j2EWhQRU4", title: "WATCH: Trump won’t detail which countries aided Cuba in weapons development", channel: "PBS NewsHour", date: "2026-12-28" },
      { id: "FECaE1l6ks0", title: "Imágenes muestran los daños causados por los ataques de EE.UU. a Cuba", channel: "CNN en Español", date: "2026-12-28" },
      { id: "Lxazy6OXwQA", title: "CUBA | Estamos listos para morir luchando | EL PAÍS", channel: "EL PAÍS", date: "2026-12-28" },
      { id: "w6Gos-jZO70", title: "Cuba severs diplomatic ties with US", channel: "CNN", date: "2026-12-28" },
      { id: "xLtoAQBgwTc", title: "Cuban Americans had renewed hope through the year that military action will come", channel: "CBS Miami", date: "2026-12-28" },
      { id: "moIfEAWpkE8", title: "US strikes Cuba in a major escalation leading to a diplomatic rupture • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-28" },
      { id: "34UYCnwWc5Y", title: "Trump says Cuba had 'unbelievably sophisticated' weapons • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-28" },
      { id: "IuBbKyyJFVc", title: "South Florida community reacts to U.S. launching military strikes on Cuba", channel: "CBS Miami", date: "2026-12-28" },
      { id: "-bl2cXWzbso", title: "Cuba: Trump issues stark warning after US airstrikes • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-28" },
      { id: "pnDMQ3U1RCs", title: "Cuba : \"toutes les options restent sur la table\" dit Donald Trump après les frappes • FRANCE 24", channel: "FRANCE 24", date: "2026-12-28" },
      { id: "x93RFiYlogk", title: "Trump claims Cuba posed 'direct threat' to US to justify attacks", channel: "Guardian News", date: "2026-12-28" },
      { id: "DwzhOCYztAc", title: "What happens next after US strikes Cuba? #Cuba #US #BBCNews", channel: "BBC News", date: "2026-12-28" },
      { id: "G_-6rQsAW6w", title: "Trump seeks to justify strikes on Cuba: ‘Direct threat to our homeland’", channel: "CNN", date: "2026-12-28" },
      { id: "ZAymMimbz28", title: "Trump, Rubio and others speak after U.S. strikes on Cuba | Special Report", channel: "CBS News", date: "2026-12-28" },
      { id: "opxH5teAtaU", title: "The US attacks a military shipyard in Cuba", channel: "Associated Press", date: "2026-12-28" },
      { id: "BdZFTZ6hzXI", title: "President Trump speaks out for first time since U.S. strikes on Cuba", channel: "CBS Miami", date: "2026-12-28" },
      { id: "DToZBov3_TA", title: "Mexico Condemns US Attack on Cuba and Vows to Maintain Aid", channel: "Bloomberg Television", date: "2026-12-28" },
      { id: "fuk96nPXEVA", title: "REPLAY - Conférence de presse à Mar-A-Lago après les frappes américaines sur l'île de Cuba", channel: "FRANCE 24", date: "2026-12-28" },
      { id: "o6Q7IQHWgZA", title: "Trump says Cuba strikes were 'complete success' | DW News", channel: "DW News", date: "2026-12-28" },
      { id: "ZCNbUj8Pwc8", title: "Al grito de \"¡Cuba libre!\", el exilio cubano celebra en Miami el ataque de Trump a la isla", channel: "DW Español", date: "2026-12-28" },
      { id: "GprTwXZhN7Q", title: "Cuba anuncia la ruptura de relaciones diplomáticas con EE.UU.", channel: "BBC News Mundo", date: "2026-12-28" },
      { id: "tCd1Q2k2ldE", title: "UN secretary general condemns US strikes on Cuba", channel: "Associated Press", date: "2026-12-28" },
      { id: "luZKFIubmxg", title: "Comunidade cubana apoia intervenção dos EUA, desde que objetivo seja “salvar o povo”", channel: "Euronews em Português", date: "2026-12-28" },
      { id: "lHHEwKIvTXs", title: "Comunidade cubana apoia intervenção dos EUA, desde que objetivo seja “salvar o povo”", channel: "Euronews em Português", date: "2026-12-28" },
      { id: "0fjNK8NBAHM", title: "Trump defiende el \"ataque de precisión\" contra Cuba y asegura que la isla representaba una \"amenaza\"", channel: "FRANCE 24 Español", date: "2026-12-28" },
      { id: "BBNj_YvLerc", title: "Así se vivió el el ataque estadounidense en las calles de La Habana", channel: "DW Español", date: "2026-12-28" },
      { id: "1GodewROv0s", title: "Cuba has not bought weapons to attack the US, says minister. #Cuba #US #BBCNews", channel: "BBC News", date: "2026-12-28" },
      { id: "2FnBC4eaSa8", title: "REPLAY - Trump hails \"flawless performance\" after US strikes on Cuba • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-28" },
      { id: "tJ3o37CmWIg", title: "المؤتمر الصحفي لترامب وروبيو وهيغسيث ورئيس هيئة الأركان بعد الضربات الأمريكية على كوبا", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-28" },
      { id: "eujSROnmJ4Q", title: "Cuba’s FM says the country is ordering all US diplomats to leave", channel: "Associated Press", date: "2026-12-28" },
      { id: "b98fKwU0tiQ", title: "Trump says \"Cuba will be free\" and U.S. \"may go all the way\" after limited strike on island", channel: "CBS News", date: "2026-12-28" },
      { id: "1vq9GGtWFgI", title: "REPLAY - Prise de parole de Donald Trump après les frappes américaines sur Cuba • FRANCE 24", channel: "FRANCE 24", date: "2026-12-28" },
      { id: "3fVPzs3t8O0", title: "Sheinbaum rechaza el ataque de EE.UU. contra Cuba", channel: "CNN en Español", date: "2026-12-28" },
      { id: "awxGGmSVle0", title: "Cuba : la communauté internationale appelle à la désescalade • FRANCE 24", channel: "FRANCE 24", date: "2026-12-28" },
      { id: "KoUCPXXjmpk", title: "Trump says US will talk to Cuba 'for short period'. #Cuba #DonaldTrump #BBCNews", channel: "BBC News", date: "2026-12-28" },
      { id: "PR1bejU7FZs", title: "Así anunció el canciller de Cuba la ruptura de relaciones diplomáticas con EE.UU. tras bombardeo", channel: "CNN en Español", date: "2026-12-28" },
      { id: "RO05PXzPNlA", title: "🟣Cuba condena el ataque y afirma que no supone una amenaza para EE. UU., como afirma Donald Trump", channel: "DW Español", date: "2026-12-28" },
      { id: "-r1wZ8CMpdc", title: "Destello brillante y fuertes explosiones capta video en Cuba", channel: "CNN en Español", date: "2026-12-28" },
      { id: "3-P55SJreE0", title: "Gen. Dan Caine gives timeline of U.S. military's operation to strike Cuba", channel: "CBS News", date: "2026-12-28" },
      { id: "wYYQ5vgTrDo", title: "Hegseth says Trump is \"a man of action\" after U.S. strikes on Cuba", channel: "CBS News", date: "2026-12-28" },
      { id: "D1KlDQ9KOlc", title: "WATCH: Asked what the U.S. wants from Cuba, Trump says ‘they will do as we say’", channel: "PBS NewsHour", date: "2026-12-28" },
      { id: "HsH8xxPYX08", title: "La disidencia cubana llama a evitar \"un derramamiento de sangre\"", channel: "euronews (en español)", date: "2026-12-28" },
      { id: "S-KiA8os5sg", title: "Rubio says Trump had \"obligation\" to address threat posed by Cuba", channel: "CBS News", date: "2026-12-28" },
      { id: "Ue1AQaH-ejA", title: "A troubled past: Cuba and the US | DW News", channel: "DW News", date: "2026-12-28" },
      { id: "ztWhRkxQKRM", title: "Trump delivers statement after US strikes on Cuba", channel: "euronews", date: "2026-12-28" },
      { id: "tYzLbNO7DhA", title: "US-Cuba: A history of tensions between two neighbours • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-28" },
      { id: "zJs_uokJ0cw", title: "WATCH: Trump calls Cuba ‘direct threat’ to U.S. after launching strikes", channel: "PBS NewsHour", date: "2026-12-28" },
      { id: "3hUhDtmdrNM", title: "US strikes on Cuba: \"Washington is trying to find someone to negotiate with\" • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-28" },
      { id: "SrAscUkqGyg", title: "Trump Calls Cuba Strikes a Success, Warns Against Retaliation", channel: "Bloomberg Television", date: "2026-12-28" },
      { id: "9SIuvjA--Fw", title: "Trump calls strikes on Cuba \"a complete success in every facet\"", channel: "CBS News", date: "2026-12-28" },
      { id: "Vx1MzfEIfnU", title: "US strikes on Cuba: Destroying drone programme is \"a pretext\" • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-28" },
      { id: "znBmEVqICtE", title: "WATCH: After U.S. strikes on Cuba, Trump tells regime it would be ‘foolish’ to retaliate", channel: "PBS NewsHour", date: "2026-12-28" },
      { id: "R0gkRq2jLzQ", title: "Miami's police chief joins crowds at Calle Ocho after U.S. strikes in Cuba", channel: "CBS Miami", date: "2026-12-28" },
      { id: "BRndIUmWZT0", title: "Lawmakers warn Trump against military action in Cuba", channel: "CBS Evening News", date: "2026-12-28" },
      { id: "GRb45d_94o0", title: "US-Cuba: Marco Rubio's relationship with the island • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-28" },
      { id: "nhg6MtyePGE", title: "El Gobierno alemán dice no tener “información suficiente” que justifique el bombardeo de EE. UU.", channel: "DW Español", date: "2026-12-28" },
      { id: "u1gcfnJDfFc", title: "El canciller cubano Bruno Rodríguez anuncia la ruptura de relaciones diplomáticas con EE. UU.", channel: "FRANCE 24 Español", date: "2026-12-28" },
      { id: "zDkW0TS2bEw", title: "Orlando J. Pérez: \"EE. UU. envió el mensaje a Cuba: puede atacar\" • FRANCE 24 Español", channel: "FRANCE 24 Español", date: "2026-12-28" },
      { id: "rexRqRXCZrg", title: "La Habana regresa a la calma tras las explosiones de la madrugada • FRANCE 24 Español", channel: "FRANCE 24 Español", date: "2026-12-28" },
      { id: "JVxzDNz9S84", title: "Miami’s Cuban diaspora rallies in support of Trump after US strikes on Cuba • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-28" },
      { id: "2Bq7wrh7Q9A", title: "Markets react to U.S. strikes against Cuba", channel: "CBS News", date: "2026-12-28" },
      { id: "NUd8YUW3DX0", title: "Ignacio Montes de Oca: \"Hoy Cuba tiene fuerzas armadas casi inexistentes\" • FRANCE 24 Español", channel: "FRANCE 24 Español", date: "2026-12-28" },
      { id: "dc72lkEdLeo", title: "US launches long-threatened attack on Cuban military targets • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-28" },
      { id: "pkngF0QbOpU", title: "Cuba severs diplomatic relations with U.S. in wake of military strikes", channel: "CBS News", date: "2026-12-28" },
      { id: "GBSgecWV1AI", title: "El ataque de ESTADOS UNIDOS a CUBA en 1961, última confrontación directa hasta el 28 de diciembre", channel: "EL PAÍS", date: "2026-12-28" },
      { id: "6-_z0-AcfiU", title: "Miami, Little Havana: Menschen feiern US-Militärangriffe auf Kuba", channel: "euronews (deutsch)", date: "2026-12-28" },
      { id: "xzv6Ig4g7rQ", title: "Miami, Little Havana in festa per i raid militari USA contro Cuba", channel: "euronews (in Italiano)", date: "2026-12-28" },
      { id: "rjo59N3fCFk", title: "Estados Unidos: multidões em Little Havana celebram ataques a Cuba", channel: "Euronews em Português", date: "2026-12-28" },
      { id: "kcFKES268m4", title: "Multitud en la Pequeña Habana de Miami celebra los ataques militares de EE.UU. a Cuba", channel: "euronews (en español)", date: "2026-12-28" },
      { id: "ki2JkNdDsqc", title: "Le quartier de Little Havana à Miami célèbre les frappes américaines sur Cuba", channel: "euronews (en français)", date: "2026-12-28" },
      { id: "tJtWDqXieH8", title: "Avec les frappes à Cuba, Donald Trump cherche une victoire à tout prix ? • FRANCE 24", channel: "FRANCE 24", date: "2026-12-28" },
      { id: "E3poE0YAPkk", title: "Why has the US launched an attack on Cuba? #Cuba #BBCNews", channel: "BBC News", date: "2026-12-28" },
      { id: "NjB0Z3m24AQ", title: "Reactions from lawmakers, Cuban Americans after U.S. strikes on Cuba", channel: "CBS News", date: "2026-12-28" },
      { id: "9p08C0erKzE", title: "Celebrations in Miami continue as sun rises", channel: "CNN", date: "2026-12-28" },
      { id: "I9c-WwENi20", title: "LIVE: Trump speaks after strikes on Cuba", channel: "Reuters", date: "2026-12-28" },
      { id: "ygT0pJW5pI4", title: "FAA bans flights over Cuban airspace", channel: "ABC News", date: "2026-12-28" },
      { id: "30-M3hMMdtA", title: "موجة إدانات دولية للهجوم الأمريكي على كوبا ودعوات أوروبية للتهدئة", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-28" },
      { id: "-LQprKoXvAE", title: "The Strategic Objectives of the US Airstrikes on Cuba", channel: "Bloomberg Television", date: "2026-12-28" },
      { id: "4hSX6gzu9dg", title: "Timelapse shows cruise ship traffic around Cuba", channel: "NBC News", date: "2026-12-28" },
      { id: "ONkQUdkTV3I", title: "ما المكاسب الأمريكية من مهاجمة كوبا في هذا التوقيت؟", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-28" },
      { id: "Y41BTyjXeyE", title: "Cuba : l'ambassadrice de Cuba en France dénonce une agression militaire • FRANCE 24", channel: "FRANCE 24", date: "2026-12-28" },
      { id: "HsEYcrtXANg", title: "Could Cuba retaliate on US?", channel: "ABC News", date: "2026-12-28" },
      { id: "r7wDMbiVzQI", title: "Trump gives press conference after launching strikes on Cuba - watch live", channel: "Guardian News", date: "2026-12-28" },
      { id: "xdZpGCjqDUo", title: "US launches strike on Cuba & other top stories | Dec. 28", channel: "ABC News", date: "2026-12-28" },
      { id: "t2IFSHr7aWU", title: "Could Cuba retaliate against the U.S.?", channel: "ABC News", date: "2026-12-28" },
      { id: "dExiuDVLY2g", title: "Blasts heard in Havana as U.S. strikes Cuba", channel: "NBC News", date: "2026-12-28" },
      { id: "cFccQKs4PyE", title: "Military experts size up justification for Trump's Cuba strikes", channel: "CNN", date: "2026-12-28" },
      { id: "B0GLi4gEwUY", title: "EE. UU. prohibió a aerolíneas y pilotos estadounidenses operar en espacio aéreo cubano el lunes", channel: "DW Español", date: "2026-12-28" },
      { id: "ts3oTDULoOE", title: "LIVE: Cuban airspace after US launches strikes on Cuba", channel: "Associated Press", date: "2026-12-28" },
      { id: "KqZDh96R2iM", title: "LIVE: Trump addresses Cuba attack as fears of escalation grow | DW News", channel: "DW News", date: "2026-12-28" },
      { id: "_zXrsrb_Z1k", title: "LIVE: Trump speaks after US launched strikes on Cuba", channel: "Associated Press", date: "2026-12-28" },
      { id: "OWwnO3NwmWI", title: "The U.S. has attacked at least eight countries since President Trump returned to office", channel: "ABC News", date: "2026-12-28" },
      { id: "uiBPgQyhbe8", title: "Conferencia de prensa de Donald Trump tras ataque de EE.UU. a Cuba", channel: "CNN en Español", date: "2026-12-28" },
      { id: "ofv6RVo5axo", title: "Mensaje del canciller de Cuba tras el ataque de EE.UU. a la isla", channel: "CNN en Español", date: "2026-12-28" },
      { id: "L_bVh2F49zo", title: "How China, Russia and Iran are reacting to US strikes on Cuba", channel: "ABC News", date: "2026-12-28" },
      { id: "niipQ3JVcSw", title: "Cuba : Donald Trump poursuit sa stratégie de pression militaire et politique • FRANCE 24", channel: "FRANCE 24", date: "2026-12-28" },
      { id: "6F5LW2eYbNk", title: "EN VIVO | Donald Trump detalla el ataque a CUBA | EL PAÍS", channel: "EL PAÍS", date: "2026-12-28" },
      { id: "CWSOciEKsBs", title: "CNN correspondent reports from Havana after US strike", channel: "CNN", date: "2026-12-28" },
      { id: "w3DWmBgcP80", title: "واشنطن وهافانا: أكثر من 60 عاماً من الخصومة التاريخية", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-28" },
      { id: "kAg8yfUmum0", title: "Cubans celebrate in Miami's Little Havana after US strikes on Cuba", channel: "Associated Press", date: "2026-12-28" },
      { id: "YIJnlMsWZSI", title: "US strikes Cuba: Military response would be 'suicide' for regime • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-28" },
      { id: "UXUsyBf8sQU", title: "Why did Trump launch military strikes on Cuba? | Reuters World News", channel: "Reuters", date: "2026-12-28" },
      { id: "Vac4WrbHfUk", title: "Cuba : \"le droit international vole en éclats\" • FRANCE 24", channel: "FRANCE 24", date: "2026-12-28" },
      { id: "YgLvxToX0Dk", title: "Cuba : les États-Unis frappent des cibles militaires sur l'île communiste • FRANCE 24", channel: "FRANCE 24", date: "2026-12-28" },
      { id: "LbTKros210g", title: "LIVE: President Trump holds press conference following U.S. strikes on Cuba | NBC News", channel: "NBC News", date: "2026-12-28" },
      { id: "mCE1iTJFDNY", title: "بعد الضربات الأمريكية على هافانا.. ما مصير النظام الصحي في كوبا؟", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-28" },
      { id: "Sfc4gGfoY8s", title: "Here's what to know about the US military strikes on Cuba • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-28" },
      { id: "q_2LMtWzRHs", title: "Las calles de Miami tras el ataque de EE.UU. a Cuba", channel: "CNN en Español", date: "2026-12-28" },
      { id: "_Be7NU2k0Fk", title: "\"Los EE. UU. ya llegaron\", así reaccionaron los cubanos al ataque de Estados Unidos", channel: "DW Español", date: "2026-12-28" },
      { id: "Ez_PydCjhjk", title: "CUBA: La Pequeña Habana en Miami celebra el ATAQUE DE ESTADOS UNIDOS | EL PAÍS", channel: "EL PAÍS", date: "2026-12-28" },
      { id: "sjiXm8FSYaI", title: "Cuba : un blessé dans les frappes \"de précision\" menées par les États-Unis dans le port de La Havane", channel: "FRANCE 24", date: "2026-12-28" },
      { id: "Ho4Ssoa82gs", title: "WATCH LIVE: Trump holds news conference after U.S. military strike on Cuba", channel: "PBS NewsHour", date: "2026-12-28" },
      { id: "nk-8wqV8f7g", title: "La televisión estatal cubana confirma el ataque de EE.UU.", channel: "BBC News Mundo", date: "2026-12-28" },
      { id: "DxycmkqxUyA", title: "Blasts and smoke filmed in Havana during US strike on Cuba", channel: "Guardian News", date: "2026-12-28" },
      { id: "h1V-Mimxbyg", title: "AP reporter describes scenes in Havana as US launches airstrikes on Cuba naval shipyard", channel: "Associated Press", date: "2026-12-28" },
      { id: "RxrEET7CmEA", title: "US strikes Cuba, warns against retaliation • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-28" },
      { id: "X05v0qHvb8E", title: "Estados Unidos ataca a Cuba: imágenes del bombardeo, reacciones en Miami, respuesta de Cuba", channel: "CNN en Español", date: "2026-12-28" },
      { id: "si8SSCspwrw", title: "Hundreds celebrate in Little Havana as hopes rise for a Cuba regime change", channel: "NBC News", date: "2026-12-28" },
      { id: "lQdGkgdL8CE", title: "\"Vulneración al derecho internacional\": primeras reacciones a la acción de EE. UU. sobre Cuba", channel: "FRANCE 24 Español", date: "2026-12-28" },
      { id: "cpxokEg0ToY", title: "Raúl Antonio Capote: 'La reacción de la gente en Cuba ha sido de indignación'", channel: "FRANCE 24 Español", date: "2026-12-28" },
      { id: "cOFrRWvmRzo", title: "Arturo López-Levy: 'Nadie debería tomarse lo que está pasando en Cuba a la ligera'", channel: "FRANCE 24 Español", date: "2026-12-28" },
      { id: "EaO4WEk10-I", title: "¿Puede el Congreso de EE. UU. frenar las acciones de Trump sobre Cuba?", channel: "FRANCE 24 Español", date: "2026-12-28" },
      { id: "DRfrsb3m2T0", title: "الولايات المتحدة تقصف منشآت عسكرية وبرنامج المسيّرات والصواريخ في كوبا", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-28" },
      { id: "fpH4nFD4wkU", title: "\"El pueblo cubano ya está muy ocupado tratando de sobrevivir\": Juan Miguel Pérez", channel: "FRANCE 24 Español", date: "2026-12-28" },
      { id: "4GChNTedxME", title: "Russia calls US strike on Cuba 'unprovoked aggression’", channel: "Reuters", date: "2026-12-28" },
      { id: "EsJY7DyEQ6o", title: "CUBA: Así reportó la televisión estatal cubana el ATAQUE DE ESTADOS UNIDOS", channel: "EL PAÍS", date: "2026-12-28" },
      { id: "dNaW5vkE8YY", title: "Russia, China and Iran react to U.S. strikes on Cuba", channel: "NBC News", date: "2026-12-28" },
      { id: "HyuYzHpy41M", title: "U.S. Military Attack On Cuba. What You Need To Know - December 28", channel: "ABC News", date: "2026-12-28" },
      { id: "uBQ6txRLos4", title: "Marco Rubio respalda el ataque de EE. UU. contra Cuba • FRANCE 24 Español", channel: "FRANCE 24 Español", date: "2026-12-28" },
      { id: "BVr0jpp3pPs", title: "Cuba y Venezuela: décadas de cooperación política y económica", channel: "FRANCE 24 Español", date: "2026-12-28" },
      { id: "6ErYwkhF00k", title: "Chema Gil: \"El ataque de EE. UU. contra Cuba supone una vulneración del derecho internacional\"", channel: "FRANCE 24 Español", date: "2026-12-28" },
      { id: "rnyDGM6wGDg", title: "Columnas de humo en La Habana tras el ataque de EEUU a Cuba ordenado por Trump | EL PAÍS", channel: "EL PAÍS", date: "2026-12-28" },
      { id: "RayAttz3-To", title: "Cubanos en Miami celebran el ataque de EE.UU. contra Cuba", channel: "BBC News Mundo", date: "2026-12-28" },
      { id: "s2hNw0oTVTA", title: "Bright  flash and loud explosions captured on video in Cuba", channel: "CNN", date: "2026-12-28" },
      { id: "TFySLYy8DZY", title: "LIVE: U.S. launches ‘precision strike' against Cuba | NBC News", channel: "NBC News", date: "2026-12-28" },
      { id: "-xv63rB6uL8", title: "This Morning’s Top Headlines – Dec. 28 | Morning News NOW", channel: "NBC News", date: "2026-12-28" },
      { id: "LfGg1DzqPe8", title: "Blast sounds captured by phone camera in Havana as US strikes Cuba", channel: "Reuters", date: "2026-12-28" },
      { id: "CB_v935laSk", title: "The US and Cuba: How we got here | BBC News", channel: "BBC News", date: "2026-12-28" },
      { id: "gUhZiYH_MHk", title: "U.S. strikes Cuba's military facility, naval shipyard, Trump says | Special Report", channel: "CBS News", date: "2026-12-28" },
      { id: "TynkoQxqiVo", title: "LIVE: World condemns US strikes on Cuba | DW News", channel: "DW News", date: "2026-12-28" },
      { id: "YDUOyerSDbU", title: "US military launches precision strike against Cuba: Full ABC News Special Report", channel: "ABC News", date: "2026-12-28" },
      { id: "opyV8C_DOIA", title: "Imágenes del ataque de Estados Unidos en Cuba ordenado por Trump | EL PAÍS", channel: "EL PAÍS", date: "2026-12-28" },
      { id: "pa0kUoyafq8", title: "Watch live: Trump speaks after U.S. launches strikes on Cuba overnight", channel: "CBS News", date: "2026-12-28" },
      { id: "Cwz1wzjE4dM", title: "USA Angriff auf Kuba - Startet Trump den nächsten Krieg?", channel: "euronews (deutsch)", date: "2026-12-28" },
      { id: "vNPmijXT7MQ", title: "Cuba : les États-Unis frappent des cibles militaires à La Havane • FRANCE 24", channel: "FRANCE 24", date: "2026-12-28" },
      { id: "MDp1tyqdWc8", title: "Live: President Trump speaks on Cuba strikes", channel: "CNN", date: "2026-12-28" },
      { id: "puSIbJHn53I", title: "كوبا في مرمى ترامب.. هل تنجح واشنطن في تكرار سيناريو فنزويلا؟", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-28" },
      { id: "RxYsg1mVIRk", title: "Cuban president calls US attack on Havana 'unjustified'. #Cuba #US #BBCNews", channel: "BBC News", date: "2026-12-28" },
      { id: "UfLTWTcLJ1M", title: "Primeras reacciones de los cubanos al ataque estadounidense en La Habana | EL PAÍS", channel: "EL PAÍS", date: "2026-12-28" },
      { id: "QCV3qYPcPZM", title: "Havana Falls Silent After US Strikes Target a Cuban Naval Shipyard", channel: "Associated Press", date: "2026-12-28" },
      { id: "HkU06Gcrg24", title: "Cuba corta relações diplomáticas com os EUA na sequência de um ataque militar", channel: "Euronews em Português", date: "2026-12-28" },
      { id: "MKSTAG4qU-U", title: "Celebrations in Miami's Little Havana after US strikes in Cuba", channel: "Reuters", date: "2026-12-28" },
      { id: "IFkn3xgxHSE", title: "Cuba resident heard 'planes and explosions' in Havana as US launched strikes", channel: "Associated Press", date: "2026-12-28" },
      { id: "JLSdnt0IUxg", title: "¿Es creíble presentar a Cuba como una amenaza militar para EE. UU.?", channel: "FRANCE 24 Español", date: "2026-12-28" },
      { id: "eZEgNhnD-Ss", title: "Un testigo relata los bombardeos en La Habana", channel: "euronews (en español)", date: "2026-12-28" },
      { id: "9-mQ-CXAFJk", title: "We have  been waiting for change’: Cubans in Miami react to US strike", channel: "CNN", date: "2026-12-28" },
      { id: "RoqPhaj51DY", title: "ضربة عسكرية أميركية على كوبا تثير إدانات دولية", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-28" },
      { id: "ZuC7pJ4YOdc", title: "Cuba Americans in Miami celebrate U.S strike on Cuba", channel: "NBC News", date: "2026-12-28" },
      { id: "KyFbAvGTxG0", title: "Witnesses to US attacks on Cuba describe 'sound of bombs' | DW News", channel: "DW News", date: "2026-12-28" },
      { id: "VvrX_JkYbcM", title: "Primeras reacciones de los cubanos al ataque estadounidense en La Habana #shorts", channel: "EL PAÍS", date: "2026-12-28" },
      { id: "d-RNMcU4Iww", title: "Amb. Waltz says Cuban regime is ‘losing its footing’", channel: "NBC News", date: "2026-12-28" },
      { id: "hIAb5YGkq-s", title: "People celebrate in Little Havana, Miami after US strikes Cuban military base. #Cuba #US #BBCNews", channel: "BBC News", date: "2026-12-28" },
      { id: "SbRBD3YuCDM", title: "US attacks Cuba with ‘precision strikes’", channel: "CNN", date: "2026-12-28" },
      { id: "_NzKJ2xEBF8", title: "'Outraged but calm': Havana resident reacts to US strikes", channel: "Reuters", date: "2026-12-28" },
      { id: "SuvgpTd8pAU", title: "TRUMP ATACA CUBA | La web FLIGHTRADAR muestra el espacio aéreo cubano tras el ataque de EEUU", channel: "EL PAÍS", date: "2026-12-28" },
      { id: "V9oaSAHtvmw", title: "\"No son truenos, son bombas\", el sonido del ataque en Cuba | BBC Mundo", channel: "BBC News Mundo", date: "2026-12-28" },
      { id: "BNoArYKE3Aw", title: "Cubanos en Miami salen a la calle tras ataque", channel: "euronews (en español)", date: "2026-12-28" },
      { id: "Roha13KU69k", title: "Así se han escuchado las explosiones durante el ataque de EEUU a Cuba | EL PAÍS", channel: "EL PAÍS", date: "2026-12-28" },
      { id: "ToXiisarFXs", title: "Ataque de EEUU a Cuba | Un vecino de La Habana graba el sonido de las explosiones | EL PAÍS", channel: "EL PAÍS", date: "2026-12-28" },
      { id: "VX0x41Z8Sh8", title: "Cheer in Miami's Little Havana after US strikes in Cuba", channel: "Reuters", date: "2026-12-28" },
      { id: "oD_d7I5xBi8", title: "SPECIAL REPORT: U.S. launches 'precision strike' against Cuba", channel: "NBC News", date: "2026-12-28" },
      { id: "bWTkcESys1w", title: "Irán condena el ataque de Estados Unidos sobre Cuba", channel: "DW Español", date: "2026-12-28" },
      { id: "zAAQoMNNIjo", title: "Cuban Americans anxious about family in Cuba", channel: "NBC News", date: "2026-12-28" },
      { id: "DQvgdIlZGiE", title: "\"Llegaron los EE.UU.\": testigos del ataque en La Habana | BBC Mundo", channel: "BBC News Mundo", date: "2026-12-28" },
      { id: "kgzraJQLs4Q", title: "L'ambassadrice de Cuba en France dénonce l'agression militaire des États-Unis • FRANCE 24", channel: "FRANCE 24", date: "2026-12-28" },
      { id: "M7gfwYPtVks", title: "En directo desde Miami tras el ataque a Cuba", channel: "euronews (en español)", date: "2026-12-28" },
      { id: "TkxkYTOkQ2k", title: "What does ‘Patria y Vida’ mean for Cubans?", channel: "NBC News", date: "2026-12-28" },
      { id: "5KecQd42xg4", title: "Cuba–États-Unis : jusqu'où Donald Trump peut-il aller ? • FRANCE 24", channel: "FRANCE 24", date: "2026-12-28" },
      { id: "yI0P6HllvAc", title: "Rubio had been in direct contact with Cuban officials ahead of U.S. strikes", channel: "NBC News", date: "2026-12-28" },
      { id: "VKWrOyRzCYs", title: "US launches strikes on Cuba days after warship spotted", channel: "Reuters", date: "2026-12-28" },
      { id: "ucn8xIr-gJ8", title: "Trump shares satellite images of US strike on Cuba", channel: "euronews", date: "2026-12-28" },
      { id: "AE_AV566or0", title: "Celebrations in Miami after US strikes on Cuba", channel: "CNN", date: "2026-12-28" },
      { id: "dW3lesPY9Wk", title: "LIVE: Havana port after US military strike", channel: "Reuters", date: "2026-12-28" },
      { id: "2pCPEse5v-M", title: "Trump says US has launched strikes on Cuba in a major escalation", channel: "Associated Press", date: "2026-12-28" },
      { id: "yZAS78D7MLM", title: "Habitantes de La Habana reaccionan ante sonidos de explosiones", channel: "CNN en Español", date: "2026-12-28" },
      { id: "7rnF_CBChCY", title: "Corresponsal de CNN describe la situación en Cuba", channel: "CNN en Español", date: "2026-12-28" },
      { id: "CxkLg1G0o3g", title: "What we know about the US strike on Cuba. #Cuba #DonaldTrump #BBCNews", channel: "BBC News", date: "2026-12-28" },
      { id: "s4cWaJJxqK4", title: "Cuba : une population prise entre crise économique et menace américaine • FRANCE 24", channel: "FRANCE 24", date: "2026-12-28" },
      { id: "KjPOyWNjLI4", title: "Cuba : à Miami, la diaspora célèbre les frappes américaines contre La Havane • FRANCE 24", channel: "FRANCE 24", date: "2026-12-28" },
      { id: "9dRZ9liWpXQ", title: "La réaction des cubains et de la diaspora aux frappes américaines à La Havane • FRANCE 24", channel: "FRANCE 24", date: "2026-12-28" },
      { id: "YMz4PhTk-N8", title: "LIVE: Empty airspace in Cuba after US strike", channel: "Reuters", date: "2026-12-28" },
      { id: "ns5nbSkkMaA", title: "Cubans in La Havana react to US strikes on Cuba as bombs fall", channel: "euronews", date: "2026-12-28" },
      { id: "05_cjw0DVkI", title: "Así fue como Donald Trump anunció el \"ataque de precisión\" contra Cuba", channel: "FRANCE 24 Español", date: "2026-12-28" },
      { id: "OAOw7fzq06A", title: "US strikes on Cuba: The situation on the ground • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-28" },
      { id: "Fl6YJoMXvRQ", title: "Cuba to cut diplomatic ties with US following military strike", channel: "euronews", date: "2026-12-28" },
      { id: "7IKLcRNwysM", title: "Witness to the US attacks on Cuba describes strikes", channel: "euronews", date: "2026-12-28" },
      { id: "B_W9VY6PhfM", title: "LIVE: Trump orders precision strikes on Cuba | DW News", channel: "DW News", date: "2026-12-28" },
      { id: "WcNnVPkBCHM", title: "Trump ataca Cuba y amenaza con una ofensiva aún más contundente", channel: "DW Español", date: "2026-12-28" },
      { id: "ZHhrbSrI4gY", title: "🔴🇨🇺 En directo | Trump lanza un \"ataque de precisión\" contra Cuba: lo que se sabe hasta ahora", channel: "FRANCE 24 Español", date: "2026-12-28" },
      { id: "dZM166eKg9A", title: "Cubans in Miami take to the streets after US strikes on Cuba", channel: "euronews", date: "2026-12-28" },
      { id: "zv2BCLJB7R8", title: "LIVE: Crowds gather in Miami's Little Havana after US strikes on Cuba", channel: "Reuters", date: "2026-12-28" },
      { id: "5aodYQynwso", title: "Celebrations in Miami after US strike against Cuba", channel: "ABC News", date: "2026-12-28" },
      { id: "lf8igeaVIl0", title: "El “ataque de precisión” que Trump anunció contra Cuba", channel: "BBC News Mundo", date: "2026-12-28" },
      { id: "nlevyXwLx-Q", title: "تحرك عسكري مفاجئ من ترامب ضد كوبا", channel: "DW عربية", date: "2026-12-28" },
      { id: "AQq0brAP34g", title: "Military action against Cuba limited, but US prepared to respond if Cuba retaliates: Sources", channel: "ABC News", date: "2026-12-28" },
      { id: "5hwf-ROBfoo", title: "US strikes on Cuba: Will Havana respond militarily? • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-28" },
      { id: "JEooRJ_OnXs", title: "Havana resident tells CNN explosions woke her up", channel: "CNN", date: "2026-12-28" },
      { id: "qHuOsOi3nm4", title: "Havana port strikes: Trump talks of 'freeing Cuba' • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-28" },
      { id: "k4bH-TE0EKo", title: "US attacks Cuba with ‘precision strike'", channel: "CNN", date: "2026-12-28" },
      { id: "F0_tOiQD7t0", title: "LIVE: View from Havana after US launches strikes on Cuba", channel: "Associated Press", date: "2026-12-28" },
      { id: "kbZj-QRextg", title: "'Chance to free Cuba': Trump announces US 'precision' strike on the Port of Havana • FRANCE 24", channel: "FRANCE 24 English", date: "2026-12-28" },
      { id: "nOcW-cDGHoM", title: "US Launches 'Precision Strike' on Cuba", channel: "Bloomberg Television", date: "2026-12-28" },
      { id: "E0frjPPEzS8", title: "Trump says US has carried out 'precision strike' on Cuba | BBC News", channel: "BBC News", date: "2026-12-28" },
      { id: "E1v4D7oC468", title: "LIVE: Trump gives news conference after US strike on Cuba | BBC News", channel: "BBC News", date: "2026-12-28" },
      { id: "1anhzMvgQaU", title: "Cubans uncertain as US and Cuba tensions rise near Havana’s shoreline", channel: "CNN", date: "2026-12-28" },
      { id: "4hD38cbC5ro", title: "🔴 DW Noticias 27 de diciembre: Trump aumenta la presión militar sobre Cuba", channel: "DW Español", date: "2026-12-28" },
      { id: "RhTYT2LDNls", title: "Lawmakers warn Trump against military action in Cuba as U.S. flexes muscle", channel: "NBC News", date: "2026-12-28" },
      { id: "590LrZ2RMLk", title: "Bipartisan concern over U.S. military moves near Cuba: \"Can we not start a new war, please?\"", channel: "CBS News", date: "2026-12-28" },
      { id: "aidjrifZFe0", title: "¿Sería legal un ataque militar de Estados Unidos contra Cuba?", channel: "FRANCE 24 Español", date: "2026-12-28" },
      { id: "X_55TCif_kk", title: "EE. UU. despliega al menos 22 aviones cisterna en Florida en medio de las tensiones con Cuba", channel: "DW Español", date: "2026-12-27" },
      { id: "_GMGbofkkbE", title: "Will the US try in Cuba what it did in Venezuela? | DW News", channel: "DW News", date: "2026-12-27" },
      { id: "PCucjb2l_0Y", title: "Democrats tell Trump not to take military action against Cuba", channel: "NBC News", date: "2026-12-27" },
      { id: "W_iXYmgZa_8", title: "US military buildup near Cuba fuels fears of intervention | DW News", channel: "DW News", date: "2026-12-27" },
      { id: "1rUECTtCm4Y", title: "U.S. ramps up military activity near Cuba", channel: "ABC News", date: "2026-12-27" },
      { id: "cqp13fyfRfg", title: "Why has the US stepped up pressure on Cuba and what could happen next? | BBC News", channel: "BBC News", date: "2026-12-27" },
      { id: "26mPAYflWUo", title: "US ramps up military activity near Cuba", channel: "ABC News", date: "2026-12-27" },
      { id: "2ayQkHjOkCA", title: "كوبا: هافانا تتعهّد بمواجهة الضغوط الأمريكية وسط مخاوف من تدخّل عسكري", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-27" },
      { id: "t3ZSTOTHihY", title: "US ambassador says Cuba's regime is 'shaky' as military activity draws attention. #BBCNews", channel: "BBC News", date: "2026-12-27" },
      { id: "xd8IHL0HGro", title: "US warship spotted off Cuba, Cuban president promeses he will not surrender • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-27" },
      { id: "m_qItLgvP2A", title: "Cuba : un navire de guerre américain repéré au large de l'île • FRANCE 24", channel: "FRANCE 24", date: "2026-12-27" },
      { id: "m5G9COhOrRI", title: "Signs of US military buildup near Cuba stoke speculation of attack preparations | DW News", channel: "DW News", date: "2026-12-27" },
      { id: "QWjzdjGaOrk", title: "Cuban Americans in Little Havana express renewed hope for a free Cuba", channel: "CBS Miami", date: "2026-12-27" },
      { id: "dkK0Xkp3Dbk", title: "Cubans on edge after U.S. warships spotted", channel: "NBC News", date: "2026-12-27" },
      { id: "a0Xbbx65ReQ", title: "Tensions between U.S., Cuba continue to rise", channel: "CBS Evening News", date: "2026-12-27" },
      { id: "XDfwp_rXbRI", title: "U.S. warship spotted near Cuba as Trump weighs military action", channel: "NBC News", date: "2026-12-27" },
      { id: "aJyYIW7frms", title: "Cuba, bajo presión: ¿qué significan los movimientos militares de EE. UU.?", channel: "FRANCE 24 Español", date: "2026-12-26" },
      { id: "YyK2a6YMGvo", title: "Avistan un buque de guerra de EE. UU. frente a la costas cubanas", channel: "DW Español", date: "2026-12-26" },
      { id: "Vvf02Fu_f14", title: "Trump to limit China's AI chip access; Pentagon pressures Cuba", channel: "CBS News", date: "2026-12-26" },
      { id: "6_7qOB_DEyQ", title: "Orlando J. Pérez: \"Los movimientos militares de EE. UU. cerca a cuba hay que tomarlos en serio\"", channel: "FRANCE 24 Español", date: "2026-12-26" },
      { id: "-o6XqnvVabM", title: "U.S. warship spotted off the coast of Cuba", channel: "ABC News", date: "2026-12-26" },
      { id: "oXbpaEFgEQE", title: "Avistan buque de guerra de EE.UU. frente a la costa de Cuba", channel: "CNN en Español", date: "2026-12-26" },
      { id: "sApBflDwXk8", title: "Ukraine truce ends, US warship off Cuba and couriers in Russia’s coldest city", channel: "Reuters", date: "2026-12-26" },
      { id: "cSgj_kgxpw0", title: "US Navy warship spotted off Cuba as tensions rise", channel: "Reuters", date: "2026-12-26" },
      { id: "5pJjip0QCSs", title: "US increasing pressure on Cuba", channel: "ABC News", date: "2026-12-26" },
      { id: "wnljAjGpQK0", title: "U.S. warship spotted near Cuba", channel: "NBC News", date: "2026-12-26" },
      { id: "PDdBbV4S21g", title: "CUBA  Los pasajeros de un crucero avistan un buque de guerra de EE UU frente a la costa cubana", channel: "EL PAÍS", date: "2026-12-26" },
      { id: "sn0umWKgWFU", title: "US warship spotted off Cuban coast • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-26" },
      { id: "HdjKx4Syg5w", title: "Eyewitnesses spot US warship off Cuba | DW News", channel: "DW News", date: "2026-12-26" },
      { id: "75LCsRxur9E", title: "US warship off Cuba as fears of military strike mount", channel: "CNN", date: "2026-12-26" },
      { id: "QIiOfvqlpwM", title: "“Cuba es una nación fallida”: Trump aborda las tensiones con la isla", channel: "CNN en Español", date: "2026-12-25" },
      { id: "gm3jFixg2j8", title: "كوبا: هافانا تعزز استعداداتها الدفاعية وسط مخاوف من تدخّل عسكري أمريكي", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-25" },
      { id: "zSb8jcFEX5A", title: "Trump refuses to rule out military action against Cuba • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-25" },
      { id: "B4htzGNMqNA", title: "Why are tensions high between the US and Cuba right now? #BBCNews", channel: "BBC News", date: "2026-12-25" },
      { id: "SHZ2rs-y7gc", title: "Cuba's crisis: How one farmer survives without tourists | DW News", channel: "DW News", date: "2026-12-25" },
      { id: "EmjOQFSdy9Y", title: "Trump says Marco Rubio has been speaking with Cuba 'a lot'", channel: "Reuters", date: "2026-12-25" },
      { id: "8lIexqZN5VA", title: "Análisis | Cuba “tiene costas bellas”, pero “no petróleo”: la presión de Trump sobre la isla", channel: "CNN en Español", date: "2026-12-25" },
      { id: "h8lsxCVQe0k", title: "\"Veremos qué pasa con CUBA\": DONALD TRUMP #shorts", channel: "EL PAÍS", date: "2026-12-25" },
      { id: "k1zmkK62ZUM", title: "Un buque de guerra estadounidense fue visto frente a las costas de Cuba #shorts", channel: "EL PAÍS", date: "2026-12-25" },
      { id: "vmWm3EGQudY", title: "Cubans face anxious Christmas amid US pressure", channel: "CNN", date: "2026-12-25" },
      { id: "3Ltd1pTGl2s", title: "حصاد 2026: أمريكا اللاتينية بين التدخّل الأمريكي وصعود اليمين", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-25" },
      { id: "r99CMzKadck", title: "Watch: Trump talks to kids about Santa, takes questions from reporters on Cuba, Nvidia and more", channel: "CBS News", date: "2026-12-24" },
      { id: "TFVqiv9IF3c", title: "Comando Sur de EE. UU. realiza maniobras militares militares en Puerto Rico", channel: "DW Español", date: "2026-12-24" },
      { id: "j1sbYYFwUxU", title: "\"Cuba is ready\" for potential U.S. operation, U.N. ambassador says", channel: "CBS News", date: "2026-12-24" },
      { id: "dK9HlocvLwQ", title: "Trump Cites No “Immediate Situation” in Cuba Unless Weapons Are Built", channel: "CNN", date: "2026-12-24" },
      { id: "fwY7ZIOOLfk", title: "Cuba se prepara ante una posible intervención de EE. UU. en vísperas de Navidad", channel: "FRANCE 24 Español", date: "2026-12-24" },
      { id: "7N2BPj3-Zas", title: "Les États-Unis mènent des exercices militaires près de Cuba sur fond de tensions • FRANCE 24", channel: "FRANCE 24", date: "2026-12-24" },
      { id: "OoHgJJtVZsQ", title: "Cubans on edge amid concerns of potential US military operation", channel: "Reuters", date: "2026-12-24" },
      { id: "H0kn7HVaPnk", title: "US military exercises near Cuba fuel fears of possible attack", channel: "CNN", date: "2026-12-23" },
      { id: "6cLicZNXjqk", title: "La presión de EE. UU. asfixia la economía cubana", channel: "DW Español", date: "2026-12-23" },
      { id: "-Ug3nyIDEdE", title: "U.S. increasing military activity near Cuba, sources say", channel: "CBS News", date: "2026-12-23" },
      { id: "gOER179hckI", title: "Trump no descarta una acción militar contra Cuba", channel: "CNN en Español", date: "2026-12-23" },
      { id: "LMTWOfQ_WuU", title: "Why are tensions high between the US and Cuba right now? #BBCNews", channel: "BBC News", date: "2026-12-23" },
      { id: "tuvLZlvQ1cM", title: "Alarma por maniobras militares de EE.UU. cerca de Cuba", channel: "CNN en Español", date: "2026-12-23" },
      { id: "bZGaxtVV-m0", title: "Las claves de las crecientes tensiones entre EE.UU y Cuba", channel: "BBC News Mundo", date: "2026-12-23" },
      { id: "CcODPAG43dM", title: "كوبا في مرمى التصعيد الأمريكي: تدريبات قرب الجزيرة وواشنطن تلوح بخيارات عسكرية", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-23" },
      { id: "tJvKSpCkRCY", title: "US forces stage exercises near Cuba • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-23" },
      { id: "WA9CoofwoUU", title: "“Sería un desastre”: la advertencia de un senador demócrata sobre una invasión de EE.UU. a Cuba", channel: "BBC News Mundo", date: "2026-12-22" },
      { id: "cBeaH_wQwg4", title: "WATCH: Illinois Rep. Jackson urges Trump administration not to invade Cuba", channel: "PBS NewsHour", date: "2026-12-22" },
      { id: "tCY5CDO6sNo", title: "Cuba defiant in face of US intervention threats | DW News", channel: "DW News", date: "2026-12-21" },
      { id: "MBzNyyb1m9k", title: "Mounting US pressure on Cuban government", channel: "ABC News", date: "2026-12-21" },
      { id: "O7GRLhD-IBo", title: "Díaz-Canel promete el “infierno en la tierra para cualquier invasor”", channel: "CNN en Español", date: "2026-12-21" },
      { id: "XcO1mRjyrrg", title: "🔴 DW Noticias 20 diciembre: Cuba promete \"el infierno en la tierra\" si es invadida", channel: "DW Español", date: "2026-12-21" },
      { id: "8PY35xJxZek", title: "Cuba riposte aux menaces de Donald Trump en promettant \"l'enfer sur terre\" à tout agresseur", channel: "FRANCE 24", date: "2026-12-21" },
      { id: "OGJ6ltiOdsc", title: "¿Qué tan probable es una intervención militar estadounidense en Cuba? • FRANCE 24 Español", channel: "FRANCE 24 Español", date: "2026-12-21" },
      { id: "-pXcMT0N2zw", title: "White House ramps pressure to ‘accelerate’ change in Cuba", channel: "NBC News", date: "2026-12-21" },
      { id: "fbqxEWYgiFY", title: "Pressure on Cuba grows", channel: "ABC News", date: "2026-12-21" },
      { id: "-T4cDGJqrgs", title: "Cuba president vows ‘Hell on Earth’ as US plans possible military op", channel: "CNN", date: "2026-12-21" },
      { id: "ZgNH7iys2EY", title: "Cuba prepares to defend itself as tensions with US rise", channel: "CNN", date: "2026-12-21" },
      { id: "CjDg2L7TkA0", title: "Sheinbaum: “Que no haya intervención militar en Cuba”", channel: "CNN en Español", date: "2026-12-21" },
      { id: "xOYDVClrDqo", title: "Cubanos acuden en masa al Santuario de San Lázaro para cumplir promesas y pedir bendiciones", channel: "DW Español", date: "2026-12-21" },
      { id: "nKUgkvBZHEs", title: "Cuba amenaza con el \"infierno en la tierra\" si es invadida", channel: "DW Español", date: "2026-12-21" },
      { id: "pnfSYaDwpwU", title: "What is the Trump administration's end game with Cuba?", channel: "ABC News", date: "2026-12-21" },
      { id: "xocXqy5zvgE", title: "Cuba vows ‘hell on Earth’ for invaders as US plans potential military operation", channel: "CNN", date: "2026-12-20" },
      { id: "fMzmhyohRPw", title: "Cuba y EE.UU. enfrentan su momento más tenso en años", channel: "CNN en Español", date: "2026-12-20" },
      { id: "EwwQ7E6H6Fw", title: "“Están equivocadamente equiparando a Cuba con Venezuela”, dice experto", channel: "CNN en Español", date: "2026-12-20" },
      { id: "gKRqhwIm0o8", title: "رئيس كوبا يتوعد المعتدين \"بالجحيم\" بعد تهديدات ترامب", channel: "فرانس 24 / FRANCE 24 Arabic", date: "2026-12-20" },
      { id: "dMrbbKs11mY", title: "Sen. Andy Kim on Cuba: Trump has learned ‘zero lessons’ since midterm losses", channel: "CNN", date: "2026-12-20" },
      { id: "vBCRBG661dg", title: "Cuba warns of 'hell on earth' if invaded | DW News", channel: "DW News", date: "2026-12-20" },
      { id: "cNaX_Dqortg", title: "🟣 Trump amenaza a Cuba: ¿intervención militar o cambio de régimen negociado?", channel: "DW Español", date: "2026-12-20" },
      { id: "n6ZbwPWbySY", title: "Trump vuelve a amenazar a Cuba mientras colapsa la economía de la isla", channel: "DW Español", date: "2026-12-19" },
      { id: "RhCMtFKR8Jo", title: "Could the US military target Cuba?", channel: "CNN", date: "2026-12-19" },
      { id: "R1Ek9xwIS_c", title: "MAGA turns on Trump, US military plans for Cuba & more | CNN Primetime Roundup", channel: "CNN", date: "2026-12-19" },
      { id: "WGlInEqIlGY", title: "Mike Waltz says if U.S. decides to intervene in Cuba, its people \"will be far better for it\"", channel: "CBS News", date: "2026-12-19" },
      { id: "NijYu9GQ5D4", title: "In Cuba, solar power drive accelerates in face of US oil blockade • FRANCE 24 English", channel: "FRANCE 24 English", date: "2026-12-19" },
      { id: "CNkNfNLO_Vc", title: "Cuba: ciudadanos buscan alternativas ante los apagones y las restricciones petroleras de EE. UU.", channel: "FRANCE 24 Español", date: "2026-12-19" },
      { id: "NglcIwJThJg", title: "Cuba calls for dialogue amid what it calls US ‘aggression' & other stories", channel: "ABC News", date: "2026-12-19" },
      { id: "ynejeXPWK6U", title: "Trump teases regime change as Pentagon reportedly plans Cuba operation", channel: "CNN", date: "2026-12-19" },
      { id: "LZahG7NFiDA", title: "A la falta de medicamentos en Cuba se suma el aumento de problemas de salud mental", channel: "DW Español", date: "2026-12-19" },
      { id: "bQG7TuRgtEY", title: "Juan Miguel Pérez: \"Cuba se encuentra en una vulnerabilidad inédita por los bloqueos de EE. UU.\"", channel: "FRANCE 24 Español", date: "2026-12-19" },
      { id: "svKa9lec1Vw", title: "Watch: Mike Waltz talks Trump administration's plans in Cuba", channel: "CBS News", date: "2026-12-19" },
      { id: "aBtyUvek66I", title: "CUBA se prepara para POSIBLES ATAQUES de ESTADOS UNIDOS ante tensiones con TRUMP | EL PAÍS", channel: "EL PAÍS", date: "2026-12-18" },
      { id: "qXJrojCLiGk", title: "Miles de peregrinos honran a San Lázaro en Cuba", channel: "euronews (en español)", date: "2026-12-18" },
      { id: "5A0seYQY8l4", title: "Miles de peregrinos cubanos se arrastran hasta el santuario de San Lázaro", channel: "euronews (en español)", date: "2026-12-18" },
      { id: "Zc_GpqPSJbs", title: "US military preparing for potential operation in Cuba: Report", channel: "CNN", date: "2026-12-18" },
      { id: "Hq1JiHfdq_M", title: "Varios condenados por cuestiones políticas en Cuba celebran su libertad tras indulto", channel: "DW Español", date: "2026-12-17" },
      { id: "Xv8xKLPLQHY", title: "Growing concerns that Trump could be planning operations in Cuba", channel: "CBS News", date: "2026-12-16" },
      { id: "Zrts4uje_5k", title: "U.S. military plans to send troops to Guantanamo Bay in Cuba", channel: "NBC News", date: "2026-12-16" },
      { id: "IQtgoofSk4Q", title: "WATCH: Trump says he predicts ‘something’s going to happen with Cuba’ in the next 2 years", channel: "PBS NewsHour", date: "2026-12-16" },
      { id: "AdKi2AoF_C0", title: "🟣 Cuba también indulta a cientos de presos bajo la presión de Estados Unidos", channel: "DW Español", date: "2026-12-16" },
      { id: "53WgLzbOoHY", title: "Trump ramps up pressure on Cuba’s leaders | DW News", channel: "DW News", date: "2026-12-16" },
      { id: "1-Vr5hMbtcs", title: "Trump's U.S.-Cuba talks collapsed over \"extortion\" demands, USA Today reports", channel: "CBS News", date: "2026-12-15" },
      { id: "LDN44GGLuaQ", title: "U.S. military action could shake up Cuba before 2027, The Atlantic reports", channel: "CBS News", date: "2026-12-15" },
      { id: "qaH79lA91UY", title: "LIVE: UN briefing on humanitarian situation in Cuba", channel: "Reuters", date: "2026-12-15" },
      { id: "k4OykA6kw-U", title: "Abelardo de la Espriella exige salida inmediata del embajador de Cuba en Colombia • FRANCE 24", channel: "FRANCE 24 Español", date: "2026-12-15" },
      { id: "GdcoqY1-Tc8", title: "De la Espriella anuncia la ruptura formal de relaciones de Colombia con Cuba y Nicaragua", channel: "DW Español", date: "2026-12-15" },
      { id: "o73QqSrYOE0", title: "Colombia anuncia la ruptura de relaciones diplomáticas con Cuba y Nicaragua", channel: "FRANCE 24 Español", date: "2026-12-15" },
      { id: "tuGCCNBGn4U", title: "Trump descarta por ahora intervención en Cuba", channel: "DW Español", date: "2026-12-14" },
      { id: "JVO9dgZplyE", title: "El presidente de Cuba reconoce “ineficiencia interna” en el país", channel: "CNN en Español", date: "2026-12-14" },
      { id: "c7q_HwVK4VQ", title: "🟣 EE. UU. tiene lista una operación militar en Cuba, según medios estadounidenses", channel: "DW Español", date: "2026-12-14" },
      { id: "mFu7yOl6CNo", title: "Cuba reconoce una “ineficiencia interna” mientras Trump continúa presionando a la isla", channel: "CNN en Español", date: "2026-12-14" },
      { id: "D-vBp71GdhM", title: "CUBA | Trump afirma que el país está en una \"situación desesperada\" | EL PAÍS", channel: "EL PAÍS", date: "2026-12-13" },
      { id: "3SKRIJr3GOk", title: "Donald Trump sobre intervención en Cuba Vertical", channel: "EL PAÍS", date: "2026-12-13" },
      { id: "jHcsMLrWXGA", title: "CUBA | Miguel Díaz-Canel reacciona ante el plan de intervención de Estados Unidos en Cuba | EL PAÍS", channel: "EL PAÍS", date: "2026-12-13" },
      { id: "C2fmPN7eGKk", title: "La falta de combustible en Cuba amenaza a las tortugas marinas", channel: "CNN en Español", date: "2026-12-13" },
      { id: "G3odBSLDAUo", title: "EE. UU. presiona a líderes cubanos para exiliarse en Turquía bajo amenaza de invasión, según 'NYT'", channel: "FRANCE 24 Español", date: "2026-12-12" },
      { id: "QKVKG265KNA", title: "Cuba:  el ‘reparto’ conquista la música latinoamericana • FRANCE 24 Español", channel: "FRANCE 24 Español", date: "2026-12-09" },
      { id: "dginCR9R9vU", title: "MARCO RUBIO revela qué espera ESTADOS UNIDOS para el futuro de CUBA #shorts", channel: "EL PAÍS", date: "2026-12-09" },
      { id: "VYsv2PTsrQk", title: "Rubio lays out US plans for Iran, Cuba, and Venezuela in 2027", channel: "CNN", date: "2026-12-09" },
      { id: "KYSU-qdFanA", title: "La CIA dice que autores de operación contra Maduro están ahora en Cuba", channel: "DW Español", date: "2026-12-07" },
      { id: "yDyavuUJ4BE", title: "STEVEN MYLREA: Cronología del piloto que sobrevoló Cuba | EL PAÍS", channel: "EL PAÍS", date: "2026-12-07" },
      { id: "Y7wXF5xS_vY", title: "🟣La CIA dice que los autores de operación contra Maduro trabajan ahora en Cuba", channel: "DW Español", date: "2026-12-07" },
      { id: "jexHeY4li6o", title: "¿Advertencia o propaganda? Jefe de la CIA amenaza a Cuba con la misma operación militar en Venezuela", channel: "FRANCE 24 Español", date: "2026-12-07" },
      { id: "pINqez5o_UM", title: "Leaflet drop over Havana sparks regime outcry | DW News", channel: "DW News", date: "2026-12-06" },
      { id: "E9rCj62_tPk", title: "Una avioneta lanza sobre La Habana panfletos que piden \"la independencia del pueblo cubano\"", channel: "DW Español", date: "2026-12-05" },
      { id: "9_dTanPYUds", title: "Mystery plane drops 'freedom' leaflets over Havana | DW News", channel: "DW News", date: "2026-12-05" },
      { id: "QQntqYj04yQ", title: "Cuba turtle-poaching spikes as fuel shortage grounds patrol boats", channel: "Reuters", date: "2026-12-05" },
      { id: "kvAJxuqGPIw", title: "Cubans react after plane dropped pamphlets over Havana", channel: "Reuters", date: "2026-12-05" },
      { id: "yGIsWWIYEzg", title: "From wreck to riches? Shipwreck sparks Cuban treasure hunt", channel: "Reuters", date: "2026-12-05" },
      { id: "k9r1zWi_CPc", title: "Pilot’s daring Cuba flyover", channel: "NBC News", date: "2026-12-05" },
      { id: "YDWDkaWHbBQ", title: "LIVE: View of Havana as unusual low-flying jet spotted over city", channel: "Reuters", date: "2026-12-04" },
      { id: "DLc0SyE75Xc", title: "Low-flying jet speeds over Cuban capital", channel: "Reuters", date: "2026-12-04" },
      { id: "F1EMpD9FWyc", title: "Plane drops leaflets over Havana calling for free elections in Cuba", channel: "Associated Press", date: "2026-12-04" },
      { id: "fQb27op_WSg", title: "Naufraga un carguero frente a Cuba y los cubanos se apresuran a rescatar lo que encuentran", channel: "DW Español", date: "2026-12-03" },
      { id: "WZKo4oyHodo", title: "Cuban government holds memorial for the 10th anniversary of the death of Fidel Castro", channel: "Associated Press", date: "2026-11-27" }
    ]
  };



  const BBC_LANG = {
    es: { label: "BBC News Mundo", url: "https://www.bbc.com/mundo" },
    en: { label: "BBC News / World Service", url: "https://www.bbc.com/news" },
    fr: { label: "BBC News Afrique", url: "https://www.bbc.com/afrique" },
    de: { label: "BBC World Service languages", url: "https://www.bbc.com/ws/languages" },
    pt: { label: "BBC News Brasil", url: "https://www.bbc.com/portuguese" },
    it: { label: "BBC World Service languages", url: "https://www.bbc.com/ws/languages" },
    ar: { label: "BBC News عربي", url: "https://www.bbc.com/arabic" },
    zh: { label: "BBC News 中文", url: "https://www.bbc.com/zhongwen" }
  };

  const OSNEWS_CHANNEL = "https://www.youtube.com/channel/UCsyOKlZTaQ-6auoVQa_2Dhg";
  const BBC_AUDIO = "https://www.bbc.com/audio/play/live/bbc_world_service";
  const BBC_LANGS = "https://www.bbc.com/ws/languages";

  const MONTHS = {
    es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
    en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    fr: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juill.", "août", "sept.", "oct.", "nov.", "déc."],
    de: ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sep.", "Okt.", "Nov.", "Dez."],
    pt: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
    it: ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"],
    ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
    zh: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"]
  };

  let lang = "es";
  let current = null;

  const $ = (id) => document.getElementById(id);

  function t() { return I18N[lang] || I18N.es; }

  function fmtDate(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    const months = MONTHS[lang] || MONTHS.es;
    if (lang === "zh") return y + "年" + months[m - 1] + d + "日（" + t().timezone + "）";
    if (lang === "en") return months[m - 1] + " " + d + ", " + y + " (" + t().timezone + ")";
    if (lang === "de") return d + ". " + months[m - 1] + " " + y + " (" + t().timezone + ")";
    if (lang === "ar") return d + " " + months[m - 1] + " " + y + " (" + t().timezone + ")";
    return d + " " + months[m - 1] + " " + y + " (" + t().timezone + ")";
  }

  function ytLang() { return YT_CC[lang] || "es"; }

  function embedLive(channelId) {
    const hl = ytLang();
    return "https://www.youtube.com/embed/live_stream?channel=" + encodeURIComponent(channelId) +
      "&cc_load_policy=1&cc_lang_pref=" + encodeURIComponent(hl) + "&hl=" + encodeURIComponent(hl) + "&rel=0";
  }
  function embedVideo(videoId) {
    const hl = ytLang();
    return "https://www.youtube.com/embed/" + encodeURIComponent(videoId) +
      "?cc_load_policy=1&cc_lang_pref=" + encodeURIComponent(hl) + "&hl=" + encodeURIComponent(hl) + "&rel=0";
  }

  function nameOf(ch) { return (ch.name && (ch.name[lang] || ch.name.es)) || ch.id; }

  function sortLives(list) {
    return list.slice().sort((a, b) => {
      const ap = (a.prefer || []).includes(lang) ? 0 : 1;
      const bp = (b.prefer || []).includes(lang) ? 0 : 1;
      return ap - bp;
    });
  }

  function setLang(next) {
    lang = next;
    try { localStorage.setItem("osnews-tv-world-lang", next); } catch (e) {}
    document.documentElement.lang = next;
    document.body.dir = next === "ar" ? "rtl" : "ltr";
    render();
    if (current) play(current, false);
  }

  function play(spec, scroll) {
    current = spec;
    const stage = $("stage");
    const meta = $("now");
    const actions = $("actions");
    const ui = t();
    let title = spec.title || "";
    let source = spec.channel || "";
    let url = "";
    if (spec.type === "yt-live") {
      url = embedLive(spec.channelId || spec.channel);
      title = nameOf(spec.item || spec);
      source = nameOf(spec.item || spec) + " (YouTube)";
    } else if (spec.type === "yt-video") {
      url = embedVideo(spec.videoId);
    }
    if (url) {
      const iframe = document.createElement("iframe");
      iframe.src = url;
      iframe.title = title;
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.allowFullscreen = true;
      stage.innerHTML = "";
      stage.appendChild(iframe);
    } else {
      stage.innerHTML = '<div class="placeholder">' + escapeHtml(ui.emptyLive || ui.choose) + "</div>";
    }
    let line = "<strong>" + escapeHtml(ui.playing) + ":</strong> " + escapeHtml(title);
    if (source) line += "<br><strong>" + escapeHtml(ui.source) + ":</strong> " + escapeHtml(source);
    if (spec.date) line += "<br><strong>" + escapeHtml(ui.published) + ":</strong> " + escapeHtml(fmtDate(spec.date));
    if (spec.kind === "event") line += "<br>" + escapeHtml(ui.eventLive);
    if (spec.kind === "none" || spec.type === "link") line += "<br>" + escapeHtml(ui.linkOnly);
    meta.innerHTML = line;
    actions.innerHTML = "";
    (spec.links || []).forEach(function (link) {
      const a = document.createElement("a");
      a.href = link.href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = link.label;
      actions.appendChild(a);
    });
    if (scroll !== false) stage.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function escapeHtml(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }

  function chip(label, pressed, onClick) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.textContent = label;
    b.setAttribute("aria-pressed", pressed ? "true" : "false");
    b.addEventListener("click", onClick);
    return b;
  }

  function liveLinks(ch, ui) {
    const links = [];
    if (ch.official) links.push({ href: ch.official, label: ui.watchOfficial });
    if (ch.youtube) links.push({ href: ch.youtube, label: ui.watchYoutube });
    return links;
  }

  function render() {
    const ui = t();
    $("tagline").textContent = ui.tagline;
    $("back").textContent = ui.back;
    if ($("lite")) $("lite").textContent = ui.lite;
    if ($("canales")) $("canales").textContent = ui.canales;
    $("h-lang").textContent = ui.language;
    $("h-live").textContent = ui.live;
    $("h-osnews").textContent = ui.osnews;
    $("h-countries").textContent = ui.countries;
    $("china-live-title").textContent = ui.chinaLive;
    $("india-live-title").textContent = ui.indiaLive;
    $("h-cnnbbc").textContent = ui.cnnbbc;
    $("notice").textContent = ui.captions;
    $("missing-title").textContent = ui.missingTitle;
    $("missing-intro").textContent = ui.missingIntro;
    $("authors").textContent = ui.authors;
    $("legal").textContent = ui.legal;
    const miss = $("missing-list");
    miss.innerHTML = "";
    ui.missingItems.forEach(function (item) {
      const li = document.createElement("li");
      li.textContent = item;
      miss.appendChild(li);
    });

    const langs = $("langs");
    langs.innerHTML = "";
    const labels = { es: "ES", en: "EN", fr: "FR", de: "DE", pt: "PT", it: "IT", ar: "العربية", zh: "中文" };
    LANGS.forEach(function (code) {
      langs.appendChild(chip(labels[code], code === lang, function () { setLang(code); }));
    });

    function fillLive(id, filter) {
      const box = $(id);
      box.innerHTML = "";
      sortLives(LIVES.filter(filter)).forEach(function (ch) {
        box.appendChild(chip(nameOf(ch), current && current.id === ch.id, function () {
          play({
            id: ch.id,
            type: ch.type === "yt-live" ? "yt-live" : "link",
            channelId: ch.channel,
            item: ch,
            title: nameOf(ch),
            channel: nameOf(ch),
            kind: ch.kind,
            links: liveLinks(ch, ui)
          });
        }));
      });
    }
    fillLive("live-grid", function (ch) { return ch.group === "live"; });
    fillLive("china-live", function (ch) { return ch.group === "china-live"; });
    fillLive("india-live", function (ch) { return ch.group === "india-live"; });

    const debates = $("debates");
    debates.innerHTML = "";
    debates.appendChild(chip(ui.osnewsChannel, false, function () {
      window.open(OSNEWS_CHANNEL, "_blank", "noopener,noreferrer");
    }));
    DEBATES.forEach(function (d) {
      debates.appendChild(chip(d.title, current && current.videoId === d.id, function () {
        play({
          type: "yt-video",
          videoId: d.id,
          title: d.title,
          channel: "OSNews",
          links: [
            { href: "https://www.youtube.com/watch?v=" + d.id, label: ui.watchYoutube },
            { href: OSNEWS_CHANNEL, label: ui.osnewsChannel }
          ]
        });
      }));
    });

    ["china", "india", "morocco", "cuba"].forEach(function (key) {
      const box = $("news-" + key);
      const label = $( "lab-" + key);
      if (label) label.textContent = ui[key];
      box.innerHTML = "";
      (COUNTRY_NEWS[key] || []).forEach(function (v) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "item";
        b.setAttribute("aria-pressed", current && current.videoId === v.id ? "true" : "false");
        b.innerHTML = escapeHtml(v.title) + "<small>" + escapeHtml(v.channel) + " · " + escapeHtml(fmtDate(v.date)) + "</small>";
        b.addEventListener("click", function () {
          play({
            type: "yt-video",
            videoId: v.id,
            title: v.title,
            channel: v.channel,
            date: v.date,
            links: [{ href: "https://www.youtube.com/watch?v=" + v.id, label: ui.watchYoutube }]
          });
        });
        box.appendChild(b);
      });
    });

    const bbc = BBC_LANG[lang] || BBC_LANG.es;
    $("cnnbbc-links").innerHTML = "";
    function ext(href, label) {
      const a = document.createElement("a");
      a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = label;
      $("cnnbbc-links").appendChild(a);
    }
    ext("https://www.youtube.com/@CNN", "CNN · YouTube");
    ext("https://www.cnn.com/", "CNN.com");
    ext("https://www.youtube.com/@cnnee", "CNN en Español · YouTube");
    ext("https://cnnespanol.cnn.com/", "cnnespanol.cnn.com");
    ext("https://www.youtube.com/@BBCNews", "BBC News · YouTube");
    ext("https://www.youtube.com/@BBCMundo", "BBC News Mundo · YouTube");
    ext("https://www.youtube.com/@BBCWorldService", "BBC World Service · YouTube");
    ext(BBC_AUDIO, ui.listenBbc);
    ext(bbc.url, bbc.label);
    ext(BBC_LANGS, ui.bbcAllLanguages);

    if (!current) {
      $("stage").innerHTML = '<div class="placeholder">' + escapeHtml(ui.choose) + "</div>";
      $("now").textContent = "";
      $("actions").innerHTML = "";
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    try {
      const saved = localStorage.getItem("osnews-tv-world-lang");
      if (LANGS.indexOf(saved) !== -1) lang = saved;
      else {
        const nav = (navigator.language || "es").slice(0, 2).toLowerCase();
        if (LANGS.indexOf(nav) !== -1) lang = nav;
      }
    } catch (e) {}
    document.documentElement.lang = lang;
    document.body.dir = lang === "ar" ? "rtl" : "ltr";
    render();
  });
})();
