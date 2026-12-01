<?php

declare(strict_types=1);

namespace App\Repository;

use App\Model\Usuario;

// [4.2] Interfaz del repositorio de usuarios: define QUÉ operaciones hay, no CÓMO se
// guardan. Así AuthService depende de esta interfaz y mañana podríamos cambiar
// el JSON por una base de datos (otra clase que la implemente) sin tocar el servicio.
interface UsuarioRepository
{
    public function buscarPorId(int $id): ?Usuario;
    public function buscarPorCorreo(string $email): ?Usuario;
    public function siguienteId(): int;
    public function guardar(Usuario $usuario): void;
}
