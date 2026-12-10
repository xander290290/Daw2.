<!doctype html>
<html lang="es">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Biblioteca de aula</title>
    <link rel="stylesheet" href="estilo.css">
</head>

<!-- [2.2] Las preferencias (cookies) se aplican como clases del body: "claro/oscuro"
y "normal/compacta". El CSS usa body.oscuro y body.compacta para cambiar el aspecto.
No hace falta escapar porque Controlador::vista solo permite valores fijos. -->
<body class="<?= $tema ?> <?= $densidad ?>">
    <header>
        <h1>Biblioteca de aula</h1>
        <nav><a href="index.php">Catálogo</a></nav>
        <!-- [4.11] Nuevo enlace a la página de registro de usuarios -->
        <nav><a href="registro.php">Crear cuenta</a></nav>
    </header>
    <!-- [3.4] Mensaje flash: se muestra una sola vez tras una redirección
(p. ej. "Cuenta creada" o "Libro añadido a favoritos"). Se escapa con e(). -->
    <?php if ($aviso !== null): ?>
        <p class="aviso"><?= \App\Soporte\e($aviso) ?></p>
    <?php endif; ?>
    <main>
