<?php

declare(strict_types=1);

// [4.9] Punto de entrada de "Crear cuenta". Atiende GET (formulario) y POST (envío)
// y delega en RegistroControlador.
$app = require dirname(__DIR__) . '/config/inicio.php';
(new App\Controlador\RegistroControlador($app))->mostrar();
