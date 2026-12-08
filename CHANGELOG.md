# Cambios

Lo que cambia para quien usa la app, el más reciente primero. Cada cambio añade aquí su línea en
el mismo commit. El detalle técnico está en el mensaje de cada commit (`git show <commit>`).
Cómo funciona todo hoy: [docs/COMO-FUNCIONA.md](docs/COMO-FUNCIONA.md).

## 2026-12-08

- **Niveles de kanji corregidos en N3, N2 y N1** (`4cb9b86`): 100 kanjis que tenían el nivel de la primera
  palabra que los usa pasan al que les toca por su frecuencia (los que no son de uso oficial, como
  咳, 噂 o 叩, a N1; 鍋, 袖, 拭 o 蹴 a N2). **分 vuelve a N5**: estaba en N3, así que 分かる no salía
  sola a quien empieza. Ya no hace falta escribir ni demostrar esos kanjis raros para
  terminar N3 o N2.
- **Niveles de kanji corregidos en N5 y N4** (`357fb8c`): tenían 21 kanjis que no son de esos niveles (飴, 鍵, 誰,
  箸, 椅, 醤, 鹸, 貼 en N5; 嘘, 喉, 噛, 痩, 坊, 匂, 挨, 拶, 噌, 凄, 叱, 濡, 頃 en N4). Ahora N5 tiene los
  79 de su lista y N4 los 166 de la suya; esos 21 pasan a N3 (誰), N2 o N1 según lo frecuentes que
  son. Ya no hace falta escribirlos ni demostrarlos para terminar N5 o N4, y en esos niveles ya no
  salen solas palabras como 誰, 鍵 o 挨拶 (puedes agregarlas a mano); 椅子 o 醤油 siguen saliendo si
  conoces su otro kanji. Herramienta nueva `tools/kanji-levels.mjs` para repasar los demás niveles.

## 2026-11-12

- **Gramática de N4** (Análisis, premium, `3873174`): 47 estructuras nuevas (pasiva y causativa, forma
  volitiva, たら / ば / と / なら, 〜てしまう, 〜てみる, 〜ておく, 〜そう, 〜ようだ, 〜はず, 〜ながら,
  〜すぎる, あげる / くれる / もらう…), detectadas en lo que lees, repasas y traduces. Cuentan para el
  nivel estimado de gramática y la hoja de ruta las propone cuando terminas N5; en la lista, cada una
  dice su nivel. Además, 〜てもいい y 〜てはいけない ya no se confunden con 〜なくてもいい y
  〜なくてはいけない.
- **Audio mejor** (`50d0569`): al escuchar una palabra se lee su **lectura**, no su escritura (antes 日 podía
  sonar «nichi» aunque la tarjeta enseñara ひ). Se elige la mejor voz japonesa del dispositivo y, en
  **Ajustes → Repaso**, puedes cambiar la voz y la velocidad (lenta, normal, natural) y probarla. Si
  el dispositivo no tiene voz japonesa, te dice cómo instalarla en Android, iPhone, Windows y Mac.
  La palabra se oye sola al enseñártela y al ver la respuesta, y cada kana al responderla (se quita
  en Ajustes). En el lector, 🔊 junto a la lectura de la palabra tocada. Si el navegador falla al
  leer, la tarjeta sigue.
- **El registro de repasos y las kanas se sincronizan** con tu cuenta (`97ccc1c`): la retención de
  Estadísticas cuenta lo repasado en todos tus dispositivos, y el hiragana y katakana siguen donde
  los dejaste en otro. Hay que volver a ejecutar `supabase/schema.sql` (crea `review_log` y
  `kana_cards`; pasos en `SETUP.md`).

Primera etapa del plan de la revisión del 2026-11-11 («datos de fiar», `1c12cd7`).

- **Lo que aciertas una vez ya se repasa**: una palabra acertada en la prueba de nivel o en
  «Comprobar palabras» quedaba «dominada» sin tarjeta y no volvía a salir nunca. Ahora entra en el
  repaso (a los 14 y a los 7 días) para comprobar que de verdad la sabes. Las que ya tenías así
  reciben su tarjeta al abrir la app, repartidas entre 2 y 21 días para que no venzan todas juntas.
- **«Por confirmar» ya no es para siempre**: una palabra que salió en un texto y no tocaste cuenta
  como sabida mientras sea reciente (30 días) o haya salido en 3 textos sin consultarla. Si no, deja
  de contar (para elegir textos y para lo que se le dice a la IA) hasta que la confirmes. Puede que
  algún texto te salga ahora como algo más difícil: es más fiel a lo que sabes.
- **Con repasos atrasados, primero los más atrasados**: si tienes más pendientes que preguntas por
  sesión, entran los que llevan más tiempo esperando (antes, cualquiera al azar).
- **Hoy no da Repasar por hecho** mientras queden palabras recién aprendidas o falladas que vuelven
  en unos minutos, y lo dice.
- **Repasar en el móvil**: durante la sesión solo se ve la tarjeta (sin el título, la racha ni la
  meta) y, con la respuesta a la vista, desaparecen «Comprobar» y «No lo sé»: la valoración queda
  más arriba. Antes de la prueba de nivel, la portada va en pequeño para que «Empieza aquí» se vea
  sin desplazarse.
- **También el significado** (etapa 2, `0928c0e`): al acertar la lectura de una palabra en un repaso de días,
  si aún no has demostrado qué significa (o hace un mes que no), se pregunta entre cuatro. Si lo
  fallas, la palabra cuenta como fallada, y sin el significado demostrado no pasa a «dominada»
  (antes bastaba con escribir がっこう sin saber que es «escuela»). Se quita en Ajustes → Repaso.
- **Las palabras en kana ya se repasan** (これ, する, テレビ…): de cada 3 palabras nuevas, una va
  solo en kana y se pregunta su significado entre cuatro. Primero las que agregaste o buscaste y
  después las más frecuentes. Las acertadas en «Comprobar palabras» también entran en el repaso.
- **«Ya la sé»** al enseñarte una palabra nueva: no se pregunta ahora y vuelve en 30 días para comprobarlo.
- **Respuestas falsas mejores** en «Comprobar palabras» y en las preguntas de significado: se
  parecen a la buena (un kanji en común, mismo nivel) en vez de salir al azar.
- **Repasos mejor repartidos y medidos** (etapa 4, `b7d2590`): los intervalos de más de dos días varían un
  poco al azar, para que lo aprendido el mismo día no vuelva siempre junto (el botón sigue diciendo
  el día exacto). Leer una palabra que tocaba cuenta como «Bien» con tope en vez de «Difícil», que
  la dejaba con repasos más seguidos para siempre. En Estadísticas, **Retención (30 días)**: de lo
  que te tocaba repasar tras días sin verlo, cuánto recordaste (el repaso busca un 90 %; aparece
  a partir de 20 repasos).
- **Hiragana y katakana para quien empieza de cero** (etapa 3, `a6cbd1c`): una pantalla nueva enseña las
  letras por filas (あいうえお…), como mucho dos filas nuevas al día, y pregunta cómo suena cada una
  (se escribe en letras: ka, shi…). Cada kana se repasa con el mismo sistema que las palabras. Sale
  lo primero en Hoy para quien eligió «Empiezo de cero», en su bienvenida y con un enlace en
  Repasar; lleva la tabla entera para consultarla. Su progreso se guarda solo en el dispositivo.
- Interno: la prueba de humo del análisis cuenta la gramática por nivel (N5 y N4); se guarda un registro de cada repaso en el dispositivo (para ajustar más adelante el
  repaso a cada estudiante) y se corrige un número de `docs/COMO-FUNCIONA.md`.

## 2026-11-02

- **Primera pregunta de una palabra nueva**: justo después de enseñártela ya no hay que elegir
  entre 6 minutos, 10 minutos u 8 días. Si la aciertas solo sale «Bien» y vuelve a los 10 minutos;
  en ese segundo intento decides de verdad (Difícil 6 min, Bien 2 días, Fácil 4 días). Así nadie
  manda a 8 días una palabra que vio hace unos segundos (`8a2a8e2`).

- **Lista para Google Play**: la app se puede publicar en Google Play como app de Android (abre
  esta misma web, así que siempre está al día); los pasos están en `SETUP.md`, apartado 8. Nuevo
  botón **Ajustes → Mi perfil → Borrar mi cuenta**, que borra la cuenta y todo tu progreso en todos
  tus dispositivos (hay que volver a ejecutar `schema.sql`). Nueva página de política de privacidad
  (enlazada en Créditos), y un icono que ya no se recorta en los móviles que lo muestran redondo (`d76e370`).

- **Palabras guardadas más limpias**: al leer, lo que consultas o ves en un texto se guarda en su
  forma de diccionario (来ました → 来る, 喜んで → 喜ぶ, 有名な → 有名), y en kana si casi siempre se
  escribe así (有る → ある). Ya no se guardan partículas ni trozos (のは, んだ, ける) ni kana sueltas.
  Una vez, la app te enseña la lista entera de lo que ya tenías mal guardado y, si aceptas,
  descarga una copia y lo arregla: une cada forma con su palabra (con el mejor estado y el repaso
  de la que más repasaste), borra lo que no es una palabra o no tiene significado (y 下手 leída
  したて) y moderniza grafías (御飯 → ご飯). Lo borrado se borra también en tus otros dispositivos (`be88d5e`).

- **Textos de la IA con mejores palabras**: al crear un texto, la lista de palabras que se le manda
  a la IA ya no lleva formas conjugadas (いました, 来て), trozos (のは, んだ) ni grafías raras
  (有る, 御飯, 落す): van como ある, ご飯, 落とす. Una palabra mal guardada (下手 leída したて) ya no
  sale en todos los textos como «por repasar». Y la IA deja de girar siempre alrededor de lo mismo
  (猫, 公園, 花…): lo que sale en muchos de tus últimos textos se le pide que no sea el centro (`b1e2909`).

- **Compartir Yomipop**: un botón al pie de cada pantalla y en Ajustes abre el menú de compartir
  del móvil (WhatsApp, Mensajes…) con el enlace de la app; en el ordenador, lo copia. El enlace se
  ve con su título, descripción e icono al pegarlo (`421afd1`).

- Interno: «Probar con el ejemplo» no guarda el texto dos veces con dos toques seguidos, y la prueba
  de humo del análisis de gramática ya no depende de qué frases se tradujeron antes al azar.

- Detalles: los créditos en inglés ya no mezclan español; el ajuste de depuración del orden de
  palabras solo lo ve el administrador; mejor contraste en «Ahora no» (tema oscuro) y en las letras
  de Estadísticas; «Mostrar contraseña» al iniciar sesión; los ajustes de Repasar, uno por fila en
  el móvil; Biblioteca vacía con Darumi; «Agregar» en toda la interfaz (`75e8497`).

- **Deshacer y salir**: tras valorar una tarjeta en Repasar puedes deshacerlo unos segundos, y
  «Terminar la sesión» te deja salir a medias (lo respondido se guarda). Durante la sesión ya no
  se ven los ajustes encima de la tarjeta.
- **Palabras más claras**: la primera prueba se llama siempre «prueba de nivel» y lo de después de
  leer, «Comprobar palabras»; los ajustes de Repasar y la furigana se explican; Biblioteca pide un
  texto en japonés (lo de la IA queda como avanzado) y el ejemplo se guarda con un toque; «Usar
  otro chat de IA» en vez de «Modo manual».
- **Mensajes de error que dicen qué hacer** en lugar de detalles técnicos.
- **Orientarse mejor**: Demostrar y el diccionario tienen «← Volver»; en el móvil, la
  sincronización dice su estado en una palabra; Estadísticas pliega las listas largas (`99ef78b`).

- **Para quien empieza de cero**: al empezar puedes elegir «Empiezo de cero» en vez de la prueba
  de nivel, y la prueba termina sola si no sabes cinco seguidas. Las palabras que no sabías ya no
  salen como «fallos».
- **Rōmaji**: cada lectura en kana va también en rōmaji (ひ (hi), がっこう (gakkou)), y puedes
  escribir las respuestas en rōmaji: se convierten solas. Se quita en Ajustes → Repaso.
- **Las palabras nuevas se enseñan antes de preguntarlas**: la primera vez ves su lectura, su
  significado y sus kanjis, y unas tarjetas después te la preguntamos.
- **Leer sin cuenta**: si no tienes cuenta, Leer te ofrece el texto de ejemplo y crear una cuenta
  gratis, en lugar de llevarte a una IA que la necesita.
- **Más fácil de leer y de tocar**: textos de ayuda más grandes, botones de al menos 44 px y la
  portada solo en Hoy. Los lectores de pantalla anuncian si una respuesta está bien o mal (`bee2f60`).

- Arreglado: justo después de publicar una versión, el navegador podía mezclar la página nueva
  con el diseño viejo (salían dos logos de Darumi arriba a la izquierda y el tema elegido en
  Apariencia no se aplicaba). Ahora cada archivo nuevo se descarga siempre al publicarse (`f939d64`).

## 2026-11-01

- **Elige claro u oscuro**: en Ajustes → Apariencia, el tema puede ser automático (como tu
  dispositivo), claro u oscuro, aunque el dispositivo esté en el otro modo (`fab262c`).

- **Se nota si has acertado**: al responder en Repasar, Demostrar y Traducir, el resultado sale en
  grande, con ✓ en verde y Darumi celebrando o con ✗ en rojo y Darumi cayéndose y levantándose (`b475202`).
- **«También sale en»**: al responder una palabra, bien o mal, cada uno de sus kanjis enseña otras
  palabras que lo llevan, con su lectura (来年 → 来: 来る, 来月, 来週 · 年: 年, 今年, 去年); primero
  las que ya estudias (`b475202`).
- Arreglado: en la práctica extra, «Difícil» a veces decía que alejaba la palabra cuando no
  cambiaba nada (dependía del milisegundo en que se pulsaba) (`b475202`).

- **La app ahora es Yomipop**: nuevo nombre, logo e icono (Darumi, el daruma con 読), y el diseño
  de Yomipop en claro y oscuro: fondo washi, bermellón para lo activo, amarillo yuzu para las
  insignias, esquinas redondeadas, botones que se hunden al pulsarlos y la letra M PLUS Rounded;
  el japonés de estudio, en Klee One, como escrito a mano. Darumi aparece en las pantallas vacías y
  celebra cuando terminas algo. El resaltado de las frases sigue imprimiéndose bien en blanco y
  negro. Si tienes la app instalada, el icono nuevo puede tardar en cambiar (o reinstálala) (`9a568a6`).

## 2026-10-30

- **Avisos de repaso en el móvil o el ordenador**: en Ajustes → Avisos de repaso, con cuenta, puedes
  activarlos para recibir un aviso cuando se te junten 5, 10 o 20 palabras que repasar, aunque la
  app esté cerrada. Solo entre las 9:00 y las 21:00 de tu hora y uno por grupo; al tocarlo se abre
  la app. Hay un botón para enviar uno de prueba. En iPhone, con la app en la pantalla de inicio (`56c45f1`).

- **Demuestra tus kanjis, nivel a nivel desde N5**: una prueba de los kanjis que ya has visto en tus
  palabras: su significado (entre 4) y cómo suenan en una palabra que conoces. Los que aciertas
  quedan demostrados y, cuando lo están todos, el nivel queda completo. Sale en Hoy y en Mis
  palabras → Kanjis, que dice cuántos llevas de cada nivel (`a9f2e76`).

- **Repasar: «Difícil» u «Otra vez» ya no hacen que la palabra vuelva enseguida.** Una palabra que
  vuelve en 10 o 15 minutos espera su hora: mientras, salen las demás y, si era la última, la sesión
  dice cuándo vuelve y te deja terminar (saldrá en Repasar a su hora) (`1ee1542`).

## 2026-10-27

- **Más frases de N4**: 434 frases de Tatoeba revisadas; 256 de sus 516 palabras tienen ejemplo,
  141 con tres (`694fb7d`).
- **Más frases de Tatoeba, y las primeras de N4**: N5 pasa a 786 frases revisadas (465 de sus
  520 palabras tienen ejemplo, 398 con tres) y N4 estrena 366 (231 palabras con ejemplo) (`b901553`). Las
  demás de N4 y los otros niveles irán llegando.
- **Las primeras frases de Tatoeba, en N5**: 567 frases revisadas por la IA, que dan ejemplo a
  395 de las 520 palabras de N5. Los demás niveles irán llegando según se revisen (la cuota
  gratuita de la IA da para unas 600 frases al día) (`c621cae`).
- Interno: la revisión de Tatoeba se puede hacer también con otra IA, sin la función ni su cuota
  (`import-tatoeba.mjs export` / `import`: prompts en archivos y respuestas pegadas a mano).
- Interno: la revisión de Tatoeba va de 10 en 10 y deja de esperar a la IA si se cuelga; el prompt
  ya no rechaza frases por llevar nombres como Tom o Mary.

- **Frases de Tatoeba, revisadas por la IA**: las frases de ejemplo podrán venir de Tatoeba,
  frases escritas por personas. Como Tatoeba tiene errores, ninguna se publica sin que la IA
  compruebe que el japonés es correcto, natural y adecuado; además revisa la traducción inglesa y
  escribe la española. Cada una enseña su número, su autor y su licencia (CC BY 2.0 FR), y salen
  antes que las escritas por la IA. Aparecerán al terminar la revisión.
- **Frases propias** (solo administradores, Ajustes → Frases propias): escribe una frase con sus
  traducciones, la app la comprueba y, al compartirla, sale antes que las demás para todos. En
  admin.html → Frases se pueden filtrar por origen (`2bef442`).
- Las frases de las historias ya no van antes que las de IA al elegir la frase de un repaso.
- Interno: `tools/import-tatoeba.mjs` y la función `review-sentences`, con sus pruebas.

- **Agregar palabras desde la web**: selecciona una palabra en cualquier página y llévala a
  Agregar palabra con su frase. En el ordenador, con el marcador «+ Kanji»; en Android, con
  «Compartir» (con la app instalada); en el iPhone, con el mismo marcador copiado (Ajustes →
  Añadir palabras desde la web). La palabra llega en su forma de diccionario (食べました → 食べる)
  y con la lectura que tiene en esa frase. Si compartes una frase entera, tocas la palabra. Nada
  se guarda sin pulsar «Quiero aprenderla» o «Ya la domino»; si ya la tienes, puedes guardar la
  frase como otro ejemplo. Esa frase pasa a ser su ejemplo en Repasar, con un enlace a la página,
  y se sincroniza con tu cuenta, pero nunca se comparte con otros usuarios (`e916aef`).
- Interno: `capture-core.js` y `capture.js`, con sus pruebas; el service worker guarda una sola
  copia de la app para los enlaces con `?…`.

- **Hoy, la nueva pantalla de inicio**: la sesión del día en una lista. Un texto con las palabras
  que te toca repasar, Repasar, 4 kanjis que escribir y 3 frases que traducir, con el siguiente
  paso resaltado y cada uno marcado al hacerlo. Al terminar un repaso o un texto, «Volver a Hoy»
  (`8b02585`).

- **Traducir prefiere frases con las palabras que te toca repasar**, para practicarlas en contexto (`5857fea`).

- **Escribir, solo con los kanjis que ya has visto en tus palabras**, de simple a complejo: primero
  los de las palabras que mejor conoces, luego los más útiles y, entre ellos, los de menos trazos. Ya
  no sale de vez en cuando un kanji que no has visto. La cabecera dice cuántos de los que has visto
  has escrito (`a2c97ce`).
- Interno: una prueba comprueba que todos los scripts de la app se pueden cargar (un error en
  `i18n.js` del commit anterior rompía la app entera y ninguna prueba lo veía).

- **Textos con las palabras que te tocan, y más variados**: la IA usa hasta 8 de las palabras que
  te toca repasar (o tocarán pronto), y el lector te dice cuántas salen; leer el texto las repasa.
  El texto recomendado de la biblioteca es el que tiene más de ellas. Los textos rotan tipo (ahora
  también instrucciones y opinión), tema y un grupo de personajes fijos, evitan las frases gastadas
  («お腹が空きました», «公園に行きました»…) y, si uno repite frases de los últimos, se pide otro
  (`bcb799c`).
- Arreglado un fallo que a veces rompía Repasar con palabras estudiadas sin fecha de repaso.

- **Leer cuenta como repaso**: al terminar un texto, las palabras que te tocaba repasar cuentan como
  repasadas. Si no las tocaste, como acertadas (su próximo repaso se aleja un poco menos que en
  Repasar); si las tocaste, vuelven a repaso. Con furigana encima, o tras dos veces seguidas
  leyendo, no cuentan: la siguiente es en Repasar. El resumen de la lectura te las enseña y puedes
  corregirlas («La toqué sin querer», «No la sabía»). Para sincronizarlo hay que ejecutar
  `schema.sql` (ya está hecho en tu proyecto) (`f90b8be`).

## 2026-10-26

- **Repasar, práctica extra arreglada**: cuando la sesión se completaba con palabras que aún no
  tocaban (como 上手 o 折れる), los botones no decían cuándo volvían (solo la tecla, 2 o 3), la
  respuesta no cambiaba nada y la misma palabra volvía a salir en cada sesión. Ahora cada botón dice
  cuándo vuelve («4 · 3 meses») o «sin cambios»; acertarla la puede dejar para más tarde (nunca
  antes); y no sale otra vez el mismo día, con las dominadas al final (`a91cd32`).

- **Ajustes → Tus datos → Importar lista**: pega la lista de palabras que te proponga Claude (o
  una por línea) y saldrán primero entre tus palabras nuevas, en ese orden, hasta acabarse. La app
  te dice cuáles no están en su lista, cuáles tienen varias lecturas y cuáles ya sabes. El archivo
  de **Descargar mis datos** trae ahora también lo que sabes de cada kanji, tus palabras recientes,
  las 100 siguientes palabras con su porqué y cómo pedirle a Claude la lista. Formatos en `README.md`
  (`7c6577d`).

- **Repasar: nuevo orden de las palabras nuevas.** Primero las que te enseñan una sola cosa nueva:
  un kanji nuevo junto a otros que ya conoces, o una lectura nueva de un kanji conocido (si sabes
  名前, salen 有名 o 午前 antes que palabras con dos kanjis nuevos). También pesan la frecuencia,
  cuánto vocabulario abre el kanji nuevo y completar las lecturas que le faltan a un kanji. No
  salen seguidas varias con el mismo kanji nuevo. La primera vez que sale una, con la respuesta,
  ves por qué. La vista de depuración (Ajustes → Repaso) enseña las 100 primeras con cada componente
  (`1e0e858`).

- **Repasar → Escribir la lectura (Palabra sola)**: una casilla por kanji, con el kana ya escrito
  (前置き → [まえ][お]き). Así se sabe qué kanji fallaste: la lectura buena sale debajo de cada
  casilla fallada y lo que aciertas de cada lectura se ve en la ficha del kanji (Mis palabras →
  Kanjis). Se puede volver a una sola casilla en Ajustes → Repaso. Para sincronizarlo, vuelve a
  ejecutar `schema.sql` (`853501b`).

- **Mis palabras → Kanjis** (solo premium): la tabla de todos los kanjis, por nivel JLPT, grado
  escolar o importancia, con cada uno dominado, parcial o sin conocer según las palabras que
  conoces. Al tocar uno ves sus significados, qué lecturas has visto y cuáles te faltan, tus
  palabras con él y las siguientes que te enseñarían lo que falta (`0eaf732`).

- **Ajustes → Tus datos → Descargar mis datos**: guarda todo tu progreso en un archivo (palabras y
  kanjis con lo que has demostrado de cada uno, gramática, nivel estimado, lecturas, traducciones e
  historial semanal) con una guía de lo que significa cada dato, para adjuntarlo en un chat con
  Claude y pedirle que analice tu progreso. Para todos, sin premium (`62d1db4`).

## 2026-10-24

- **Escribir con repaso espaciado**: cada kanji vuelve cuando toca repasarlo, en lugar de ir por la
  lista del nivel de principio a fin. Como kanjis nuevos (hasta 10 al día) salen primero los que ya
  has visto en tus palabras y, de vez en cuando, uno de tu nivel para completarlo. Se valora mejor:
  el primer fallo no cuenta, una pista o fallos de más lo dejan en «Difícil» y «Mostrar» en «Otra
  vez», y al terminar ves cuándo vuelve. Lo que ya sabías escribir pasa a repaso. Para
  sincronizarlo, vuelve a ejecutar `schema.sql`.
- Análisis, fase 4 publicada (`fc97bdd`).

## 2026-10-22

- **Análisis → Tu semana** (solo premium): un resumen breve escrito por la IA con tus números de la
  semana: qué fue bien, qué toca ahora y una acción concreta. Uno por semana.
- **admin.html → Progreso** (vista del profesor): la foto semanal de cada estudiante, su nivel
  estimado, cómo cambió desde la semana anterior, el foco de su hoja de ruta, su evolución y su
  resumen. Requiere volver a ejecutar `schema.sql` y desplegar `summarize-progress`.
- Arreglo: al cambiar de cuenta en un dispositivo, las fotos semanales de la cuenta anterior ya no
  pasan a la nueva.
- Análisis, fase 3 (hoja de ruta) publicada (`54961f8`).

- **Análisis → Tu hoja de ruta** (solo premium): las metas de la semana. Cuántas palabras, kanjis
  y estructuras te faltan para completar cada nivel, y cuáles van ahora. Si tus textos te cuestan
  o estudias pocos días, también te lo dice. Sus palabras salen antes en tu repaso y sus
  estructuras se usan en los textos que creas con IA (esto último, cuando se vuelva a desplegar
  `generate-text`).
- Análisis, fase 2 publicada (`6a3e088`).

- **Análisis → Gramática** (solo premium): 56 estructuras de N5 (partículas, です/ます y sus
  formas, forma て, 〜たい, 〜から…). La app las detecta en lo que lees, repasas y traduces, y te
  dice cuáles has visto, entendido o dominado, con un ejemplo de cada una y tu nivel de gramática.
  La foto semanal y la tabla de evolución incluyen la gramática.
- Análisis, fase 1 publicada (`bd3f338`).

- **Mis palabras → Análisis** (solo premium): cuántas palabras y kanjis de cada nivel JLPT has
  demostrado (dominadas, aprendiendo, dadas por sabidas), tu nivel estimado en vocabulario y
  kanjis, tu lectura y constancia, y una foto semanal para ver cómo avanzas. Las fotos se guardan
  para todos desde ya. Requiere volver a ejecutar `schema.sql` para sincronizarlas. Los colores de
  los gráficos de estados se ajustaron para distinguirse mejor, también con daltonismo.

## 2026-10-21

- **Frases comunes de N5** publicadas: 132 frases con traducción en `bank/sentences/n5.json`
  (122 de las 520 palabras de N5 con kanji tienen ya sus 2 frases). Esas palabras ya no necesitan la IA.
- **Frases que faltan** (`4e63674`): al repasar «En una frase» se busca primero en las frases
  comunes (las del banco y las nuevas compartidas), después en las de tus historias, y la que se
  usa se comparte con todos. Si no hay ninguna, la IA (Gemini) la crea en segundo plano y sale
  desde la siguiente vez. Pestaña **Frases** en admin.html para borrar las malas. Requiere volver
  a ejecutar `schema.sql` y desplegar la función `generate-sentences` (ver SETUP.md).
- **Repasar → Presentación** (`352dd98`): nueva opción «Palabra sola» / «En una frase» en
  «¿Qué vamos a estudiar?», solo con «Escribir la lectura». En una frase se escribe la lectura de la
  parte resaltada; con «Kanjis» se resalta solo el kanji dentro de una palabra (語 en 日本語 → ご).
  Desaparece el ajuste «Repasar con frases» de Ajustes (quien lo tenía activado empieza en «En una
  frase»). El resaltado ya no tiene fondo: color y subrayado grueso.
- **Palabras nuevas según el nivel de sus kanjis** (`7d49897`): ya no se elige por el nivel de la
  palabra sino por el de sus kanjis; se busca en todo el banco. Escribir pasa a ir nivel a nivel,
  con repaso cada 5 kanjis y una prueba para saltarse un nivel.
- **Frases comunes**: la comprobación acepta el 94 % de las frases de IA (antes el 84 %),
  reconociendo escrituras alternativas (終わる = 終る) (`1d1b558`). Herramienta para generarlas por
  tandas sin API de pago (`e94b749`).
- **Plan premium** (`73df258`): 10 textos de IA al día en el plan gratuito y 30 en premium. El plan
  se ve en Mi perfil y se cambia desde admin.html (pestaña Usuarios). Aún sin pagos.
- **Robustez** (`c86841d`): al recargar en mitad de un texto se vuelve a él; aviso de que Safari
  puede borrar los datos sin cuenta; las traducciones respondidas se sincronizan entre dispositivos.
- **Límites contra el abuso** en la base de datos (`8bd18be`): tamaño máximo y filas al día por usuario.
- **Homógrafos** (`f0e201e`): una misma escritura puede ser dos palabras en un texto (角 かど / つの);
  el furigana y el significado son siempre de la misma palabra.
- **Significados de palabras en kana** corregidos (いる ya no es 要る) y diccionario general
  disponible sin sesión y sin conexión (`9839908`).
- El diccionario de kuromoji (17 MB) se descarga una sola vez por dispositivo (`111aab5`).
- Arreglos menores, organización del código y pruebas automáticas en cada push (`a48a608`, `6eabe7b`).

## 2026-10-14

- Traducir: tiempo máximo por corrección con IA e informe de calibración.

## 2026-10-12

- **Traducir**, sección nueva: traducir frases de los textos, con corrección por IA o por uno
  mismo, progreso del significado y pestaña Traducciones en admin.html.

## 2026-10-11

- **Diccionario**: buscador en la cabecera, ficha de cada resultado, y buscar una palabra hace que
  salga antes en el repaso.
- **Frases de ejemplo**: se sacan de los textos del usuario; se puede pegar cualquier texto en
  japonés; repasar palabras dentro de una frase; estadística «Lecturas de kanji practicadas».

## 2026-10-09

- La app se puede instalar (web app con manifest) y nuevo sistema de repetición espaciada.

## 2026-10-02 a 2026-10-08

- Primeras versiones: listas JLPT, práctica de escritura, cuentas y sincronización con Supabase,
  panel de administración, lectura por palabras, evaluación inicial y textos creados con Gemini.
