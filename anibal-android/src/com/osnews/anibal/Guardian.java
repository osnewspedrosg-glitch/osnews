package com.osnews.anibal;

import java.util.Calendar;
import java.util.Locale;

/** «Guardián del gasto»: recognises checkout pages and counts the days to payday (the 25th). Pure Java. */
final class Guardian {
  private Guardian() {}

  static final String[] CHECKOUT = {"checkout", "/cart", "/basket", "carrito", "/cesta", "/pago", "/payment", "/pay/",
      "kasse", "warenkorb", "panier", "/commande", "carrello", "/cassa", "carrinho", "pagamento", "finalizar-compra",
      "/buy/", "/order/", "购物车", "结算", "سلة", "الدفع"};

  static boolean isCheckout(String url) {
    if (!AnibalLogic.isWebUrl(url)) return false;
    String u = url.toLowerCase(Locale.ROOT);
    int q = u.indexOf("://");
    String rest = q >= 0 ? u.substring(q + 3) : u;
    int slash = rest.indexOf('/');
    String host = slash >= 0 ? rest.substring(0, slash) : rest;
    String path = slash >= 0 ? rest.substring(slash) : "/";
    if (host.startsWith("checkout.") || host.startsWith("pay.") || host.startsWith("cart.")) return true;
    try {
      path = java.net.URLDecoder.decode(path, "UTF-8");
    } catch (Exception ignored) {}
    for (String k : CHECKOUT) if (path.contains(k)) return true;
    return false;
  }

  /** Days until the next `payday` day of the month (0 if today). */
  static int daysUntilPayday(Calendar now, int payday) {
    Calendar t = (Calendar) now.clone();
    int today = t.get(Calendar.DAY_OF_MONTH);
    if (today <= payday) return payday - today;
    int left = t.getActualMaximum(Calendar.DAY_OF_MONTH) - today;
    return left + payday;
  }
}
