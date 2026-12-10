<?php

declare(strict_types=1);

// [4.6] Se añade JsonUsuarioRepository para poder trabajar con los usuarios registrados.
use App\Repository\{ArchivoJson, Catalogo, JsonUsuarioRepository};

require dirname(__DIR__) . '/vendor/autoload.php';

// [3.3] Arrancamos la sesión aquí porque inicio.php se ejecuta al principio de TODAS
// las peticiones (cada archivo de public/ lo incluye). Así $_SESSION ya está
// lista para favoritos, mensajes flash y usuario identificado.
\App\Soporte\iniciarSesion();

$catalogo = new Catalogo(new ArchivoJson(dirname(__DIR__) . '/var/libros.json'));

// [4.6] Repositorio de usuarios: usa el mismo ArchivoJson que el catálogo,
// pero apuntando a var/usuarios.json.
$usuarios = new JsonUsuarioRepository(new ArchivoJson(dirname(__DIR__) . '/var/usuarios.json'));

// [4.6] Si en la sesión hay un id de usuario (alguien ha iniciado sesión), lo buscamos
// en el repositorio. Si no hay id válido, no hay usuario identificado (null).
$usuarioId = $_SESSION['usuario_id'] ?? null;
$usuarioActual = is_int($usuarioId) ? $usuarios->buscarPorId($usuarioId) : null;

// [4.6] El array $app que reciben los controladores ahora incluye también
// el repositorio de usuarios y el usuario actual.
return compact('catalogo', 'usuarios', 'usuarioActual');
