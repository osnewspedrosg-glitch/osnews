/* Los 5 ejemplos de TRINA (copias de ejemplos/*.trina). */
window.TRINA_EJEMPLOS = [
 {
  "archivo": "1_hola.trina",
  "nombre": "Hola mundo",
  "codigo": "# Hola mundo en TRINA: el texto sale por la pared de salida en Código Ternario Pedro\nsea saludo = \"Hola Eva, soy Pedro de Los Nietos\"\nsalida(saludo)\nsalida(\"En trytes CTP: \" + trytes(\"Hola\"))\nascensor modo salida piso 2 palabras longitud(saludo)\n"
 },
 {
  "archivo": "2_suma.trina",
  "nombre": "Suma ternaria",
  "codigo": "# Suma en ternario equilibrado: los números se pueden escribir con + 0 -\nsea a = '+0+-'          # 29\nsea b = '++-'           # 11\nsalida(\"a = \" + texto(a) + \" (\" + ternario(a) + \")\")\nsalida(\"b = \" + texto(b) + \" (\" + ternario(b) + \")\")\nsalida(\"a + b = \" + texto(a + b) + \" (\" + ternario(a + b) + \")\")\nsalida(\"a - b = \" + texto(a - b) + \" (\" + ternario(a - b) + \")\")\nsalida(\"-a    = \" + texto(-a) + \" (\" + ternario(-a) + \")   negar es invertir cada trit\")\nsalida(\"a > b da \" + texto(a > b) + \";  a < b da \" + texto(a < b))\nsalida(\"Lógica de Kleene: verdadero y desconocido = \" + texto(verdadero y desconocido) + \", verdadero o desconocido = \" + texto(verdadero o desconocido) + \", no desconocido = \" + texto(no desconocido))\n"
 },
 {
  "archivo": "3_factorial.trina",
  "nombre": "Factorial",
  "codigo": "# Factorial con una celda que se llama a sí misma, y con un bucle\ncelda factorial(n):\n    segun signo(n - 1):\n        +1 -> devolver n * factorial(n - 1)\n         0 -> devolver 1\n        -1 -> devolver 1\n    fin\nfin\n\nsea n = 1\nmientras n <= 12 hacer\n    salida(texto(n) + \"! = \" + texto(factorial(n)) + \"  en ternario \" + ternario(factorial(n)))\n    n = n + 1\nfin\n"
 },
 {
  "archivo": "4_celda_pedro.trina",
  "nombre": "Celda de Pedro",
  "codigo": "#! entrada: 0.95 0.2 -0.85 -0.3 0.05 0.6\n# La celda de Pedro, tal como la dibujó: +1 sale directo, 0 mantiene, -1 va a la IA logarítmica\ncelda celda_pedro(dato):\n    segun signo(ia_log(dato, 0.3)):\n        +1 -> salida(\"+1 directo: \" + texto(dato))\n         0 -> mantener()\n        -1 -> salida(\"-1 por ia_log: \" + texto(ia_log(dato, 0.3)))\n    fin\nfin\n\nmientras hay_entrada() hacer\n    celda_pedro(entrada())\nfin\nsalida(\"Veces que la celda mantuvo (rama 0): \" + texto(mantenidos()))\n"
 },
 {
  "archivo": "5_decision_suave.trina",
  "nombre": "Decisión suave",
  "codigo": "# Decisión suave con ruido: enviamos trits, el canal añade ruido y ia_log decide con la LLR\nsea enviados = [1, 0, -1, 1, 1, 0, -1, -1, 0, 1]\nsea aciertos = 0\nsea dudosos = 0\npara cada t en enviados hacer\n    sea recibido = ruido(t, 0.3)\n    sea r = ia_log(recibido, 0.3)\n    segun signo(r):\n        +1 -> salida(\"envío \" + texto(t) + \" -> llega \" + texto(recibido) + \" -> +1 (LLR \" + texto(llr(r)) + \")\")\n         0 -> salida(\"envío \" + texto(t) + \" -> llega \" + texto(recibido) + \" -> 0 (LLR \" + texto(llr(r)) + \")\")\n        -1 -> salida(\"envío \" + texto(t) + \" -> llega \" + texto(recibido) + \" -> -1 (LLR \" + texto(llr(r)) + \")\")\n    fin\n    segun signo(valor(r) == t):\n        +1 -> aciertos = aciertos + 1\n    fin\nfin\nsalida(\"Aciertos: \" + texto(aciertos) + \" de \" + texto(longitud(enviados)))\nascensor modo todos palabras 2\n"
 }
];
