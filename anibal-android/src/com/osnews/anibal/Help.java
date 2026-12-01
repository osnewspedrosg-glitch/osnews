package com.osnews.anibal;

/**
 * «Ayuda»: if a search or a message suggests distress, Aníbal calmly shows 024 (Spain's suicide-prevention line,
 * free, 24 h) and 112. It is only a keyword check on the device; nothing is recorded or sent.
 */
final class Help {
  private Help() {}

  static final String[] DISTRESS = {
      "suicid", "quiero morir", "me quiero morir", "quitarme la vida", "matarme", "no quiero vivir", "no quiero seguir viviendo",
      "autolesion", "hacerme dano", "acabar con mi vida", "como morir", "cortarme las venas",
      "kill myself", "want to die", "end my life", "self harm", "self-harm", "how to die", "don't want to live",
      "me tuer", "envie de mourir", "en finir avec la vie",
      "umbringen", "suizid", "sterben will", "nicht mehr leben",
      "quero morrer", "me matar", "tirar a minha vida", "nao quero viver",
      "voglio morire", "uccidermi", "togliermi la vita", "non voglio vivere",
      "انتحار", "اريد ان اموت", "أريد أن أموت", "اقتل نفسي",
      "自杀", "不想活", "想死", "结束生命"};

  static boolean isDistress(String text) {
    if (text == null) return false;
    String t = Smart.fold(text);
    for (String k : DISTRESS) if (t.contains(Smart.fold(k))) return true;
    return false;
  }
}
