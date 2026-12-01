<?php

declare(strict_types=1);

// [3.6] Punto de entrada para añadir/quitar favoritos. Recibe el POST de los botones
// del catálogo, carga la app y delega en FavoritosControlador.
$app = require dirname(__DIR__) . '/config/inicio.php';
(new App\Controlador\FavoritosControlador($app))->cambiar();
