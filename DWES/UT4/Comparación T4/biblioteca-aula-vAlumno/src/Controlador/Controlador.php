<?php

declare(strict_types=1);

namespace App\Controlador;

// [4.7] Necesario para el tipo de retorno de exigirUsuario().
use App\Model\Usuario;

abstract class Controlador
{
    public function __construct(protected array $app) {}

    protected function vista(string $nombre, array $datos = []): void
    {
        extract($datos, EXTR_SKIP);
        // [4.7] Usuario identificado (o null) disponible en TODAS las vistas,
        // por ejemplo para que la cabecera muestre unos enlaces u otros.
        $usuarioActual = $this->app['usuarioActual'];
        #Preparar las clases del body
        // Mensaje flash: solo se consume en GET, que es la página que se pinta
        // después de la redirección (patrón POST -> redirect -> GET).
        $aviso = $_SERVER['REQUEST_METHOD'] === 'GET' ? \App\Soporte\flash() : null;
        $tema = ($_COOKIE['tema'] ?? null) === 'oscuro' ? 'oscuro' : 'claro';
        $densidad = ($_COOKIE['densidad'] ?? null) === 'compacta' ? 'compacta' : 'normal';
        require dirname(__DIR__, 2) . '/vistas/cabecera.php';
        require dirname(__DIR__, 2) . '/vistas/' . $nombre . '.php';
        require dirname(__DIR__, 2) . '/vistas/pie.php';
    }

    // [4.7] Para páginas que requieran estar identificado: devuelve el usuario actual
    // o redirige a login.php si no hay nadie con sesión iniciada.
    // NOTA: copiado tal cual del profesor. Aún no se usa y login.php no existe.
    // Le falta un "exit" tras el header(): si no hay usuario, devolvería null
    // y PHP lanzaría un TypeError (el retorno es Usuario, no ?Usuario).
    protected function exigirUsuario(): Usuario
    {
        $usuario = $this->app['usuarioActual'];
        if ($usuario === null) {
            header('Location: login.php', true, 302);
        }
        return $usuario;
    }
}
