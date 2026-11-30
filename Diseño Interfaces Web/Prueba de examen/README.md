# Repaso para el examen de CSS · Diseño de Interfaces Web

Resumen de los conceptos de las **U.T. 1, 2 y 3** y de la carpeta **Repaso**, ordenados según la probabilidad de que caigan en el examen.

| Seguro que entra | Puede entrar | No entra |
|---|---|---|
| Combinadores · `:nth-child` y familia · `::before` / `::after` · Maquetación responsive (flex, grid, media queries) · Animaciones | Selectores y especificidad · Selectores de atributo · Pseudoclases (`:hover`, `:checked`, `:has`, `:not`…) · Modelo de cajas · Unidades · Posicionamiento · Variables y `calc()` · Transiciones · `@media print` · Anidamiento | Sprites · Efecto parallax |

> 📝 Para practicar: la carpeta [Prueba de examen](<Prueba de examen>) tiene un examen simulado (`Examen - Enunciado.pdf`), sus soluciones (`Examen - Soluciones.pdf`) y el proyecto para resolverlo.

---

## Índice

1. [Plantilla base](#0-plantilla-base-la-usa-el-profesor-en-todos-los-ejercicios)
2. **Seguro que entra**
   1. [Combinadores](#1-combinadores)
   2. [Pseudoclases estructurales (enésimo hijo)](#2-pseudoclases-estructurales-enésimo-hijo)
   3. [Pseudoelementos ::before y ::after](#3-pseudoelementos-before-y-after)
   4. [Maquetación responsive](#4-maquetación-responsive)
   5. [Animaciones](#5-animaciones)
3. **Puede entrar**
   1. [Selectores básicos y especificidad](#6-selectores-básicos-y-especificidad)
   2. [Selectores de atributo](#7-selectores-de-atributo)
   3. [Pseudoclases de estado y lógicas](#8-pseudoclases-de-estado-y-lógicas)
   4. [El truco del checkbox / radio](#9-el-truco-del-checkbox--radio-interactividad-sin-javascript)
   5. [Transiciones](#10-transiciones)
   6. [Modelo de cajas y display](#11-modelo-de-cajas-y-display)
   7. [Unidades de medida](#12-unidades-de-medida)
   8. [Posicionamiento y centrado](#13-posicionamiento-y-centrado)
   9. [Variables CSS y calc()](#14-variables-css-y-calc)
   10. [Anidamiento CSS](#15-anidamiento-css-nesting)
   11. [Hoja de impresión](#16-hoja-de-impresión-media-print)
   12. [Otras propiedades vistas en clase](#17-otras-propiedades-vistas-en-clase)
4. [Chuleta final](#chuleta-final)

---

## 0. Plantilla base (la usa el profesor en todos los ejercicios)

```css
:root {
    font-family: Arial, Helvetica, sans-serif;
    font-size: 24px;               /* tamaño de 1rem */
    --color-principal: #1e1b4b;    /* variables */
}

*, *::before, *::after {           /* el * NO incluye los pseudoelementos */
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    min-height: 100dvh;            /* al menos todo el alto de la pantalla */
}
```

---

# SEGURO QUE ENTRA

## 1. Combinadores

Relacionan dos selectores según su posición en el árbol HTML.

| Combinador | Nombre | Selecciona | Ejemplo |
|---|---|---|---|
| `A B` (espacio) | Descendiente | Todos los B dentro de A, a cualquier nivel | `div p` |
| `A > B` | Hijo directo | Los B que son hijos inmediatos de A | `ul > li` |
| `A + B` | Hermano adyacente | El B que va **justo después** de A (mismo padre) | `h1 + p` |
| `A ~ B` | Hermanos generales | **Todos** los B que van **después** de A (mismo padre) | `h2 ~ p` |
| `A:has(B)` | "Tiene" (pseudoclase) | Los A que contienen / cumplen B. Permite ir **hacia atrás** o al **padre** | `label:has(+ input:checked)` |

```html
<div>
    <h2>Título</h2>
    <p>Uno</p>                 <!-- h2 + p, h2 ~ p, div > p, div p -->
    <p>Dos</p>                 <!-- h2 ~ p, div > p, div p -->
    <section><p>Tres</p></section>  <!-- solo div p (es nieto) -->
</div>
```

Puntos clave:
- `+` y `~` **solo miran hacia delante** y entre **hermanos**. Para seleccionar algo que está antes o en el padre se usa `:has()`.
- Se pueden encadenar: `tbody > tr:nth-child(2) > td:first-child > label`.

```css
/* Label que va justo antes de un radio marcado */
label:has(+ input[type=radio]:checked) { text-decoration: underline; }

/* Toda la página reacciona a un checkbox */
body:has(#tChkBoton:checked) .pelota { animation-play-state: running; }
```

📁 Ejemplos: [U.T.1 Combinadores complicados](<U.T. 1. Estilos básicos con CSS/2026-09-22 Combinadores complicados>), [Repaso Combinadores CSS](<Repaso/2026-11-18 Combinadores CSS>), [Repaso combinadores párrafos](<Repaso/2026-11-25b combinadores parrafos>), PDF con 25 ejercicios en `U.T. 1/2026-09-22 ejercicios_combinadores_atributos_css.pdf`.

---

## 2. Pseudoclases estructurales (enésimo hijo)

Seleccionan elementos según su **posición** entre sus hermanos.

| Pseudoclase | Selecciona |
|---|---|
| `:first-child` / `:last-child` | Primer / último hijo |
| `:nth-child(n)` | El hijo número n (empieza en **1**) |
| `:nth-child(2n)` o `even` | Pares: 2, 4, 6… |
| `:nth-child(2n+1)` o `odd` | Impares: 1, 3, 5… |
| `:nth-child(3n)` | 3, 6, 9… |
| `:nth-child(3n+1)` | 1, 4, 7, 10… |
| `:nth-child(-n+3)` | Los 3 primeros |
| `:nth-child(n+4)` | Del 4º en adelante |
| `:nth-last-child(n)` | Cuenta desde el final (`:nth-last-child(1)` = último) |
| `:nth-of-type(n)` / `:first-of-type` / `:last-of-type` | Igual, pero contando solo los hermanos **de la misma etiqueta** |
| `:only-child` | Hijo único |

**Cómo calcular una fórmula `an+b`:** sustituye n = 0, 1, 2, 3… y quédate con los resultados ≥ 1.
`3n+2` → 2, 5, 8, 11…

**`nth-child` vs `nth-of-type`:**

```html
<div>
    <h2>Título</h2>   <!-- hijo 1 -->
    <p>A</p>          <!-- hijo 2, 1er p -->
    <p>B</p>          <!-- hijo 3, 2º p  -->
</div>
```
- `p:nth-child(2)` → **A** (cuenta todos los hijos).
- `p:nth-of-type(2)` → **B** (cuenta solo los `p`).

```css
tr:nth-child(3n)     { background-color: lightcyan; }
tr:nth-child(3n+1)   { background-color: rgb(169, 169, 241); }
tr:first-child       { background-color: cyan; }
tr:nth-child(2n):hover { font-weight: bold; }   /* se combinan con otras pseudoclases */
aside:nth-of-type(2) { grid-area: lateral2; }
```

📁 Ejemplos: [Pseudoclases para tablas](<U.T. 1. Estilos básicos con CSS/2026-09-21b Pseudoclases para tablas>), [Repaso combinadores banderas](<Repaso/2026-11-25 combinadores banderas>), [Flex direcciones](<U.T. 2. Maquetación en CSS/2026-10-13b Maquetación flexible. Direcciones>).

---

## 3. Pseudoelementos ::before y ::after

Crean un "hijo falso" al principio (`::before`) o al final (`::after`) del contenido de un elemento, **sin tocar el HTML**.

Reglas:
1. **`content` es obligatorio** (aunque sea `content: ""`). Sin él no aparece.
2. Por defecto son `inline`: para darles `width`/`height` usa `display: block`, `inline-block` o `position: absolute`.
3. Patrón típico: padre con `position: relative`, pseudoelemento con `position: absolute`.
4. No funcionan en elementos vacíos/reemplazados como `<img>` o `<input>` (excepción: un `input` con `appearance: none`).

```css
.card {
    position: relative;
}

.card::before {
    content: attr(data-role);           /* texto desde un atributo data-* */
    position: absolute;
    top: -10%;
    left: 50%;
    translate: -50%;                    /* centrado horizontal */
    width: max-content;
}

.card::after {
    content: attr(data-phone) " " attr(data-email);   /* se pueden concatenar */
    position: absolute;
    bottom: 0;
    left: 0;
    border-top: inherit;                /* hereda del padre */
}
```

Valores útiles de `content`:
- Texto: `content: "♪ ";`
- Atributo: `content: attr(data-mensajes);`
- Vacío para formas decorativas: `content: "";` + tamaño + `background`/`border`.
- Contador de páginas en impresión: `content: counter(page);`

Usos vistos en clase: etiqueta de tarjeta de visita, notificación con número (`.boton-mensajes::after`), foto redonda con `background-image: var(--image)`, botón con varios bordes, estrella de 12 puntas (rotando `::before` 30° y `::after` 60°), imagen con filtros, spinner con 3 aros, radio con emoji.

📁 Ejemplos: [Repaso Pseudoselectores before y after](<Repaso/2026-11-17 Pseudoselectores before y after>), [U.T.2 before/after](<U.T. 2. Maquetación en CSS/2026-09-30 Pseudoelementos before y after>), [Estrella 12 puntas](<U.T. 2. Maquetación en CSS/2026-10-05b before-after Estrella 12 puntas>), [Mensajes](<U.T. 2. Maquetación en CSS/2026-10-05 Pseudoelemento after con mensajes>).

---

## 4. Maquetación responsive

### 4.1 Flexbox (una dimensión)

```css
.contenedor {
    display: flex;
    flex-direction: row;          /* row | column | row-reverse | column-reverse */
    justify-content: center;      /* eje PRINCIPAL: flex-start | center | flex-end | space-between | space-around | space-evenly */
    align-items: center;          /* eje SECUNDARIO: stretch | flex-start | center | flex-end */
    flex-wrap: wrap;              /* permite saltar de línea */
    gap: 1rem;                    /* hueco entre hijos */
}

.hijo {
    flex: 1 1 0;                  /* flex-grow flex-shrink flex-basis */
    order: 2;                     /* cambia el orden visual (por defecto 0) */
    align-self: flex-end;         /* alineación de un hijo concreto */
}
```

- **Eje principal** = el de `flex-direction`. `justify-content` actúa en él.
- **Eje secundario** = el perpendicular. `align-items` / `align-self` actúan en él.
- `flex-grow`: cómo se reparte el espacio **sobrante**. `flex-basis`: tamaño inicial en la dirección principal (no uses `width`/`height`).
- `flex: 1 1 0` en todos los hijos → todos **iguales**.
- `order`: menor número va antes; `order: -1` lo pone el primero.

### 4.2 Grid (dos dimensiones)

```css
.contenedor {
    display: grid;
    grid-template-columns: 200px 1fr 1fr;      /* fr = fracción del espacio libre */
    grid-template-columns: repeat(4, 1fr);     /* 4 columnas iguales */
    grid-template-rows: auto 1fr auto;
    grid-auto-rows: 150px;                     /* filas creadas automáticamente */
    gap: 10px;
}

/* Colocar por líneas */
.item {
    grid-column: 1 / span 4;      /* empieza en la línea 1 y ocupa 4 columnas */
    grid-row: 2 / 6;              /* de la línea 2 a la 6 */
    grid-column: span 2;          /* ocupa 2 columnas donde caiga */
}

/* Colocar por áreas con nombre */
body {
    display: grid;
    grid-template-areas:
        "cabecera  cabecera   cabecera"
        "lateral1  principal  lateral2"
        "pie       pie        pie";
    grid-template-columns: 100px 1fr 100px;
    grid-template-rows: 100px 1fr 100px;
}
header { grid-area: cabecera; }
main   { grid-area: principal; }
```

- Atajo: `grid-template: filas / columnas;` → `grid-template: auto 1fr auto / auto 1fr auto;`
- Las áreas deben ser **rectangulares**. Un nombre repetido en varias celdas = una zona grande.
- Un elemento con `display: none` **no ocupa celda**.

### 4.3 Media queries y *mobile first*

*Mobile first*: se escriben primero los estilos del **móvil** (sin media query) y después se **añaden** cambios para pantallas mayores con `min-width`.

```css
/* MÓVIL (por defecto) */
body { display: flex; flex-direction: column; }
.nav-app { display: none; }

/* TABLETA */
@media screen and (width >= 768px) {        /* = (min-width: 768px) */
    body { display: grid; grid-template-columns: auto 1fr; }
    .nav-app { display: block; }
}

/* MONITOR */
@media screen and (width >= 1280px) {
    body { grid-template-areas: "..." ; }
}
```

- Breakpoints usados en clase: **768px** (tableta) y **1280px** (monitor) (en ejemplos antiguos 451px y 1025px).
- Sintaxis de rango moderna: `(width >= 768px)`, `(width < 768px)`, `(768px <= width < 1280px)`.
- El orden importa: las media queries de pantallas grandes van **al final**.
- Se pueden separar en varios archivos: `<link rel="stylesheet" href="style-mediano.css">` con la `@media` dentro.
- Imprescindible en el HTML: `<meta name="viewport" content="width=device-width, initial-scale=1.0">`.
- Para que un panel tenga scroll propio: `overflow-y: scroll` (o `auto`).

📁 Ejemplos: [Repaso Maquetación](<Repaso/2026-11-16 Maquetación>) (⭐ muy completo: flex en móvil → grid en tableta → grid dentro de main en monitor), [Media queries y layout repaso](<U.T. 2. Maquetación en CSS/2026-11-02 Media queries y layout repaso>), [Calculadora responsive](<U.T. 2. Maquetación en CSS/2026-10-26b. Responsive design. Calculadora>), [Rejilla por áreas](<U.T. 2. Maquetación en CSS/2026-10-21a Maquetación en rejilla. General por áreas>), [Polución](<U.T. 2. Maquetación en CSS/2026-10-21c Rejilla por áreas. Polución>).

---

## 5. Animaciones

Dos partes: **definir** la animación con `@keyframes` y **aplicarla** con `animation-*`.

```css
@keyframes movimiento {
    0%   { top: 10%; left: 10%; }
    33%  { top: 20%; left: 80%; }
    66%  { top: 80%; left: 60%; }
    100% { top: 10%; left: 10%; }
}

@keyframes girar {
    from { rotate: 0turn; }          /* from = 0%, to = 100% */
    to   { rotate: 1turn; }
}
```

| Propiedad | Para qué | Valores típicos |
|---|---|---|
| `animation-name` | Qué `@keyframes` usar | `movimiento` |
| `animation-duration` | Duración de una vuelta | `2s`, `500ms` |
| `animation-timing-function` | Curva de velocidad | `linear`, `ease`, `ease-in`, `ease-out`, `ease-in-out` |
| `animation-delay` | Retardo antes de empezar | `1s` |
| `animation-iteration-count` | Repeticiones | `1`, `3`, `infinite` |
| `animation-direction` | Sentido | `normal`, `reverse`, `alternate`, `alternate-reverse` |
| `animation-fill-mode` | Estilos antes/después | `none`, `forwards`, `backwards`, `both` |
| `animation-play-state` | Pausar / reanudar | `running`, `paused` |

**Atajo** (el 1er tiempo es la duración y el 2º el retardo):
```css
animation: girar 2s linear 1s infinite alternate both;
/*         nombre dur timing delay count direction fill-mode */
```

**Varias animaciones a la vez** (listas separadas por comas, en el mismo orden):
```css
.mensaje {
    animation-name: movement, heart-beat;
    animation-duration: 10s, 1s;
    animation-iteration-count: infinite;          /* un valor → se aplica a todas */
}
/* o con el atajo */
.circulo {
    animation:
        movimiento 10s linear 0s infinite normal both,
        coloreando 2s linear 0s infinite normal both;
}
```

**`animation-fill-mode`:**
- `forwards`: al acabar se queda con el último fotograma.
- `backwards`: durante el `delay` ya muestra el primer fotograma.
- `both`: las dos cosas.

**Pausar con CSS** (sin JS):
```css
.pelota { animation-play-state: paused; }
body:has(#tChkBoton:checked) .pelota { animation-play-state: running; }
```

**Heredar la animación en un pseudoelemento:**
```css
.spinner::before {
    animation: inherit;
    animation-direction: reverse;
    animation-duration: 1s;
}
```

**Transformaciones** que se suelen animar: `rotate: 30deg | 1turn`, `scale: 1.5`, `translate: -50% 0`, o la antigua `transform: rotate(45deg)`. `transform-origin: top | center right` cambia el punto de giro.

**Eventos en JavaScript** (vistos en clase, por si preguntan): `animationstart`, `animationiteration`, `animationend`.
```js
elemento.addEventListener('animationend', () => { /* ... */ });
elemento.style.animationPlayState = 'running';
```

📁 Ejemplos: [Repaso Animaciones](<Repaso/2026-11-24 Animaciones>), [Introducción](<U.T. 3. Animaciones y transiciones CSS/2026-10-27a Introducción>), [Spinner](<U.T. 3. Animaciones y transiciones CSS/2026-10-27b Spinner>), [Spinner con dialog](<U.T. 3. Animaciones y transiciones CSS/2026-10-28a Spinner con dialog>), [Botón y pelota v3](<U.T. 3. Animaciones y transiciones CSS/2026-11-04b Botón y pelota/v3>), [Eventos](<U.T. 3. Animaciones y transiciones CSS/2026-11-09a Eventos propios para animaciones>), [Puff golf](<U.T. 3. Animaciones y transiciones CSS/2026-11-09b Eventos puff golf>).

---

# PUEDE ENTRAR

## 6. Selectores básicos y especificidad

```css
p { }                 /* etiqueta */
.primeros { }         /* clase */
#parrafo2 { }         /* id */
p.ultimos { }         /* p con clase ultimos */
p#parrafoUno.negrita { }
h1, h2, h3 { }        /* agrupación */
* { }                 /* universal */
```

**Especificidad** = (IDs, clases + atributos + pseudoclases, etiquetas + pseudoelementos):

| Selector | Especificidad |
|---|---|
| `p` | (0,0,1) |
| `.menu a` | (0,1,1) |
| `tr:nth-child(2n)` | (0,1,1) |
| `input[type=radio]:checked + p` | (0,2,2) |
| `#menu .item a` | (1,1,1) |

- Gana la mayor; si empatan, gana la **última** escrita.
- `style="..."` en línea gana a todo, salvo `!important`.
- `!important` gana a todo (evítalo).
- `:has()`, `:not()` e `:is()` valen lo que su argumento más específico.

## 7. Selectores de atributo

| Selector | Significado | Ejemplo |
|---|---|---|
| `[attr]` | Tiene el atributo | `[disabled]` |
| `[attr="v"]` | Igual a | `input[type="text"]` |
| `[attr^="v"]` | Empieza por | `a[href^="https"]` |
| `[attr$="v"]` | Termina en | `a[href$=".pdf"]` |
| `[attr*="v"]` | Contiene | `[class*="icono-"]` |
| `[attr~="v"]` | Contiene la palabra (lista separada por espacios) | `[class~="rojo"]` |
| `[attr\|="v"]` | Es "v" o empieza por "v-" | `[lang\|="es"]` |

```css
a[href$=pdf] + img { display: unset; }                       /* combinado con + */
input[type=radio][name=bocadillo]:checked { }                /* varios atributos */
```

📁 [Combinadores con href](<U.T. 1. Estilos básicos con CSS/2026-09-22b Combinadores con href>), [Combinadores con pdf](<U.T. 1. Estilos básicos con CSS/2026-09-23 Combinadores con pdf>).

## 8. Pseudoclases de estado y lógicas

| Pseudoclase | Cuándo se aplica |
|---|---|
| `:hover` | Ratón encima |
| `:focus` | Elemento con el foco (teclado/clic) |
| `:visited` / `:link` | Enlace visitado / no visitado |
| `:checked` | Checkbox o radio marcado |
| `:disabled` | Elemento deshabilitado |
| `:not(X)` | No cumple X → `input:not(:checked) + nav` |
| `:has(X)` | Contiene / va seguido de X |
| `:root` | El elemento raíz (`html`), donde se ponen variables |

Orden recomendado en enlaces: `:link`, `:visited`, `:hover`, `:focus`, `:active`.

## 9. El truco del checkbox / radio (interactividad sin JavaScript)

Es el patrón **más repetido** en la carpeta Repaso. Un `<label for="id">` marca el input al hacer clic, el input se oculta y se usa `:checked` + combinador.

```html
<label for="tRadCTO">CTO</label>
<input type="radio" name="cargo" id="tRadCTO">
<p>Texto que aparece al pulsar</p>
```
```css
input[type=radio], p { display: none; }
input[type=radio]:checked + p { display: block; }
label:has(+ input[type=radio]:checked) { text-decoration: underline; }
```

- **Radio** (mismo `name`): solo uno marcado → pestañas / acordeón.
- **Checkbox**: cada uno independiente → menú hamburguesa, mostrar/ocultar, play/pause.
- Se puede combinar con transiciones: `transition-duration: 2s` sobre `color`.

📁 [Menú cutre](<U.T. 1. Estilos básicos con CSS/2026-09-23b Menú cutre>), [Repaso Combinadores CSS](<Repaso/2026-11-18 Combinadores CSS>), [Botones de radio](<U.T. 2. Maquetación en CSS/2026-10-06a before-after botones de radio>).

## 10. Transiciones

Animan el cambio de una propiedad entre **dos estados** cuando algo lo dispara (`:hover`, `:checked`…).

```css
.boton {
    transition-property: color;           /* o all */
    transition-duration: 2s;
    transition-timing-function: linear;
    transition-delay: 0s;
    /* atajo: */
    transition: scale 0.3s ease, box-shadow 0.3s ease;
}
.boton:hover { scale: 1.05; }
```

| Transición | Animación |
|---|---|
| Solo inicio → fin | Puede tener pasos intermedios (`@keyframes`) |
| Necesita un disparador | Puede empezar sola al cargar |
| No se repite | `iteration-count`, `direction`, `play-state` |

> ⚠️ `display` no se puede transicionar de forma suave; usa `opacity`, `color`, `height`…

## 11. Modelo de cajas y display

```
margin → border → padding → contenido
```
```css
p {
    margin: 100px 50px;                  /* arriba/abajo  izquierda/derecha */
    padding: 20px 40px 60px 80px;        /* arriba derecha abajo izquierda (reloj) */
    border: solid 10px red;              /* estilo grosor color */
    border-color: red green blue cyan;
    box-sizing: border-box;              /* width incluye padding y borde */
}
```

| `display` | Comportamiento |
|---|---|
| `block` | Ocupa toda la línea, acepta width/height (`div`, `p`, `h1`) |
| `inline` | En línea, **ignora** width/height (`span`, `a`, `b`) |
| `inline-block` | En línea pero acepta width/height |
| `none` | Desaparece (no ocupa espacio). `visibility: hidden` lo oculta pero sí ocupa |
| `flex` / `grid` | Contenedores de maquetación |

## 12. Unidades de medida

| Unidad | Relativa a |
|---|---|
| `px` | Absoluta |
| `rem` | `font-size` del `:root` |
| `em` | `font-size` del padre (se acumula al anidar) |
| `%` | Tamaño del padre |
| `vw` / `vh` / `dvh` / `dvw` | Ancho / alto de la pantalla (`d` = dinámico, tiene en cuenta barras del móvil) |
| `ch` | Ancho del carácter "0" (ideal para anchos de texto: `width: 30ch`) |
| `fr` | Fracción del espacio libre en grid |
| `deg` / `turn` | Ángulos (`1turn` = 360deg) |
| `s` / `ms` | Tiempo |

## 13. Posicionamiento y centrado

| `position` | Se coloca respecto a | ¿Ocupa su hueco? |
|---|---|---|
| `static` | Flujo normal (por defecto) | Sí |
| `relative` | Su posición original | Sí |
| `absolute` | El ancestro posicionado más cercano | No |
| `fixed` | La ventana (no se mueve con el scroll) | No |
| `sticky` | Relativo hasta que llega al borde al hacer scroll | Sí |

`z-index` decide quién queda encima (solo en elementos posicionados). `inset: 0` = `top/right/bottom/left: 0`.

**Formas de centrar:**
```css
/* 1. Grid (la más corta) */
.padre { display: grid; place-content: center; }   /* o place-items: center */

/* 2. Flex */
.padre { display: flex; justify-content: center; align-items: center; }

/* 3. Absolute "a la antigua" */
.padre { position: relative; }
.hijo  { position: absolute; inset: 0; margin: auto; width: 200px; height: 200px; }

/* 4. Absolute con translate (útil en ::before/::after) */
.hijo  { position: absolute; left: 50%; translate: -50%; }
```

📁 [Tipos de posicionamiento](<U.T. 2. Maquetación en CSS/2026-09-29 Tipos de posicionamiento>), [Centrar a la antigua](<U.T. 2. Maquetación en CSS/2026-09-29b Centrar una etiqueta a la antigua>).

## 14. Variables CSS y calc()

```css
:root {
    --color-oscuro: #040446;
    --ancho: 1920px;
    --un-tercio: calc(var(--ancho) / 3);
}
header { background-color: var(--color-oscuro); }
.hijo  { left: calc(100% - 0.7rem); }
```
- Se declaran con `--nombre` y se usan con `var(--nombre)`.
- Se heredan: una variable definida en un elemento la ven sus descendientes. También se pueden poner en el HTML: `style="--image: url(foto.jpg)"`.
- `calc()` permite mezclar unidades: `calc(100dvw - 10% - 100px)`.

## 15. Anidamiento CSS (nesting)

```css
.card {
    color: gold;
    &::before { content: "A"; }        /* .card::before */
    &:hover { color: red; }            /* .card:hover */
    &.activa { border: solid; }        /* .card.activa */
    & > div { padding: 1rem; }         /* .card > div */
    h3 { font-size: 2rem; }            /* .card h3 */
}
```
`&` representa al selector padre. Sin `&`, se entiende como descendiente.

## 16. Hoja de impresión (`@media print`)

```css
@media screen { body { background: url(fondo.jpg); color: white; } }

@media print {
    body { background-color: white; color: black; }
    nav, .anuncios { display: none; }
    @page {
        margin: 25mm 30mm 20mm 30mm;
        @bottom-center { content: counter(page); }
    }
    @page :left  { @top-center { content: "Halloween"; } }
    @page :right { @top-center { content: "Sábado 31"; } }
}
```
📁 [Pantalla e impresora](<U.T. 2. Maquetación en CSS/2026-10-28 Responsive design. Pantalla e impresora>).

## 17. Otras propiedades vistas en clase

| Propiedad | Uso |
|---|---|
| `aspect-ratio: 1` | Mantener proporción (cuadrado). Con `border-radius: 50%` → círculo |
| `border-radius` | Esquinas redondeadas |
| `box-shadow: 10px 10px 20px grey` | Sombra (x y desenfoque color) |
| `background-image / -size: cover / -position: center / -repeat` | Imágenes de fondo |
| `text-transform: uppercase \| capitalize` | Mayúsculas |
| `text-wrap: balance` | Reparte el texto en líneas equilibradas |
| `writing-mode: vertical-rl` | Texto vertical |
| `overflow: hidden \| scroll \| auto` | Qué pasa con lo que se sale |
| `appearance: none` | Quitar el estilo nativo de un `input` para personalizarlo |
| `filter: grayscale() \| sepia()` | Filtros de imagen |
| `mix-blend-mode: multiply` | Fusión con el fondo |
| `user-select: none` | Impide seleccionar el texto |
| `list-style: none \| square \| upper-roman` | Viñetas de listas |
| `border-collapse: collapse` | Bordes de tabla simples |
| `currentColor` / `inherit` | Usar el color actual / heredar el valor del padre |
| `width: max-content` | Ancho justo del contenido |

---

## Chuleta final

```css
/* COMBINADORES */      A B   A > B   A + B   A ~ B   A:has(B)
/* ENÉSIMO HIJO */      :first-child  :last-child  :nth-child(2n | odd | 3n+1 | -n+3)  :nth-of-type()
/* PSEUDOELEMENTOS */   ::before / ::after  →  content obligatorio, padre relative, hijo absolute, attr()
/* FLEX */              display:flex; flex-direction; justify-content (principal); align-items (secundario); flex: 1 1 0; order; gap
/* GRID */              grid-template-columns: repeat(3, 1fr); grid-column: 1 / span 2; grid-template-areas + grid-area
/* RESPONSIVE */        mobile first → @media screen and (width >= 768px) {...} (width >= 1280px) {...}
/* ANIMACIÓN */         @keyframes x { from{} 50%{} to{} }  animation: x 2s linear 1s infinite alternate both;
/* PAUSA */             body:has(#chk:checked) .x { animation-play-state: paused; }
/* TRANSICIÓN */        transition: propiedad 0.3s ease;
/* CENTRAR */           display:grid; place-content:center;   |   position:absolute; inset:0; margin:auto;
```
