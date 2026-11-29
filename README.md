# Diciembre, contigo

Un calendario de Adviento para diciembre de 2026: 24 pequeñas sorpresas y un epílogo de aniversario en Córdoba el 29. Hecho con Vite, JavaScript, CSS y SVG originales, sin backend, cuentas, claves ni librerías de interfaz. Las fuentes se sirven desde la propia web.

## Arrancar en local

Necesitas Node.js 22.12 o posterior (se recomienda la versión LTS).

```bash
npm install
npm run dev
```

Abre la dirección que imprime Vite, normalmente http://127.0.0.1:5173. Para instalar exactamente las versiones del archivo de bloqueo en otro equipo, usa `npm ci`.

```bash
npm test
npm run build
npm run preview
```

`dist/` es la web lista para alojar. `preview` permite revisar esa build, sin controles de desarrollo. No abras `index.html` haciendo doble clic: necesita un servidor HTTP.

## Dónde personalizar

| Archivo                      | Contenido                                                                         |
| ---------------------------- | --------------------------------------------------------------------------------- |
| `src/data/calendar.js`       | Nombre opcional, bienvenida, fechas, 24 regalos, vales, fotografías y aniversario |
| `src/data/labels.js`         | Textos comunes de botones, avisos y estados                                       |
| `src/styles.css`             | Paleta y fuentes en `:root`, composición, tarjetas, móvil y animaciones           |
| `src/components/art.js` | Imagen de portada, iconos y dibujo de Córdoba |
| `src/stationery.css` | Composición editorial, materiales, contador, tarjetas y marcos |
| `src/interactions/` | Escenas animadas, gestos y controles accesibles |
| `src/components/calendar.js` | Puertas y sus tres estados                                                        |
| `src/objects.css`             | Materiales, formas y microinteracciones de las 24 casillas y placa de progreso     |
| `src/components/content.js`  | Regalos, cartas, fotografías y cupones reutilizables                              |
| `src/components/modal.js`    | Diálogo nativo accesible, cierre, foco y fondo                                    |
| `src/lib/dates.js`           | Desbloqueo por fecha civil en `Europe/Madrid`                                     |
| `src/lib/storage.js`         | Validación y persistencia de progreso                                             |
| `src/dev/preview.js`         | Panel de fechas, exclusivo de desarrollo                                          |
| `src/main.js`                | Coordinación, eventos y actualización al cambiar de día                           |
| `src/lib/prelaunch.js`       | Medianoche del 1 de diciembre y cuenta atrás en `Europe/Madrid`                    |
| `src/components/prelaunch.js` y `src/prelaunch.css` | Portada previa a la apertura del calendario                  |

Antes del regalo, revisa estos puntos:

1. Completa `config.recipientName` si quieres mostrar su nombre (vacío por defecto).
2. Puedes editar el mensaje de bienvenida en `config.welcome.intro`.
   El sobre de la portada comparte capas y secuencia con el del día 1. Al abrirlo muestra la carta configurada en la entrada del día 1. El botón para llegar al calendario aparece después de la lectura. La bienvenida se recuerda al pulsar ese botón.
3. Escribe las cartas de los días 1 y 24 y del aniversario. Al terminar cada carta, cambia `letter.placeholder` a `false` para mostrarla. Los saltos de línea se respetan. Los textos se muestran como texto plano, no HTML.
4. Revisa el inventario privado en `privateLabel`; la pista pública no revela el objeto.
5. Añade las fotografías en `src/data/photos.js` y sus dedicatorias en el campo `caption`.
6. Verifica los números de los paquetes. `privateLabel` sirve como inventario para ti y nunca se pinta en la interfaz. No es un secreto seguro: cualquier dato del frontend puede inspeccionarse en los archivos descargados.

### Sorpresas y estados

Las variantes de papelería de cada día se asignan en el array `formats` de `src/components/calendar.js`. Cada entrada corresponde a un día y utiliza las reglas de `src/objects.css`. Puedes elegir entre `arch`, `envelope`, `diecut`, `box`, `tag` y `paper`, además de los acabados `arch-sage`, `envelope-wine`, `box-wine`, `paper-sage`, `paper-wine` y `ribbed`. El número y el estado siguen siendo texto HTML independiente de los materiales.

En `src/data/calendar.js`, cada entrada de `entries` define `day`, `title`, `type` y `rewardText`. Los tipos disponibles son `physical`, `vouchers`, `letter`, `memory`, `in-person`, `pending` y `future`. El ayudante `physical` genera la instrucción del paquete (`physicalGiftHint`).

- `type` elige el contenido del regalo. `interactionType` elige el minijuego previo y su valor por defecto es `default`.
- `revealMode` es `direct` o `after-package`. Este último conserva el contenido tras el botón de confirmación del día 24.
- `image` admite una foto con `src`, `alt` y `caption`. `memoryText` añade una dedicatoria. Ambos son opcionales.
- `special: true` añade un detalle al ornamento una vez desbloqueado el día. El día 24 conserva su marco propio.
- `resolveDoor` calcula `locked`, `opened` e `isToday` a partir de la fecha de Madrid y los días guardados. Edita los regalos en los datos y deja que el calendario calcule esos estados. Se conserva la clave de almacenamiento de la primera versión.

### Minijuegos antes de abrir una casilla

El día 1 tiene una escena propia en `src/interactions/day-one.js` y `day-one.css`. El sello, la solapa y la carta son capas independientes. El texto que aparece al leer está en la entrada del día 1 de `src/data/calendar.js`, en `rewardText` y `letter.text`. Para incorporar la carta definitiva, cambia `letter.placeholder` a `false`. Al abrir de nuevo ese día se muestra directamente la lectura.

En `src/data/calendar.js`, asigna `interactionType` a una entrada de `entries`. Para un paquete usa el tercer argumento del ayudante, por ejemplo `physical(7, "Regalo físico", { interactionType: "unwrap" })`. Para los vales se usa del mismo modo `voucherDay(11, ["03", "04"], { interactionType: "voucher-envelope" })`. En los objetos como el día 9 se añade la propiedad directamente.

| interactionType | Día de ejemplo | Cómo se descubre |
| --- | --- | --- |
| `scratch` | 2 | Rascar la lámina dorada hasta despejar aproximadamente el 55 %. Con teclado, se rasca por franjas con Intro o Espacio. |
| `bubbles` | 3 | Explotar ocho gotas nacaradas. |
| `hearts` | 4 | Tocar tres corazones en cualquier orden. Edita las frases en `heartMessages` del día 4. |
| `voucher-envelope` | 5 y 11 | Tocar el sello; tras abrirse el sobre aparecen juntos los dos vales para girarlos. Los títulos y textos salen de `vouchers`. |
| `candle` | 6 | Deslizar la caja, encender una cerilla, prender la mecha y descubrir la pista tras una lámina de papel. Cada paso tiene alternativa por botón. |
| `luck-machine` | 7 | Tirar tres veces de la palanca o pulsar «Girar» tres veces; el tercer giro muestra tres corazones y entrega el ticket. La pista procede de los datos del día. |
| `ribbon-pull` | 8 | Arrastrar la cinta de satén hacia la derecha o pulsar «Extraer tarjeta». Si se suelta antes del 60 %, la tarjeta vuelve a la funda. |
| `photo-puzzle` | 9 | Encajar ocho fragmentos de una foto en la Polaroid y girarla para leer una dedicatoria. También se pueden colocar las piezas sin arrastrar. |
| `paper-layers` | 10 | Retirar tres hojas en orden: burdeos hacia la derecha, rosa hacia la izquierda y crema hacia arriba. Hay un botón alternativo para cada hoja. |
| `fortune-wheel` | 12 | Girar un disco mecánico con dedo, ratón o botón. Las seis frases se editan en `wheelSegments`; cualquiera revela la misma pista. |
| `scratch-pearl` | 13 | Rascar un óvalo de foil champán. Reutiliza el Canvas del día 2 con `variant: "pearl"`. |
| `tear-wrapper` | 14 | Tocar la pestaña perforada para abrir el envoltorio burdeos y descubrir la tarjeta. |
| `slide-cover` | 15 | Deslizar la cubierta rosa como en el día 8, o pulsar «Revelar sorpresa». |
| `secret-date` | 16 | Escribir la fecha secreta en una placa de papel. `secretDate` y `secretHint` están en los datos del día. |
| `hearts-seventeen` | 17 | Reutiliza los tres corazones del día 4 con otras frases y conserva el resultado en la escena. |
| `bubbles-eighteen` | 18 | Reutiliza las burbujas del día 3 con otra disposición y acabado nacarado rosa. |
| `bouquet` | 19 | Colocar cinco flores o pulsar «Completar ramo» para descubrir el mensaje del regalo en persona. |
| `candle-light` | 20 | Encender la mecha de la vela del día 6 para iluminar una tarjeta, sin repetir la caja de cerillas. |
| `quiz-twenty-one` | 21 | Responder al quiz de pareja, pedir una pista o revelar directamente la sorpresa. |
| `default` | Resto de días | Abrir el regalo directamente. También es el comportamiento de una entrada sin mecánica. |

El juego recibe una función para solicitar la revelación. El calendario comprueba la fecha antes de empezar y de nuevo al revelar. Cerrar el juego abandona el intento; completarlo registra la apertura. La lista de días abiertos existente en `localStorage` sirve también para omitir las mecánicas ya superadas. Quien abrió una casilla con una versión anterior puede seguir consultándola directamente.

Los días 5 y 11 utilizan `voucherIds` para elegir sus dos vales desde el array `vouchers` y el componente de `src/components/voucher-ticket.js` para mostrarlos y girarlos. Los tickets digitales de estos días son de consulta y no incluyen control de canje. La escena `voucher-envelope` acepta otros pares de vales si más adelante se asigna a otro día.

La escena `candle` del día 6 está en `src/interactions/candle.js` y `candle.css`. La pista final sale de `rewardText` y `physicalGiftHint` del día correspondiente, por lo que la misma mecánica podrá asignarse al día 20 sin fijar el número dentro de la escena. Tras quemarse el papel, la tarjeta permanece en la misma escena. Al volver al día 6 aparece directamente esa tarjeta; «Volver a encender la sorpresa» permite repetirla sin sumar progreso.

La máquina del día 7 está en `src/interactions/luck-machine.js` y `luck-machine.css`. Sus tres tiras de símbolos se desplazan en tres giros; solo el tercero acaba en tres corazones. El ticket final toma el mensaje de `rewardText` y `physicalGiftHint`. El progreso se registra al extraerlo. Al reabrir la casilla aparece directamente el ticket; «Volver a girar» repite la escena sin sumar otra apertura.

La funda y la cinta del día 8 están en `src/interactions/ribbon-pull.js` y `ribbon-pull.css`. El texto final también procede de `rewardText` y `physicalGiftHint`; puedes asignar `interactionType: "ribbon-pull"` a otro día. El progreso se guarda al terminar de extraer la tarjeta. Al volver, la tarjeta ya está visible y se puede repetir el gesto sin sumar otra apertura.

Las tres hojas del día 10 están en `src/interactions/paper-layers.js` y `paper-layers.css`. El mensaje final procede de `rewardText` y `physicalGiftHint`. La casilla se registra únicamente al quitar la tercera lámina; al volver, muestra directamente el resultado y permite repetir el gesto sin aumentar el contador.

La ruleta del día 12 está en `src/interactions/fortune-wheel.js` y `fortune-wheel.css`. Cambia sus seis textos en `wheelSegments` dentro de `src/data/calendar.js`. Son frases de la escena; el mensaje final procede de `rewardText` y `physicalGiftHint`. La tarjeta aparece al detenerse, y volver a girar no suma progreso.

Los días 2 y 13 comparten el motor Canvas en `src/interactions/scratch.js`. El día 13 usa la variante `pearl` con estilos en `scratch-pearl.css`, el mismo umbral de rascado y su propio mensaje final en `src/data/calendar.js`. Al volver, se muestra la tarjeta descubierta y «Volver a rascar» permite repetir sin sumar progreso.

El envoltorio del día 14 está en `src/interactions/tear-wrapper.js` y `tear-wrapper.css`. La cubierta deslizante del día 15 está en `slide-cover.js` y `slide-cover.css`; reutiliza `trackDrag` y el umbral del 60 % del día 8. Los mensajes se editan en `rewardText` y `physicalGiftHint` de `src/data/calendar.js`. Ambas escenas muestran directamente la tarjeta cuando la casilla ya está abierta.

El día 16 acepta varias formas de escribir la fecha mediante `src/lib/secret-date.js`; cambia `secretDate` (formato `aaaa-mm-dd`) y `secretHint` en `src/data/calendar.js` si quieres personalizarla. El día 17 comparte los corazones de `src/interactions/hearts.js` con el día 4. Edita sus tres `heartMessages` y la pista final en la entrada del día 17. El objeto físico sigue pendiente de decidir y solo figura en `privateLabel`.

El día 18 comparte `src/interactions/bubbles.js` con el día 3. Su distribución se edita en `bubbleArrangement` sin alterar la del día 3. El ramo del día 19 está en `src/interactions/bouquet.js` y `bouquet.css`; sus cinco flores fotográficas transparentes están en `src/assets/rose-stems.webp`. El mensaje de entrega en persona se cambia en `rewardText`.

El día 20 reutiliza el cristal, la llama y la iluminación de `src/interactions/candle.css` en `candle-light.js`, con el mensaje editable en los datos del día. El día 21 reutiliza `src/interactions/quiz.js`; cambia `quiz.question`, `quiz.options`, `quiz.correctIndex` y `quiz.hint` en `src/data/calendar.js` para ajustar la pregunta.

El día 2 usa `scratchPhoto` en `src/data/calendar.js`. La misma foto aparece bajo la lámina y en el lugar de la etiqueta del paquete tras abrir el día. El archivo actual es `public/assets/photos/dia-02.webp`. Para cambiarlo, sustituye el archivo o modifica `scratchPhoto.src`.

Los componentes están en `src/interactions/` y su registro está en `index.js`. La recompensa sigue en `src/components/content.js`. Cambiar de mecánica conserva vales, imágenes, dedicatorias e instrucciones de los paquetes. Para el día 9, cambia la ruta de `memoryPhotos[9].src` en `src/data/photos.js` y la dedicatoria `day9Dedication` en `src/data/calendar.js`. La foto actual está en `public/assets/photos/dia-09.jpg`. El puzzle usa la misma imagen en las ocho piezas y en la Polaroid completa.

Para repetir las pruebas de navegador, arranca Vite y ejecuta `node tests/browser/minigames.cjs` con Chrome instalado. La prueba usa `playwright-core` como herramienta externa. En PowerShell puedes prepararla fuera del proyecto:

```powershell
$qa = Join-Path $env:TEMP "adviento-gestures-qa"
npm install --prefix $qa playwright-core@1.56.1
$env:NODE_PATH = Join-Path $qa "node_modules"
$env:CHROME_PATH = "C:/Program Files/Google/Chrome/Application/chrome.exe"
$env:CALENDAR_URL = "http://127.0.0.1:5173/"
node tests/browser/minigames.cjs
```

Ajusta el puerto a la dirección que muestre Vite. La prueba crea dos sesiones de navegador aisladas, una de escritorio con ratón y otra móvil con tacto emulado y movimiento reducido.

### El sobre del 29

Al abrir la última casilla pendiente, una lluvia breve de estrellas celebra el 24/24. Al cerrar esa sorpresa el foco pasa a la invitación. La tarjeta permanece disponible al volver. En producción, el CTA «Abrir sorpresa del 29» exige las 24 aperturas y la fecha `config.anniversary.date` en Madrid.

Edita el título, la introducción, `letter` y `timeline` en `config.anniversary`. Mientras la carta tiene `placeholder: true`, el álbum muestra un sobre ilustrado. Para incluir un recuerdo en la cronología, añade o modifica una entrada con `date`, `title` y `memoryText`. La galería se desplaza con el dedo o con las flechas del teclado cuando tiene el foco.

## Fotografías y recursos

El bodegón de portada está en `public/assets/illustrations/diciembre.webp`, con una versión ligera `diciembre-small.webp`. El papel, el lino y el sello del sobre animado son recortes guardados en `src/assets/`. La caja del día 2 se dibuja en `src/interactions/parcel-art.js`, con tapa y lazo independientes.

<details><summary>Dirección de arte del bodegón generado con ImageGen</summary>

Use case: product-mockup. Create a luxurious minimalist fine-art product photograph for the main image of a romantic December advent calendar in Spain. Square image. Close overhead still life filling most of the frame: one very large oxblood burgundy marbled paper envelope diagonally tilted on a warm taupe-grey ivory linen table, a heavy cream correspondence card with deckled edge and rose backing peeking from behind, champagne silk ribbon trails from upper right edge down around envelope and a small hanging warm ivory ticket tied with fine antique gold cord. On the burgundy envelope flap a tactile irregular glossy dark-red wax seal impressed with a small heart. Pale ivory tag in foreground bottom right with tiny '24' in elegant burgundy serif and no other words. A small real evergreen cutting partially cropped in upper right corner, photorealistic and soft. Artful cropped layers, physical depth, bevels, folds in grainy handmade stock, rich restrained colors, warm natural angled window light from upper left and beautiful directional contact shadows. Editorial luxury stationery photography, medium format, immaculate artistic styling. No people, no handwriting, no doodle stars, no graphic UI, no watermark.

</details>

Descomprime las fotos que quieras usar en `public/assets/photos/`. En `src/data/photos.js` están las cuatro ubicaciones:

| Campo | Dónde aparece |
| --- | --- |
| `heroPhoto` | Copia personal enmarcada sobre la imagen editorial. Si se deja vacía se ve el bodegón del sobre. |
| `memoryPhotos` | Foto principal por número de casilla, visible al abrirla. |
| `galleryPhotos` | Array reservado para una posible galería posterior; no aparece en el puzzle del día 9. |
| `finalSurprisePhotos` | Álbum del aniversario, en el orden del array. |

Por ejemplo, para el día 9, edita la entrada correspondiente:

```js
9: {
  src: 'assets/photos/dia-09.jpg',
  alt: 'Descripción breve de la fotografía',
  caption: '',
}
```

Escribe la dedicatoria del reverso en `day9Dedication`, en la entrada del día 9 de `src/data/calendar.js`. No pongas `public/` ni una barra inicial en `src`: Vite añade la base relativa para que funcione bajo una subruta de GitHub Pages. Si falta la foto del día 9, la escena muestra un aviso de configuración en vez de fingir que el puzzle está terminado. Usa WebP o JPEG optimizado. Recuerda que una web estática pública también expone sus fotografías: añade solo las que quieras compartir mediante esa URL.

`public/assets/illustrations/` contiene el favicon y puede alojar más ilustraciones. `public/assets/vales/` queda preparado para los artes de impresión. Los vales digitales comparten una clase `.coupon` y estilos de impresión: abre el día 5, 11 o 22 y usa Imprimir en el navegador para obtener una versión coordinada. Activa los fondos en las opciones de impresión si deseas conservar los colores. No se han creado aún archivos de imprenta independientes.

## Probar las fechas

Con `npm run dev`, abre «Vista de desarrollo» abajo a la izquierda:

- **Probar fecha** simula el día seleccionado en Madrid.
- **Ver todo** simula el 29 de diciembre: todas las puertas quedan disponibles. Abre las 24 para descubrir el epílogo.
- **Fecha real** vuelve al reloj del dispositivo.
- **Reiniciar prueba** borra solo el progreso de desarrollo y vuelve a mostrar la bienvenida.

Para probar el premio el día 24, cambia `REQUIRE_ANNIVERSARY_DATE_IN_DEV` a `false` en `src/data/calendar.js`, simula el 24 y abre las 24 casillas. Con `true` (valor inicial) también se exige el 29 en desarrollo. Esta opción solo se aplica en desarrollo.

Prueba el 30 de noviembre, 1, 5, 24, 28 y 29 de diciembre y el 1 de enero de 2027. El estado de desarrollo usa una clave independiente, para que tus pruebas no se mezclen con la build local de producción. Cambiar a una fecha anterior vuelve a bloquear sus puertas incluso si antes las abriste en una simulación.

El panel se importa únicamente bajo `import.meta.env.DEV`. Vite lo elimina de la build; no existe un parámetro de URL ni una tecla para desbloquear producción. Los tests cubren todos los cambios de día a medianoche de Madrid, fin de año, aniversario, persistencia y datos corruptos.

Las aperturas se validan al pulsar y al reanudar la pestaña; la fecha se comprueba cada segundo para actualizar el calendario al llegar la medianoche. Se usa `Intl.DateTimeFormat` con `Europe/Madrid`, con independencia de la zona del teléfono. La fecha depende del reloj del dispositivo: es una experiencia de regalo, no una barrera de seguridad.

Si cambias de año, ajusta `config.year`, `config.month`, `config.anniversary.date`, la marca y `config.storageKey`; actualiza también el título de `index.html` y las expectativas de los tests. Las claves nuevas empiezan con progreso vacío.

## Progreso y accesibilidad

Las puertas abiertas y los vales canjeados se guardan en `localStorage` del mismo navegador y origen. No se sincronizan entre dispositivos. Borrar los datos del navegador borra el progreso. Si el navegador bloquea el almacenamiento, se avisa y la experiencia sigue funcionando durante la sesión.

Los vales piden confirmación y permiten deshacer el canje; el estado digital no invalida el papel. Los modales usan `<dialog>`: contienen el foco, se cierran con Escape, con el botón o pulsando fuera y devuelven el foco a la puerta. Las puertas bloqueadas explican su fecha sin renderizar el contenido. Hay foco visible, enlace de salto, objetivos táctiles y una versión sin animaciones para `prefers-reduced-motion`.

## Publicación en GitHub Pages

Web publicada: <https://regidordiego.github.io/CalendarioAdviento2026/>. Código fuente: <https://github.com/regidordiego/CalendarioAdviento2026>.

`vite.config.js` utiliza `base: './'`, por lo que JS, CSS, fuentes e imágenes funcionan bajo la subruta del repositorio. El workflow `.github/workflows/pages.yml` instala las dependencias, ejecuta pruebas y build, y publica `dist/` en cada push a `main`. En **Settings → Pages → Build and deployment** debe estar seleccionada la fuente **GitHub Actions**. También se puede ejecutar desde la pestaña **Actions** mediante `workflow_dispatch`.

La pantalla de cuenta atrás se muestra hasta las 00:00 del 1 de diciembre de 2026 en `Europe/Madrid`; a partir de entonces, aparece automáticamente el calendario. El panel de fechas simuladas solo está disponible en `npm run dev`, no en la versión publicada.

El repositorio y la web publicados son públicos. Las dos fotografías de `public/assets/photos/`, los textos y los datos del frontend pueden descargarse o inspeccionarse aunque la página incluya `noindex`. Publica únicamente materiales que quieras compartir mediante la URL.

## El QR de la carta

Genera el QR cuando exista la URL definitiva de GitHub Pages, nunca con `localhost`. Puedes usar la opción de crear QR del navegador o, opcionalmente, esta herramienta local (no es una dependencia de la web):

```bash
npx --yes qrcode -t svg -o qr-calendario.svg "https://regidordiego.github.io/CalendarioAdviento2026/"
```

Conserva un margen blanco alrededor, imprímelo de al menos 3 cm y comprueba el QR impreso con el móvil antes de entregar la carta.
