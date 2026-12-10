# UT3: inventario deportivo

## Objetivo del proyecto

La práctica completa una pequeña aplicación PHP para consultar y dar de alta material de un centro deportivo. El catálogo inicial tiene tres materiales y se puede filtrar por un texto que busca en nombre o fabricante y por categoría. El formulario de alta crea un objeto `Material`, permite indicar una fecha opcional y acepta una imagen opcional.

El objetivo didáctico es conectar los contenidos de UT3: peticiones HTTP, formularios GET y POST, lectura y validación de entradas, generación segura de HTML y recepción de archivos. También se practica una organización MVC sencilla y la autocarga de clases con Composer.

Los materiales no se guardan en una base de datos ni en un fichero: cada petición crea un `Inventario` nuevo a partir de `datos/materiales.php`. Por eso un alta aparece en la respuesta que la confirma, pero no en la siguiente petición. Las imágenes válidas sí permanecen en `storage/imagenes`.

## Recorrido de la aplicación

- `public/index.php` carga Composer, crea el inventario inicial y delega la consulta en `CatalogoControlador`.
- `CatalogoControlador` valida los filtros GET y solicita los resultados a `Inventario::filtrar`.
- `vistas/catalogo.php` presenta el formulario y la tabla.
- `public/alta.php` utiliza `AltaControlador` para procesar el alta POST.
- `AltaControlador` coordina validación, construcción del objeto, almacenamiento opcional de la imagen y confirmación.
- `public/imagen.php` y `ImagenControlador` sirven las imágenes que se hayan guardado.
- `src/Soporte` contiene funciones pequeñas reutilizables para validar formularios, tratar archivos y escapar texto HTML.

Composer configura el prefijo PSR-4 `App\` para las clases de `src/`. Las funciones de soporte se cargan mediante `autoload.files`, por lo que las entradas públicas solo necesitan incluir `vendor/autoload.php`.

## Conceptos, comandos y funciones

### Ejecutar y preparar el proyecto

Desde la carpeta `inventario-deportivo`:

```powershell
composer validate
composer dump-autoload
php -S localhost:8000 -t public
```

- `composer validate` comprueba la estructura y los metadatos de `composer.json`.
- `composer dump-autoload` genera o actualiza el cargador de clases de Composer.
- `php -S localhost:8000 -t public` inicia el servidor local y usa `public` como raíz web. Después se puede abrir `http://localhost:8000/index.php`.
- `php -m` lista las extensiones de PHP. La práctica necesita `mbstring` y `fileinfo`; `php --ini` indica qué configuración de PHP se está utilizando.

Ejemplo para comprobar esas dos extensiones en PowerShell:

```powershell
php -m | Select-String 'mbstring|fileinfo'
```

### Petición GET y filtros

El formulario del catálogo envía `q` y `categoria` por GET. GET es adecuado para una consulta que no modifica datos: los valores forman parte de la URL, por ejemplo `index.php?q=balon&categoria=colectivo`.

`validarFiltros($_GET)` comprueba que las entradas sean textos, recorta espacios, limita la búsqueda a 120 caracteres y solo admite las categorías previstas. Ante una categoría manipulada, como `?categoria=otro`, devuelve un error y el controlador no consulta el inventario.

`Inventario::filtrar($q, $categoria)` combina los criterios: el fragmento debe aparecer en el nombre o el fabricante y la categoría debe coincidir. Un filtro vacío no restringe.

Ejemplo de la búsqueda parcial e insensible a mayúsculas usada por el servicio:

```php
mb_stripos('Balón de baloncesto', 'BALÓN', 0, 'UTF-8') !== false;
```

`mb_stripos` permite buscar texto Unicode sin distinguir mayúsculas. El servicio emplea además `array_filter` para seleccionar objetos y `array_values` para devolver índices consecutivos:

```php
$resultados = array_values(array_filter($materiales, $coincide));
```

### Petición POST y validación

El formulario de alta envía los campos por POST. Al incluir un archivo usa también `enctype="multipart/form-data"`. El controlador comprueba el método de la petición y no crea ningún objeto mientras haya errores.

`leerTextos` normaliza la entrada de campos de texto: verifica el tipo, aplica `trim` y evita asumir que todo valor recibido es una cadena. `validarMaterial` utiliza esa función y aplica reglas al nombre, fabricante, unidades, categoría y fecha.

- `mb_strlen($texto, 'UTF-8')` limita longitudes contando caracteres multibyte; por ejemplo, el nombre admite hasta 120.
- `filter_var($valor, FILTER_VALIDATE_INT)` acepta enteros y rechaza texto mezclado. Por ejemplo, `filter_var('12abc', FILTER_VALIDATE_INT)` devuelve `false`.
- `in_array($categoria, $permitidas, true)` comprueba la categoría con comparación estricta, sin conversiones de tipo.
- `DateTimeImmutable::createFromFormat('!Y-m-d', $texto)` convierte la fecha opcional. Se vuelve a comparar con `format('Y-m-d')` para rechazar fechas inexistentes, como `2026-02-30`.
- `postExcesivo()` compara `CONTENT_LENGTH` con la directiva `post_max_size` para detectar un envío que PHP haya descartado por superar el límite global.

Solo después de la validación se construye `Material` con sus cinco valores tipados. El constructor vuelve a proteger las invariantes del modelo: texto no vacío, límites de longitud, unidades entre 1 y 3000 y categoría permitida.

### Salida HTML segura

`e($texto)` llama a `htmlspecialchars` con comillas, sustitución de secuencias inválidas y codificación UTF-8. Se aplica a los textos procedentes del modelo o de la entrada antes de mostrarlos en HTML:

```php
<?= e('<Balón>') ?>
```

El navegador muestra `&lt;Balón&gt;` como texto, en lugar de interpretar las etiquetas. Los valores numéricos se imprimen como enteros y la fecha se muestra con `Y-m-d`. Si no hay fecha, el operador `??` permite mostrar `Sin fecha`.

### Subida opcional de imágenes

`recibirImagen($_FILES)` interpreta los códigos de error de PHP y distingue entre una imagen ausente (permitida) y una recepción incorrecta. `inspeccionarImagen` solo acepta archivos de 1 byte a 2 MiB que existan, se puedan leer y cuyo MIME detectado corresponda a JPEG, PNG o WebP.

`finfo(FILEINFO_MIME_TYPE)->file($ruta)` identifica el tipo real por el contenido del archivo. No se confía en el nombre ni en el MIME declarado por el navegador. La extensión del destino se obtiene de `MIME_IMAGENES`; por eso un PNG real llamado `imagen.txt` se guarda con extensión `.png`, mientras que un fichero de texto renombrado como `.jpg` se rechaza.

`prepararDestino($extension)` verifica que el almacenamiento exista y sea escribible, y crea un nombre aleatorio:

```php
$nombre = bin2hex(random_bytes(16)) . '.' . $extension;
```

`move_uploaded_file($origen, $destino)` mueve al almacenamiento únicamente la subida que ya ha pasado las validaciones. Si falla, se informa del error y no se agrega el material. Cuando no se selecciona archivo, el alta se completa con `imagen` a `null`.

El controlador de imágenes restringe el nombre a un patrón generado, comprueba el archivo y su MIME antes de enviarlo, y añade `X-Content-Type-Options: nosniff`. Los archivos se guardan fuera de `public`, dentro de `storage/imagenes`.

### Renderizado del listado

La vista recorre los objetos `Material` con `foreach` y genera una fila por material. La etiqueta `th` identifica los encabezados de la tabla. El método `fechaAlta()` devuelve un `DateTimeImmutable` o `null`; el operador nullsafe `?->` evita llamar a `format` si no existe fecha:

```php
$material->fechaAlta()?->format('Y-m-d') ?? 'Sin fecha';
```

Si no hay resultados se muestra `No hay materiales que coincidan`. Si los filtros son inválidos, se conserva el mensaje de error y se omite la tabla.

## Comprobaciones manuales

Con el servidor local en marcha, se pueden verificar estos casos:

1. Abrir `index.php`: aparecen los tres materiales iniciales y la fecha de la esterilla.
2. Buscar `activo` y seleccionar `Fitness`: solo aparece Esterilla de yoga.
3. Buscar `activo` con `Raqueta`: aparece el mensaje de catálogo vacío.
4. Abrir `index.php?categoria=otro`: aparece el error de categoría y no se muestran resultados.
5. Dar de alta Cono de entrenamiento, Circuito Azul, 30 unidades, categoría colectivo y sin fecha ni imagen: aparece la confirmación y el total de cuatro materiales para esa respuesta.
6. Repetir el alta con unidades `12abc` o con fecha `2026-02-30`: se muestran errores y no se confirma el alta.
7. Subir un JPEG, PNG o WebP auténtico de hasta 2 MiB: se guarda la imagen y se muestra en la confirmación. Un texto renombrado como `.jpg`, un archivo vacío y uno mayor de 2 MiB se rechazan.
8. Enviar unidades no válidas junto con una imagen válida: el alta no se completa y el archivo no se mueve.

Al pulsar `Volver al catálogo` o `Nueva alta`, se inicia otra petición y vuelve a cargarse el inventario inicial. Esta continuidad limitada es intencionada en el ejercicio; las imágenes, en cambio, permanecen en disco.
