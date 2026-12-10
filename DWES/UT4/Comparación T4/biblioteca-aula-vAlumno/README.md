# Biblioteca de aula · DWES UT4

Aplicación web en PHP puro (sin framework) para la asignatura de Desarrollo Web en Entorno Servidor.
Muestra un catálogo de libros y permite:

- **Buscar** libros por título.
- **Elegir preferencias** de aspecto (tema claro/oscuro y espaciado normal/compacto), guardadas en **cookies**.
- **Marcar libros como favoritos**, guardados en la **sesión**.
- **Crear una cuenta de usuario**, guardada en un archivo **JSON** con la contraseña cifrada.
- Ver **mensajes flash** ("Libro añadido a favoritos", "Cuenta creada") que se muestran una sola vez.

Los datos se guardan en archivos JSON dentro de `var/` en lugar de una base de datos.

## Puesta en marcha

Requiere PHP 8.1 o superior y Composer.

```bash
composer dump-autoload
php -S 127.0.0.1:8000 -t public
```

Abre <http://127.0.0.1:8000/>. La carpeta `var/` debe tener permiso de escritura.

> Hay que volver a ejecutar `composer dump-autoload` cada vez que se añada un archivo a la sección
> `"files"` de `composer.json` (como `src/Soporte/sesion.php`).

## Estructura

```
biblioteca-aula-vAlumno/
├── composer.json            Autoload PSR-4 (App\ → src/) y archivos de funciones
├── config/
│   └── inicio.php           "Arranque": autoload, sesión, repositorios y usuario actual
├── public/                  ÚNICA carpeta accesible desde el navegador (puntos de entrada)
│   ├── index.php            GET  → catálogo
│   ├── preferencias.php     POST → guardar tema / densidad
│   ├── add-favs.php         POST → añadir/quitar favorito
│   ├── registro.php         GET/POST → crear cuenta
│   └── estilo.css
├── src/
│   ├── Controlador/         Reciben la petición, validan y deciden la respuesta
│   │   ├── Controlador.php            Clase base: pinta vistas, lee cookies y flash
│   │   ├── CatalogoControlador.php
│   │   ├── PreferenciasControlador.php
│   │   ├── FavoritosControlador.php
│   │   └── RegistroControlador.php
│   ├── Model/               Objetos de datos inmutables
│   │   ├── Libro.php
│   │   └── Usuario.php
│   ├── Repository/          Acceso a los datos (archivos JSON)
│   │   ├── ArchivoJson.php            Leer/escribir una lista JSON
│   │   ├── Catalogo.php               Libros (var/libros.json)
│   │   ├── UsuarioRepository.php      Interfaz
│   │   └── JsonUsuarioRepository.php  Usuarios (var/usuarios.json)
│   ├── Service/
│   │   └── AuthService.php  Lógica de cuentas: registrar y autenticar
│   └── Soporte/             Funciones de ayuda
│       ├── html.php         e(), soloMetodos(), redirigir()
│       └── sesion.php       iniciarSesion(), flash()
├── vistas/                  Plantillas HTML
│   ├── cabecera.php, pie.php
│   ├── catalogo.php
│   └── registro.php
└── var/                     Datos
    ├── libros.json
    └── usuarios.json
```

## Cómo funciona

La aplicación sigue un esquema **MVC sencillo** con capas separadas:

| Capa | Responsabilidad | Ejemplo |
|---|---|---|
| **Punto de entrada** (`public/*.php`) | Cargar la app y llamar al controlador adecuado. Dos líneas. | `registro.php` |
| **Controlador** | Comprobar el método HTTP, validar la entrada, llamar a servicios/repositorios y elegir respuesta (vista, redirección o error). | `RegistroControlador` |
| **Servicio** | Reglas de negocio que no dependen de HTTP. | `AuthService::registrar()` |
| **Repositorio** | Leer y guardar datos, validando el formato del archivo. | `JsonUsuarioRepository` |
| **Modelo** | Representar un dato (`readonly`). | `Usuario`, `Libro` |
| **Vista** | Generar el HTML, escapando todo lo que viene del usuario con `e()`. | `vistas/registro.php` |

### Ideas clave

- **`config/inicio.php` se ejecuta en todas las peticiones.** Carga el autoload de Composer, arranca la
  sesión, crea los repositorios y busca el usuario identificado (`$_SESSION['usuario_id']`). Devuelve un
  array `$app` con `catalogo`, `usuarios` y `usuarioActual` que reciben todos los controladores.
- **`Controlador::vista()`** pinta `cabecera.php` + la vista pedida + `pie.php`. Antes prepara las
  variables comunes: el tema y la densidad (desde las cookies, solo con valores permitidos), el mensaje
  flash y el usuario actual.
- **Cookies vs. sesión.** Las preferencias visuales van en cookies (duran 30 días, viven en el navegador).
  Los favoritos y los avisos van en la sesión (en el servidor; el navegador solo guarda la cookie
  `biblioteca` con el ID).
- **Patrón PRG (Post/Redirect/Get).** Toda acción que cambia algo (POST) termina con `redirigir()` (código
  303) en lugar de pintar HTML. Así, recargar la página no repite la acción.
- **Mensajes flash.** Antes de redirigir se guarda `$_SESSION['flash']`; en el siguiente GET,
  `flash()` lo lee y lo borra, así que se ve una sola vez.
- **Seguridad básica.**
  - `soloMetodos()` responde **405** si se usa un método no permitido.
  - Se valida todo lo que llega en `$_GET`/`$_POST` (tipo, formato, rango) → **400** si es inválido,
    **404** si el recurso no existe.
  - Las salidas se escapan con `e()` (`htmlspecialchars`) para evitar XSS.
  - Las contraseñas se guardan con `password_hash()` y se comprueban con `password_verify()`.
  - Cookies `HttpOnly` y `SameSite=Lax`; sesión en modo estricto y solo por cookie.

## Recorrido de cada petición

Todas empiezan igual:

```
Navegador → public/<archivo>.php → config/inicio.php
            (autoload + iniciarSesion() + repositorios + usuarioActual)
          → new XControlador($app) → método del controlador
```

### 1. Ver el catálogo — `GET /index.php?q=...`

1. `index.php` carga `inicio.php` y llama a `CatalogoControlador::mostrar()`.
2. `soloMetodos(['GET'])`: cualquier otro método → 405.
3. Lee `q` de la URL, la valida como texto y la recorta.
4. `Catalogo::todos()` lee `var/libros.json` (vía `ArchivoJson`) y crea objetos `Libro`.
5. Si hay búsqueda, filtra con `stripos` (sin distinguir mayúsculas).
6. Lee los favoritos de `$_SESSION['favoritos']`.
7. `vista('catalogo', ...)`: prepara tema, densidad, flash y usuario → pinta cabecera, catálogo y pie.
8. En la vista, cada libro muestra "Favorito / No favorito" y su botón correspondiente.

### 2. Cambiar preferencias — `POST /preferencias.php`

1. `PreferenciasControlador::guardar()` → `soloMetodos(['POST'])`.
2. Si `tema` es `claro`/`oscuro`, guarda la cookie `tema` y redirige (303) a `index.php`.
3. Si `densidad` es `normal`/`compacta`, guarda la cookie `densidad` y redirige.
4. Cualquier otro valor → 400 "Preferencia no válida".
5. El navegador hace `GET /index.php` con la cookie nueva; `vista()` la lee y la cabecera pone
   `<body class="oscuro normal">`, que el CSS usa para cambiar los colores/espaciado.

### 3. Añadir o quitar favorito — `POST /add-favs.php` (campo `id`)

1. `FavoritosControlador::cambiar()` → `soloMetodos(['POST'])`.
2. Valida que `id` sea un entero ≥ 1 → si no, **400**.
3. `Catalogo::buscarPorId($id)` → si el libro no existe, **404**.
4. Si el id no estaba en `$_SESSION['favoritos']`, lo añade y guarda el flash
   "Libro añadido a favoritos"; si estaba, lo quita.
5. Redirige (303) a `index.php`, que muestra el aviso y el nuevo estado del libro.

### 4. Crear cuenta — `GET` y `POST /registro.php`

**GET:** `RegistroControlador::mostrar()` acepta GET/POST; con GET pinta `vistas/registro.php` vacío.

**POST:**
1. Lee `nombre`, `email` y `clave` comprobando que sean texto.
2. Valida: nombre no vacío, email válido (`FILTER_VALIDATE_EMAIL`), contraseña de 8 a 64 caracteres.
   Si falla → vuelve a pintar el formulario con "Error en nombre, correo o contraseña".
3. Crea `AuthService` con el repositorio de usuarios y llama a `registrar()`:
   - Si el correo ya existe → `DomainException("Ese correo ya existe")`.
   - Pide `siguienteId()`, cifra la clave con `password_hash` y crea un `Usuario` con rol `ROLE_USER`.
   - `JsonUsuarioRepository::guardar()` valida la fila, comprueba que no se repita el email y escribe
     `var/usuarios.json` (con `LOCK_EX`).
4. Si todo va bien: flash "Cuenta creada" y redirección (303) a `index.php`.
5. Si se lanzó una `DomainException`, su mensaje se muestra en el formulario.

```
POST registro.php
  └─ RegistroControlador::mostrar()
       ├─ validación del formulario ──✗──> vista('registro', error)
       └─ AuthService::registrar()
            ├─ UsuarioRepository::buscarPorCorreo() ──existe──> DomainException ─> vista('registro', error)
            ├─ UsuarioRepository::siguienteId()
            ├─ password_hash()
            └─ UsuarioRepository::guardar() ─> ArchivoJson::escribir() ─> var/usuarios.json
       └─ $_SESSION['flash'] = 'Cuenta creada' ─> redirigir('index.php') ─> GET index.php
```

## Pasos seguidos para programar cada funcionalidad

### Punto de partida: proyecto base `biblioteca-aula` (proporcionado por el profesor)

La base ya trae funcionando el catálogo y la parte de preferencias que no depende de la vista.
**Estos archivos no se crean, solo se usan o se modifican:**

| Archivo de la base | Qué trae ya |
|---|---|
| `composer.json` | Autoload PSR-4 (`App\` → `src/`) y `src/Soporte/html.php` en `"files"` |
| `config/inicio.php` | Autoload + `Catalogo`; devuelve `compact('catalogo')` |
| `src/Soporte/html.php` | `e()`, `soloMetodos()`, `redirigir()` |
| `src/Model/Libro.php`, `src/Repository/ArchivoJson.php`, `src/Repository/Catalogo.php`, `var/libros.json` | Modelo y repositorio de libros |
| `src/Controlador/Controlador.php` | `vista()`: lee las cookies `tema`/`densidad` y llama a `flash()` en GET (la función aún **no existe**) |
| `src/Controlador/CatalogoControlador.php` | `mostrar()` con la búsqueda por título |
| `src/Controlador/PreferenciasControlador.php` | `guardar()` + `guardarCookie()` completos |
| `public/index.php`, `public/preferencias.php`, `public/estilo.css` | Puntos de entrada y estilos básicos |
| `vistas/cabecera.php`, `vistas/pie.php`, `vistas/catalogo.php` | Plantillas; el catálogo trae el buscador y la lista de libros |

En cada funcionalidad se sigue el mismo orden, **de dentro hacia fuera**: primero lo que guarda o lee los
datos (modelo, repositorio, sesión), después el controlador que valida y decide, luego el punto de entrada
en `public/` y por último la vista. En los bloques de código, `// ... (base)` indica código que ya estaba y
no se toca.

---

### 1. Ver el catálogo

No hay que escribir nada: la base lo trae terminado (`CatalogoControlador::mostrar()`, `Catalogo`,
`public/index.php` y `vistas/catalogo.php`). Solo se modificará después para mostrar los favoritos.

---

### 2. Cambiar preferencias

El controlador (`PreferenciasControlador`), el punto de entrada (`public/preferencias.php`) y la lectura
de cookies en `vista()` ya están en la base. Falta que el usuario pueda **elegir** la preferencia
(formularios) y que la preferencia guardada **se aplique** a la página (HTML y CSS).

**Paso 2.1 — `vistas/catalogo.php` (modificar):** añadir, debajo de `<h2>Catálogo</h2>` y antes del
formulario de búsqueda, un formulario POST a `preferencias.php` para cada preferencia. El `name` del
`<select>` (`tema` / `densidad`) es lo que lee `PreferenciasControlador::guardar()` en `$_POST`, y los
`value` son los únicos valores que acepta. Se marca con `selected` la opción guardada en la cookie
(`$tema` y `$densidad` ya los prepara `Controlador::vista()`).

```php
<h2>Catálogo</h2>

<!--Enviar preferencias mediante POST-->
<form method="post" action="preferencias.php">
    <label for="tema">Tema</label>
    <select id="tema" name="tema">
        <option value="claro">Claro</option>
        <option value="oscuro" <?= $tema === 'oscuro' ? 'selected' : '' ?>>Oscuro</option>
    </select>
    <button>Guardar tema</button>
</form>

<!--Enviar espaciado mediante POST-->
<form method="post" action="preferencias.php">
    <label for="densidad">Espaciado del catálogo</label>
    <select id="densidad" name="densidad">
        <option value="normal">Normal</option>
        <option value="compacta"
            <?= $densidad === 'compacta' ? 'selected' : '' ?>>Compacto</option>
    </select>
    <button>Guardar espaciado</button>
</form>

<form method="get" action="index.php">
    <!-- ... (base: buscador) -->
```

**Paso 2.2 — `vistas/cabecera.php` (modificar):** poner `$tema` y `$densidad` como clases del `<body>`.
Las variables ya existen porque `Controlador::vista()` las calcula antes de incluir la cabecera, y solo
pueden valer `claro/oscuro` y `normal/compacta`.

```php
<!-- antes: <body> -->
<body class="<?= $tema ?> <?= $densidad ?>">
```

**Paso 2.3 — `public/estilo.css` (modificar):** añadir al final las reglas que reaccionan a esas clases.

```css
/* Tema oscuro: se activa cuando el body tiene la clase "oscuro" (cookie "tema"). */
body.oscuro { color: #f3f8fa; background: #1d2b35; }
body.oscuro a { color: #a7eef2; }

/* Espaciado compacto: menos relleno en cada libro (cookie "densidad"). */
body.compacta .libros li { padding-block: .2rem; }
```

---

### 3. Añadir o quitar favorito

**Paso 3.1 — `src/Soporte/sesion.php` (nuevo):** funciones de sesión. `flash()` es la que
`Controlador::vista()` ya llamaba en la base.

```php
<?php

declare(strict_types=1);

namespace App\Soporte;

// Arranca la sesión de forma segura. Se llama una vez en config/inicio.php.
function iniciarSesion(): void
{
    session_name('biblioteca');                 // Cookie propia en lugar de PHPSESSID
    ini_set('session.use_strict_mode', '1');    // Rechaza IDs no generados por PHP
    ini_set('session.use_only_cookies', '1');   // El ID nunca viaja en la URL
    session_start([
        'cookie_path' => '/',
        'cookie_httponly' => true,              // JavaScript no puede leerla
        'cookie_samesite' => 'Lax',             // No se envía en POST desde otros sitios
        'cookie_secure' => false                // En clase usamos http://
    ]);
}

// Mensaje flash: se lee y se borra a la vez, así solo se ve una vez.
function flash(): ?string
{
    $aviso = $_SESSION['flash'] ?? null;
    unset($_SESSION['flash']);
    return $aviso;
}
```

**Paso 3.2 — `composer.json` (modificar):** registrar el archivo en `"files"` (son funciones sueltas,
PSR-4 no las encuentra) y ejecutar `composer dump-autoload`.

```json
"files": [
    "src/Soporte/html.php",
    "src/Soporte/sesion.php"
]
```

```bash
composer dump-autoload
```

**Paso 3.3 — `config/inicio.php` (modificar):** arrancar la sesión. Este archivo se ejecuta al principio
de todas las peticiones, antes de cualquier salida.

```php
require dirname(__DIR__) . '/vendor/autoload.php';

// Nuevo: $_SESSION queda lista para favoritos y mensajes flash.
\App\Soporte\iniciarSesion();

$catalogo = new Catalogo(new ArchivoJson(dirname(__DIR__) . '/var/libros.json'));
// ... (base)
```

**Paso 3.4 — `vistas/cabecera.php` (modificar):** pintar el aviso flash debajo del `<header>`.
`$aviso` ya lo prepara `Controlador::vista()`.

```php
    </header>
    <?php if ($aviso !== null): ?>
        <p class="aviso"><?= \App\Soporte\e($aviso) ?></p>
    <?php endif; ?>
    <main>
```

**Paso 3.5 — `src/Controlador/FavoritosControlador.php` (nuevo):** valida el id, comprueba que el libro
existe, añade o quita de la sesión y redirige (patrón PRG).

```php
<?php

declare(strict_types=1);

namespace App\Controlador;

use function App\Soporte\redirigir;
use function App\Soporte\soloMetodos;

final class FavoritosControlador extends Controlador
{
    public function cambiar(): void
    {
        soloMetodos(['POST']);                       // Cambia estado → solo POST

        $entrada = $_POST['id'] ?? null;
        $id = is_string($entrada)
            ? filter_var($entrada, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]])
            : false;
        if ($id === false) {                         // Id mal formado → 400
            http_response_code(400);
            exit;
        }
        if ($this->app['catalogo']->buscarPorId($id) === null) {   // No existe → 404
            http_response_code(404);
            exit;
        }

        $favoritos = $_SESSION['favoritos'] ?? [];
        if (!in_array($id, $favoritos, true)) {
            $favoritos[] = $id;
            $_SESSION['flash'] = 'Libro añadido a favoritos';
        } else {
            $key = array_search($id, $favoritos, true);
            unset($favoritos[$key]);
        }

        $_SESSION['favoritos'] = $favoritos;
        redirigir('index.php');                      // 303 → GET index.php
    }
}
```

**Paso 3.6 — `public/add-favs.php` (nuevo):** punto de entrada al que envían los botones.

```php
<?php

declare(strict_types=1);

$app = require dirname(__DIR__) . '/config/inicio.php';
(new App\Controlador\FavoritosControlador($app))->cambiar();
```

**Paso 3.7 — `src/Controlador/CatalogoControlador.php` (modificar):** pasar los favoritos a la vista.

```php
        // ... (base: soloMetodos, búsqueda y filtro)
        $favoritos = $_SESSION['favoritos'] ?? [];
        $this->vista('catalogo', compact('libros', 'q', 'favoritos'));
```

**Paso 3.8 — `vistas/catalogo.php` (modificar):** dentro del `foreach`, después del `<li>` de cada libro,
mostrar su estado y el botón correspondiente.

```php
        <?php foreach ($libros as $libro): ?>
            <li><?= e($libro->titulo) ?></li>
            <?php if (in_array($libro->id, $favoritos, true)): ?>
                <p>Favorito</p>
                <form method="post" action="add-favs.php">
                    <input type="hidden" name='id' value="<?= $libro->id ?>">
                    <button>Quitar favoritos</button>
                </form>
            <?php else: ?>
                <p>No favorito</p>
                <form method="post" action="add-favs.php">
                    <input type="hidden" name='id' value="<?= $libro->id ?>">
                    <button>Añadir a favoritos</button>
                </form>
            <?php endif; ?>
        <?php endforeach; ?>
```

---

### 4. Crear cuenta

**Paso 4.1 — `src/Model/Usuario.php` (nuevo):** modelo inmutable. Nunca se guarda la contraseña en
claro, solo su hash.

```php
<?php

declare(strict_types=1);

namespace App\Model;

final class Usuario
{
    public function __construct(
        public readonly int $id,
        public readonly string $nombre,
        public readonly string $correo,
        public readonly string $passwordHash,
        public readonly string $rol,          // ROLE_USER, ROLE_LIBRARIAN o ROLE_ADMIN
    ) {}
}
```

**Paso 4.2 — `src/Repository/UsuarioRepository.php` (nuevo):** interfaz, para que el servicio no
dependa del JSON.

```php
<?php

declare(strict_types=1);

namespace App\Repository;

use App\Model\Usuario;

interface UsuarioRepository
{
    public function buscarPorId(int $id): ?Usuario;
    public function buscarPorCorreo(string $email): ?Usuario;
    public function siguienteId(): int;
    public function guardar(Usuario $usuario): void;
}
```

**Paso 4.3 — `src/Repository/JsonUsuarioRepository.php` (nuevo):** implementa la interfaz reutilizando
`ArchivoJson` de la base, igual que hace `Catalogo` con los libros.

```php
<?php

declare(strict_types=1);

namespace App\Repository;

use App\Model\Usuario;
use DomainException;
use Override;

final class JsonUsuarioRepository implements UsuarioRepository
{
    public function __construct(private ArchivoJson $archivo) {}

    // Campos de texto no vacíos, id > 0, rol permitido y email válido en minúsculas.
    private function filaValida(array $f): bool
    {
        foreach (['nombre', 'email', 'passwordHash', 'rol'] as $clave) {
            if (!is_string($f[$clave] ?? null) || $f[$clave] === '') {
                return false;
            }
        }
        return is_int($f['id'] ?? null) && $f['id'] > 0
            && in_array($f['rol'], ['ROLE_USER', 'ROLE_LIBRARIAN', 'ROLE_ADMIN'], true)
            && filter_var($f['email'], FILTER_VALIDATE_EMAIL) !== false
            && $f['email'] === strtolower(trim($f['email']));
    }

    // Lee y valida todas las filas; sin ids ni emails repetidos.
    private function leerFilas(): array
    {
        $filas = $this->archivo->leer();
        $ids = [];
        $emails = [];
        foreach ($filas as $fila) {
            if (
                !is_array($fila) || !$this->filaValida($fila)
                || in_array($fila['id'], $ids, true)
                || in_array($fila['email'], $emails, true)
            ) {
                throw new \RuntimeException('Usuario JSON no válido o repetido');
            }
            $ids[] = $fila['id'];
            $emails[] = $fila['email'];
        }
        return $filas;
    }

    // Array del JSON → objeto Usuario (clave "email" → propiedad "correo").
    private function hidratar(array $fila): Usuario
    {
        return new Usuario(
            id: $fila['id'],
            nombre: $fila['nombre'],
            correo: $fila['email'],
            passwordHash: $fila['passwordHash'],
            rol: $fila['rol'],
        );
    }

    #[Override]
    public function buscarPorCorreo(string $email): ?Usuario
    {
        foreach ($this->leerFilas() as $fila) {
            if ($fila['email'] === $email) {
                return $this->hidratar($fila);
            }
        }
        return null;
    }

    #[Override]
    public function buscarPorId(int $id): ?Usuario
    {
        foreach ($this->leerFilas() as $fila) {
            if ($fila['id'] === $id) {
                return $this->hidratar($fila);
            }
        }
        return null;
    }

    #[Override]
    public function siguienteId(): int
    {
        $ids = array_column($this->leerFilas(), 'id');
        return $ids === [] ? 1 : max($ids) + 1;
    }

    // Actualiza si el id ya existe, añade si no. No permite emails repetidos.
    #[Override]
    public function guardar(Usuario $usuario): void
    {
        $nueva = [
            'id' => $usuario->id,
            'nombre' => $usuario->nombre,
            'email' => $usuario->correo,
            'passwordHash' => $usuario->passwordHash,
            'rol' => $usuario->rol
        ];
        if (!$this->filaValida($nueva))
            throw new DomainException('Usuario no válido');

        $filas = $this->leerFilas();
        $posicion = null;
        foreach ($filas as $i => $fila) {
            if ($fila['email'] === $usuario->correo && $fila['id'] !== $usuario->id) {
                throw new DomainException('Error de registro');
            }
            if ($fila['id'] === $usuario->id)
                $posicion = $i;
        }
        if ($posicion === null) {
            $filas[] = $nueva;
        } else {
            $filas[$posicion] = $nueva;
        }
        $this->archivo->escribir($filas);
    }
}
```

**Paso 4.4 — `var/usuarios.json` (nuevo):** el archivo de datos empieza como una lista vacía.

```json
[]
```

**Paso 4.5 — `src/Service/AuthService.php` (nuevo):** reglas de negocio de las cuentas. Recibe la
interfaz, no la clase JSON.

```php
<?php

declare(strict_types=1);

namespace App\Service;

use App\Repository\UsuarioRepository;
use App\Model\Usuario;

final class AuthService
{
    public function __construct(private UsuarioRepository $usuarios) {}

    public function registrar(string $nombre, string $email, string $clave): Usuario
    {
        if ($this->usuarios->buscarPorCorreo($email) !== null)
            throw new \DomainException('Ese correo ya existe');
        $usuario = new Usuario(
            $this->usuarios->siguienteId(),
            $nombre,
            $email,
            password_hash($clave, PASSWORD_DEFAULT),
            'ROLE_USER'
        );
        $this->usuarios->guardar($usuario);
        return $usuario;
    }

    // Preparado para el futuro login.php (todavía no se usa).
    public function autenticar(string $email, string $clave): ?Usuario
    {
        $usuario = $this->usuarios->buscarPorCorreo($email);
        if ($usuario === null || !password_verify($clave, $usuario->passwordHash)) {
            return null;
        }
        return $usuario;
    }
}
```

**Paso 4.6 — `config/inicio.php` (modificar):** crear el repositorio de usuarios, buscar el usuario
identificado y añadir ambos a `$app`.

```php
use App\Repository\{ArchivoJson, Catalogo, JsonUsuarioRepository};

// ... (base + iniciarSesion() del paso 3.3)

$usuarios = new JsonUsuarioRepository(new ArchivoJson(dirname(__DIR__) . '/var/usuarios.json'));

$usuarioId = $_SESSION['usuario_id'] ?? null;
$usuarioActual = is_int($usuarioId) ? $usuarios->buscarPorId($usuarioId) : null;

// antes: return compact('catalogo');
return compact('catalogo', 'usuarios', 'usuarioActual');
```

**Paso 4.7 — `src/Controlador/Controlador.php` (modificar):** `$usuarioActual` disponible en todas las
vistas y método `exigirUsuario()` para páginas que requieran sesión.

```php
use App\Model\Usuario;

abstract class Controlador
{
    // ... (base: constructor)

    protected function vista(string $nombre, array $datos = []): void
    {
        extract($datos, EXTR_SKIP);
        $usuarioActual = $this->app['usuarioActual'];   // Nuevo
        // ... (base: $aviso, $tema, $densidad y los require)
    }

    protected function exigirUsuario(): Usuario
    {
        $usuario = $this->app['usuarioActual'];
        if ($usuario === null) {
            header('Location: login.php', true, 302);
        }
        return $usuario;
    }
}
```

**Paso 4.8 — `src/Controlador/RegistroControlador.php` (nuevo):** con GET pinta el formulario; con POST
valida, llama al servicio y redirige o muestra el error.

```php
<?php

declare(strict_types=1);

namespace App\Controlador;

use App\Service\AuthService;
use DomainException;

use function App\Soporte\redirigir;
use function App\Soporte\soloMetodos;

final class RegistroControlador extends Controlador
{
    public function mostrar(): void
    {
        $error = null;
        if (soloMetodos(['GET', 'POST']) === 'POST') {
            $nombre = is_string($_POST['nombre'] ?? null) ? trim($_POST['nombre']) : '';
            $email = is_string($_POST['email'] ?? null) ? trim($_POST['email']) : '';
            $clave = $_POST['clave'] ?? null;
            if (
                $nombre === ''
                || filter_var($email, FILTER_VALIDATE_EMAIL) === false
                || !is_string($clave) || strlen($clave) < 8 || strlen($clave) > 64
            ) {
                $error = 'Error en nombre, correo o contraseña';
            } else {
                try {
                    $auth = new AuthService($this->app['usuarios']);
                    $auth->registrar($nombre, $email, $clave);
                    $_SESSION['flash'] = 'Cuenta creada';
                    redirigir('index.php');
                } catch (DomainException $e) {
                    $error = $e->getMessage();
                }
            }
        }
        $this->vista('registro', compact('error'));
    }
}
```

**Paso 4.9 — `public/registro.php` (nuevo):** punto de entrada.

```php
<?php

declare(strict_types=1);

$app = require dirname(__DIR__) . '/config/inicio.php';
(new App\Controlador\RegistroControlador($app))->mostrar();
```

**Paso 4.10 — `vistas/registro.php` (nuevo):** formulario POST sin `action` (vuelve a `registro.php`)
y el error escapado.

```php
<?php

use function \App\Soporte\e; ?>

<h2>Crear cuenta</h2>

<?php if ($error !== null): ?>
    <p><?= e($error) ?></p>
<?php endif; ?>

<form method="post">
    <label for="nombre">Nombre</label>
    <input id="nombre" name="nombre">
    <label for="email">Correo</label>
    <input id="email" name="email">
    <label for="clave">Contraseña</label>
    <input id="clave" name="clave" type="password">
    <button>Crear cuenta</button>
</form>
```

**Paso 4.11 — `vistas/cabecera.php` (modificar):** enlace para llegar al registro desde cualquier página.

```php
        <nav><a href="index.php">Catálogo</a></nav>
        <nav><a href="registro.php">Crear cuenta</a></nav>
```

## Pendiente / próximos pasos

- **Login y logout.** `AuthService::autenticar()` y `Controlador::exigirUsuario()` ya existen, pero aún
  no hay `login.php`. Al iniciar sesión habría que guardar `$_SESSION['usuario_id']` (y llamar a
  `session_regenerate_id(true)`), y entonces `inicio.php` ya cargaría `usuarioActual`.
- `exigirUsuario()` necesita un `exit` tras la redirección: tal como está, si no hay usuario devuelve
  `null` y PHP lanza un `TypeError`.
- En `vistas/catalogo.php`, el texto "Favorito" y su formulario quedan fuera del `<li>` (directamente
  dentro del `<ul>`), lo que no es HTML válido; deberían ir dentro del `<li>` del libro.
- Los favoritos se pierden al cerrar la sesión; si se quieren por usuario habría que guardarlos en el JSON.
