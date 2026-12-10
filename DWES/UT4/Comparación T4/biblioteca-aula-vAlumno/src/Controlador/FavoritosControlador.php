<?php

declare(strict_types=1);

namespace App\Controlador;

use function App\Soporte\redirigir;
use function App\Soporte\soloMetodos;

// [3.5] Controlador que añade o quita un libro de favoritos (funciona como interruptor).
// Los favoritos se guardan en la SESIÓN, no en un archivo: duran mientras dure
// la sesión del navegador y son propios de cada visitante.
final class FavoritosControlador extends Controlador
{
    public function cambiar(): void
    {
        // [3.5] Solo POST: modifica estado, así que no debe poder hacerse con un enlace GET.
        soloMetodos(['POST']);

        $entrada = $_POST['id'] ?? null;
        // [3.5] Validar la entrada
        // El id debe llegar como texto y ser un entero >= 1; si no, false.
        $id = is_string($entrada) ?
            filter_var($entrada, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]])
            : false;
        if ($id === false) {
            // [3.5] 400 Bad Request: la petición está mal formada.
            http_response_code(400);
            exit;
        }

        // [3.5] El id es un número válido pero hay que comprobar que el libro exista.
        if ($this->app['catalogo']->buscarPorId($id) === null) {
            // [3.5] 404 Not Found: no existe ese libro.
            http_response_code(404);
            exit;
        }

        $favoritos = $_SESSION['favoritos'] ?? [];
        if (!in_array($id, $favoritos, true)) {
            // [3.5] No estaba: se añade y se deja un mensaje flash para la siguiente página.
            $favoritos[] = $id;
            $_SESSION['flash'] = 'Libro añadido a favoritos';
        } else {
            // [3.5] Ya estaba: se busca su posición en el array y se elimina.
            $key = array_search($id, $favoritos, true);
            unset($favoritos[$key]);
        }

        $_SESSION['favoritos'] = $favoritos;
        // [3.5] Patrón PRG (Post/Redirect/Get): tras el POST redirigimos con 303 al
        // catálogo, así al recargar la página no se reenvía el formulario.
        redirigir('index.php');
    }
}
