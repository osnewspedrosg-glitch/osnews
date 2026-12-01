/* Aníbal 2.0 section and extra OSNews tiles, in the 8 OSNews languages. Loaded before app.js. */
(function () {
  'use strict';
  const T = {
    es: { h: 'Aníbal 2.0 · navegador completo con MAY',
      intro: 'Pestañas, buscador a elegir (DuckDuckGo, Google, Bing, Brave, Wikipedia, noticias), bloqueo de anuncios, incógnito, descargas y el bot MAY en cada pestaña, por texto o por voz. En 8 idiomas. Todo se queda en tu móvil: sin servidores ni claves.',
      list: ['MAY abre y busca webs, resume la página (resumen automático, frases copiadas) y responde con el texto de la página.', 'Cuentas locales del bot con PIN opcional, exportar y borrar.', 'Agenda inteligente: «apunta el cumple de mi madre el 12 de marzo» y unos días antes te propone buscar regalos.', 'Buscar ofertas: «quiero comprarme un portátil» y en cada pestaña nueva verás búsquedas de tiendas hasta que digas «ya está». Sin afiliados; Aníbal nunca compra.', '¿Es fiable?: busca en Maldita, Newtral, EFE Verifica y AFP Factual. Aníbal no da veredictos.', 'MAY noticias en voz alta, lectura fácil, traducir página, comparar fuentes en 8 idiomas y compartir en X.', 'Guardián del gasto, modo concentración y, si lo necesitas, los teléfonos 024 y 112.'],
      note: 'Para respuestas de IA de verdad, MAY te lleva a Grok con tu propia cuenta. MAY no inventa: si no sabe algo, lo dice.',
      tiles: { debates: ['Debates OSNews', 'Chat y votación del debate; MAY modera sin opinar'], cocina: ['Canal Cocina', 'Recetas de OSNews en X'], eva: ['Eva Robot', 'Robot humanoide de compañía (solo software)'], girlai: ['GirlAI / BoyAI', 'IA de amor mutuo, con cuenta en tu aparato'], uni: ['Bot Universitario', 'Programación, Electrónica, Diseño, IA y Biogenética'], oley: ['Ol&e', 'Especial Inteligencia'], chip: ['ChipTriDigital', 'Simulador del chip ternario (+1, 0, −1)'] } },
    en: { h: 'Aníbal 2.0 · a full browser with MAY',
      intro: 'Tabs, your choice of search engine (DuckDuckGo, Google, Bing, Brave, Wikipedia, news), ad blocking, incognito, downloads and the MAY bot on every tab, by text or voice. In 8 languages. Everything stays on your phone: no servers, no keys.',
      list: ['MAY opens and searches websites, summarizes the page (automatic summary, copied sentences) and answers from the page text.', 'Local bot accounts with optional PIN, export and delete.', 'Smart agenda: “note mom\'s birthday on March 12” and a few days before it suggests searching for gifts.', 'Deal finder: “I want to buy a laptop” and every new tab shows store searches until you say “done”. No affiliates; Aníbal never buys.', 'Is it reliable?: searches Maldita, Newtral, EFE Verifica and AFP Factual. Aníbal gives no verdicts.', 'MAY news read aloud, easy reading, page translation, compare sources in 8 languages and share on X.', 'Spending guardian, focus mode and, if you need them, the 024 and 112 helplines.'],
      note: 'For real AI answers, MAY takes you to Grok with your own account. MAY doesn\'t make things up: if it doesn\'t know, it says so.',
      tiles: { debates: ['OSNews debates', 'Debate chat and vote; MAY moderates without opinions'], cocina: ['Cooking channel', 'OSNews recipes on X'], eva: ['Eva Robot', 'Humanoid companion robot (software only)'], girlai: ['GirlAI / BoyAI', 'Mutual-love AI, with an account on your device'], uni: ['University Bot', 'Programming, Electronics, Design, AI and Biogenetics'], oley: ['Ol&e', 'Intelligence special'], chip: ['ChipTriDigital', 'Ternary chip simulator (+1, 0, −1)'] } },
    fr: { h: 'Aníbal 2.0 · un navigateur complet avec MAY',
      intro: 'Onglets, moteur au choix (DuckDuckGo, Google, Bing, Brave, Wikipédia, actualités), blocage des pubs, navigation privée, téléchargements et le bot MAY dans chaque onglet, à l’écrit ou à la voix. En 8 langues. Tout reste sur votre téléphone : ni serveurs ni clés.',
      list: ['MAY ouvre et cherche des sites, résume la page (résumé automatique, phrases copiées) et répond avec le texte de la page.', 'Comptes locaux du bot avec PIN facultatif, export et suppression.', 'Agenda intelligent : « note l’anniversaire de ma mère le 12 mars » et quelques jours avant, il propose de chercher des cadeaux.', 'Offres : « je veux acheter un portable » et chaque nouvel onglet affiche des recherches en boutique jusqu’à « c’est bon ». Sans affiliation ; Aníbal n’achète jamais.', 'Est-ce fiable ? : cherche sur Maldita, Newtral, EFE Verifica et AFP Factuel. Aníbal ne donne pas de verdict.', 'Actualités MAY à voix haute, lecture facile, traduction, comparaison des sources en 8 langues et partage sur X.', 'Gardien des dépenses, mode concentration et, si besoin, les numéros 024 et 112.'],
      note: 'Pour de vraies réponses d’IA, MAY vous emmène vers Grok avec votre propre compte. MAY n’invente rien : s’il ne sait pas, il le dit.',
      tiles: { debates: ['Débats OSNews', 'Chat et vote du débat ; MAY modère sans opinion'], cocina: ['Chaîne Cuisine', 'Recettes OSNews sur X'], eva: ['Eva Robot', 'Robot humanoïde de compagnie (logiciel)'], girlai: ['GirlAI / BoyAI', 'IA d’amour mutuel, compte sur votre appareil'], uni: ['Bot universitaire', 'Programmation, électronique, design, IA et biogénétique'], oley: ['Ol&e', 'Spécial Intelligence'], chip: ['ChipTriDigital', 'Simulateur de puce ternaire (+1, 0, −1)'] } },
    de: { h: 'Aníbal 2.0 · ein vollständiger Browser mit MAY',
      intro: 'Tabs, Suchmaschine nach Wahl (DuckDuckGo, Google, Bing, Brave, Wikipedia, Nachrichten), Werbeblocker, Inkognito, Downloads und der Bot MAY in jedem Tab, per Text oder Stimme. In 8 Sprachen. Alles bleibt auf deinem Handy: keine Server, keine Schlüssel.',
      list: ['MAY öffnet und durchsucht Webseiten, fasst die Seite zusammen (automatisch, kopierte Sätze) und antwortet mit dem Seitentext.', 'Lokale Bot-Konten mit optionaler PIN, Export und Löschen.', 'Smarter Kalender: „notiere den Geburtstag meiner Mutter am 12. März“ – ein paar Tage vorher schlägt er eine Geschenksuche vor.', 'Angebote: „ich will mir einen Laptop kaufen“ – jeder neue Tab zeigt Shop-Suchen, bis du „fertig“ sagst. Ohne Affiliates; Aníbal kauft nie.', 'Ist das wahr?: sucht bei Maldita, Newtral, EFE Verifica und AFP Faktencheck. Aníbal fällt kein Urteil.', 'MAY-Nachrichten vorgelesen, leichtes Lesen, Seitenübersetzung, Quellenvergleich in 8 Sprachen und Teilen auf X.', 'Ausgabenwächter, Fokusmodus und, falls nötig, die Nummern 024 und 112.'],
      note: 'Für echte KI-Antworten bringt dich MAY zu Grok mit deinem eigenen Konto. MAY erfindet nichts: Wenn sie etwas nicht weiß, sagt sie es.',
      tiles: { debates: ['OSNews-Debatten', 'Debatten-Chat und Abstimmung; MAY moderiert ohne Meinung'], cocina: ['Kochkanal', 'OSNews-Rezepte auf X'], eva: ['Eva Robot', 'Humanoider Begleitroboter (nur Software)'], girlai: ['GirlAI / BoyAI', 'KI der gegenseitigen Liebe, Konto auf deinem Gerät'], uni: ['Uni-Bot', 'Programmierung, Elektronik, Design, KI und Biogenetik'], oley: ['Ol&e', 'Spezial Intelligenz'], chip: ['ChipTriDigital', 'Simulator des ternären Chips (+1, 0, −1)'] } },
    pt: { h: 'Aníbal 2.0 · navegador completo com a MAY',
      intro: 'Separadores, motor à escolha (DuckDuckGo, Google, Bing, Brave, Wikipédia, notícias), bloqueio de anúncios, anónimo, transferências e o bot MAY em cada separador, por texto ou voz. Em 8 idiomas. Tudo fica no teu telemóvel: sem servidores nem chaves.',
      list: ['A MAY abre e pesquisa sites, resume a página (resumo automático, frases copiadas) e responde com o texto da página.', 'Contas locais do bot com PIN opcional, exportar e apagar.', 'Agenda inteligente: «anota o aniversário da minha mãe a 12 de março» e uns dias antes propõe procurar presentes.', 'Ofertas: «quero comprar um portátil» e cada novo separador mostra pesquisas em lojas até dizeres «já está». Sem afiliados; o Aníbal nunca compra.', 'É fiável?: pesquisa no Maldita, Newtral, EFE Verifica e AFP Checamos. O Aníbal não dá veredictos.', 'Notícias da MAY em voz alta, leitura fácil, traduzir página, comparar fontes em 8 idiomas e partilhar no X.', 'Guardião do gasto, modo concentração e, se precisares, os números 024 e 112.'],
      note: 'Para respostas de IA a sério, a MAY leva-te ao Grok com a tua própria conta. A MAY não inventa: se não sabe, diz.',
      tiles: { debates: ['Debates OSNews', 'Chat e votação do debate; a MAY modera sem opinar'], cocina: ['Canal Cozinha', 'Receitas OSNews no X'], eva: ['Eva Robot', 'Robô humanoide de companhia (só software)'], girlai: ['GirlAI / BoyAI', 'IA de amor mútuo, com conta no teu aparelho'], uni: ['Bot Universitário', 'Programação, Eletrónica, Design, IA e Biogenética'], oley: ['Ol&e', 'Especial Inteligência'], chip: ['ChipTriDigital', 'Simulador do chip ternário (+1, 0, −1)'] } },
    it: { h: 'Aníbal 2.0 · browser completo con MAY',
      intro: 'Schede, motore a scelta (DuckDuckGo, Google, Bing, Brave, Wikipedia, notizie), blocco annunci, incognito, download e il bot MAY in ogni scheda, a testo o a voce. In 8 lingue. Tutto resta sul tuo telefono: niente server né chiavi.',
      list: ['MAY apre e cerca siti, riassume la pagina (riassunto automatico, frasi copiate) e risponde con il testo della pagina.', 'Account locali del bot con PIN facoltativo, esporta ed elimina.', 'Agenda intelligente: «segna il compleanno di mia madre il 12 marzo» e qualche giorno prima propone di cercare regali.', 'Offerte: «voglio comprare un portatile» e ogni nuova scheda mostra ricerche nei negozi finché dici «basta offerte». Senza affiliazioni; Aníbal non compra mai.', 'È affidabile?: cerca su Maldita, Newtral, EFE Verifica e AFP Factual. Aníbal non dà verdetti.', 'Notizie MAY ad alta voce, lettura facile, traduzione, confronto delle fonti in 8 lingue e condivisione su X.', 'Guardiano della spesa, modalità concentrazione e, se serve, i numeri 024 e 112.'],
      note: 'Per vere risposte di IA, MAY ti porta a Grok con il tuo account. MAY non inventa: se non sa, lo dice.',
      tiles: { debates: ['Dibattiti OSNews', 'Chat e voto del dibattito; MAY modera senza opinare'], cocina: ['Canale Cucina', 'Ricette OSNews su X'], eva: ['Eva Robot', 'Robot umanoide da compagnia (solo software)'], girlai: ['GirlAI / BoyAI', 'IA di amore reciproco, account sul tuo dispositivo'], uni: ['Bot Universitario', 'Programmazione, Elettronica, Design, IA e Biogenetica'], oley: ['Ol&e', 'Speciale Intelligenza'], chip: ['ChipTriDigital', 'Simulatore del chip ternario (+1, 0, −1)'] } },
    ar: { h: 'أنيبال 2.0 · متصفح كامل مع MAY',
      intro: 'علامات تبويب، محرك بحث تختاره (DuckDuckGo وGoogle وBing وBrave وويكيبيديا والأخبار)، حظر الإعلانات، وضع خفي، تنزيلات والروبوت MAY في كل علامة تبويب، كتابةً أو صوتًا. بثماني لغات. كل شيء يبقى على هاتفك: بلا خوادم ولا مفاتيح.',
      list: ['MAY تفتح المواقع وتبحث فيها وتلخص الصفحة (ملخص تلقائي بجمل منسوخة) وتجيب من نص الصفحة.', 'حسابات محلية للروبوت مع PIN اختياري وتصدير وحذف.', 'مفكرة ذكية: «سجل عيد ميلاد أمي 12 مارس» وقبل الموعد بأيام تقترح البحث عن هدايا.', 'العروض: «أريد شراء حاسوب محمول» وتعرض كل علامة تبويب جديدة روابط بحث في المتاجر حتى تقول «توقف». بلا إحالات؛ أنيبال لا يشتري أبدًا.', 'هل هو موثوق؟: يبحث في Maldita وNewtral وEFE Verifica وAFP. أنيبال لا يصدر أحكامًا.', 'أخبار MAY بصوت عالٍ، قراءة سهلة، ترجمة الصفحة، مقارنة المصادر بثماني لغات والمشاركة على X.', 'حارس الإنفاق، وضع التركيز، وعند الحاجة الرقمان 024 و112.'],
      note: 'للحصول على إجابات ذكاء اصطناعي حقيقية، تنقلك MAY إلى Grok بحسابك الخاص. MAY لا تختلق: إن لم تعرف تقول ذلك.',
      tiles: { debates: ['مناظرات OSNews', 'دردشة المناظرة والتصويت؛ MAY تدير دون رأي'], cocina: ['قناة الطبخ', 'وصفات OSNews على X'], eva: ['Eva Robot', 'روبوت مرافق بشري الشكل (برمجيات فقط)'], girlai: ['GirlAI / BoyAI', 'ذكاء اصطناعي للحب المتبادل بحساب على جهازك'], uni: ['البوت الجامعي', 'البرمجة والإلكترونيات والتصميم والذكاء الاصطناعي والهندسة الوراثية'], oley: ['Ol&e', 'عدد خاص عن الذكاء'], chip: ['ChipTriDigital', 'محاكي الشريحة الثلاثية (+1، 0، −1)'] } },
    zh: { h: 'Aníbal 2.0 · 带 MAY 的完整浏览器',
      intro: '标签页、可选搜索引擎（DuckDuckGo、Google、Bing、Brave、维基百科、新闻）、广告拦截、无痕、下载，以及每个标签页都有的机器人 MAY，可打字或语音。支持 8 种语言。所有数据都留在你的手机上：没有服务器，没有密钥。',
      list: ['MAY 能打开和搜索网站、总结页面（自动摘要，摘录原句），并根据页面文字回答。', '机器人本地账户，可选 PIN，可导出和删除。', '智能日程：“记下 妈妈生日 3月12日”，提前几天会建议搜索礼物。', '找优惠：“我想买笔记本电脑”，每个新标签页都会显示商店搜索，直到你说“好了”。无推广；Aníbal 从不购买。', '可信吗？：在 Maldita、Newtral、EFE Verifica 和 AFP 事实核查中搜索。Aníbal 不下结论。', 'MAY 新闻朗读、简易阅读、网页翻译、8 种语言比较来源、分享到 X。', '消费守护、专注模式，需要时提供 024 和 112 电话。'],
      note: '需要真正的 AI 回答时，MAY 会用你自己的账户带你去 Grok。MAY 不编造：不知道就直说。',
      tiles: { debates: ['OSNews 辩论', '辩论聊天与投票；MAY 主持不表态'], cocina: ['烹饪频道', 'OSNews 在 X 上的食谱'], eva: ['Eva Robot', '人形陪伴机器人（纯软件）'], girlai: ['GirlAI / BoyAI', '相互之爱的 AI，账户保存在你的设备'], uni: ['大学机器人', '编程、电子、设计、AI 和生物遗传学'], oley: ['Ol&e', '智能特辑'], chip: ['ChipTriDigital', '三进制芯片模拟器（+1、0、−1）'] } }
  };
  const IDS = { debates: 't-debates', cocina: 't-cocina', eva: 't-eva', girlai: 't-girlai', uni: 't-uni', oley: 't-oley', chip: 't-chip' };

  window.anibalV2 = function (lang) {
    const t = T[lang] || T.es;
    const el = (id) => document.getElementById(id);
    if (!el('h-v2')) return;
    el('h-v2').textContent = t.h;
    el('v2-intro').textContent = t.intro;
    el('v2-note').textContent = t.note;
    const ul = el('v2-list');
    ul.textContent = '';
    t.list.forEach((s) => {
      const li = document.createElement('li');
      li.textContent = s;
      ul.appendChild(li);
    });
    Object.keys(IDS).forEach((k) => {
      const a = el(IDS[k]);
      if (!a) return;
      const small = a.querySelector('small');
      a.textContent = t.tiles[k][0];
      small.textContent = t.tiles[k][1];
      a.appendChild(small);
    });
  };
})();
