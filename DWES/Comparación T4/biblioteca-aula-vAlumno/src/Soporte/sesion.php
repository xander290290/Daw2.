<?php

declare(strict_types=1);

namespace App\Soporte;

// [3.1] Funciones de ayuda para la sesión. Son funciones sueltas (no clases), así que
// el autoload PSR-4 no las encuentra: por eso se añaden en "files" de composer.json
// y hay que ejecutar "composer dump-autoload" para que se carguen siempre.

// [3.1] Arranca la sesión PHP de forma segura. Se llama una sola vez en config/inicio.php,
// antes de enviar ninguna salida, para que $_SESSION esté disponible en toda la app.
function iniciarSesion(): void
{
    // [3.1] Nombre propio de la cookie de sesión (en lugar del genérico PHPSESSID).
    session_name('biblioteca');
    // [3.1] Modo estricto: PHP rechaza IDs de sesión que no haya generado él
    // (protege contra la fijación de sesión).
    ini_set('session.use_strict_mode', '1');
    // [3.1] El ID de sesión solo viaja en cookie, nunca en la URL.
    ini_set('session.use_only_cookies', '1');
    session_start([
        'cookie_path' => '/',          // La cookie vale para todo el sitio.
        'cookie_httponly' => true,     // JavaScript no puede leerla (mitiga XSS).
        'cookie_samesite' => 'Lax',    // No se envía en POST desde otros sitios (mitiga CSRF).
        'cookie_secure' => false       // false porque en clase usamos http://, no https.
    ]);
}

// [3.1] Mensaje "flash": un aviso que se guarda en la sesión antes de redirigir y se
// muestra UNA sola vez en la siguiente página. Se lee y se borra a la vez.
function flash(): ?string
{
    $aviso = $_SESSION['flash'] ?? null;
    unset($_SESSION['flash']);
    return $aviso;
}
