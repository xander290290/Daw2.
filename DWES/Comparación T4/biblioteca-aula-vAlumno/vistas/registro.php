<?php

use function \App\Soporte\e; ?>

<h2>Crear cuenta</h2>

<!-- [4.10] Si el controlador detectó un error de validación o de negocio, se muestra aquí
     (escapado con e() para evitar XSS). -->
<?php if ($error !== null): ?>
    <p><?= e($error) ?></p>
<?php endif; ?>

<!-- [4.10] Sin "action": el formulario se envía a la misma URL (registro.php) por POST. -->
<form method="post">
    <label for="nombre">Nombre</label>
    <input id="nombre" name="nombre">
    <label for="email">Correo</label>
    <input id="email" name="email">
    <label for="clave">Contraseña</label>
    <!-- [4.10] type="password" oculta los caracteres al escribir. -->
    <input id="clave" name="clave" type="password">
    <button>Crear cuenta</button>
</form>
