/* Pregunta a Grok · OSNews — solo abre Grok o X con la cuenta del usuario. Sin API, sin claves, sin respuestas inventadas. */
(function () {
  "use strict";

  var C = window.PreguntaGrokCuentas;
  var U = window.PreguntaGrokUrls;
  var LANG_KEY = "osnews-pregunta-grok-lang-v1";

  var LANGS = [
    { id: "es", label: "Español", dir: "ltr", speech: "es-ES" },
    { id: "en", label: "English", dir: "ltr", speech: "en-US" },
    { id: "fr", label: "Français", dir: "ltr", speech: "fr-FR" },
    { id: "de", label: "Deutsch", dir: "ltr", speech: "de-DE" },
    { id: "pt", label: "Português", dir: "ltr", speech: "pt-PT" },
    { id: "it", label: "Italiano", dir: "ltr", speech: "it-IT" },
    { id: "ar", label: "العربية", dir: "rtl", speech: "ar-SA" },
    { id: "zh", label: "中文", dir: "ltr", speech: "zh-CN" }
  ];

  var T = {
    es: {
      title: "Pregunta a Grok · OSNews",
      tagline: "Escribes aquí. Grok responde en Grok, con tu propia cuenta.",
      welcome: "Hola, soy MAY. Puedes escribir o dictar tu pregunta y abrirla en Grok con tu cuenta de Grok o de X. OSNews no ve lo que Grok te responda, ni guarda claves, ni paga nada.",
      welcomeName: "Hola {n}, soy MAY. Puedes escribir o dictar tu pregunta y abrirla en Grok con tu cuenta. OSNews no ve las respuestas.",
      notice: "Grok responde en Grok, con tu cuenta. Esta app no muestra respuestas de Grok porque no las recibe. Si grok.com no rellena la pregunta, ya la tienes copiada para pegarla.",
      help: "En España: 024, línea de atención a la conducta suicida (gratis, 24 horas) y 112 en emergencias.",
      help024: "024, línea de atención a la conducta suicida",
      lang: "Idioma",
      accounts: "Cuentas en este aparato",
      guest: "Estás como invitado. El historial se queda en este aparato hasta que lo borres.",
      activeAs: "Cuenta activa: {n}",
      locked: "La cuenta «{n}» está bloqueada. Escribe el PIN local para abrirla.",
      createAccount: "Crear cuenta local",
      name: "Tu nombre o apodo",
      pinOptional: "PIN local (opcional, 4 a 8 cifras)",
      pinHint: "El PIN se queda en este aparato. No es una contraseña de internet.",
      create: "Crear",
      cancel: "Cancelar",
      unlock: "Abrir",
      pin: "PIN local",
      logout: "Cerrar esta cuenta",
      guestBtn: "Seguir como invitado",
      exportAccount: "Exportar cuenta",
      importAccount: "Importar cuenta",
      deleteAccount: "Borrar cuenta",
      confirmDelete: "¿Borrar esta cuenta y su historial en este aparato? No se puede deshacer.",
      maxAccounts: "En este aparato caben como máximo 12 cuentas locales.",
      question: "Tu pregunta",
      placeholder: "Escribe lo que quieres preguntar a Grok…",
      voice: "Dictar",
      voiceOff: "El dictado no está disponible en este navegador.",
      voiceListening: "Te escucho… pulsa de nuevo para parar.",
      voiceError: "No he podido usar el micrófono. Puedes escribir la pregunta.",
      topics: "Ayuda para formular",
      noticias: "Noticias",
      ciencia: "Ciencia",
      cocina: "Cocina",
      tecnologia: "Tecnología",
      salud: "Salud general",
      apps: "Ayuda con apps",
      saludNote: "La ayuda de salud es general e informativa. No es un diagnóstico ni un consejo médico. Si te encuentras mal, acude a un profesional o llama al 112. En España, el 024 atiende la conducta suicida, gratis y 24 horas.",
      askGrok: "Preguntar en Grok",
      openApp: "Abrir app Grok",
      askOnX: "Preguntar a @grok en X",
      needQuestion: "Escribe o dicta una pregunta primero.",
      tooLong: "La pregunta es muy larga para el enlace. Acórtala un poco, o cópiala y pégala en Grok.",
      copied: "Pregunta copiada. Si Grok no la rellena, pégala allí.",
      copyFail: "No he podido copiarla. Ábrela en Grok o pégala tú.",
      openedGrok: "Has abierto Grok con tu cuenta. La respuesta aparece allí, no aquí. OSNews no la ve.",
      openedX: "Se abre el borrador en X con «@grok» y tu pregunta. Lo publicas tú, si quieres.",
      history: "Tu historial de preguntas",
      historyHint: "Solo se guardan las preguntas que escribes tú, en este aparato. Nunca las respuestas de Grok.",
      emptyHistory: "Aún no hay preguntas en este aparato.",
      exportHistory: "Exportar historial",
      deleteHistory: "Borrar historial",
      confirmDeleteHistory: "¿Borrar el historial de preguntas de este aparato? No se puede deshacer.",
      reuse: "Reutilizar",
      visits: "Visitas",
      uses: "Usos de la app",
      localUses: "En este aparato",
      na: "No disponible",
      counterNote: "Contador anónimo de visitas y usos (GoatCounter), sin cookies ni datos personales. Solo anota que alguien abrió o usó la app, nunca el texto de la pregunta. Si no se puede contar, pone «No disponible».",
      authors: "Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok",
      back: "Volver a OSNews",
      hub: "Apps OSNews",
      otherApps: "Otras apps OSNews",
      speakWelcome: "Escuchar a MAY",
      importOk: "Cuenta importada en este aparato.",
      importFail: "Ese archivo no parece una cuenta de Pregunta a Grok.",
      created: "Cuenta creada en este aparato.",
      deleted: "Cuenta borrada en este aparato.",
      histDeleted: "Historial borrado en este aparato.",
      histExported: "Historial exportado.",
      accExported: "Cuenta exportada."
    },
    en: {
      title: "Ask Grok · OSNews",
      tagline: "You write here. Grok answers in Grok, with your own account.",
      welcome: "Hello, I am MAY. You can type or dictate your question and open it in Grok with your Grok or X account. OSNews cannot see Grok’s answer, stores no keys and pays nothing.",
      welcomeName: "Hello {n}, I am MAY. You can type or dictate your question and open it in Grok with your account. OSNews cannot see the answers.",
      notice: "Grok answers in Grok, with your account. This app does not show Grok’s answers because it never receives them. If grok.com does not fill in the question, it is already copied for you to paste.",
      help: "In Spain: 024, the suicide-prevention helpline (free, 24 hours) and 112 in emergencies.",
      help024: "024, suicide-prevention helpline",
      lang: "Language",
      accounts: "Accounts on this device",
      guest: "You are using the app as a guest. The history stays on this device until you delete it.",
      activeAs: "Active account: {n}",
      locked: "The account “{n}” is locked. Enter the local PIN to open it.",
      createAccount: "Create a local account",
      name: "Your name or nickname",
      pinOptional: "Local PIN (optional, 4 to 8 digits)",
      pinHint: "The PIN stays on this device. It is not an internet password.",
      create: "Create",
      cancel: "Cancel",
      unlock: "Open",
      pin: "Local PIN",
      logout: "Close this account",
      guestBtn: "Continue as guest",
      exportAccount: "Export account",
      importAccount: "Import account",
      deleteAccount: "Delete account",
      confirmDelete: "Delete this account and its history on this device? This cannot be undone.",
      maxAccounts: "This device can hold at most 12 local accounts.",
      question: "Your question",
      placeholder: "Write what you want to ask Grok…",
      voice: "Dictate",
      voiceOff: "Dictation is not available in this browser.",
      voiceListening: "Listening… tap again to stop.",
      voiceError: "I could not use the microphone. You can type the question.",
      topics: "Help with wording",
      noticias: "News",
      ciencia: "Science",
      cocina: "Cooking",
      tecnologia: "Technology",
      salud: "General health",
      apps: "Help with apps",
      saludNote: "Health help is general and informative. It is not a diagnosis or medical advice. If you feel unwell, see a professional or call 112. In Spain, 024 helps with suicidal thoughts, free and 24 hours a day.",
      askGrok: "Ask in Grok",
      openApp: "Open the Grok app",
      askOnX: "Ask @grok on X",
      needQuestion: "Type or dictate a question first.",
      tooLong: "The question is too long for the link. Shorten it a little, or copy and paste it in Grok.",
      copied: "Question copied. If Grok does not fill it in, paste it there.",
      copyFail: "I could not copy it. Open it in Grok or paste it yourself.",
      openedGrok: "You have opened Grok with your account. The answer appears there, not here. OSNews cannot see it.",
      openedX: "This opens a draft on X with “@grok” and your question. You post it yourself, if you want.",
      history: "Your question history",
      historyHint: "Only the questions you write are stored, on this device. Never Grok’s answers.",
      emptyHistory: "There are no questions on this device yet.",
      exportHistory: "Export history",
      deleteHistory: "Delete history",
      confirmDeleteHistory: "Delete the question history on this device? This cannot be undone.",
      reuse: "Reuse",
      visits: "Visits",
      uses: "App uses",
      localUses: "On this device",
      na: "Not available",
      counterNote: "Anonymous visit and usage counter (GoatCounter), with no cookies or personal data. It only notes that someone opened or used the app, never the text of the question. If it cannot count, it shows “Not available”.",
      authors: "Authors: Pedro Sánchez Gómez (Mar Menor) and his Grok bot",
      back: "Back to OSNews",
      hub: "OSNews apps",
      otherApps: "Other OSNews apps",
      speakWelcome: "Listen to MAY",
      importOk: "Account imported on this device.",
      importFail: "That file does not look like an Ask Grok account.",
      created: "Account created on this device.",
      deleted: "Account deleted on this device.",
      histDeleted: "History deleted on this device.",
      histExported: "History exported.",
      accExported: "Account exported."
    },
    fr: {
      title: "Demander à Grok · OSNews",
      tagline: "Tu écris ici. Grok répond dans Grok, avec ton propre compte.",
      welcome: "Bonjour, je suis MAY. Tu peux écrire ou dicter ta question et l’ouvrir dans Grok avec ton compte Grok ou X. OSNews ne voit pas la réponse de Grok, ne garde aucune clé et ne paie rien.",
      welcomeName: "Bonjour {n}, je suis MAY. Tu peux écrire ou dicter ta question et l’ouvrir dans Grok avec ton compte. OSNews ne voit pas les réponses.",
      notice: "Grok répond dans Grok, avec ton compte. Cette appli n’affiche pas les réponses de Grok, car elle ne les reçoit pas. Si grok.com ne remplit pas la question, elle est déjà copiée pour que tu la colles.",
      help: "En Espagne : 024, ligne d’écoute pour la conduite suicidaire (gratuite, 24 h) et 112 en urgence.",
      help024: "024, ligne d’écoute pour la conduite suicidaire",
      lang: "Langue",
      accounts: "Comptes sur cet appareil",
      guest: "Tu es en invité. L’historique reste sur cet appareil jusqu’à ce que tu l’effaces.",
      activeAs: "Compte actif : {n}",
      locked: "Le compte « {n} » est verrouillé. Saisis le code PIN local pour l’ouvrir.",
      createAccount: "Créer un compte local",
      name: "Ton nom ou surnom",
      pinOptional: "PIN local (facultatif, 4 à 8 chiffres)",
      pinHint: "Le PIN reste sur cet appareil. Ce n’est pas un mot de passe internet.",
      create: "Créer",
      cancel: "Annuler",
      unlock: "Ouvrir",
      pin: "PIN local",
      logout: "Fermer ce compte",
      guestBtn: "Continuer en invité",
      exportAccount: "Exporter le compte",
      importAccount: "Importer un compte",
      deleteAccount: "Supprimer le compte",
      confirmDelete: "Supprimer ce compte et son historique sur cet appareil ? C’est irréversible.",
      maxAccounts: "Cet appareil peut contenir au plus 12 comptes locaux.",
      question: "Ta question",
      placeholder: "Écris ce que tu veux demander à Grok…",
      voice: "Dicter",
      voiceOff: "La dictée n’est pas disponible dans ce navigateur.",
      voiceListening: "Je t’écoute… appuie encore pour arrêter.",
      voiceError: "Je n’ai pas pu utiliser le micro. Tu peux écrire la question.",
      topics: "Aide pour formuler",
      noticias: "Actualités",
      ciencia: "Science",
      cocina: "Cuisine",
      tecnologia: "Technologie",
      salud: "Santé générale",
      apps: "Aide avec les applis",
      saludNote: "L’aide santé est générale et informative. Ce n’est ni un diagnostic ni un avis médical. Si tu te sens mal, consulte un professionnel ou appelle le 112. En Espagne, le 024 écoute la conduite suicidaire, gratuitement et 24 h sur 24.",
      askGrok: "Demander dans Grok",
      openApp: "Ouvrir l’appli Grok",
      askOnX: "Demander à @grok sur X",
      needQuestion: "Écris ou dicte d’abord une question.",
      tooLong: "La question est trop longue pour le lien. Raccourcis-la un peu, ou copie-la et colle-la dans Grok.",
      copied: "Question copiée. Si Grok ne la remplit pas, colle-la là-bas.",
      copyFail: "Je n’ai pas pu la copier. Ouvre-la dans Grok ou colle-la toi-même.",
      openedGrok: "Tu as ouvert Grok avec ton compte. La réponse apparaît là-bas, pas ici. OSNews ne la voit pas.",
      openedX: "Cela ouvre un brouillon sur X avec « @grok » et ta question. C’est toi qui le publies, si tu le veux.",
      history: "Ton historique de questions",
      historyHint: "Seules les questions que tu écris sont enregistrées, sur cet appareil. Jamais les réponses de Grok.",
      emptyHistory: "Il n’y a pas encore de questions sur cet appareil.",
      exportHistory: "Exporter l’historique",
      deleteHistory: "Effacer l’historique",
      confirmDeleteHistory: "Effacer l’historique des questions sur cet appareil ? C’est irréversible.",
      reuse: "Réutiliser",
      visits: "Visites",
      uses: "Usages de l’appli",
      localUses: "Sur cet appareil",
      na: "Non disponible",
      counterNote: "Compteur anonyme de visites et d’usages (GoatCounter), sans cookies ni données personnelles. Il note seulement que quelqu’un a ouvert ou utilisé l’appli, jamais le texte de la question. S’il ne peut pas compter, il affiche « Non disponible ».",
      authors: "Auteurs : Pedro Sánchez Gómez (Mar Menor) et son bot de Grok",
      back: "Retour à OSNews",
      hub: "Applis OSNews",
      otherApps: "Autres applis OSNews",
      speakWelcome: "Écouter MAY",
      importOk: "Compte importé sur cet appareil.",
      importFail: "Ce fichier ne semble pas être un compte Demander à Grok.",
      created: "Compte créé sur cet appareil.",
      deleted: "Compte supprimé sur cet appareil.",
      histDeleted: "Historique effacé sur cet appareil.",
      histExported: "Historique exporté.",
      accExported: "Compte exporté."
    },
    de: {
      title: "Grok fragen · OSNews",
      tagline: "Du schreibst hier. Grok antwortet in Grok, mit deinem eigenen Konto.",
      welcome: "Hallo, ich bin MAY. Du kannst deine Frage schreiben oder diktieren und in Grok mit deinem Grok- oder X-Konto öffnen. OSNews sieht Groks Antwort nicht, speichert keine Schlüssel und zahlt nichts.",
      welcomeName: "Hallo {n}, ich bin MAY. Du kannst deine Frage schreiben oder diktieren und in Grok mit deinem Konto öffnen. OSNews sieht die Antworten nicht.",
      notice: "Grok antwortet in Grok, mit deinem Konto. Diese App zeigt keine Grok-Antworten, weil sie sie nicht erhält. Wenn grok.com die Frage nicht einträgt, ist sie schon kopiert, damit du sie einfügen kannst.",
      help: "In Spanien: 024, Beratung bei Suizidgedanken (kostenlos, 24 Stunden) und 112 im Notfall.",
      help024: "024, Beratung bei Suizidgedanken",
      lang: "Sprache",
      accounts: "Konten auf diesem Gerät",
      guest: "Du nutzt die App als Gast. Der Verlauf bleibt auf diesem Gerät, bis du ihn löschst.",
      activeAs: "Aktives Konto: {n}",
      locked: "Das Konto „{n}“ ist gesperrt. Gib die lokale PIN ein, um es zu öffnen.",
      createAccount: "Lokales Konto anlegen",
      name: "Dein Name oder Spitzname",
      pinOptional: "Lokale PIN (optional, 4 bis 8 Ziffern)",
      pinHint: "Die PIN bleibt auf diesem Gerät. Es ist kein Internet-Passwort.",
      create: "Anlegen",
      cancel: "Abbrechen",
      unlock: "Öffnen",
      pin: "Lokale PIN",
      logout: "Dieses Konto schließen",
      guestBtn: "Als Gast weitermachen",
      exportAccount: "Konto exportieren",
      importAccount: "Konto importieren",
      deleteAccount: "Konto löschen",
      confirmDelete: "Dieses Konto und seinen Verlauf auf diesem Gerät löschen? Das lässt sich nicht rückgängig machen.",
      maxAccounts: "Auf diesem Gerät passen höchstens 12 lokale Konten.",
      question: "Deine Frage",
      placeholder: "Schreib, was du Grok fragen möchtest…",
      voice: "Diktieren",
      voiceOff: "Diktieren ist in diesem Browser nicht verfügbar.",
      voiceListening: "Ich höre zu… tippe erneut zum Stoppen.",
      voiceError: "Ich konnte das Mikrofon nicht nutzen. Du kannst die Frage schreiben.",
      topics: "Hilfe beim Formulieren",
      noticias: "Nachrichten",
      ciencia: "Wissenschaft",
      cocina: "Kochen",
      tecnologia: "Technik",
      salud: "Allgemeine Gesundheit",
      apps: "Hilfe bei Apps",
      saludNote: "Gesundheitshilfe ist allgemein und informativ. Sie ist keine Diagnose und kein medizinischer Rat. Wenn du dich schlecht fühlst, wende dich an eine Fachkraft oder rufe 112 an. In Spanien hilft 024 bei Suizidgedanken, kostenlos und rund um die Uhr.",
      askGrok: "In Grok fragen",
      openApp: "Grok-App öffnen",
      askOnX: "@grok auf X fragen",
      needQuestion: "Schreib oder diktiere zuerst eine Frage.",
      tooLong: "Die Frage ist zu lang für den Link. Kürze sie etwas oder kopiere sie und füge sie in Grok ein.",
      copied: "Frage kopiert. Wenn Grok sie nicht einträgt, füge sie dort ein.",
      copyFail: "Ich konnte sie nicht kopieren. Öffne sie in Grok oder füge sie selbst ein.",
      openedGrok: "Du hast Grok mit deinem Konto geöffnet. Die Antwort erscheint dort, nicht hier. OSNews sieht sie nicht.",
      openedX: "Das öffnet einen Entwurf auf X mit „@grok“ und deiner Frage. Du veröffentlichst ihn selbst, wenn du willst.",
      history: "Dein Fragenverlauf",
      historyHint: "Nur die Fragen, die du schreibst, werden auf diesem Gerät gespeichert. Nie die Antworten von Grok.",
      emptyHistory: "Es gibt auf diesem Gerät noch keine Fragen.",
      exportHistory: "Verlauf exportieren",
      deleteHistory: "Verlauf löschen",
      confirmDeleteHistory: "Den Fragenverlauf auf diesem Gerät löschen? Das lässt sich nicht rückgängig machen.",
      reuse: "Wiederverwenden",
      visits: "Besuche",
      uses: "App-Nutzungen",
      localUses: "Auf diesem Gerät",
      na: "Nicht verfügbar",
      counterNote: "Anonymer Zähler für Besuche und Nutzungen (GoatCounter), ohne Cookies oder personenbezogene Daten. Er merkt nur, dass jemand die App geöffnet oder genutzt hat, nie den Text der Frage. Wenn er nicht zählen kann, steht „Nicht verfügbar“.",
      authors: "Autoren: Pedro Sánchez Gómez (Mar Menor) und sein Grok-Bot",
      back: "Zurück zu OSNews",
      hub: "OSNews-Apps",
      otherApps: "Weitere OSNews-Apps",
      speakWelcome: "MAY anhören",
      importOk: "Konto auf diesem Gerät importiert.",
      importFail: "Diese Datei sieht nicht nach einem Konto von Grok fragen aus.",
      created: "Konto auf diesem Gerät angelegt.",
      deleted: "Konto auf diesem Gerät gelöscht.",
      histDeleted: "Verlauf auf diesem Gerät gelöscht.",
      histExported: "Verlauf exportiert.",
      accExported: "Konto exportiert."
    },
    pt: {
      title: "Perguntar ao Grok · OSNews",
      tagline: "Escreves aqui. O Grok responde no Grok, com a tua própria conta.",
      welcome: "Olá, sou a MAY. Podes escrever ou ditar a tua pergunta e abri-la no Grok com a tua conta Grok ou X. A OSNews não vê a resposta do Grok, não guarda chaves e não paga nada.",
      welcomeName: "Olá {n}, sou a MAY. Podes escrever ou ditar a tua pergunta e abri-la no Grok com a tua conta. A OSNews não vê as respostas.",
      notice: "O Grok responde no Grok, com a tua conta. Esta app não mostra respostas do Grok porque não as recebe. Se o grok.com não preencher a pergunta, já a tens copiada para colar.",
      help: "Em Espanha: 024, linha de apoio à conduta suicida (grátis, 24 horas) e 112 em emergências.",
      help024: "024, linha de apoio à conduta suicida",
      lang: "Idioma",
      accounts: "Contas neste aparelho",
      guest: "Estás como convidado. O historial fica neste aparelho até o apagares.",
      activeAs: "Conta ativa: {n}",
      locked: "A conta «{n}» está bloqueada. Escreve o PIN local para a abrir.",
      createAccount: "Criar conta local",
      name: "O teu nome ou alcunha",
      pinOptional: "PIN local (opcional, 4 a 8 algarismos)",
      pinHint: "O PIN fica neste aparelho. Não é uma palavra-passe da internet.",
      create: "Criar",
      cancel: "Cancelar",
      unlock: "Abrir",
      pin: "PIN local",
      logout: "Fechar esta conta",
      guestBtn: "Continuar como convidado",
      exportAccount: "Exportar conta",
      importAccount: "Importar conta",
      deleteAccount: "Apagar conta",
      confirmDelete: "Apagar esta conta e o seu historial neste aparelho? Não se pode desfazer.",
      maxAccounts: "Neste aparelho cabem no máximo 12 contas locais.",
      question: "A tua pergunta",
      placeholder: "Escreve o que queres perguntar ao Grok…",
      voice: "Ditar",
      voiceOff: "O ditado não está disponível neste navegador.",
      voiceListening: "Estou a ouvir-te… toca outra vez para parar.",
      voiceError: "Não consegui usar o microfone. Podes escrever a pergunta.",
      topics: "Ajuda para formular",
      noticias: "Notícias",
      ciencia: "Ciência",
      cocina: "Cozinha",
      tecnologia: "Tecnologia",
      salud: "Saúde geral",
      apps: "Ajuda com apps",
      saludNote: "A ajuda de saúde é geral e informativa. Não é um diagnóstico nem um conselho médico. Se te sentires mal, recorre a um profissional ou liga para o 112. Em Espanha, o 024 atende a conduta suicida, grátis e 24 horas.",
      askGrok: "Perguntar no Grok",
      openApp: "Abrir a app Grok",
      askOnX: "Perguntar a @grok no X",
      needQuestion: "Escreve ou dita uma pergunta primeiro.",
      tooLong: "A pergunta é demasiado longa para a ligação. Encurta-a um pouco, ou copia-a e cola-a no Grok.",
      copied: "Pergunta copiada. Se o Grok não a preencher, cola-a lá.",
      copyFail: "Não consegui copiá-la. Abre-a no Grok ou cola-a tu.",
      openedGrok: "Abriste o Grok com a tua conta. A resposta aparece lá, não aqui. A OSNews não a vê.",
      openedX: "Abre-se o rascunho no X com «@grok» e a tua pergunta. Publicas tu, se quiseres.",
      history: "O teu historial de perguntas",
      historyHint: "Só se guardam as perguntas que escreves tu, neste aparelho. Nunca as respostas do Grok.",
      emptyHistory: "Ainda não há perguntas neste aparelho.",
      exportHistory: "Exportar historial",
      deleteHistory: "Apagar historial",
      confirmDeleteHistory: "Apagar o historial de perguntas deste aparelho? Não se pode desfazer.",
      reuse: "Reutilizar",
      visits: "Visitas",
      uses: "Usos da app",
      localUses: "Neste aparelho",
      na: "Não disponível",
      counterNote: "Contador anónimo de visitas e usos (GoatCounter), sem cookies nem dados pessoais. Só anota que alguém abriu ou usou a app, nunca o texto da pergunta. Se não puder contar, põe «Não disponível».",
      authors: "Autores: Pedro Sánchez Gómez (Mar Menor) e o seu bot de Grok",
      back: "Voltar à OSNews",
      hub: "Apps OSNews",
      otherApps: "Outras apps OSNews",
      speakWelcome: "Ouvir a MAY",
      importOk: "Conta importada neste aparelho.",
      importFail: "Esse ficheiro não parece uma conta de Perguntar ao Grok.",
      created: "Conta criada neste aparelho.",
      deleted: "Conta apagada neste aparelho.",
      histDeleted: "Historial apagado neste aparelho.",
      histExported: "Historial exportado.",
      accExported: "Conta exportada."
    },
    it: {
      title: "Chiedi a Grok · OSNews",
      tagline: "Scrivi qui. Grok risponde in Grok, con il tuo account.",
      welcome: "Ciao, sono MAY. Puoi scrivere o dettare la domanda e aprirla in Grok con il tuo account Grok o X. OSNews non vede la risposta di Grok, non conserva chiavi e non paga nulla.",
      welcomeName: "Ciao {n}, sono MAY. Puoi scrivere o dettare la domanda e aprirla in Grok con il tuo account. OSNews non vede le risposte.",
      notice: "Grok risponde in Grok, con il tuo account. Questa app non mostra le risposte di Grok perché non le riceve. Se grok.com non inserisce la domanda, è già copiata per incollarla.",
      help: "In Spagna: 024, linea di ascolto per la condotta suicidaria (gratuita, 24 ore) e 112 in emergenza.",
      help024: "024, linea di ascolto per la condotta suicidaria",
      lang: "Lingua",
      accounts: "Account su questo dispositivo",
      guest: "Stai usando l’app come ospite. La cronologia resta su questo dispositivo finché non la cancelli.",
      activeAs: "Account attivo: {n}",
      locked: "L’account «{n}» è bloccato. Inserisci il PIN locale per aprirlo.",
      createAccount: "Crea un account locale",
      name: "Il tuo nome o soprannome",
      pinOptional: "PIN locale (facoltativo, da 4 a 8 cifre)",
      pinHint: "Il PIN resta su questo dispositivo. Non è una password di internet.",
      create: "Crea",
      cancel: "Annulla",
      unlock: "Apri",
      pin: "PIN locale",
      logout: "Chiudi questo account",
      guestBtn: "Continua come ospite",
      exportAccount: "Esporta account",
      importAccount: "Importa account",
      deleteAccount: "Elimina account",
      confirmDelete: "Eliminare questo account e la sua cronologia su questo dispositivo? Non si può annullare.",
      maxAccounts: "Su questo dispositivo ci stanno al massimo 12 account locali.",
      question: "La tua domanda",
      placeholder: "Scrivi quello che vuoi chiedere a Grok…",
      voice: "Detta",
      voiceOff: "La dettatura non è disponibile in questo browser.",
      voiceListening: "Ti ascolto… tocca di nuovo per fermarti.",
      voiceError: "Non ho potuto usare il microfono. Puoi scrivere la domanda.",
      topics: "Aiuto per formulare",
      noticias: "Notizie",
      ciencia: "Scienza",
      cocina: "Cucina",
      tecnologia: "Tecnologia",
      salud: "Salute generale",
      apps: "Aiuto con le app",
      saludNote: "L’aiuto sulla salute è generale e informativo. Non è una diagnosi né un consiglio medico. Se stai male, rivolgiti a un professionista o chiama il 112. In Spagna il 024 ascolta la condotta suicidaria, gratis e 24 ore su 24.",
      askGrok: "Chiedi in Grok",
      openApp: "Apri l’app Grok",
      askOnX: "Chiedi a @grok su X",
      needQuestion: "Scrivi o detta prima una domanda.",
      tooLong: "La domanda è troppo lunga per il collegamento. Accorciala un po’, oppure copiala e incollala in Grok.",
      copied: "Domanda copiata. Se Grok non la inserisce, incollala lì.",
      copyFail: "Non sono riuscita a copiarla. Aprilo in Grok o incollala tu.",
      openedGrok: "Hai aperto Grok con il tuo account. La risposta compare lì, non qui. OSNews non la vede.",
      openedX: "Si apre la bozza su X con «@grok» e la tua domanda. La pubblichi tu, se vuoi.",
      history: "La tua cronologia di domande",
      historyHint: "Si salvano solo le domande che scrivi tu, su questo dispositivo. Mai le risposte di Grok.",
      emptyHistory: "Non ci sono ancora domande su questo dispositivo.",
      exportHistory: "Esporta cronologia",
      deleteHistory: "Cancella cronologia",
      confirmDeleteHistory: "Cancellare la cronologia delle domande su questo dispositivo? Non si può annullare.",
      reuse: "Riusa",
      visits: "Visite",
      uses: "Usi dell’app",
      localUses: "Su questo dispositivo",
      na: "Non disponibile",
      counterNote: "Contatore anonimo di visite e usi (GoatCounter), senza cookie né dati personali. Annota solo che qualcuno ha aperto o usato l’app, mai il testo della domanda. Se non può contare, scrive «Non disponibile».",
      authors: "Autori: Pedro Sánchez Gómez (Mar Menor) e il suo bot di Grok",
      back: "Torna a OSNews",
      hub: "App OSNews",
      otherApps: "Altre app OSNews",
      speakWelcome: "Ascolta MAY",
      importOk: "Account importato su questo dispositivo.",
      importFail: "Quel file non sembra un account di Chiedi a Grok.",
      created: "Account creato su questo dispositivo.",
      deleted: "Account eliminato su questo dispositivo.",
      histDeleted: "Cronologia cancellata su questo dispositivo.",
      histExported: "Cronologia esportata.",
      accExported: "Account esportato."
    },
    ar: {
      title: "اسأل Grok · OSNews",
      tagline: "تكتب هنا. ويجيب Grok في Grok، بحسابك أنت.",
      welcome: "مرحباً، أنا MAY. يمكنك كتابة سؤالك أو إملاؤه وفتحه في Grok بحساب Grok أو X الخاص بك. OSNews لا ترى إجابة Grok، ولا تحفظ مفاتيح، ولا تدفع شيئاً.",
      welcomeName: "مرحباً {n}، أنا MAY. يمكنك كتابة سؤالك أو إملاؤه وفتحه في Grok بحسابك. OSNews لا ترى الإجابات.",
      notice: "يجيب Grok في Grok، بحسابك. هذا التطبيق لا يعرض إجابات Grok لأنه لا يستلمها. إذا لم يملأ grok.com السؤال، فهو منسوخ لديك لتلصقه.",
      help: "في إسبانيا: 024، خط المساعدة في السلوك الانتحاري (مجاني، 24 ساعة) و112 في الطوارئ.",
      help024: "024، خط المساعدة في السلوك الانتحاري",
      lang: "اللغة",
      accounts: "الحسابات على هذا الجهاز",
      guest: "تستخدم التطبيق كضيف. يبقى السجل على هذا الجهاز حتى تحذفه.",
      activeAs: "الحساب النشط: {n}",
      locked: "الحساب «{n}» مقفل. اكتب رمز PIN المحلي لفتحه.",
      createAccount: "إنشاء حساب محلي",
      name: "اسمك أو لقبك",
      pinOptional: "رمز PIN محلي (اختياري، من 4 إلى 8 أرقام)",
      pinHint: "يبقى رمز PIN على هذا الجهاز. ليس كلمة مرور على الإنترنت.",
      create: "إنشاء",
      cancel: "إلغاء",
      unlock: "فتح",
      pin: "رمز PIN المحلي",
      logout: "إغلاق هذا الحساب",
      guestBtn: "المتابعة كضيف",
      exportAccount: "تصدير الحساب",
      importAccount: "استيراد حساب",
      deleteAccount: "حذف الحساب",
      confirmDelete: "حذف هذا الحساب وسجله على هذا الجهاز؟ لا يمكن التراجع.",
      maxAccounts: "يسع هذا الجهاز 12 حساباً محلياً كحد أقصى.",
      question: "سؤالك",
      placeholder: "اكتب ما تريد سؤاله لـ Grok…",
      voice: "إملاء",
      voiceOff: "الإملاء غير متاح في هذا المتصفح.",
      voiceListening: "أنا أستمع… اضغط مرة أخرى للتوقف.",
      voiceError: "تعذّر استخدام الميكروفون. يمكنك كتابة السؤال.",
      topics: "مساعدة في الصياغة",
      noticias: "أخبار",
      ciencia: "علوم",
      cocina: "طبخ",
      tecnologia: "تقنية",
      salud: "صحة عامة",
      apps: "مساعدة في التطبيقات",
      saludNote: "المساعدة الصحية عامة وللعلم فقط. ليست تشخيصاً ولا استشارة طبية. إذا كنت في حال سيئة، راجع مختصاً أو اتصل بـ 112. في إسبانيا، 024 يساعد في السلوك الانتحاري، مجاناً وعلى مدار الساعة.",
      askGrok: "اسأل في Grok",
      openApp: "افتح تطبيق Grok",
      askOnX: "اسأل @grok على X",
      needQuestion: "اكتب السؤال أو أمله أولاً.",
      tooLong: "السؤال طويل جداً للرابط. اختصره قليلاً، أو انسخه والصقه في Grok.",
      copied: "تم نسخ السؤال. إذا لم يملأه Grok، الصقه هناك.",
      copyFail: "تعذّر النسخ. افتحه في Grok أو الصقه بنفسك.",
      openedGrok: "فتحت Grok بحسابك. تظهر الإجابة هناك، لا هنا. OSNews لا تراها.",
      openedX: "يُفتح مسودة على X مع «@grok» وسؤالك. أنت من ينشرها، إن شئت.",
      history: "سجل أسئلتك",
      historyHint: "تُحفظ فقط الأسئلة التي تكتبها أنت، على هذا الجهاز. لا إجابات Grok أبداً.",
      emptyHistory: "لا توجد أسئلة على هذا الجهاز بعد.",
      exportHistory: "تصدير السجل",
      deleteHistory: "حذف السجل",
      confirmDeleteHistory: "حذف سجل الأسئلة على هذا الجهاز؟ لا يمكن التراجع.",
      reuse: "إعادة استخدام",
      visits: "الزيارات",
      uses: "استخدامات التطبيق",
      localUses: "على هذا الجهاز",
      na: "غير متاح",
      counterNote: "عداد مجهول للزيارات والاستخدامات (GoatCounter)، بلا ملفات تعريف ارتباط ولا بيانات شخصية. يسجّل فقط أن أحداً فتح التطبيق أو استخدمه، لا نص السؤال. إذا تعذّر العد يظهر «غير متاح».",
      authors: "المؤلفان: Pedro Sánchez Gómez (مار مينور) وبوته من Grok",
      back: "العودة إلى OSNews",
      hub: "تطبيقات OSNews",
      otherApps: "تطبيقات OSNews أخرى",
      speakWelcome: "استمع إلى MAY",
      importOk: "تم استيراد الحساب على هذا الجهاز.",
      importFail: "هذا الملف لا يبدو حساب «اسأل Grok».",
      created: "تم إنشاء الحساب على هذا الجهاز.",
      deleted: "تم حذف الحساب على هذا الجهاز.",
      histDeleted: "تم حذف السجل على هذا الجهاز.",
      histExported: "تم تصدير السجل.",
      accExported: "تم تصدير الحساب."
    },
    zh: {
      title: "问 Grok · OSNews",
      tagline: "你在这里写问题。Grok 在 Grok 里用你自己的账户作答。",
      welcome: "你好，我是 MAY。你可以输入或口述问题，并用你的 Grok 或 X 账户在 Grok 中打开。OSNews 看不到 Grok 的回答，不保存密钥，也不支付任何费用。",
      welcomeName: "你好，{n}，我是 MAY。你可以输入或口述问题，并用你的账户在 Grok 中打开。OSNews 看不到回答。",
      notice: "Grok 在 Grok 中用你的账户作答。本应用不会显示 Grok 的回答，因为它收不到那些回答。如果 grok.com 没有填入问题，问题已复制，你可以自行粘贴。",
      help: "在西班牙：024 是自杀行为援助热线（免费、全天 24 小时），紧急情况请拨打 112。",
      help024: "024，自杀行为援助热线",
      lang: "语言",
      accounts: "本设备上的账户",
      guest: "你正在以访客身份使用。历史记录会留在本设备，直到你删除为止。",
      activeAs: "当前账户：{n}",
      locked: "账户「{n}」已锁定。请输入本机 PIN 以打开。",
      createAccount: "创建本地账户",
      name: "你的姓名或昵称",
      pinOptional: "本机 PIN（可选，4 到 8 位数字）",
      pinHint: "PIN 只留在本设备，不是互联网密码。",
      create: "创建",
      cancel: "取消",
      unlock: "打开",
      pin: "本机 PIN",
      logout: "关闭此账户",
      guestBtn: "继续以访客身份使用",
      exportAccount: "导出账户",
      importAccount: "导入账户",
      deleteAccount: "删除账户",
      confirmDelete: "要删除本设备上的此账户及其历史记录吗？无法恢复。",
      maxAccounts: "本设备最多可保存 12 个本地账户。",
      question: "你的问题",
      placeholder: "写下你想问 Grok 的问题…",
      voice: "口述",
      voiceOff: "此浏览器不支持口述。",
      voiceListening: "正在听…再点一次可停止。",
      voiceError: "无法使用麦克风。你可以输入问题。",
      topics: "措辞帮助",
      noticias: "新闻",
      ciencia: "科学",
      cocina: "烹饪",
      tecnologia: "技术",
      salud: "一般健康",
      apps: "应用帮助",
      saludNote: "健康方面的帮助仅供一般参考，不是诊断，也不是医疗建议。如果感到不适，请咨询专业人员或拨打 112。在西班牙，024 可协助处理自杀相关情况，免费且全天 24 小时开通。",
      askGrok: "在 Grok 中提问",
      openApp: "打开 Grok 应用",
      askOnX: "在 X 上问 @grok",
      needQuestion: "请先输入或口述一个问题。",
      tooLong: "问题对链接来说太长。请稍加缩短，或复制后粘贴到 Grok。",
      copied: "问题已复制。如果 Grok 没有填入，请在那里粘贴。",
      copyFail: "无法复制。请在 Grok 中打开，或自行粘贴。",
      openedGrok: "你已用自己的账户打开 Grok。回答会出现在那里，而不是这里。OSNews 看不到。",
      openedX: "这会在 X 上打开一份带有「@grok」和你的问题的草稿。是否发布由你决定。",
      history: "你的问题记录",
      historyHint: "只在本设备保存你写下的问题，从不保存 Grok 的回答。",
      emptyHistory: "本设备上还没有问题。",
      exportHistory: "导出记录",
      deleteHistory: "删除记录",
      confirmDeleteHistory: "要删除本设备上的问题记录吗？无法恢复。",
      reuse: "再次使用",
      visits: "访问次数",
      uses: "应用使用次数",
      localUses: "本设备",
      na: "暂无数据",
      counterNote: "匿名访问与使用计数（GoatCounter），无 cookie，无个人数据。只记录有人打开或使用了应用，绝不记录问题文本。若无法计数，则显示「暂无数据」。",
      authors: "作者：Pedro Sánchez Gómez（马尔梅诺）和他的 Grok 机器人",
      back: "返回 OSNews",
      hub: "OSNews 应用",
      otherApps: "其他 OSNews 应用",
      speakWelcome: "收听 MAY",
      importOk: "已在本设备导入账户。",
      importFail: "该文件不像是「问 Grok」的账户。",
      created: "已在本设备创建账户。",
      deleted: "已在本设备删除账户。",
      histDeleted: "已在本设备删除记录。",
      histExported: "记录已导出。",
      accExported: "账户已导出。"
    }
  };

  var lang = "es";
  var tema = "";
  var rec = null;
  var escuchando = false;

  function $(id) { return document.getElementById(id); }

  function t(key) {
    var pack = T[lang] || T.es;
    return pack[key] != null ? pack[key] : (T.es[key] || key);
  }

  function langInfo() {
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].id === lang) return LANGS[i];
    return LANGS[0];
  }

  function detectarIdioma() {
    try {
      var saved = localStorage.getItem(LANG_KEY);
      if (saved && T[saved]) return saved;
    } catch (e) {}
    var nav = (navigator.language || "es").toLowerCase();
    for (var i = 0; i < LANGS.length; i++) {
      if (nav === LANGS[i].id || nav.indexOf(LANGS[i].id + "-") === 0) return LANGS[i].id;
    }
    return "es";
  }

  function setLang(id) {
    lang = T[id] ? id : "es";
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    var info = langInfo();
    document.documentElement.lang = lang;
    document.documentElement.dir = info.dir;
    document.title = t("title");
    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = t(nodes[i].getAttribute("data-i18n"));
    }
    var ph = document.querySelectorAll("[data-i18n-placeholder]");
    for (var j = 0; j < ph.length; j++) {
      ph[j].placeholder = t(ph[j].getAttribute("data-i18n-placeholder"));
    }
    var al = document.querySelectorAll("[data-i18n-aria]");
    for (var k = 0; k < al.length; k++) {
      al[k].setAttribute("aria-label", t(al[k].getAttribute("data-i18n-aria")));
    }
    pintarLangs();
    pintarCuentas();
    pintarHistorial();
    pintarWelcome();
    $("avisoSalud").hidden = tema !== "salud";
    $("cLocal").textContent = String(C.usosLocales());
    actualizarContadoresEtiquetas();
    pintarContadores();
  }

  function actualizarContadoresEtiquetas() {
    var v = $("labVisitas"); if (v) v.textContent = t("visits");
    var u = $("labUsos"); if (u) u.textContent = t("uses");
    var l = $("labLocal"); if (l) l.textContent = t("localUses");
  }

  function pintarLangs() {
    var box = $("langs");
    box.innerHTML = "";
    LANGS.forEach(function (l) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "lang" + (l.id === lang ? " on" : "");
      b.textContent = l.label;
      b.setAttribute("aria-pressed", l.id === lang ? "true" : "false");
      b.addEventListener("click", function () { setLang(l.id); });
      box.appendChild(b);
    });
  }

  function pintarWelcome() {
    var c = C.activa();
    var nombre = c && !c.bloqueada ? c.nombreUsuario : "";
    $("mayWelcome").textContent = nombre ? t("welcomeName").replace("{n}", nombre) : t("welcome");
  }

  function aviso(msg, tipo) {
    var el = $("msg");
    el.hidden = !msg;
    el.className = "msg" + (tipo ? " " + tipo : "");
    el.textContent = msg || "";
  }

  function preguntaActual() {
    return U.construirPrompt($("pregunta").value, tema, lang).trim();
  }

  function pintarCuentas() {
    var lista = C.listar();
    var box = $("listaCuentas");
    box.innerHTML = "";
    var act = C.activa();
    var estado = $("estadoCuenta");
    if (act && act.bloqueada) {
      estado.textContent = t("locked").replace("{n}", act.resumen.nombreUsuario);
    } else if (act) {
      estado.textContent = t("activeAs").replace("{n}", act.nombreUsuario);
    } else {
      estado.textContent = t("guest");
    }
    lista.forEach(function (r) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "cuenta" + (act && !act.bloqueada && act.id === r.id ? " on" : "") + (act && act.bloqueada && act.resumen.id === r.id ? " locked" : "");
      b.textContent = r.nombreUsuario + (r.tienePin ? " 🔒" : "");
      b.addEventListener("click", function () { elegirCuenta(r.id, r.tienePin); });
      box.appendChild(b);
    });
    $("accionesCuenta").hidden = !(act && !act.bloqueada);
    $("formPin").hidden = !(act && act.bloqueada);
    $("formCrear").hidden = true;
    pintarWelcome();
    pintarHistorial();
  }

  function elegirCuenta(id, tienePin) {
    try {
      if (tienePin && !C.estaDesbloqueada(id)) {
        C.elegir(id);
        pintarCuentas();
        $("pinAbrir").value = "";
        $("pinAbrir").focus();
        return;
      }
      C.activar(id, null);
      pintarCuentas();
    } catch (e) {
      aviso(e.message, "error");
    }
  }

  function descargar(nombre, texto) {
    var blob = new Blob([texto], { type: "application/json;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = nombre;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  function pintarHistorial() {
    var ul = $("historial");
    ul.innerHTML = "";
    var items = C.historial().slice().reverse();
    if (!items.length) {
      var vacio = document.createElement("li");
      vacio.className = "vacio";
      vacio.textContent = t("emptyHistory");
      ul.appendChild(vacio);
      return;
    }
    items.forEach(function (p) {
      var li = document.createElement("li");
      var txt = document.createElement("p");
      txt.textContent = p.texto;
      var meta = document.createElement("p");
      meta.className = "meta";
      try {
        meta.textContent = new Date(p.t).toLocaleString(lang === "zh" ? "zh-CN" : lang);
      } catch (e) {
        meta.textContent = "";
      }
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "reusar";
      btn.textContent = t("reuse");
      btn.addEventListener("click", function () {
        $("pregunta").value = p.texto;
        tema = p.tema || "";
        marcarTemas();
        $("pregunta").focus();
      });
      li.appendChild(txt);
      li.appendChild(meta);
      li.appendChild(btn);
      ul.appendChild(li);
    });
  }

  function marcarTemas() {
    var botones = document.querySelectorAll("[data-tema]");
    for (var i = 0; i < botones.length; i++) {
      var id = botones[i].getAttribute("data-tema");
      botones[i].classList.toggle("on", id === tema);
      botones[i].setAttribute("aria-pressed", id === tema ? "true" : "false");
    }
    $("avisoSalud").hidden = tema !== "salud";
  }

  function copiar(texto) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(texto).then(function () { return true; }).catch(function () { return copiarFallback(texto); });
    }
    return Promise.resolve(copiarFallback(texto));
  }

  function copiarFallback(texto) {
    try {
      var ta = document.createElement("textarea");
      ta.value = texto;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function abrir(url) {
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function enviar(via) {
    var q = preguntaActual();
    if (!q) { aviso(t("needQuestion"), "error"); return; }
    if (U.urlLarga(q) && via !== "x") { aviso(t("tooLong"), "error"); return; }
    try { C.anadirPregunta(q, { tema: tema, via: via }); } catch (e) { aviso(e.message, "error"); return; }
    C.sumarUsoLocal();
    $("cLocal").textContent = String(C.usosLocales());
    pintarHistorial();
    copiar(q).then(function (ok) {
      if (via === "web") {
        abrir(U.urlGrok(q));
        aviso((ok ? t("copied") + " " : t("copyFail") + " ") + t("openedGrok"), ok ? "ok" : "aviso");
      } else if (via === "app") {
        abrir(U.urlGrokApp(q));
        aviso((ok ? t("copied") + " " : "") + t("openedGrok"), "ok");
      } else {
        abrir(U.urlTweetGrok(q));
        aviso(t("openedX"), "ok");
      }
    });
  }

  function SpeechRec() {
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  }

  function pararVoz() {
    escuchando = false;
    if (rec) { try { rec.stop(); } catch (e) {} }
    $("btnVoz").classList.remove("on");
    $("estadoVoz").textContent = "";
  }

  function dictar() {
    var SR = SpeechRec();
    if (!SR) { aviso(t("voiceOff"), "aviso"); return; }
    if (escuchando) { pararVoz(); return; }
    rec = new SR();
    rec.lang = langInfo().speech;
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = function (ev) {
      var out = "";
      for (var i = 0; i < ev.results.length; i++) out += ev.results[i][0].transcript;
      if (out) $("pregunta").value = out.trim();
    };
    rec.onerror = function () {
      pararVoz();
      aviso(t("voiceError"), "aviso");
    };
    rec.onend = function () { pararVoz(); };
    try {
      rec.start();
      escuchando = true;
      $("btnVoz").classList.add("on");
      $("estadoVoz").textContent = t("voiceListening");
    } catch (e) {
      aviso(t("voiceError"), "aviso");
    }
  }

  function hablarWelcome() {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance($("mayWelcome").textContent);
    u.lang = langInfo().speech;
    window.speechSynthesis.speak(u);
  }

  function leerContador(path) {
    return fetch("https://osnews-may.goatcounter.com/counter/" + encodeURIComponent(path) + ".json", { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) { return typeof d.count === "number" ? d.count : (parseInt(d.count, 10) || 0); });
  }

  function pintarContadores() {
    var NA = t("na");
    var live = location.hostname === "osnewspedrosg-glitch.github.io";
    $("cLocal").textContent = String(C.usosLocales());
    if (!live) {
      $("cVisitas").textContent = NA;
      $("cUsos").textContent = NA;
      return;
    }
    leerContador(location.pathname).then(function (n) {
      $("cVisitas").textContent = n.toLocaleString(lang);
    }).catch(function () { $("cVisitas").textContent = NA; });
    leerContador("pregunta-a-grok-uso").then(function (n) {
      $("cUsos").textContent = n.toLocaleString(lang);
    }).catch(function () { $("cUsos").textContent = NA; });
  }

  function iniciar() {
    lang = detectarIdioma();
    $("btnCrearToggle").addEventListener("click", function () {
      $("formCrear").hidden = !$("formCrear").hidden;
    });
    $("formCrear").addEventListener("submit", function (ev) {
      ev.preventDefault();
      try {
        C.crear({ nombre: $("nombreNuevo").value, pin: $("pinNuevo").value });
        $("nombreNuevo").value = "";
        $("pinNuevo").value = "";
        $("formCrear").hidden = true;
        aviso(t("created"), "ok");
        pintarCuentas();
      } catch (e) { aviso(e.message, "error"); }
    });
    $("btnCancelarCrear").addEventListener("click", function () { $("formCrear").hidden = true; });
    $("formPin").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var act = C.activa();
      if (!act || !act.bloqueada) return;
      try {
        C.activar(act.resumen.id, $("pinAbrir").value);
        $("pinAbrir").value = "";
        aviso("", "");
        pintarCuentas();
      } catch (e) { aviso(e.message, "error"); }
    });
    $("btnInvitado").addEventListener("click", function () {
      C.usarInvitado();
      pintarCuentas();
    });
    $("btnCerrar").addEventListener("click", function () {
      var act = C.activa();
      if (act && !act.bloqueada) C.cerrarSesion(act.id);
      C.usarInvitado();
      pintarCuentas();
    });
    $("btnExportarCuenta").addEventListener("click", function () {
      var act = C.activa();
      if (!act || act.bloqueada) return;
      try {
        descargar("cuenta-pregunta-a-grok.json", C.exportar(act.id));
        aviso(t("accExported"), "ok");
      } catch (e) { aviso(e.message, "error"); }
    });
    $("btnBorrarCuenta").addEventListener("click", function () {
      var act = C.activa();
      if (!act || act.bloqueada) return;
      if (!window.confirm(t("confirmDelete"))) return;
      try {
        C.borrarCuenta(act.id, { confirmacion: true });
        aviso(t("deleted"), "ok");
        pintarCuentas();
      } catch (e) { aviso(e.message, "error"); }
    });
    $("fileImportar").addEventListener("change", function () {
      var f = $("fileImportar").files && $("fileImportar").files[0];
      $("fileImportar").value = "";
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          C.importar(String(reader.result || ""));
          aviso(t("importOk"), "ok");
          pintarCuentas();
        } catch (e) { aviso(t("importFail"), "error"); }
      };
      reader.readAsText(f, "utf-8");
    });
    document.querySelectorAll("[data-tema]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-tema");
        tema = tema === id ? "" : id;
        marcarTemas();
        if (tema && !$("pregunta").value.trim()) {
          $("pregunta").value = U.prefijoTema(tema, lang);
          $("pregunta").focus();
        }
      });
    });
    $("btnVoz").addEventListener("click", dictar);
    $("btnAsk").addEventListener("click", function () { enviar("web"); });
    $("btnApp").addEventListener("click", function () { enviar("app"); });
    $("btnX").addEventListener("click", function () { enviar("x"); });
    $("formPregunta").addEventListener("submit", function (ev) { ev.preventDefault(); enviar("web"); });
    $("btnExportarHist").addEventListener("click", function () {
      descargar("historial-pregunta-a-grok.json", C.exportarHistorial());
      aviso(t("histExported"), "ok");
    });
    $("btnBorrarHist").addEventListener("click", function () {
      if (!window.confirm(t("confirmDeleteHistory"))) return;
      try {
        C.borrarHistorial({ confirmacion: true });
        aviso(t("histDeleted"), "ok");
        pintarHistorial();
      } catch (e) { aviso(e.message, "error"); }
    });
    $("btnHablar").addEventListener("click", hablarWelcome);
    if (!SpeechRec()) {
      $("btnVoz").disabled = true;
      $("estadoVoz").textContent = t("voiceOff");
    }
    setLang(lang);
    pintarContadores();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
