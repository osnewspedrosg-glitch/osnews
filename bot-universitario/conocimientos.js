/* Bot Universitario Técnico OSNews — base de conocimiento y búsqueda.
   Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok.
   Solo se enlazan recursos abiertos cuya URL se comprobó con curl (HTTP 200).
   Las explicaciones son originales de OSNews; no copian el texto de las universidades.
   Los proyectos de Pedro van marcados como origen "osnews" y no son material universitario. */
(function (root) {
  "use strict";

  var PROFESIONES = [
    { id: "programacion", nombre: "Programación", emoji: "💻",
      resumen: "Lenguajes, algoritmos, software y sistemas, con cursos abiertos de universidades." },
    { id: "electronica", nombre: "Electrónica", emoji: "🔌",
      resumen: "Circuitos, señales, digital, potencia y control, con cursos abiertos de universidades." },
    { id: "diseno", nombre: "Diseño", emoji: "✏️",
      resumen: "Diseño de producto, gráfico, ergonómico y de ingeniería, con cursos abiertos de universidades." },
    { id: "ia", nombre: "Inteligencia artificial", emoji: "🧠",
      resumen: "IA, aprendizaje automático y datos, con cursos abiertos de universidades." },
    { id: "biogenetica", nombre: "Biogenética", emoji: "🧬",
      resumen: "Biotecnología y genética: ADN, CRISPR, PCR, secuenciación y bioética, con materiales abiertos de universidades e instituciones públicas." }
  ];

  var PORTALES = [
    { titulo: "MIT OpenCourseWare", organizacion: "Massachusetts Institute of Technology", url: "https://ocw.mit.edu/" },
    { titulo: "OCW UPM (EN ABIERTO)", organizacion: "Universidad Politécnica de Madrid", url: "https://moodle.upm.es/en-abierto/course/" },
    { titulo: "UPV OpenCourseWare", organizacion: "Universitat Politècnica de València", url: "https://www.upv.es/contenidos/OCW/index-es.html" },
    { titulo: "UNED Abierta", organizacion: "Universidad Nacional de Educación a Distancia", url: "https://unedabierta.uned.es/" },
    { titulo: "ÍEDRA (recursos educativos abiertos de la UNED)", organizacion: "Universidad Nacional de Educación a Distancia", url: "https://iedra.uned.es/" },
    { titulo: "TU Delft OpenCourseWare", organizacion: "Delft University of Technology", url: "https://ocw.tudelft.nl/" },
    { titulo: "Computer Science Curricula 2023 (informe final)", organizacion: "ACM / IEEE-CS / AAAI", url: "https://csed.acm.org/final-report/" },
    { titulo: "Fact sheets about Genomics (NHGRI)", organizacion: "National Human Genome Research Institute (NIH)", url: "https://www.genome.gov/about-genomics/fact-sheets" },
    { titulo: "Talking Glossary of Genetic Terms (NHGRI)", organizacion: "National Human Genome Research Institute (NIH)", url: "https://www.genome.gov/genetics-glossary" },
    { titulo: "MedlinePlus Genetics", organizacion: "U.S. National Library of Medicine (NIH)", url: "https://medlineplus.gov/genetics/" }
  ];

  function f(titulo, organizacion, url) {
    return { titulo: titulo, organizacion: organizacion, url: url };
  }
  var MIT = "MIT OpenCourseWare";
  var UPM = "Universidad Politécnica de Madrid (OCW EN ABIERTO)";
  var TUD = "TU Delft OpenCourseWare";
  var ACM = "ACM / IEEE-CS / AAAI";
  var UPM_PLAN = "Universidad Politécnica de Madrid (plan de estudios oficial)";
  var NHGRI = "National Human Genome Research Institute (NIH)";
  var MEDLINE = "MedlinePlus Genetics, U.S. National Library of Medicine (NIH)";
  var FDA = "U.S. Food and Drug Administration (FDA)";
  var UNED = "Universidad Nacional de Educación a Distancia (UNED Abierta / ÍEDRA)";

  var TEMAS = [

    {
      id: "prog-python", profesion: "programacion",
      titulo: "Introducción a la programación con Python",
      palabras: "python programar programacion codigo principiantes variables funciones bucles listas introduccion informatica lenguaje",
      explicacion: "Python es un lenguaje de alto nivel muy usado para empezar a programar: variables, funciones, bucles, listas y programas pequeños que resuelven un problema concreto. El curso 6.0001 del MIT OpenCourseWare está pensado para quien tiene poca o ninguna experiencia, usa Python 3 y publica vídeos, apuntes y ejercicios. Esta ficha resume el tema; el temario y los materiales oficiales están en el enlace.",
      fuentes: [f("6.0001 Introduction to Computer Science and Programming in Python (Fall 2016)", MIT, "https://ocw.mit.edu/courses/6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/")]
    },
    {
      id: "prog-datos", profesion: "programacion",
      titulo: "Pensamiento computacional y ciencia de datos",
      palabras: "datos ciencia data science estadistica simulacion grafica pensamiento computacional 6.0002",
      explicacion: "Después de los fundamentos de programación, el siguiente paso suele ser usar el código para analizar datos, simular y sacar conclusiones. El curso 6.0002 del MIT OpenCourseWare (continuación natural de 6.0001) cubre pensamiento computacional y ciencia de datos, con materiales abiertos. El detalle está en la página del curso.",
      fuentes: [f("6.0002 Introduction to Computational Thinking and Data Science (Fall 2016)", MIT, "https://ocw.mit.edu/courses/6-0002-introduction-to-computational-thinking-and-data-science-fall-2016/")]
    },
    {
      id: "prog-algoritmos", profesion: "programacion",
      titulo: "Algoritmos y estructuras de datos",
      palabras: "algoritmo algoritmos estructura estructuras datos complejidad ordenacion busqueda grafos arboles tablas hash rendimiento",
      explicacion: "Un algoritmo es un procedimiento preciso para resolver un problema; una estructura de datos (listas, árboles, tablas de hash, grafos) es la forma de organizar la información para que ese procedimiento sea razonable en tiempo y memoria. El curso 6.006 del MIT introduce el modelado matemático de problemas, paradigmas habituales y técnicas básicas de análisis de rendimiento, y relaciona algoritmos con la programación. Hay dos ediciones abiertas (primavera 2020 y otoño 2011).",
      fuentes: [
        f("6.006 Introduction to Algorithms (Spring 2020)", MIT, "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/"),
        f("6.006 Introduction to Algorithms (Fall 2011)", MIT, "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/")
      ]
    },
    {
      id: "prog-algoritmos-avanzados", profesion: "programacion",
      titulo: "Diseño y análisis de algoritmos",
      palabras: "diseño analisis algoritmos avanzado teoria 6.046 complejidad asintotica",
      explicacion: "Cuando ya se dominan las estructuras básicas, el diseño de algoritmos estudia técnicas más avanzadas y el análisis formal de su coste. El curso 6.046J del MIT OpenCourseWare es la continuación habitual de 6.006 en el plan del MIT. El programa y los materiales están en la página del curso.",
      fuentes: [f("6.046J Design and Analysis of Algorithms (Spring 2015)", MIT, "https://ocw.mit.edu/courses/6-046j-design-and-analysis-of-algorithms-spring-2015/")]
    },
    {
      id: "prog-mates", profesion: "programacion",
      titulo: "Matemáticas para informática",
      palabras: "matematicas discreta logica demostraciones combinatoria grafos probabilidad informatica 6.042",
      explicacion: "La informática se apoya en matemáticas discretas: lógica, demostraciones, combinatoria, grafos y probabilidad básica. El curso 6.042J del MIT OpenCourseWare está pensado precisamente como base matemática para estudiar algoritmos y sistemas. No sustituye un grado: es el material abierto de esa asignatura.",
      fuentes: [f("6.042J Mathematics for Computer Science (Spring 2015)", MIT, "https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/")]
    },
    {
      id: "prog-arquitectura", profesion: "programacion",
      titulo: "Estructuras de computación (de la puerta al procesador)",
      palabras: "arquitectura computadores hardware procesador ensamblador puertas logicas digital 6.004 computation structures",
      explicacion: "Para programar con solidez conviene entender cómo un ordenador ejecuta instrucciones: niveles de abstracción digital, circuitos, procesador y software de sistema. El curso 6.004 Computation Structures del MIT OpenCourseWare cubre esa cadena. Hay ediciones abiertas de 2017 y 2009.",
      fuentes: [
        f("6.004 Computation Structures (Spring 2017)", MIT, "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/"),
        f("6.004 Computation Structures (Spring 2009)", MIT, "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2009/")
      ]
    },
    {
      id: "prog-sistemas", profesion: "programacion",
      titulo: "Ingeniería de sistemas informáticos",
      palabras: "sistemas informaticos ingenieria red cliente servidor concurrencia complejidad 6.033",
      explicacion: "La ingeniería de sistemas estudia cómo se construyen sistemas grandes: piezas que fallan, concurrencia, redes y el diseño de software de sistema. El curso 6.033 Computer System Engineering del MIT OpenCourseWare publica materiales de esa asignatura. El temario oficial está en el enlace.",
      fuentes: [f("6.033 Computer System Engineering (Spring 2018)", MIT, "https://ocw.mit.edu/courses/6-033-computer-system-engineering-spring-2018/")]
    },
    {
      id: "prog-so", profesion: "programacion",
      titulo: "Sistemas operativos",
      palabras: "sistema operativo sistemas operativos kernel memoria virtual procesos hilos archivos xv6 linux unix",
      explicacion: "Un sistema operativo gestiona el procesador, la memoria, los archivos y la comunicación entre programas (llamadas al sistema, interrupciones, hilos). El curso 6.1810 del MIT OpenCourseWare enseña diseño e implementación usando xv6, un sistema para RISC-V, con prácticas de laboratorio. En paralelo, la UPM publica en su OCW la asignatura abierta «Sistemas Operativos I».",
      fuentes: [
        f("6.1810 Operating System Engineering (Fall 2023)", MIT, "https://ocw.mit.edu/courses/6-1810-operating-system-engineering-fall-2023/"),
        f("Sistemas Operativos I", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=87")
      ]
    },
    {
      id: "prog-bd", profesion: "programacion",
      titulo: "Bases de datos",
      palabras: "base bases datos sql relacional consulta transaccion indice java administracion",
      explicacion: "Las bases de datos guardan información de forma estructurada y permiten consultarla con un lenguaje (en el modelo relacional, SQL), con transacciones e índices. El curso 6.830 Database Systems del MIT OpenCourseWare cubre sistemas de bases de datos. La UPM publica además en su OCW «Acceso a bases de datos en Java» y «Administración de Bases de Datos». Esta ficha no copia esos temarios: el contenido está en los enlaces.",
      fuentes: [
        f("6.830 Database Systems (Fall 2010)", MIT, "https://ocw.mit.edu/courses/6-830-database-systems-fall-2010/"),
        f("Acceso a bases de datos en Java", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=5"),
        f("Administración de Bases de Datos", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=6")
      ]
    },
    {
      id: "prog-software", profesion: "programacion",
      titulo: "Construcción e ingeniería del software",
      palabras: "ingenieria software testing pruebas calidad diseño modular refactorizar equipo construccion estudio",
      explicacion: "Construir software no es solo hacer que compile: hay que diseñarlo para que se pueda entender, probar y mantener. El MIT OpenCourseWare publica 6.005 Software Construction (primavera 2016) y 6.170 Software Studio (primavera 2013). Son materiales de esas asignaturas, no un título oficial por seguirlos.",
      fuentes: [
        f("6.005 Software Construction (Spring 2016)", MIT, "https://ocw.mit.edu/courses/6-005-software-construction-spring-2016/"),
        f("6.170 Software Studio (Spring 2013)", MIT, "https://ocw.mit.edu/courses/6-170-software-studio-spring-2013/")
      ]
    },

    {
      id: "prog-compiladores", profesion: "programacion",
      titulo: "Compiladores y lenguajes de programación",
      palabras: "compilador interprete lenguaje gramatica analizador parser lexico semantico maquina virtual 6.035",
      explicacion: "Un compilador (o un intérprete) traduce un lenguaje de programación a algo que la máquina puede ejecutar: análisis léxico y sintáctico, comprobaciones y generación de código. El curso 6.035 Computer Language Engineering del MIT OpenCourseWare cubre esa ingeniería de lenguajes. El programa está en la página del curso.",
      fuentes: [f("6.035 Computer Language Engineering (Spring 2010)", MIT, "https://ocw.mit.edu/courses/6-035-computer-language-engineering-spring-2010/")]
    },
    {
      id: "prog-java", profesion: "programacion",
      titulo: "Programación en Java",
      palabras: "java orientado objetos clase metodo jvm programacion poo",
      explicacion: "Java es un lenguaje de propósito general, de tipado estático y muy usado en la universidad y en la industria, sobre todo con programación orientada a objetos. La UPM publica en su OpenCourseWare la asignatura abierta «Programación en Java I». El material oficial está en el enlace; esta ficha no reproduce el temario.",
      fuentes: [f("Programación en Java I", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=59")]
    },
    {
      id: "prog-concurrente", profesion: "programacion",
      titulo: "Programación concurrente",
      palabras: "concurrente paralelismo hilos threads sincronizacion deadlock carrera condiciones",
      explicacion: "La programación concurrente trata de varios hilos o procesos que avanzan a la vez y tienen que coordinarse (evitar condiciones de carrera o interbloqueos). La UPM publica en su OCW la asignatura abierta «Programación concurrente». Consulta el material en el enlace para el contenido oficial.",
      fuentes: [f("Programación concurrente", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=58")]
    },
    {
      id: "prog-c", profesion: "programacion",
      titulo: "Programación en C",
      palabras: "c punteros pointer arrays estructuras memoria compilador procedural procedimental",
      explicacion: "C es un lenguaje procedimental muy cercano a la máquina: tipos, control de flujo, funciones, arrays, punteros, estructuras, memoria dinámica y archivos. TU Delft publica en su OCW el curso «Programmeren in C» (en neerlandés), con vídeos y prácticas, pensado para el grado de Electrical Engineering. El programa publicado habla de tipos, if/bucles, funciones, recursión, punteros, listas y árboles, y de diseñar un algoritmo sencillo.",
      fuentes: [f("Programmeren in C", TUD, "https://ocw.tudelft.nl/courses/programmeren-in-c/")]
    },
    {
      id: "prog-redes", profesion: "programacion",
      titulo: "Redes de computadores",
      palabras: "redes red internet protocolo tcp ip paquetes routing enrutamiento sockets",
      explicacion: "Las redes de computadores permiten que las máquinas intercambien datos mediante protocolos (direcciones, enrutado, transporte, aplicaciones). El curso 6.829 Computer Networks del MIT OpenCourseWare (otoño 2002) publica materiales de esa asignatura. El contenido concreto está en la página del curso.",
      fuentes: [f("6.829 Computer Networks (Fall 2002)", MIT, "https://ocw.mit.edu/courses/6-829-computer-networks-fall-2002/")]
    },
    {
      id: "prog-seguridad", profesion: "programacion",
      titulo: "Seguridad de sistemas informáticos",
      palabras: "seguridad ciberseguridad vulnerabilidades autenticacion criptografia sistemas proteccion",
      explicacion: "La seguridad de sistemas estudia la protección de programas, sistemas operativos y redes (autenticación, fallos de diseño, criptografía aplicada). El curso 6.858 Computer Systems Security del MIT OpenCourseWare (otoño 2014) publica materiales de laboratorio y de clase. Es material académico abierto de esa asignatura, no un manual para uso ofensivo.",
      fuentes: [f("6.858 Computer Systems Security (Fall 2014)", MIT, "https://ocw.mit.edu/courses/6-858-computer-systems-security-fall-2014/")]
    },
    {
      id: "prog-logica", profesion: "programacion",
      titulo: "Lógica computacional",
      palabras: "logica computacional demostracion razonamiento formal predicados",
      explicacion: "La lógica computacional aplica lenguajes formales y demostraciones al razonamiento automático y a la especificación de programas. La UPM publica en su OCW el curso abierto «Computational Logic». El temario oficial está en la página de la asignatura.",
      fuentes: [f("Computational Logic", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=17")]
    },
    {
      id: "prog-ingenieria-problemas", profesion: "programacion",
      titulo: "Ordenadores para resolver problemas de ingeniería",
      palabras: "ingenieria problemas programacion numerico calculo introduccion 1.00",
      explicacion: "En ingeniería el ordenador se usa para modelar y resolver problemas, no solo para «aprender un lenguaje». El curso 1.00 Introduction to Computers and Engineering Problem Solving del MIT OpenCourseWare cubre esa introducción. Los materiales están en el enlace.",
      fuentes: [f("1.00 Introduction to Computers and Engineering Problem Solving (Spring 2012)", MIT, "https://ocw.mit.edu/courses/1-00-introduction-to-computers-and-engineering-problem-solving-spring-2012/")]
    },
    {
      id: "prog-android", profesion: "programacion",
      titulo: "Aplicaciones móviles con Android",
      palabras: "android movil app aplicacion smartphone java kotlin",
      explicacion: "El desarrollo de aplicaciones para Android combina el lenguaje, la interfaz y el ciclo de vida de una app en el teléfono. La UPM publica en su OCW el curso abierto «Desarrollo de aplicaciones móviles con Android». Esta ficha no copia las prácticas: están en el enlace.",
      fuentes: [f("Desarrollo de aplicaciones móviles con Android", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=334")]
    },
    {
      id: "prog-curriculum", profesion: "programacion",
      titulo: "Currículo oficial de informática (CS2023)",
      palabras: "curriculum plan estudios acm ieee cs2023 grado informatica asignaturas oficiales eeuu",
      explicacion: "Además de cursos sueltos, existen planes de estudio oficiales que dicen qué debería cubrir un grado de informática. Computer Science Curricula 2023 (CS2023) es el informe conjunto de ACM, IEEE-CS y AAAI. No es un curso para «hacer en casa»: es el documento de referencia del plan. El informe final está publicado en la web oficial del proyecto.",
      fuentes: [f("CS2023 – The Final Report", ACM, "https://csed.acm.org/final-report/")]
    },

    {
      id: "elec-circuitos", profesion: "electronica",
      titulo: "Circuitos y electrónica",
      palabras: "circuito circuitos electronica analogica resistencia condensador bobina kirchhoff ohm ley mallas nudos",
      explicacion: "El análisis de circuitos relaciona tensiones y corrientes con las leyes de Ohm y Kirchhoff, y con componentes como resistencias, condensadores y bobinas. El curso 6.002 Circuits and Electronics del MIT OpenCourseWare es una introducción clásica a circuitos analógicos y digitales y a su diseño, con materiales abiertos. El detalle está en la página oficial.",
      fuentes: [f("6.002 Circuits and Electronics (Spring 2007)", MIT, "https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/")]
    },
    {
      id: "elec-medida", profesion: "electronica",
      titulo: "Electrónica, señales y medida",
      palabras: "medida medicion instrumentacion senales laboratorio osciloscopio introduccion 6.071",
      explicacion: "Además de calcular un circuito en el papel, hay que medir señales en el laboratorio. El curso 6.071J Introduction to Electronics, Signals, and Measurement del MIT OpenCourseWare introduce electrónica, señales y medida. Es material de esa asignatura, no un equivalente a un título.",
      fuentes: [f("6.071J Introduction to Electronics, Signals, and Measurement (Spring 2006)", MIT, "https://ocw.mit.edu/courses/6-071j-introduction-to-electronics-signals-and-measurement-spring-2006/")]
    },
    {
      id: "elec-senales", profesion: "electronica",
      titulo: "Señales y sistemas",
      palabras: "senales sistemas fourier filtrado muestreo laplace lti continua discreta",
      explicacion: "Señales y sistemas estudia cómo una señal (sonido, tensión, datos) pasa por un sistema lineal: tiempo y frecuencia, Fourier, filtrado y muestreo. El MIT OpenCourseWare publica el curso 6.003 (otoño 2011) y el recurso RES.6-007 Signals and Systems (primavera 2011), que cubre procesado analógico y digital, filtrado, modulación y muestreo. El contenido oficial está en esos enlaces.",
      fuentes: [
        f("6.003 Signals and Systems (Fall 2011)", MIT, "https://ocw.mit.edu/courses/6-003-signals-and-systems-fall-2011/"),
        f("RES.6-007 Signals and Systems (Spring 2011)", MIT, "https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/")
      ]
    },
    {
      id: "elec-digital", profesion: "electronica",
      titulo: "Sistemas digitales y lógica",
      palabras: "digital logica combinacional secuencial fpga verilog vhdl maquina estados flipflop",
      explicacion: "La electrónica digital trabaja con niveles lógicos y con circuitos combinacionales y secuenciales (máquinas de estados, temporización). El curso 6.111 Introductory Digital Systems Laboratory del MIT OpenCourseWare cubre lógica digital, máquinas de estados, FPGA, temporización y Verilog. TU Delft publica además el curso OCW «Digitale Systemen» (en neerlandés). Los programas están en las páginas de cada curso.",
      fuentes: [
        f("6.111 Introductory Digital Systems Laboratory (Spring 2006)", MIT, "https://ocw.mit.edu/courses/6-111-introductory-digital-systems-laboratory-spring-2006/"),
        f("Digitale Systemen", TUD, "https://ocw.tudelft.nl/courses/digitale-systemen/")
      ]
    },
    {
      id: "elec-lineales", profesion: "electronica",
      titulo: "Circuitos lineales",
      palabras: "circuitos lineales red redes thevenin norton transitorio regimen permanente",
      explicacion: "Los circuitos lineales son la base del análisis de redes eléctricas (superposición, equivalentes, transitorios). TU Delft publica en su OCW el curso «Lineaire schakelingen» (en neerlandés), del grado de Electrical Engineering. Esta ficha no inventa el temario: el material está en la página del curso.",
      fuentes: [f("Lineaire schakelingen", TUD, "https://ocw.tudelft.nl/courses/lineaire_schakelingen/")]
    },
    {
      id: "elec-micro", profesion: "electronica",
      titulo: "Dispositivos y circuitos microelectrónicos",
      palabras: "microelectronica transistor mosfet diode diodo semiconductor circuito integrado cmos",
      explicacion: "La microelectrónica estudia dispositivos semiconductores (diodos, transistores) y los circuitos que se fabrican con ellos. El curso 6.012 Microelectronic Devices and Circuits del MIT OpenCourseWare cubre ese nivel, entre el dispositivo y el circuito integrado. El material oficial está en el enlace.",
      fuentes: [f("6.012 Microelectronic Devices and Circuits (Fall 2009)", MIT, "https://ocw.mit.edu/courses/6-012-microelectronic-devices-and-circuits-fall-2009/")]
    },
    {
      id: "elec-analogicos", profesion: "electronica",
      titulo: "Diseño de circuitos integrados analógicos",
      palabras: "analogico integrado amplificador oscilador referencia bandgap translineal filtro",
      explicacion: "El diseño de circuitos integrados analógicos trata bloques como amplificadores, osciladores, filtros y referencias de tensión o corriente. TU Delft publica el curso de máster «Analog Integrated Circuit Design» (Wouter Serdijn), que incluye osciladores resonantes, circuitos translineales y referencias tipo bandgap. El temario publicado está en la página del curso.",
      fuentes: [f("Analog Integrated Circuit Design", TUD, "https://ocw.tudelft.nl/courses/analog-integrated-circuit-design/")]
    },
    {
      id: "elec-potencia", profesion: "electronica",
      titulo: "Electrónica de potencia",
      palabras: "potencia convertidor inversor rectificador conmutacion fuente alimentacion",
      explicacion: "La electrónica de potencia convierte energía eléctrica (rectificar, invertir, regular) con interruptores y conversión conmutada. El curso 6.334 Power Electronics del MIT OpenCourseWare (primavera 2007) publica materiales de esa asignatura. El contenido oficial está en el enlace.",
      fuentes: [f("6.334 Power Electronics (Spring 2007)", MIT, "https://ocw.mit.edu/courses/6-334-power-electronics-spring-2007/")]
    },
    {
      id: "elec-em", profesion: "electronica",
      titulo: "Electromagnetismo y aplicaciones",
      palabras: "electromagnetismo campo ondas maxwell propagacion antena microondas",
      explicacion: "El electromagnetismo describe campos, ondas y su uso en aplicaciones (propagación, dispositivos). El curso 6.013 Electromagnetics and Applications del MIT OpenCourseWare cubre esa materia. Para el detalle, usa la página del curso.",
      fuentes: [f("6.013 Electromagnetics and Applications (Spring 2009)", MIT, "https://ocw.mit.edu/courses/6-013-electromagnetics-and-applications-spring-2009/")]
    },
    {
      id: "elec-energia-em", profesion: "electronica",
      titulo: "Energía electromagnética: de motores a láseres",
      palabras: "motores laser energia electromagnetica convertidores 6.007",
      explicacion: "Hay una línea de la ingeniería eléctrica que mira la energía electromagnética en dispositivos que van del motor al láser. El curso 6.007 Electromagnetic Energy: From Motors to Lasers del MIT OpenCourseWare cubre ese arco. El material está en el enlace.",
      fuentes: [f("6.007 Electromagnetic Energy: From Motors to Lasers (Spring 2011)", MIT, "https://ocw.mit.edu/courses/6-007-electromagnetic-energy-from-motors-to-lasers-spring-2011/")]
    },
    {
      id: "elec-procesado", profesion: "electronica",
      titulo: "Procesado de señal, comunicaciones y control",
      palabras: "procesado señal dsp comunicaciones control filtros digitales analogicos",
      explicacion: "El procesado de señales conecta comunicaciones, control y filtros (analógicos o digitales). El curso 6.011 del MIT OpenCourseWare introduce comunicación, control y procesado de señales. TU Delft publica además «Elektronische signaalbewerking II» (en neerlandés). Los programas están en las páginas de cada curso.",
      fuentes: [
        f("6.011 Introduction to Communication, Control, and Signal Processing (Spring 2010)", MIT, "https://ocw.mit.edu/courses/6-011-introduction-to-communication-control-and-signal-processing-spring-2010/"),
        f("Elektronische signaalbewerking II", TUD, "https://ocw.tudelft.nl/courses/elektronische-signaalbewerking-ii/")
      ]
    },
    {
      id: "elec-comdig", profesion: "electronica",
      titulo: "Comunicaciones digitales",
      palabras: "comunicaciones digitales modulacion bits canal ruido codificacion 6.02",
      explicacion: "Las comunicaciones digitales estudian cómo se envían bits por un canal con ruido: muestreo, modulación, codificación. El curso 6.02 Introduction to EECS II: Digital Communication Systems del MIT OpenCourseWare cubre sistemas de comunicación digital. El material oficial está en el enlace.",
      fuentes: [f("6.02 Introduction to EECS II: Digital Communication Systems (Fall 2012)", MIT, "https://ocw.mit.edu/courses/6-02-introduction-to-eecs-ii-digital-communication-systems-fall-2012/")]
    },

    {
      id: "elec-realimentacion", profesion: "electronica",
      titulo: "Sistemas de realimentación y control",
      palabras: "realimentacion feedback control estabilidad bucle cerrado regulador",
      explicacion: "Un sistema de realimentación compara la salida con la referencia y corrige el error (control en lazo cerrado). El MIT OpenCourseWare publica RES.6-010 Electronic Feedback Systems y el curso 2.14 Analysis and Design of Feedback Control Systems. Son materiales de esas asignaturas; el detalle está en los enlaces.",
      fuentes: [
        f("RES.6-010 Electronic Feedback Systems (Spring 2013)", MIT, "https://ocw.mit.edu/courses/res-6-010-electronic-feedback-systems-spring-2013/"),
        f("2.14 Analysis and Design of Feedback Control Systems (Spring 2014)", MIT, "https://ocw.mit.edu/courses/2-14-analysis-and-design-of-feedback-control-systems-spring-2014/")
      ]
    },
    {
      id: "elec-control-proc", profesion: "electronica",
      titulo: "Control de procesos industriales",
      palabras: "control procesos industriales planta pid automatizacion",
      explicacion: "El control de procesos aplica la teoría de control a plantas industriales (regulación de temperatura, caudal, nivel, etc.). La UPM publica en su OCW la asignatura abierta «Control de Procesos Industriales». El contenido oficial está en la página del curso.",
      fuentes: [f("Control de Procesos Industriales", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=19")]
    },
    {
      id: "elec-estado", profesion: "electronica",
      titulo: "Control en el espacio de estado",
      palabras: "espacio estado observador controlador kalman multivariable",
      explicacion: "El control en el espacio de estado describe el sistema con un vector de estados y permite diseñar controladores y observadores, también en sistemas de varias entradas y salidas. La UPM publica en su OCW «Control en el Espacio de Estado». Consulta el enlace para el temario.",
      fuentes: [f("Control en el Espacio de Estado", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=20")]
    },
    {
      id: "elec-instrumentacion", profesion: "electronica",
      titulo: "Instrumentación electrónica con MATLAB",
      palabras: "instrumentacion matlab adquisicion datos sensores medida laboratorio",
      explicacion: "La instrumentación electrónica combina sensores, adquisición de datos y su procesado en el ordenador. La UPM publica en su OCW «MATLAB aplicado a la instrumentación electrónica». Esta ficha no copia prácticas ni apuntes: están en el enlace.",
      fuentes: [f("MATLAB aplicado a la instrumentación electrónica", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=103")]
    },
    {
      id: "elec-potencia-sist", profesion: "electronica",
      titulo: "Sistemas de energía eléctrica",
      palabras: "energia electrica potencia red electrica generacion transmision 6.061",
      explicacion: "Los sistemas de energía eléctrica cubren generación, transporte y uso de la potencia a escala de red. El curso 6.061 Introduction to Electric Power Systems del MIT OpenCourseWare introduce esa materia. El material está en la página del curso.",
      fuentes: [f("6.061 Introduction to Electric Power Systems (Spring 2011)", MIT, "https://ocw.mit.edu/courses/6-061-introduction-to-electric-power-systems-spring-2011/")]
    },
    {
      id: "elec-accionamientos", profesion: "electronica",
      titulo: "Accionamientos eléctricos",
      palabras: "accionamientos motores electricos drives convertidor maquinas",
      explicacion: "Los accionamientos eléctricos combinan máquinas eléctricas y convertidores para mover algo con control de par o velocidad. TU Delft publica en su OCW el curso «Electrical Power Drives». El contenido oficial está en el enlace.",
      fuentes: [f("Electrical Power Drives", TUD, "https://ocw.tudelft.nl/courses/electrical-power-drives/")]
    },
    {
      id: "elec-solar", profesion: "electronica",
      titulo: "Energía solar fotovoltaica",
      palabras: "solar fotovoltaica panel celula fotovoltaico energia renovable",
      explicacion: "La energía solar fotovoltaica convierte la luz en electricidad con células y sistemas asociados. TU Delft publica el curso OCW «Solar Energy». El curso abierto está en el enlace.",
      fuentes: [f("Solar Energy", TUD, "https://ocw.tudelft.nl/courses/solar-energy/")]
    },
    {
      id: "elec-coches", profesion: "electronica",
      titulo: "Vehículos eléctricos",
      palabras: "coche vehiculo electrico bateria motor inverter movilidad",
      explicacion: "Un vehículo eléctrico combina baterías, electrónica de potencia y motores. TU Delft publica en su OCW «Electric Cars: Introduction» y «Electric Cars: Technology». Son cursos abiertos de esa universidad; el detalle está en sus páginas.",
      fuentes: [
        f("Electric Cars: Introduction", TUD, "https://ocw.tudelft.nl/courses/electric-cars-introduction/"),
        f("Electric Cars: Technology", TUD, "https://ocw.tudelft.nl/courses/electric-cars-technology/")
      ]
    },
    {
      id: "elec-antenas", profesion: "electronica",
      titulo: "Antenas: diseño y medida",
      palabras: "antena antenas radiacion diagrama medida rf radiofrecuencia",
      explicacion: "El diseño de antenas trata cómo se irradia y se recibe un campo electromagnético, y cómo se mide. La UPM publica en su OCW «Antenna Design and Measurement Techniques». El material oficial está en el enlace.",
      fuentes: [f("Antenna Design and Measurement Techniques", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=79")]
    },
    {
      id: "elec-iot", profesion: "electronica",
      titulo: "Internet de las cosas (IoT)",
      palabras: "iot internet cosas sensores embebido embedded conectividad",
      explicacion: "La internet de las cosas conecta sensores y dispositivos embebidos a la red para medir o actuar a distancia. La UPM publica en su OCW «Introducción a la Internet de las cosas». Esta ficha no copia el contenido del curso: está en el enlace.",
      fuentes: [f("Introducción a la Internet de las cosas", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=102")]
    },
    {
      id: "elec-medida-ciencia", profesion: "electronica",
      titulo: "Ciencia de la medida",
      palabras: "medida metrologia incertidumbre error sensores experimentacion",
      explicacion: "Medir bien implica entender errores, incertidumbre y el diseño del experimento, no solo leer un número en la pantalla. TU Delft publica el curso OCW «Measurement Science». El programa está en la página del curso.",
      fuentes: [f("Measurement Science", TUD, "https://ocw.tudelft.nl/courses/measurement-science/")]
    },
    {
      id: "elec-plan-upm", profesion: "electronica",
      titulo: "Plan de estudios de Ingeniería Electrónica de Comunicaciones (UPM)",
      palabras: "plan estudios grado electronica comunicaciones upm asignaturas oficiales ects",
      explicacion: "En España, lo que cursa un grado lo fija el plan de estudios oficial de la universidad, no un bot. La ETS de Ingeniería y Sistemas de Telecomunicación de la UPM publica el plan del Grado en Ingeniería Electrónica de Comunicaciones, con asignaturas como Análisis de Circuitos, Electrónica, Programación, Electromagnetismo, Señales y Sistemas o Microprocesadores, y sus créditos ECTS. Es un plan oficial, no un curso OCW. La tabla vigente está en el enlace de la escuela.",
      fuentes: [f("Plan de estudios · Grado en Ingeniería Electrónica de Comunicaciones (ETSIST–UPM)", UPM_PLAN, "https://www.etsist.upm.es/estudios-ingenieria-sistemas-telecomunicaciones-madrid/grados-ingenieria-Madrid/Electronica_Comunicaciones/plan-de-estudios.html")]
    },

    {
      id: "dis-computacional", profesion: "diseno",
      titulo: "Introducción al diseño computacional",
      palabras: "diseno computacional cad modelado digital arquitectura 4.500",
      explicacion: "El diseño computacional usa el ordenador para modelar, explorar formas y documentar un proyecto. El curso 4.500 Introduction to Design Computing del MIT OpenCourseWare (otoño 2008) cubre esa introducción. El material oficial está en el enlace.",
      fuentes: [f("4.500 Introduction to Design Computing (Fall 2008)", MIT, "https://ocw.mit.edu/courses/4-500-introduction-to-design-computing-fall-2008/")]
    },
    {
      id: "dis-escalas", profesion: "diseno",
      titulo: "Diseño a distintas escalas y disciplinas",
      palabras: "diseno escalas disciplinas contexto problema 4.110 interdisciplinar",
      explicacion: "Muchos problemas de diseño cruzan escalas (del objeto a la ciudad) y disciplinas. El curso 4.110J Design Across Scales, Disciplines and Problem Contexts del MIT OpenCourseWare trabaja precisamente ese cruce. El contenido está en la página del curso.",
      fuentes: [f("4.110J Design Across Scales, Disciplines and Problem Contexts (Spring 2013)", MIT, "https://ocw.mit.edu/courses/4-110j-design-across-scales-disciplines-and-problem-contexts-spring-2013/")]
    },
    {
      id: "dis-tipografia", profesion: "diseno",
      titulo: "Tipografía digital",
      palabras: "tipografia tipos letra fuentes typography digital letras diseno grafico",
      explicacion: "La tipografía digital estudia la forma de las letras y su tratamiento con medios digitales. El curso MAS.962 Digital Typography del MIT OpenCourseWare (otoño 1997, Media Arts and Sciences) publica materiales de esa asignatura, centrada en la tipografía con medios algorítmicos. El detalle está en el enlace.",
      fuentes: [f("MAS.962 Digital Typography (Fall 1997)", MIT, "https://ocw.mit.edu/courses/mas-962-digital-typography-fall-1997/")]
    },
    {
      id: "dis-ver", profesion: "diseno",
      titulo: "Medios y métodos: ver y expresarse",
      palabras: "expresion visual medios imagen diseno grafico ver composicion cms.405",
      explicacion: "El diseño visual también se aprende mirando y practicando la expresión con imagen y medios. El curso CMS.405 Media and Methods: Seeing and Expression del MIT OpenCourseWare trabaja ver y expresarse en esos medios. El programa está en la página del curso.",
      fuentes: [f("CMS.405 Media and Methods: Seeing and Expression (Spring 2013)", MIT, "https://ocw.mit.edu/courses/cms-405-media-and-methods-seeing-and-expression-spring-2013/")]
    },
    {
      id: "dis-medios", profesion: "diseno",
      titulo: "Fundamentos del diseño de medios computacionales",
      palabras: "medios computacionales interaccion visual mas.110 computational media",
      explicacion: "El diseño de medios computacionales une programación, imagen e interacción. El curso MAS.110 Fundamentals of Computational Media Design del MIT OpenCourseWare (otoño 2008) cubre esos fundamentos. Los materiales están en el enlace.",
      fuentes: [f("MAS.110 Fundamentals of Computational Media Design (Fall 2008)", MIT, "https://ocw.mit.edu/courses/mas-110-fundamentals-of-computational-media-design-fall-2008/")]
    },
    {
      id: "dis-fabricacion", profesion: "diseno",
      titulo: "Diseño y fabricación",
      palabras: "diseno fabricacion prototipo mecanico producto 2.007 manufacturing",
      explicacion: "Diseñar un producto implica pensarlo para fabricarlo: piezas, mecanismos, prototipos. El curso 2.007 Design and Manufacturing I del MIT OpenCourseWare (primavera 2009) cubre diseño y fabricación a ese nivel introductorio de ingeniería mecánica. El material oficial está en el enlace.",
      fuentes: [f("2.007 Design and Manufacturing I (Spring 2009)", MIT, "https://ocw.mit.edu/courses/2-007-design-and-manufacturing-i-spring-2009/")]
    },
    {
      id: "dis-fundamentos-ing", profesion: "diseno",
      titulo: "Fundamentos del diseño en ingeniería",
      palabras: "fundamentos diseno ingenieria introduccion 2.00 proyecto",
      explicacion: "El diseño de ingeniería parte de un problema, explora alternativas y las concreta en una solución. El curso 2.00AJ Exploring Sea, Space, & Earth: Fundamentals of Engineering Design del MIT OpenCourseWare introduce esos fundamentos con un enfoque de exploración. El contenido está en la página del curso.",
      fuentes: [f("2.00AJ Exploring Sea, Space, & Earth: Fundamentals of Engineering Design (Spring 2009)", MIT, "https://ocw.mit.edu/courses/2-00aj-exploring-sea-space-earth-fundamentals-of-engineering-design-spring-2009/")]
    },
    {
      id: "dis-mecanico", profesion: "diseno",
      titulo: "Elementos de diseño mecánico",
      palabras: "diseno mecanico elementos maquinas uniones tolerancia 2.72",
      explicacion: "El diseño mecánico desciende a elementos concretos (uniones, tolerancias, piezas que tienen que durar). El curso 2.72 Elements of Mechanical Design del MIT OpenCourseWare cubre esos elementos. El temario está en el enlace.",
      fuentes: [f("2.72 Elements of Mechanical Design (Spring 2009)", MIT, "https://ocw.mit.edu/courses/2-72-elements-of-mechanical-design-spring-2009/")]
    },
    {
      id: "dis-delft", profesion: "diseno",
      titulo: "El enfoque de diseño de Delft",
      palabras: "delft design approach metodo proceso producto industrial enfoque",
      explicacion: "El «Delft Design Approach» es el modo de trabajar el diseño de producto que publica TU Delft en su OpenCourseWare: un método y un proceso, no una receta mágica. El curso abierto «Delft Design Approach» está en la página de OCW de esa universidad. Esta ficha no copia sus lecciones; el material está en el enlace.",
      fuentes: [f("Delft Design Approach", TUD, "https://ocw.tudelft.nl/courses/delft-design-approach/")]
    },
    {
      id: "dis-ergonomia", profesion: "diseno",
      titulo: "Ergonomía elemental",
      palabras: "ergonomia usabilidad cuerpo humano antropometria producto comodidad",
      explicacion: "La ergonomía estudia cómo un objeto o un puesto de trabajo se adapta al cuerpo y al uso humano. TU Delft publica el curso OCW «Elementary Ergonomics», del ámbito de Industrial Design Engineering. El contenido oficial está en el enlace.",
      fuentes: [f("Elementary Ergonomics", TUD, "https://ocw.tudelft.nl/courses/elementary-ergonomics/")]
    },
    {
      id: "dis-modelado", profesion: "diseno",
      titulo: "Modelado en diseño industrial",
      palabras: "modelado modelo maqueta prototype modelling industrial",
      explicacion: "Modelar (en físico o en digital) es una parte central del diseño de producto: sirve para pensar, probar y comunicar. TU Delft publica el curso OCW «Modelling» en el programa de Industrial Design Engineering. El material está en la página del curso.",
      fuentes: [f("Modelling", TUD, "https://ocw.tudelft.nl/courses/modelling/")]
    },
    {
      id: "dis-circular", profesion: "diseno",
      titulo: "Diseño y economía circular",
      palabras: "economia circular sostenibilidad reciclaje ciclo vida producto sostenible",
      explicacion: "La economía circular plantea diseñar productos y sistemas para que los materiales circulen y se reduzca el desperdicio. TU Delft publica el curso OCW «Circular Economy», listado también en su programa de Industrial Design Engineering. El contenido está en el enlace.",
      fuentes: [f("Circular Economy", TUD, "https://ocw.tudelft.nl/courses/circular-economy/")]
    },
    {
      id: "dis-dibujo-i", profesion: "diseno",
      titulo: "Dibujo industrial I",
      palabras: "dibujo industrial plano acotacion vistas croquis representacion grafica",
      explicacion: "El dibujo industrial es el lenguaje gráfico para representar piezas y conjuntos (vistas, acotación, croquis). La UPM publica en su OCW «Dibujo Industrial I, 1er semestre». Esta ficha no reproduce láminas ni apuntes: están en el enlace.",
      fuentes: [f("Dibujo Industrial I, 1er semestre", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=27")]
    },
    {
      id: "dis-dibujo-ii", profesion: "diseno",
      titulo: "Dibujo industrial II",
      palabras: "dibujo industrial ii conjuntos despieces normalizacion",
      explicacion: "La continuación del dibujo industrial suele entrar en conjuntos, despieces y normalización. La UPM publica en su OCW «Dibujo Industrial II, 2 semestre». El material oficial está en la página de la asignatura.",
      fuentes: [f("Dibujo Industrial II, 2 semestre", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=28")]
    },
    {
      id: "dis-expresion", profesion: "diseno",
      titulo: "Expresión gráfica",
      palabras: "expresion grafica dibujo tecnico geometria descriptiva planos",
      explicacion: "La expresión gráfica enseña a comunicar una idea técnica con el dibujo (geometría, planos, convenciones). La UPM publica en su OCW la asignatura abierta «Expresión Gráfica». Consulta el enlace para el contenido.",
      fuentes: [f("Expresión Gráfica", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=82")]
    },
    {
      id: "dis-metodologias", profesion: "diseno",
      titulo: "Metodologías de diseño para proyectos",
      palabras: "metodologia metodologias proyecto ingenieria grafica proceso",
      explicacion: "Diseñar un proyecto de ingeniería también es un método: fases, decisiones y documentación gráfica. La UPM publica en su OCW «Ingeniería Gráfica: Metodologías de Diseño para Proyectos». El temario está en el enlace.",
      fuentes: [f("Ingeniería Gráfica: Metodologías de Diseño para Proyectos", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=90")]
    },
    {
      id: "dis-construccion", profesion: "diseno",
      titulo: "Dibujo de construcción",
      palabras: "dibujo construccion arquitectura obra planos edificacion",
      explicacion: "El dibujo de construcción representa edificios y obra (plantas, secciones, detalles). La UPM publica en su OCW «Dibujo de Construcción». Esta ficha no copia láminas; el curso abierto está en el enlace.",
      fuentes: [f("Dibujo de Construcción", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=26")]
    },
    {
      id: "dis-grado-ide", profesion: "diseno",
      titulo: "Grado en Ingeniería de Diseño Industrial (TU Delft)",
      palabras: "grado diseno industrial producto ergonomia sostenibilidad marketing ide tu delft plan",
      explicacion: "TU Delft describe en su OCW el grado de Industrial Design Engineering: un plan de tres años en el que los proyectos de diseño recorren ingeniería, ergonomía, diseño, marketing y comportamiento del consumidor, y sostenibilidad. No es un curso suelto, es la página del programa, con enlaces a cursos abiertos de esa titulación. El texto oficial está en el enlace.",
      fuentes: [f("Industrial Design Engineering (Bachelor)", TUD, "https://ocw.tudelft.nl/programs/bachelor/industrial-design-engineering/")]
    },

    {
      id: "ia-intro", profesion: "ia",
      titulo: "Introducción a la inteligencia artificial",
      palabras: "inteligencia artificial ia agentes busqueda conocimiento razonamiento 6.034",
      explicacion: "La inteligencia artificial, en sentido universitario, estudia cómo un programa representa un problema, busca soluciones y usa conocimiento (no solo «hablar con un chatbot»). El curso 6.034 Artificial Intelligence del MIT OpenCourseWare (otoño 2010) es una introducción clásica a esa materia, con materiales abiertos. El temario está en la página del curso.",
      fuentes: [f("6.034 Artificial Intelligence (Fall 2010)", MIT, "https://ocw.mit.edu/courses/6-034-artificial-intelligence-fall-2010/")]
    },
    {
      id: "ia-ml-intro", profesion: "ia",
      titulo: "Introducción al aprendizaje automático",
      palabras: "aprendizaje automatico machine learning ml supervisionado no supervisionado clasificacion regresion 6.036",
      explicacion: "El aprendizaje automático construye modelos a partir de datos (clasificar, predecir, agrupar) en lugar de escribir a mano todas las reglas. El curso 6.036 Introduction to Machine Learning del MIT OpenCourseWare (otoño 2020) introduce esa materia. El contenido oficial está en el enlace.",
      fuentes: [f("6.036 Introduction to Machine Learning (Fall 2020)", MIT, "https://ocw.mit.edu/courses/6-036-introduction-to-machine-learning-fall-2020/")]
    },
    {
      id: "ia-ml-avanzado", profesion: "ia",
      titulo: "Aprendizaje automático (curso avanzado)",
      palabras: "aprendizaje automatico avanzado 6.867 teoria modelos",
      explicacion: "Hay cursos de aprendizaje automático más avanzados, con más formalismo y modelos. El curso 6.867 Machine Learning del MIT OpenCourseWare (otoño 2006) es una de esas asignaturas publicadas en abierto. El programa está en la página del curso.",
      fuentes: [f("6.867 Machine Learning (Fall 2006)", MIT, "https://ocw.mit.edu/courses/6-867-machine-learning-fall-2006/")]
    },
    {
      id: "ia-ml-upm", profesion: "ia",
      titulo: "Aprendizaje automático y redes neuronales (UPM)",
      palabras: "redes neuronales neural networks machine learning upm",
      explicacion: "La UPM publica en su OpenCourseWare el curso abierto «Machine Learning and Neural Networks». Esta ficha no inventa el temario ni traduce apuntes: el material está en la página de la asignatura.",
      fuentes: [f("Machine Learning and Neural Networks", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=44")]
    },
    {
      id: "ia-redes-upm", profesion: "ia",
      titulo: "Redes neuronales y reconocimiento de patrones",
      palabras: "redes neuronales reconocimiento patrones 70038 perceptron clasificador",
      explicacion: "El reconocimiento de patrones y las redes neuronales estudian cómo un sistema clasifica o detecta regularidades en los datos. La UPM publica en su OCW «Redes Neuronales y Reconocimiento de Patrones (70038)». El contenido oficial está en el enlace.",
      fuentes: [f("Redes Neuronales y Reconocimiento de Patrones (70038)", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=63")]
    },
    {
      id: "ia-patrones", profesion: "ia",
      titulo: "Reconocimiento de patrones",
      palabras: "reconocimiento patrones clasificacion caracteristicas pattern recognition",
      explicacion: "El reconocimiento de patrones es la disciplina que extrae características y clasifica objetos (imágenes, señales, datos). La UPM publica en su OCW el curso abierto «Pattern Recognition». Consulta la página de la asignatura para el temario.",
      fuentes: [f("Pattern Recognition", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=55")]
    },
    {
      id: "ia-sentido-comun", profesion: "ia",
      titulo: "Razonamiento de sentido común",
      palabras: "sentido comun common sense reasoning conocimiento ia simbolica",
      explicacion: "Una parte de la IA trabaja el razonamiento de sentido común: lo que un programa necesita saber del mundo cotidiano para no interpretar mal una situación. La UPM publica en su OCW «Common Sense Reasoning». El material está en el enlace; esta ficha no lo reproduce.",
      fuentes: [f("Common Sense Reasoning", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=113")]
    },
    {
      id: "ia-vision", profesion: "ia",
      titulo: "Visión por computador",
      palabras: "vision computador computer vision imagen camara 6.801 machine vision",
      explicacion: "La visión por computador trata de que una máquina interprete imágenes (detectar, reconocer, medir). El curso 6.801 Machine Vision del MIT OpenCourseWare (otoño 2020) cubre esa materia. El contenido oficial está en la página del curso.",
      fuentes: [f("6.801 Machine Vision (Fall 2020)", MIT, "https://ocw.mit.edu/courses/6-801-machine-vision-fall-2020/")]
    },
    {
      id: "ia-pln", profesion: "ia",
      titulo: "Procesamiento del lenguaje natural",
      palabras: "lenguaje natural pln nlp texto linguistica 6.864",
      explicacion: "El procesamiento del lenguaje natural (PLN) estudia cómo un programa analiza o genera texto en lenguaje humano. El curso 6.864 Advanced Natural Language Processing del MIT OpenCourseWare (otoño 2005) es una asignatura avanzada de esa área. El temario está en el enlace.",
      fuentes: [f("6.864 Advanced Natural Language Processing (Fall 2005)", MIT, "https://ocw.mit.edu/courses/6-864-advanced-natural-language-processing-fall-2005/")]
    },
    {
      id: "ia-datos", profesion: "ia",
      titulo: "Pensamiento computacional y datos (base para la IA)",
      palabras: "datos ciencia data science pensamiento computacional estadistica 6.0002",
      explicacion: "Gran parte de la IA actual se apoya en datos y en saber programar su análisis. El curso 6.0002 Introduction to Computational Thinking and Data Science del MIT OpenCourseWare cubre esa base. No es un curso de «IA generativa»: es ciencia de datos y pensamiento computacional, abiertos en OCW.",
      fuentes: [f("6.0002 Introduction to Computational Thinking and Data Science (Fall 2016)", MIT, "https://ocw.mit.edu/courses/6-0002-introduction-to-computational-thinking-and-data-science-fall-2016/")]
    },
    {
      id: "ia-probabilidad", profesion: "ia",
      titulo: "Probabilidad para modelos e inferencia",
      palabras: "probabilidad estadistica inferencia variables aleatorias 6.041",
      explicacion: "Sin probabilidad es difícil entender un modelo que aprende de datos o que toma decisiones con incertidumbre. El MIT OpenCourseWare publica 6.041SC Probabilistic Systems Analysis and Applied Probability y el recurso RES.6-012 Introduction to Probability. Son cursos de probabilidad, no de «entrenar una red»; sirven de base. El material está en los enlaces.",
      fuentes: [
        f("6.041SC Probabilistic Systems Analysis and Applied Probability (Fall 2013)", MIT, "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/"),
        f("RES.6-012 Introduction to Probability (Spring 2018)", MIT, "https://ocw.mit.edu/courses/res-6-012-introduction-to-probability-spring-2018/")
      ]
    },
    {
      id: "ia-algebra", profesion: "ia",
      titulo: "Álgebra lineal (base del aprendizaje automático)",
      palabras: "algebra lineal matrices vectores eigen valores 18.06",
      explicacion: "El álgebra lineal (vectores, matrices, sistemas) es la lengua en la que se escriben muchos modelos de aprendizaje automático. El curso 18.06 Linear Algebra del MIT OpenCourseWare es una referencia abierta de esa materia. No es un curso de IA; es la base matemática que esos cursos dan por sabida. El material está en el enlace.",
      fuentes: [f("18.06 Linear Algebra (Spring 2010)", MIT, "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/")]
    },
    {
      id: "ia-logica", profesion: "ia",
      titulo: "Lógica computacional (IA simbólica)",
      palabras: "logica simbolica computacional razonamiento formal demonstracion ia",
      explicacion: "Además del aprendizaje con datos, una parte de la IA es simbólica: lógica, reglas y demostración. La UPM publica en su OCW «Computational Logic». El temario oficial está en la página de la asignatura.",
      fuentes: [f("Computational Logic", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=17")]
    },
    {
      id: "ia-cerebro", profesion: "ia",
      titulo: "El cerebro humano (contexto, no un curso de ingeniería de IA)",
      palabras: "cerebro neurociencia cogniticion mente 9.13 human brain",
      explicacion: "A veces se busca «cómo piensa el cerebro» al hablar de IA. El curso 9.13 The Human Brain del MIT OpenCourseWare es una asignatura de neurociencia sobre el cerebro humano, no un curso de ingeniería de inteligencia artificial. Se incluye aquí como contexto honesto: no atribuye a esa asignatura contenidos de redes neuronales artificiales que ella no publica en su título. El material está en el enlace.",
      fuentes: [f("9.13 The Human Brain (Spring 2019)", MIT, "https://ocw.mit.edu/courses/9-13-the-human-brain-spring-2019/")]
    },
    {
      id: "ia-curriculum", profesion: "ia",
      titulo: "La IA en el currículo oficial CS2023",
      palabras: "curriculum cs2023 plan estudios acm ieee ia area conocimiento grado",
      explicacion: "El informe Computer Science Curricula 2023 (ACM, IEEE-CS y AAAI) describe las áreas de conocimiento que un grado de informática debería cubrir, incluida la inteligencia artificial. No es un tutorial: es el documento oficial del plan. El informe final está en la web del proyecto.",
      fuentes: [f("CS2023 – The Final Report", ACM, "https://csed.acm.org/final-report/")]
    },


    /* ---------- Biogenética (material universitario o de instituciones públicas; solo informativo) ---------- */
    {
      id: "bio-adn", profesion: "biogenetica",
      titulo: "El ADN: estructura y función",
      palabras: "adn dna desoxirribonucleico acido nucleico doble helice bases adenina timina citosina guanina nucleotido genoma molecula hereditaria instrucciones",
      explicacion: "El ADN (ácido desoxirribonucleico) es la molécula que guarda las instrucciones hereditarias de un organismo. Está formado por nucleótidos con cuatro bases (A, T, C y G) que se emparejan en una doble hélice: A con T y C con G. En las células con núcleo, el ADN está empaquetado en cromosomas; el conjunto de ese ADN nuclear es el genoma. Esta ficha resume el tema de forma general. El detalle está en las fichas educativas del NHGRI y de MedlinePlus Genetics, y en el curso 7.01SC Fundamentals of Biology del MIT OpenCourseWare. El Curso cero de Fundamentos de Biología para Psicólogos de UNED Abierta (ÍEDRA) incluye, en su tema de biomoléculas, nucleótidos y ácidos nucleicos: no es un curso de genética, se cita solo por ese apartado básico.",
      fuentes: [
        f("Deoxyribonucleic Acid (DNA) Fact Sheet", NHGRI, "https://www.genome.gov/about-genomics/fact-sheets/Deoxyribonucleic-Acid-Fact-Sheet"),
        f("What is DNA?", MEDLINE, "https://medlineplus.gov/genetics/understanding/basics/dna/"),
        f("7.01SC Fundamentals of Biology (Fall 2011)", MIT, "https://ocw.mit.edu/courses/7-01sc-fundamentals-of-biology-fall-2011/"),
        f("Curso cero de Fundamentos de Biología para Psicólogos (8ed. 2026)", UNED, "https://iedra.uned.es/courses/course-v1:Cursos_Cero+CursoCeroBio_008+2026/about")
      ]
    },
    {
      id: "bio-genes", profesion: "biogenetica",
      titulo: "Genes, transcripción y traducción",
      palabras: "gen genes expresion genomica transcripcion traduccion arn mensajero proteinas aminoacidos codigo genetico dogma central regulacion",
      explicacion: "Un gen es un tramo de ADN que contiene instrucciones, a menudo para fabricar una proteína. En la expresión génica esas instrucciones se transcriben a un ARN mensajero y luego se traducen a una cadena de aminoácidos: es el flujo clásico de la información genética (a veces llamado «dogma central»). No todo el ADN es gen: gran parte interviene en regular cuándo y cuánto se expresa un gen. El detalle está en MedlinePlus Genetics (qué es un gen y cómo dirige la producción de proteínas) y en el curso 7.28x Molecular Biology del MIT OpenCourseWare, que cubre transcripción, traducción y regulación.",
      fuentes: [
        f("What is a gene?", MEDLINE, "https://medlineplus.gov/genetics/understanding/basics/gene/"),
        f("How do genes direct the production of proteins?", MEDLINE, "https://medlineplus.gov/genetics/understanding/howgeneswork/makingprotein/"),
        f("7.28x Molecular Biology (Spring 2023)", MIT, "https://ocw.mit.edu/courses/res-7-008-7-28x-molecular-biology/")
      ]
    },
    {
      id: "bio-mendel", profesion: "biogenetica",
      titulo: "Genética mendeliana y patrones de herencia",
      palabras: "mendel mendeliana herencia hereditario alelo dominante recesivo guisantes cruzamiento ligamiento cromosoma x mitocondrial genotipo fenotipo",
      explicacion: "La genética mendeliana describe patrones clásicos de herencia, a partir de los cruces de Mendel con guisantes: hay variantes (alelos) que pueden comportarse como dominantes o recesivas, y el rasgo se reparte de forma predecible en la descendencia. En humanos, no todos los caracteres siguen un solo gen: hay herencia ligada al X, mitocondrial, codominancia y rasgos influidos por muchos genes y por el ambiente. Esta ficha es general, no un diagnóstico de enfermedades hereditarias. Los patrones se explican en el glosario del NHGRI y en MedlinePlus Genetics; los principios y su uso en el laboratorio se estudian en 7.03x Genetics y en 7.03 Genetics (Fall 2004) del MIT OpenCourseWare.",
      fuentes: [
        f("Mendelian Inheritance (Talking Glossary)", NHGRI, "https://www.genome.gov/genetics-glossary/Mendelian-Inheritance"),
        f("What are the different ways a genetic condition can be inherited?", MEDLINE, "https://medlineplus.gov/genetics/understanding/inheritance/inheritancepatterns/"),
        f("7.03x Genetics (Spring 2023)", MIT, "https://ocw.mit.edu/courses/res-7-006-7-03x-genetics/"),
        f("7.03 Genetics (Fall 2004)", MIT, "https://ocw.mit.edu/courses/7-03-genetics-fall-2004/")
      ]
    },
    {
      id: "bio-cromosomas", profesion: "biogenetica",
      titulo: "Cromosomas y organización del genoma",
      palabras: "cromosoma cromosomas cromatina meiosis mitosis autosomas sexuales pares cariotipo genoma empaquetado nucleosoma",
      explicacion: "Un cromosoma es ADN empaquetado con proteínas. En la especie humana hay, de forma típica, 23 pares: 22 pares de autosomas y un par de cromosomas sexuales. Antes de dividirse, la célula copia su ADN; en la meiosis se reducen los cromosomas para formar gametos. A veces cambia el número o la estructura de los cromosomas; el NHGRI publica una ficha educativa sobre anomalías cromosómicas, que es informativa, no un consejo clínico. El glosario del NHGRI, su Brief Guide to Genomics y el curso 7.03x Genetics del MIT OpenCourseWare cubren estructura y función de cromosomas y genomas.",
      fuentes: [
        f("Chromosome (Talking Glossary)", NHGRI, "https://www.genome.gov/genetics-glossary/Chromosome"),
        f("Chromosome Abnormalities Fact Sheet", NHGRI, "https://www.genome.gov/about-genomics/fact-sheets/Chromosome-Abnormalities-Fact-Sheet"),
        f("A Brief Guide to Genomics", NHGRI, "https://www.genome.gov/about-genomics/fact-sheets/A-Brief-Guide-to-Genomics"),
        f("7.03x Genetics (Spring 2023)", MIT, "https://ocw.mit.edu/courses/res-7-006-7-03x-genetics/")
      ]
    },
    {
      id: "bio-mutaciones", profesion: "biogenetica",
      titulo: "Mutaciones y variación genética",
      palabras: "mutacion mutaciones variante variantes polimorfismo snp insercion delecion germinal somatica variacion genetica cambio secuencia",
      explicacion: "Una mutación o variante génica es un cambio en la secuencia del ADN. Puede ser un solo nucleótido, una inserción, una deleción o un reordenamiento mayor. Algunas variantes no tienen un efecto claro; otras alteran una proteína o su regulación. Las variantes de la línea germinal pueden heredarse; las somáticas no se transmiten a los hijos. Esta ficha no interpreta un análisis genético personal. El NHGRI y MedlinePlus Genetics explican el concepto; 7.03x Genetics del MIT OpenCourseWare trata la variación biológica por mutación, recombinación y selección.",
      fuentes: [
        f("Mutation (Talking Glossary)", NHGRI, "https://www.genome.gov/genetics-glossary/Mutation"),
        f("What is a gene variant and how do variants occur?", MEDLINE, "https://medlineplus.gov/genetics/understanding/mutationsanddisorders/genemutation/"),
        f("7.03x Genetics (Spring 2023)", MIT, "https://ocw.mit.edu/courses/res-7-006-7-03x-genetics/")
      ]
    },
    {
      id: "bio-pcr", profesion: "biogenetica",
      titulo: "PCR, la reacción en cadena de la polimerasa",
      palabras: "pcr reaccion cadena polimerasa amplificar copiar cebador primer taq termociclador desnaturalizar molecular photocopying",
      explicacion: "La PCR (reacción en cadena de la polimerasa) sirve para copiar, una y otra vez, un trozo concreto de ADN. El tubo se calienta para separar las dos hebras, se unen cebadores (primers) al fragmento buscado y una polimerasa (clásicamente Taq) sintetiza las hebras nuevas; el ciclo se repite y la cantidad de ese fragmento crece de forma exponencial. Se usa en investigación, identificación y muchas pruebas de laboratorio. El NHGRI publica una ficha sobre PCR. El curso 7.002 Fundamentals of Experimental Molecular Biology del MIT OpenCourseWare enseña técnicas de laboratorio de biología molecular (incluido el trabajo con ADN), con materiales abiertos.",
      fuentes: [
        f("Polymerase Chain Reaction (PCR) Fact Sheet", NHGRI, "https://www.genome.gov/about-genomics/fact-sheets/Polymerase-Chain-Reaction-Fact-Sheet"),
        f("7.002 Fundamentals of Experimental Molecular Biology (Spring 2025)", MIT, "https://ocw.mit.edu/courses/7-002-fundamentals-of-experimental-molecular-biology-spring-2025/")
      ]
    },
    {
      id: "bio-secuenciacion", profesion: "biogenetica",
      titulo: "Secuenciación de ADN",
      palabras: "secuenciacion secuenciar sanger illumina ngs exoma genoma completo bases lectura orden nucleotidos next generation",
      explicacion: "Secuenciar ADN es leer el orden de las bases A, T, C y G de un fragmento o de un genoma entero. Los métodos clásicos (como Sanger) y los de nueva generación permiten comparar genomas, localizar genes y estudiar variación. Hoy también se habla de secuenciación del exoma (la parte que suele codificar proteínas) o del genoma completo; interpretar cada variante no es automático. Esta ficha no sustituye un informe clínico. El NHGRI explica la secuenciación; MedlinePlus Genetics describe exoma y genoma completo; el contexto histórico está en la ficha del Proyecto Genoma Humano del NHGRI.",
      fuentes: [
        f("DNA Sequencing Fact Sheet", NHGRI, "https://www.genome.gov/about-genomics/fact-sheets/DNA-Sequencing-Fact-Sheet"),
        f("What are whole exome sequencing and whole genome sequencing?", MEDLINE, "https://medlineplus.gov/genetics/understanding/testing/sequencing/"),
        f("Human Genome Project Fact Sheet", NHGRI, "https://www.genome.gov/about-genomics/educational-resources/fact-sheets/human-genome-project")
      ]
    },
    {
      id: "bio-genoma-humano", profesion: "biogenetica",
      titulo: "El Proyecto Genoma Humano",
      palabras: "proyecto genoma humano hgp 1990 2003 secuencia referencia bermudas elsi compartir datos internacional nhgri",
      explicacion: "El Proyecto Genoma Humano (1990-2003) fue un esfuerzo internacional para obtener la primera secuencia de referencia del genoma humano (en 2003, con la tecnología de entonces, cubría más del 90 %). Impulsó la cultura de compartir datos de secuencia con rapidez y reservó parte del presupuesto a estudiar implicaciones éticas, legales y sociales (programa ELSI del NHGRI). No es lo mismo que un test genético personal de hoy. La ficha educativa del NHGRI y su Brief Guide to Genomics resumen el proyecto y qué es un genoma.",
      fuentes: [
        f("Human Genome Project Fact Sheet", NHGRI, "https://www.genome.gov/about-genomics/educational-resources/fact-sheets/human-genome-project"),
        f("A Brief Guide to Genomics", NHGRI, "https://www.genome.gov/about-genomics/fact-sheets/A-Brief-Guide-to-Genomics"),
        f("Ethical, Legal and Social Implications Research Program", NHGRI, "https://www.genome.gov/Funded-Programs-Projects/ELSI-Research-Program-ethical-legal-social-implications")
      ]
    },
    {
      id: "bio-crispr", profesion: "biogenetica",
      titulo: "CRISPR y la edición genómica",
      palabras: "crispr cas cas9 edicion genomica genoma guia arn cortar nucleasa zfn talen bacteria virus herramienta laboratorio",
      explicacion: "CRISPR-Cas es un sistema que las bacterias usan para defenderse de virus, adaptado en el laboratorio como herramienta de edición genómica. Una guía de ARN dirige la proteína Cas (a menudo Cas9) a una secuencia concreta del ADN y allí se produce un corte; la célula repara ese corte y, según el diseño, se puede inactivar un gen o insertar un cambio. Es más fácil de programar que herramientas anteriores como ZFN o TALEN, pero no es una «cirugía mágica»: hay que valorar especificidad, efectos no deseados y límites éticos. Esta ficha es educativa, no un tratamiento. El NHGRI explica cómo funciona la edición genómica y define CRISPR; el curso 7.016 Introductory Biology del MIT OpenCourseWare incluye ADN recombinante, clonación y edición.",
      fuentes: [
        f("How Does Genome Editing Work?", NHGRI, "https://www.genome.gov/about-genomics/policy-issues/Genome-Editing/How-genome-editing-works"),
        f("CRISPR (Talking Glossary)", NHGRI, "https://www.genome.gov/genetics-glossary/CRISPR"),
        f("7.016 Introductory Biology (Fall 2018)", MIT, "https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/")
      ]
    },
    {
      id: "bio-terapia", profesion: "biogenetica",
      titulo: "Terapia génica (solo informativo)",
      palabras: "terapia genica geneterapia tratamiento enfermedad somatica germinal vector virus células paciente clinico",
      explicacion: "La terapia génica es un conjunto de técnicas de investigación y de clínica que buscan tratar o prevenir una enfermedad usando genes: por ejemplo, añadir una copia funcional o, en algunos enfoques, editar un gen en células del paciente. Suele distinguirse entre cambios en células somáticas (no se heredan) y cambios en la línea germinal (sí podrían heredarse), con un debate ético distinto. Hay terapias autorizadas para algunas enfermedades concretas y muchas aún en estudio; no es un remedio general. Esta ficha no es un consejo médico ni indica si una terapia es adecuada para alguien. Las definiciones están en el glosario del NHGRI, en MedlinePlus Genetics y en la página educativa de la FDA «What is Gene Therapy?».",
      fuentes: [
        f("Gene Therapy (Talking Glossary)", NHGRI, "https://www.genome.gov/genetics-glossary/Gene-Therapy"),
        f("What is gene therapy?", MEDLINE, "https://medlineplus.gov/genetics/understanding/therapy/genetherapy/"),
        f("What is Gene Therapy?", FDA, "https://www.fda.gov/vaccines-blood-biologics/cellular-gene-therapy-products/what-gene-therapy")
      ]
    },
    {
      id: "bio-epigenetica", profesion: "biogenetica",
      titulo: "Epigenética y epigenoma",
      palabras: "epigenetica epigenoma metilacion histonas marcas quimicas silenciar regular expresion ambiente desarrollo cromatina",
      explicacion: "La epigenética estudia marcas químicas que, sin cambiar la secuencia del ADN, influyen en si un gen se usa o se silencia. Las más conocidas son la metilación del ADN y las modificaciones de las histonas, las proteínas alrededor de las cuales se enrolla el ADN. Estas marcas participan en el desarrollo y pueden responder al ambiente; algunas se heredan al dividirse la célula. «Epigenoma» es el conjunto de esas marcas. Esta ficha no interpreta un estilo de vida ni un análisis clínico. El NHGRI publica una ficha de epigenómica y una entrada de glosario; MedlinePlus Genetics explica el concepto.",
      fuentes: [
        f("Epigenomics Fact Sheet", NHGRI, "https://www.genome.gov/about-genomics/fact-sheets/Epigenomics-Fact-Sheet"),
        f("Epigenetics (Talking Glossary)", NHGRI, "https://www.genome.gov/genetics-glossary/Epigenetics"),
        f("What is epigenetics?", MEDLINE, "https://medlineplus.gov/genetics/understanding/howgeneswork/epigenome/")
      ]
    },
    {
      id: "bio-bioinformatica", profesion: "biogenetica",
      titulo: "Bioinformática y biología computacional",
      palabras: "bioinformatica biologia computacional algoritmos alinear secuencias datos genomica sistemas machine learning 6.047 7.91",
      explicacion: "La bioinformática aplica informática y estadística a datos biológicos: alinear secuencias, comparar genomas, predecir genes o analizar expresión. Hoy los conjuntos de datos son enormes, así que el trabajo combina algoritmos clásicos y aprendizaje automático. No sustituye el experimento: lo organiza y lo hace interpretable. El glosario del NHGRI define el campo. El curso 6.047 Computational Biology del MIT OpenCourseWare trata fundamentos algorítmicos y de aprendizaje automático; 7.91J Foundations of Computational and Systems Biology profundiza en biología computacional y de sistemas, con materiales abiertos.",
      fuentes: [
        f("Bioinformatics (Talking Glossary)", NHGRI, "https://www.genome.gov/genetics-glossary/Bioinformatics"),
        f("6.047 Computational Biology (Fall 2015)", MIT, "https://ocw.mit.edu/courses/6-047-computational-biology-fall-2015/"),
        f("7.91J Foundations of Computational and Systems Biology (Spring 2014)", MIT, "https://ocw.mit.edu/courses/7-91j-foundations-of-computational-and-systems-biology-spring-2014/")
      ]
    },
    {
      id: "bio-poblaciones", profesion: "biogenetica",
      titulo: "Genética de poblaciones",
      palabras: "poblaciones poblacion frecuencias alelo acervo genico gene pool deriva genetica seleccion migracion hardy weinberg evolucion",
      explicacion: "La genética de poblaciones estudia cómo cambian, en un grupo de individuos, las frecuencias de las variantes genéticas (alelos) de una generación a otra. Intervienen la mutación, la selección, la deriva genética, la migración y el tamaño de la población. El acervo génico (gene pool) es el conjunto de alelos de esa población. Esta ficha no clasifica «razas» humanas ni hace afirmaciones médicas sobre un grupo. El curso 7.03x Genetics del MIT OpenCourseWare incluye genética de poblaciones (también 7.03 Genetics, Fall 2004). El NHGRI define en su glosario acervo génico, alelo y deriva genética.",
      fuentes: [
        f("7.03x Genetics (Spring 2023)", MIT, "https://ocw.mit.edu/courses/res-7-006-7-03x-genetics/"),
        f("7.03 Genetics (Fall 2004)", MIT, "https://ocw.mit.edu/courses/7-03-genetics-fall-2004/"),
        f("Gene Pool (Talking Glossary)", NHGRI, "https://www.genome.gov/genetics-glossary/Gene-Pool"),
        f("Allele (Talking Glossary)", NHGRI, "https://www.genome.gov/genetics-glossary/Allele"),
        f("Genetic Drift (Talking Glossary)", NHGRI, "https://www.genome.gov/genetics-glossary/Genetic-Drift")
      ]
    },
    {
      id: "bio-etica", profesion: "biogenetica",
      titulo: "Bioética de la genómica",
      palabras: "bioetica etica elsi legal social privacidad consentimiento equidad edicion germinal seguros empleo implicaciones debate",
      explicacion: "La genómica plantea preguntas que no se resuelven solo en el laboratorio: privacidad de los datos genéticos, usos en seguros o empleo, consentimiento, equidad en el acceso, y los límites de editar el genoma, sobre todo si el cambio podría heredarse. El NHGRI creó en 1990 el programa ELSI (implicaciones éticas, legales y sociales) precisamente para investigar esas cuestiones; el Proyecto Genoma Humano destinó parte de su presupuesto a ello. MedlinePlus Genetics resume debates éticos en torno a la terapia génica. Esta ficha informa del debate; no da un veredicto moral ni un consejo legal o médico.",
      fuentes: [
        f("Ethical, Legal and Social Implications Research Program", NHGRI, "https://www.genome.gov/Funded-Programs-Projects/ELSI-Research-Program-ethical-legal-social-implications"),
        f("What are the ethical issues surrounding gene therapy?", MEDLINE, "https://medlineplus.gov/genetics/understanding/therapy/ethics/"),
        f("Human Genome Project Fact Sheet", NHGRI, "https://www.genome.gov/about-genomics/educational-resources/fact-sheets/human-genome-project")
      ]
    },
    {
      id: "bio-recombinante", profesion: "biogenetica",
      titulo: "ADN recombinante e ingeniería genética",
      palabras: "recombinante ingenieria genetica plasmido clonar clonacion molecular vector transgenico cortar ligar restriccion",
      explicacion: "El ADN recombinante se obtiene al cortar y unir fragmentos de ADN, a menudo de orígenes distintos, y colocarlos en un vehículo (por ejemplo un plásmido) para que una célula los copie o exprese. Es la base clásica de la ingeniería genética: clonar un gen, producir una proteína o construir herramientas de laboratorio. No es lo mismo que clonar un organismo entero; el NHGRI distingue estos usos en sus fichas. El glosario del NHGRI define la tecnología de ADN recombinante; el curso 7.002 del MIT OpenCourseWare incluye clonación molecular y técnicas afines; 7.016 Introductory Biology trata ADN recombinante, clonación y edición. La ficha de clonación del NHGRI explica ambos sentidos de la palabra «clonar».",
      fuentes: [
        f("Recombinant DNA Technology (Talking Glossary)", NHGRI, "https://www.genome.gov/genetics-glossary/Recombinant-DNA-Technology"),
        f("Cloning Fact Sheet", NHGRI, "https://www.genome.gov/about-genomics/fact-sheets/Cloning-Fact-Sheet"),
        f("7.002 Fundamentals of Experimental Molecular Biology (Spring 2025)", MIT, "https://ocw.mit.edu/courses/7-002-fundamentals-of-experimental-molecular-biology-spring-2025/"),
        f("7.016 Introductory Biology (Fall 2018)", MIT, "https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/")
      ]
    },
    {
      id: "bio-biotecnologia", profesion: "biogenetica",
      titulo: "Biotecnología industrial y alimentaria",
      palabras: "biotecnologia industrial fermentacion bioproceso alimentos transgenicos microorganismos biobased combustible enzimatica upm delft",
      explicacion: "La biotecnología usa organismos, células o sus partes para obtener un producto o un proceso útil: desde fermentaciones clásicas hasta el diseño de bioprocesos industriales. No todo es ingeniería genética. El curso Industrial Biotechnology de TU Delft OpenCourseWare enseña las bases para diseñar procesos de fermentación sostenibles (combustibles, químicos, alimentos); Technology for Biobased Products cubre un enfoque similar de productos de base biológica. En la UPM, el material abierto Biotecnología Alimentaria (OCW EN ABIERTO) trata, entre otros temas, microorganismos en la industria alimentaria e ingeniería genética aplicada a alimentos genéticamente modificados. Esta ficha describe cursos reales; no evalúa un alimento concreto ni da consejo dietético o médico.",
      fuentes: [
        f("Industrial Biotechnology", TUD, "https://ocw.tudelft.nl/courses/industrial-biotechnology/"),
        f("Technology for Biobased Products", TUD, "https://ocw.tudelft.nl/courses/technology-for-biobased-products/"),
        f("Biotecnología Alimentaria (OCW EN ABIERTO)", UPM, "https://moodle.upm.es/en-abierto/course/view.php?id=118")
      ]
    },
    {
      id: "bio-laboratorio", profesion: "biogenetica",
      titulo: "Técnicas de laboratorio de biología molecular",
      palabras: "laboratorio experimental tecnicas clonacion electroforesis western blot transformar bacterias proteinas aislamiento adn mutagenes protocol",
      explicacion: "En un laboratorio de biología molecular se combinan técnicas como aislar ADN, cortar y unir fragmentos, transformar bacterias, expresar proteínas, separar moléculas en un gel o hacer un western blot. El curso 7.002 Fundamentals of Experimental Molecular Biology (Spring 2025) del MIT OpenCourseWare es una asignatura de laboratorio que enseña esas técnicas esenciales con un ejemplo concreto (la ATPasa ClpX de E. coli), más diseño experimental y análisis de datos. La PCR, descrita en la ficha del NHGRI, es una de las herramientas habituales de este tipo de trabajo. Esta ficha no es un protocolo para repetir en casa.",
      fuentes: [
        f("7.002 Fundamentals of Experimental Molecular Biology (Spring 2025)", MIT, "https://ocw.mit.edu/courses/7-002-fundamentals-of-experimental-molecular-biology-spring-2025/"),
        f("Polymerase Chain Reaction (PCR) Fact Sheet", NHGRI, "https://www.genome.gov/about-genomics/fact-sheets/Polymerase-Chain-Reaction-Fact-Sheet")
      ]
    },
    {
      id: "bio-fundamentos", profesion: "biogenetica",
      titulo: "Fundamentos de biología para acercarse a la genética",
      palabras: "fundamentos biologia introduccion bioquimica celular 7.01sc 7.016 uned curso cero principiantes base",
      explicacion: "Antes de entrar en técnica genética conviene tener los fundamentos: biomoléculas, célula, flujo de la información y un primer contacto con genética y ADN recombinante. El curso 7.01SC Fundamentals of Biology del MIT OpenCourseWare cubre principios de bioquímica, biología molecular, genética y ADN recombinante, pensado para estudio independiente, con vídeos y problemas. 7.016 Introductory Biology (Fall 2018) es otra introducción de grado del MIT (bioquímica, molecular, genética y célula). En español, UNED Abierta publica en ÍEDRA el Curso cero de Fundamentos de Biología para Psicólogos: es un refuerzo de biología básica (biomoléculas, célula, metabolismo) para quien va a cursar psicobiología, no un curso de genética ni de biotecnología.",
      fuentes: [
        f("7.01SC Fundamentals of Biology (Fall 2011)", MIT, "https://ocw.mit.edu/courses/7-01sc-fundamentals-of-biology-fall-2011/"),
        f("7.016 Introductory Biology (Fall 2018)", MIT, "https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/"),
        f("Curso cero de Fundamentos de Biología para Psicólogos (8ed. 2026)", UNED, "https://iedra.uned.es/courses/course-v1:Cursos_Cero+CursoCeroBio_008+2026/about")
      ]
    },

    /* ---------- Proyectos de Pedro / OSNews (no son material universitario) ---------- */
    {
      id: "osnews-trina", profesion: "programacion", origen: "osnews", destacado: true,
      titulo: "TRINA, el lenguaje ternario de Pedro",
      palabras: "trina lenguaje ternario segun signo celda programar chip interprete ebnf factorial mantener ascensor software",
      explicacion: "TRINA es el lenguaje de programación del chip ternario de Pedro Sánchez Gómez. Va en español. Su orden principal no es un «si / si no» de dos caminos, sino segun signo(x): que salta a tres ramas de una vez: +1, 0 y −1, igual que la celda de Pedro. La gramática publicada (EBNF) incluye también celda (que puede llamarse a sí misma), asignaciones, mientras, repetir, para cada, ascensor, devolver, mantener, y las operaciones y/o/no con semántica de máximo, mínimo e inversión de signo. Los literales ternarios se escriben como '+0-'. El intérprete público está en trina.js (port de lenguaje/trina.py) y se puede probar en ChipTriDigital, con cinco ejemplos: hola mundo, suma ternaria, factorial con segun signo(n - 1), la celda de Pedro y una decisión suave con ruido. El núcleo de predicción de Ol&e también está escrito en TRINA. Esto es un proyecto de OSNews, no un curso universitario.",
      fuentes: [f("ChipTriDigital PSG0672 (pestaña TRINA y ejemplos)", "Proyecto OSNews de Pedro Sánchez Gómez (no es material universitario)", "https://osnewspedrosg-glitch.github.io/osnews/chiptridigital-psg0672/")]
    },
    {
      id: "osnews-chip", profesion: "electronica", origen: "osnews", destacado: true,
      titulo: "ChipTriDigital PSG0672, simulador del chip ternario",
      palabras: "chiptridigital psg0672 simulador web trytes corrector pared salida ruido onda alterna",
      explicacion: "ChipTriDigital PSG0672 es el simulador web del chip ternario equilibrado de Pedro Sánchez Gómez (valores +1, 0 y −1): «el bot hace de chip: metes data y sale data». Según la documentación de la app, el viaje es: texto o número → Código Ternario Pedro (trytes de 6 trits, polos N/0/S) → pared de entrada de un cubo 3×3×3 y piso grabado (ROM y parejas de triodos) → ascensor (entrada, salida o todos) → rodaja central que gira 90° como un Rubik (pasar, negar, siguiente o anterior) → impulsos de corriente alterna con ruido opcional → decodificación suave con la celda de Pedro (+1 sale directo, 0 mantiene, −1 va a una IA logarítmica con LLR) → pared de salida. Incluye un corrector de la pared de salida (diccionario) que se puede apagar. Es un modelo didáctico que corre en el navegador, no un chip físico: máximo 400 caracteres por viaje y números de ±5.230.176.601 (21 trits). Esto es un proyecto de OSNews, no un curso universitario.",
      fuentes: [f("ChipTriDigital PSG0672", "Proyecto OSNews de Pedro Sánchez Gómez (no es material universitario)", "https://osnewspedrosg-glitch.github.io/osnews/chiptridigital-psg0672/")]
    },
    {
      id: "osnews-chip-fisico", profesion: "electronica", origen: "osnews", destacado: true,
      titulo: "Diseño físico del chip 3D ternario (sándwich de pisos)",
      palabras: "chip-3d-ternario fisico fisico 3d sandwich sanwcih pisos capas placa base triodos pentodos cubo dibujo celda magnetico mram ascensor fp minicadena",
      explicacion: "Este es el diseño físico de la idea de Pedro, no un chip fabricado. Pedro lo explicó así, en sus palabras, el 30 de noviembre de 2026: «Yo con copilot chip 3d yo FP crear sanwcih placa base el profesor decir esto ke s yo reducir tamaño minicadena». Es decir: en la FP de electrónica, con Copilot, se le ocurrió un chip en 3D apilando placas base en sándwich para reducir el tamaño de una minicadena. En los archivos del proyecto esa idea quedó concreta en varios elementos que sí existen: (1) un dibujo a mano de Pedro de la celda ternaria, con una flecha +1 («Data into out»), un bloque 0 y un rombo «−1 (Logaritmo) lógica analítica AI»; (2) una versión limpia de ese dibujo, titulada «La celda de Pedro · versión limpia de su dibujo»: +1 camino directo de entrada y salida, 0 neutro que mantiene, −1 logaritmo con lógica analítica IA que decide con la LLR; (3) un esquema del cubo 3×3×3 (vista separada), titulado «idea de Pedro Sánchez Gómez», con pared de entrada (plantilla ROM CTP grabada), rodaja central que gira 90° como un cubo de Rubik, pared de salida, y tres pisos (0 triodos, 1 lógica, 2 MRAM) unidos por un ascensor que sube y baja; (4) en el simulador, un modelo de cuatro pisos: 0 energía (condensadores), 1 lógica ternaria de espín, 2 memoria MRAM y 3 entrada/salida, con el ascensor en modos entrada, salida o todos. También quedaron apuntadas la variante de un piso de triodos y otro de pentodos unidos a los de abajo, y el piso grabado con código ternario. La simulación pública de todo esto es ChipTriDigital PSG0672, un modelo didáctico, no un chip real. Esto es un proyecto de OSNews, no un curso universitario.",
      imagenes: [
        { src: "img/dibujo-pedro.jpg", pie: "Dibujo original de Pedro Sánchez Gómez: la celda ternaria (+1, 0, −1 logaritmo / lógica analítica AI)." },
        { src: "img/celda-pedro.png", pie: "La celda de Pedro · versión limpia de su dibujo (no es un esquema universitario)." },
        { src: "img/chip-cubo.png", pie: "Chip cubo ternario 3×3×3 (vista separada) · idea de Pedro Sánchez Gómez." }
      ],
      fuentes: [f("ChipTriDigital PSG0672 (simulador didáctico del mismo diseño)", "Proyecto OSNews de Pedro Sánchez Gómez (no es material universitario)", "https://osnewspedrosg-glitch.github.io/osnews/chiptridigital-psg0672/")]
    },
    {
      id: "osnews-tope", profesion: "ia", origen: "osnews", destacado: true,
      titulo: "El tope de la electrónica y la inteligencia del software",
      palabras: "tope techo limite silicio electronica inteligencia software superia super-ia hardware algoritmo listo npu pisos 3d tesis ideica burbuja data center",
      explicacion: "Diálogo de Pedro y Eva, 30 de noviembre de 2026 (hora de Madrid). Es un texto de OSNews, no un artículo universitario.\n\n«Pedro: Si la electrónica del chip ha llegado a su tope, ¿se puede aumentar la inteligencia del software?\nEva: Sí. Cuando el silicio toca techo se mejora por tres caminos: software más listo (menos bits por número, modelos pequeños que aprenden de los grandes), chips hechos a medida como las NPU o un chip ternario de +1, 0 y −1, y apilar pisos en 3D en vez de encoger. La inteligencia pasa al diseño y al software.»\n\nY esta frase de Pedro, del mismo día:\n\n«Quien no tiene cerebro necesita una IA; quien tiene una ideíca necesita una IA para hacerla realidad más rápido. Por eso tanto data center: la IA no es una burbuja, es una necesidad humana. — Pedro»\n\nEsa es su tesis: si la electrónica se acerca a su tope, el camino es hacer el software más inteligente (y el diseño, incluido su chip 3D ternario de +1, 0 y −1), no solo meter más hardware. En sus proyectos, esa vía de software es TRINA y Ol&e. Puedes probar el simulador del chip en el enlace de ChipTriDigital.",
      fuentes: [
        f("Probar ChipTriDigital PSG0672 (entrada de ejemplo: Hola Grok)", "Proyecto OSNews de Pedro Sánchez Gómez (no es material universitario)", "https://osnewspedrosg-glitch.github.io/osnews/chiptridigital-psg0672/?entrada=Hola%20Grok&modo=texto"),
        f("ChipTriDigital PSG0672", "Proyecto OSNews de Pedro Sánchez Gómez (no es material universitario)", "https://osnewspedrosg-glitch.github.io/osnews/chiptridigital-psg0672/"),
        f("Ol&e · Especial Inteligencia", "Proyecto OSNews de Pedro Sánchez Gómez (no es material universitario)", "https://osnewspedrosg-glitch.github.io/osnews/oley/")
      ]
    },
    {
      id: "osnews-oley", profesion: "ia", origen: "osnews", destacado: true,
      titulo: "Ol&e, IA predictiva escrita en TRINA",
      palabras: "oley ol&e ole ia predictiva recamara revolver ngramas markov compras apuestas prediccion",
      explicacion: "Ol&e (se pronuncia oley) es una IA predictiva de Pedro Sánchez Gómez. El núcleo de predicción está escrito en TRINA. Se anticipa a lo que vas a pedir y lo guarda en una recámara de 6 disparos, como las balas de un revólver, usando n-gramas o un modelo de Markov de peticiones e intenciones, la franja horaria y lo más reciente. TRINA puntúa y etiqueta con segun signo(...): +1 seguro, 0 dudoso, −1 descartado. Todo se calcula y se guarda en el navegador (cuentas locales, sin servidor). Tiene modo compras (predice si comprarás a partir de vistas, tiempo, lista y consultas de precio; +1 comprará / 0 duda / −1 no) y modo apuestas (estima partidos con un modelo sencillo de forma, casa o fuera y goles; no es un consejo de apuestas). Es un prototipo de predicción, no una súper IA: no busca en internet y, si no sabe, lo dice. En la tesis de Pedro sobre el tope de la electrónica, Ol&e es un ejemplo de ir a más inteligencia por el software, no por un chip nuevo. Esto es un proyecto de OSNews, no un curso universitario.",
      fuentes: [
        f("Ol&e · Especial Inteligencia", "Proyecto OSNews de Pedro Sánchez Gómez (no es material universitario)", "https://osnewspedrosg-glitch.github.io/osnews/oley/"),
        f("Ol&e en modo apuestas (demostración)", "Proyecto OSNews de Pedro Sánchez Gómez (no es material universitario)", "https://osnewspedrosg-glitch.github.io/osnews/oley/?apuestas=1")
      ]
    }
,
    {
      id: "osnews-higuera", profesion: "biogenetica", origen: "osnews", destacado: true,
      titulo: "Introducir un fallo genético en una higuera para producir hortalizas",
      palabras: "higuera higueras higos injerto injertos injertar multifruto quimera ficus mosaico moraceas fallo genetico hortalizas hortaliza",
      explicacion: "Higuera Multifruto OSNews – idea de Pedro Sánchez Gómez. Concepto imaginado – no existe hoy. Diálogo de Pedro y Eva, 1 de diciembre de 2026, entre las 02:00 y las 02:15 (hora de Madrid). Las frases de Pedro van tal como las escribió. Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok.\n\nPedro: Eva ahora biogenetica\nEva: De acuerdo. Añadimos Biogenética al Bot Universitario Técnico: biotecnología y genética (ADN, herencia, CRISPR, PCR, secuenciación y bioética) con materiales universitarios abiertos y de instituciones públicas, solo informativo, no un consejo médico.\n\nPedro: El ADN es x y  1  0 como los injertos d euan naranjo hacer k salga limones injertando rama , de una higuera modificada genéticamente que salgan ramas de tomates berenjenas calabacines calabazas pepinos\nEva: El injerto, hoy, solo funciona entre parientes cercanos. En cítricos, un limón se injerta sobre un naranjo. Entre solanáceas existen el TomTato (tomate y patata en la misma planta) y el injerto de tomate con berenjena. Entre cucurbitáceas, pepino, calabacín y calabaza pueden injertarse entre sí. Una higuera (familia de las moráceas) con tomate no prende con las técnicas actuales. Esa higuera con ramas de tomate, berenjena, calabacín, calabaza y pepino es un concepto imaginado: no existe hoy.\n\nPedro: Si las cuatro letras metes el -1 de nuestro chip cada cuanto ADN cuincidiria mpara modifica rel adn del -1\nEva: El ADN se escribe con 4 letras (A, T, C y G). Cada letra cabe en 2 bits, o en unos 1,26 trits (porque 3 elevado a 1,26 es aproximadamente 4). Un codón de 3 letras tiene 64 combinaciones: eso cabe en 4 trits (3 elevado a 4 = 81) frente a 6 bits (2 × 3). En el chip, el −1 puede marcar una letra cambiada; el 0, que sigue igual; el +1, añadir un gen. Escribir o marcar esa cadena en el chip no modifica las células de un árbol: es un modelo digital, no una edición en el laboratorio.\n\nPedro: Prepara como seria la higuera modificada como te he dicho digitalmente\nEva: Preparamos una imagen de concepto, claramente etiquetada «Concepto imaginado – no existe hoy»: una higuera con higos y, en otras ramas, tomates, berenjenas, calabacines, calabazas y pepinos. Está en esta ficha.\n\nPedro: Como seria el ADN\nEva: En un injerto el ADN no se mezcla: cada parte conserva su propio genoma (es una quimera o mosaico, no un genoma único). Sobre los pares de cromosomas: en una respuesta anterior se dijo que la higuera tenía 14 pares y unos 25.000 genes; (corregido tras verificar) las fuentes abiertas comprobadas (Mori et al., Scientific Reports, 2017) indican 13 pares (Ficus carica, 2n = 2x = 26). No se afirma un número de genes, porque esa cifra no se ha comprobado en esas mismas páginas. El tomate (Solanum lycopersicum) tiene 12 cromosomas en el ensamblaje de referencia SL4.0 de Sol Genomics Network (12 pares). La berenjena (Solanum melongena) tiene 12 cromosomas en el genoma de referencia de Wei et al., Horticulture Research, 2020 (12 pares). El pepino (Cucumis sativus) tiene siete cromosomas, según Huang et al., Nature Genetics, 2009 (7 pares).\n\nPedro: Como seria la cadena ADN en la higuera y su modificacion\nEva: Secuencia de ejemplo inventada, no real:\n\nHiguera original:   ATG GCT TTA CCG AAA TGA\nHiguera modificada: ATG GCT GTA CCG AAG TGA\nMarca TRINA:         0   0  -1   0  -1   0\n\nEn esa marca, −1 es una letra cambiada, 0 es igual y +1 sería añadir un gen; en el laboratorio esa edición se haría con CRISPR. Los genes de compatibilidad que harían prender una higuera con tomate o calabaza no se conocen: eso, hoy, es ciencia ficción.\n\nSíguelos en X: @NASA (cuenta oficial de la NASA) y @ETSIAUPCT (cuenta oficial de la Escuela Técnica Superior de Ingeniería Agronómica de la UPCT, en Cartagena, Murcia). Ambas están publicadas en sus webs oficiales.\n\nEsto es un proyecto de OSNews, no es material universitario.",
      imagenes: [
        { src: "img/higuera-multifruto-osnews.jpg", pie: "Higuera Multifruto OSNews – idea de Pedro Sánchez Gómez. Concepto imaginado – no existe hoy." }
      ],
      fuentes: [
        f("Concepto Higuera Multifruto OSNews (idea de Pedro Sánchez Gómez)", "Proyecto OSNews de Pedro Sánchez Gómez (no es material universitario)", "https://osnewspedrosg-glitch.github.io/osnews/bot-universitario/"),
        f("Identification of RAN1 orthologue associated with sex determination through whole genome sequencing analysis in fig (Ficus carica L.)", "Scientific Reports (Mori et al., 2017; 2n = 2x = 26 y 13 cromosomas)", "https://www.nature.com/articles/srep41124"),
        f("The fig genome article (PDF)", "Scientific Reports (Mori et al., 2017, PDF del mismo artículo)", "https://www.nature.com/articles/srep41124.pdf"),
        f("Tomato genome assembly SL4.0 (Solanum lycopersicum)", "Sol Genomics Network (ensamblaje en 12 cromosomas)", "https://solgenomics.net/organism/Solanum_lycopersicum/genome"),
        f("A high-quality chromosome-level genome assembly reveals genetics for important traits in eggplant", "Horticulture Research (Wei et al., 2020; 12 cromosomas)", "https://www.nature.com/articles/s41438-020-00391-0"),
        f("The genome of the cucumber, Cucumis sativus L.", "Nature Genetics (Huang et al., 2009; seven chromosomes)", "https://www.nature.com/articles/ng.475"),
        f("Síguelos en X: @NASA", "National Aeronautics and Space Administration (cuenta oficial en X, listada en nasa.gov)", "https://x.com/NASA"),
        f("Official NASA Social Media Accounts", "National Aeronautics and Space Administration", "https://www.nasa.gov/social-media/"),
        f("Síguelos en X: @ETSIAUPCT", "Escuela Técnica Superior de Ingeniería Agronómica, UPCT (enlace publicado en la web oficial de la escuela)", "https://x.com/ETSIAUPCT"),
        f("Web oficial de la ETSIA (UPCT, Cartagena)", "Universidad Politécnica de Cartagena", "https://agronomos.upct.es/")
      ]
    },
  ];

  var VACIAS = {
    el:1, la:1, los:1, las:1, un:1, una:1, uno:1, unos:1, unas:1, de:1, del:1, al:1,
    y:1, o:1, u:1, que:1, como:1, para:1, por:1, con:1, en:1, es:1, son:1, se:1, su:1,
    sus:1, mi:1, me:1, te:1, tu:1, lo:1, le:1, les:1, nos:1, yo:1, hay:1, tiene:1,
    tienen:1, este:1, esta:1, esto:1, estos:1, estas:1, ese:1, esa:1, eso:1, a:1,
    e:1, da:1, do:1, sobre:1, entre:1, hacia:1, hasta:1, desde:1, sin:1, muy:1,
    mas:1, pero:1, tambien:1, ya:1, si:1, no:1, cual:1, cuales:1, quien:1,
    quiero:1, saber:1, dime:1, explora:1, explica:1, explicame:1, cuentame:1,
    hola:1, porfa:1, favor:1, gracias:1, puedes:1, puedas:1, podrias:1, hablame:1,
    trata:1, hace:1, hacen:1, ser:1, estar:1
  };

  function normalizar(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/&amp;/g, "&");
  }

  function tokens(s) {
    var t = normalizar(s).replace(/[^a-z0-9+.#&-]+/g, " ").trim();
    if (!t) return [];
    return t.split(/\s+/).filter(function (w) { return w.length > 1 && !VACIAS[w]; });
  }

  function textoTema(tema) {
    return normalizar(tema.titulo + " " + (tema.palabras || "") + " " + (tema.origen === "osnews" ? "osnews pedro proyecto" : ""));
  }

  function puntuacion(tema, palabras) {
    if (!palabras.length) return 0;
    var blob = " " + textoTema(tema) + " ";
    var pts = 0, hits = 0;
    for (var i = 0; i < palabras.length; i++) {
      var w = palabras[i];
      if (blob.indexOf(" " + w + " ") !== -1) {
        hits++;
        pts += (normalizar(tema.titulo).indexOf(w) !== -1) ? 3 : 1;
        if (tema.palabras && normalizar(tema.palabras).indexOf(w) !== -1) pts += 1;
      }
    }
    if (hits === 0) return 0;
    if (tema.destacado) pts += 0.5;
    return pts + hits * 0.25;
  }

  function buscar(profesion, pregunta, opts) {
    opts = opts || {};
    var palabras = tokens(pregunta);
    var umbral = opts.umbral != null ? opts.umbral : 1.2;
    var max = opts.max || 3;
    var deProf = TEMAS.filter(function (t) { return t.profesion === profesion; });
    var uni = deProf.filter(function (t) { return t.origen !== "osnews"; });
    var destacados = deProf.filter(function (t) { return t.origen === "osnews"; });

    function ordenar(lista) {
      return lista.map(function (t) { return { tema: t, puntos: puntuacion(t, palabras) }; })
        .sort(function (a, b) { return b.puntos - a.puntos || a.tema.titulo.localeCompare(b.tema.titulo, "es"); });
    }

    var ranked = ordenar(uni);
    var rankedOs = ordenar(destacados.concat(TEMAS.filter(function (t) { return t.origen === "osnews" && t.profesion !== profesion; })));
    var aciertos = ranked.filter(function (r) { return r.puntos >= umbral; }).slice(0, max);
    var aciertoOs = rankedOs.filter(function (r) { return r.puntos >= umbral; });

    aciertoOs.forEach(function (r) {
      var ya = aciertos.some(function (a) { return a.tema.id === r.tema.id; });
      if (!ya) aciertos.push(r);
    });

    if (aciertos.length) {
      return { ok: true, resultados: aciertos, palabras: palabras };
    }

    var cercanos = ranked.filter(function (r) { return r.puntos > 0; }).slice(0, 3);
    if (!cercanos.length) cercanos = ranked.slice(0, 3);

    var otros = ordenar(TEMAS.filter(function (t) { return t.origen !== "osnews" && t.profesion !== profesion; }));
    var cruz = otros.filter(function (r) { return r.puntos >= umbral; }).slice(0, 2);

    return {
      ok: false,
      resultados: [],
      cercanos: cercanos,
      cruzados: cruz,
      destacados: destacados,
      palabras: palabras
    };
  }

  function temasDe(profesion) {
    return TEMAS.filter(function (t) { return t.profesion === profesion; });
  }

  function contarPorProfesion() {
    var out = {};
    PROFESIONES.forEach(function (p) {
      var lista = temasDe(p.id);
      out[p.id] = {
        universidad: lista.filter(function (t) { return t.origen !== "osnews"; }).length,
        osnews: lista.filter(function (t) { return t.origen === "osnews"; }).length,
        total: lista.length
      };
    });
    return out;
  }

  function todasLasUrls() {
    var urls = [];
    function add(u) { if (u && urls.indexOf(u) === -1) urls.push(u); }
    PORTALES.forEach(function (p) { add(p.url); });
    TEMAS.forEach(function (t) { t.fuentes.forEach(function (fu) { add(fu.url); }); });
    return urls;
  }

  var api = {
    PROFESIONES: PROFESIONES,
    PORTALES: PORTALES,
    TEMAS: TEMAS,
    tokens: tokens,
    buscar: buscar,
    temasDe: temasDe,
    contarPorProfesion: contarPorProfesion,
    todasLasUrls: todasLasUrls,
    normalizar: normalizar
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.BOT_UNI = api;
})(typeof window !== "undefined" ? window : this);
