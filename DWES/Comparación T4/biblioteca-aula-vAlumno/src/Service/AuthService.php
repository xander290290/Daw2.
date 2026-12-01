<?php

declare(strict_types=1);

namespace App\Service;

use App\Repository\UsuarioRepository;
use App\Model\Usuario;

// [4.5] Servicio de autenticación: contiene la LÓGICA de negocio de las cuentas
// (registrar y comprobar credenciales). El controlador valida el formulario,
// el servicio aplica las reglas y el repositorio guarda los datos.
// Recibe la interfaz UsuarioRepository, no la clase JSON concreta.
final class AuthService
{
    public function __construct(private UsuarioRepository $usuarios) {}

    // [4.5] Crea una cuenta nueva con rol ROLE_USER.
    public function registrar(string $nombre, string $email, string $clave): Usuario
    {
        // [4.5] Regla de negocio: no puede haber dos cuentas con el mismo correo.
        if ($this->usuarios->buscarPorCorreo($email) !== null)
            throw new \DomainException('Ese correo ya existe');
        $usuario = new Usuario(
            $this->usuarios->siguienteId(),
            $nombre,
            $email,
            // [4.5] La contraseña se guarda cifrada con password_hash (bcrypt por defecto).
            password_hash($clave, PASSWORD_DEFAULT),
            'ROLE_USER'
        );
        $this->usuarios->guardar($usuario);
        return $usuario;
    }

    // [4.5] Comprueba email + contraseña. Devuelve el usuario si son correctos o null si no.
    // password_verify compara la clave en claro con el hash guardado.
    // (Preparado para el futuro login.php; todavía no se usa.)
    public function autenticar(string $email, string $clave): ?Usuario
    {
        $usuario = $this->usuarios->buscarPorCorreo($email);
        if ($usuario === null || !password_verify($clave, $usuario->passwordHash)) {
            return null;
        }
        return $usuario;
    }
}
