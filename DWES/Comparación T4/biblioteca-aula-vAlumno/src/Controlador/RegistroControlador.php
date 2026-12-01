<?php

declare(strict_types=1);

namespace App\Controlador;

use App\Service\AuthService;
use DomainException;

use function App\Soporte\redirigir;
use function App\Soporte\soloMetodos;

// [4.8] Controlador de registro de cuentas. La misma URL (registro.php) sirve para:
//  - GET:  mostrar el formulario vacío.
//  - POST: procesar el formulario enviado.
final class RegistroControlador extends Controlador
{
    public function mostrar(): void
    {
        $error = null;
        // [4.8] soloMetodos devuelve el método usado, así sabemos si es envío (POST).
        if (soloMetodos(['GET', 'POST']) === 'POST') {
            // [4.8] Se comprueba que cada campo sea texto antes de usarlo
            // (alguien podría enviar un array, p.ej. nombre[]=x).
            $nombre = is_string($_POST['nombre'] ?? null) ? trim($_POST['nombre']) : '';
            $email = is_string($_POST['email'] ?? null) ? trim($_POST['email']) : '';
            $clave = $_POST['clave'] ?? null;
            // [4.8] Validación del formulario: nombre no vacío, email válido
            // y contraseña entre 8 y 64 caracteres.
            if (
                $nombre === ''
                || filter_var($email, FILTER_VALIDATE_EMAIL) === false
                || !is_string($clave) || strlen($clave) < 8 || strlen($clave) > 64
            ) {
                $error = 'Error en nombre, correo o contraseña';
            } else {
                try {
                    // [4.8] El servicio aplica las reglas de negocio y guarda el usuario.
                    $auth = new AuthService($this->app['usuarios']);
                    $auth->registrar($nombre, $email, $clave);
                    // [4.8] Aviso para mostrar en el catálogo tras redirigir.
                    $_SESSION['flash'] = 'Cuenta creada';
                    redirigir('index.php');
                } catch (DomainException $e) {
                    // [4.8] Errores de negocio (correo repetido, usuario no válido...)
                    // se muestran en el mismo formulario.
                    $error = $e->getMessage();
                }
            }
        }
        // [4.8] Si es GET, o si el POST ha fallado, se pinta el formulario (con error si lo hay).
        $this->vista('registro', compact('error'));
    }
}
