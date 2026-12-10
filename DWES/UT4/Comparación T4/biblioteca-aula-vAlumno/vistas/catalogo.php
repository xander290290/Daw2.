<?php

use function App\Soporte\e; ?>
<h2>Catálogo</h2>

<!-- [2.1] Enviar preferencias mediante POST -->
<form method="post" action="preferencias.php">
    <label for="tema">Tema</label>
    <select id="tema" name="tema">
        <option value="claro">Claro</option>
        <option value="oscuro" <?= $tema === 'oscuro' ? 'selected' : '' ?>>Oscuro</option>
    </select>
    <button>Guardar tema</button>
</form>

<!-- [2.1] Enviar espaciado mediante POST -->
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
    <label for="q">Buscar por título</label>
    <input id="q" name="q" value="<?= e($q) ?>">
    <button>Buscar</button>
    <a href="index.php">Ver todos</a>
</form>
<?php if ($libros === []): ?>
    <p>Sin resultados.</p>
<?php else: ?>
    <ul class="libros">
        <?php foreach ($libros as $libro): ?>
            <li><?= e($libro->titulo) ?></li>
            <!-- [3.8] Favoritos: si el id del libro está en la lista de la sesión se muestra
                "Favorito" y el botón para quitarlo; si no, el botón para añadirlo.
                Ambos formularios hacen POST a add-favs.php enviando el id en un
                campo oculto (FavoritosControlador decide si añade o quita). -->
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
    </ul>
<?php endif; ?>
