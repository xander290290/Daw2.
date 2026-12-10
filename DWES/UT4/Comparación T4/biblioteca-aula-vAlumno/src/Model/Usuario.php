<?php

declare(strict_types=1);

namespace App\Model;

// [4.1] Modelo (entidad) Usuario: igual que Libro, es un objeto inmutable que solo
// guarda datos. "readonly" impide modificar las propiedades tras crearlo.
final class Usuario
{
    public function __construct(
        public readonly int $id,
        public readonly string $nombre,
        public readonly string $correo,
        // [4.1] Nunca se guarda la contraseña en claro, solo su hash (password_hash).
        public readonly string $passwordHash,
        // [4.1] Rol del usuario: ROLE_USER, ROLE_LIBRARIAN o ROLE_ADMIN.
        public readonly string $rol,
    ) {}
}
