<?php

declare(strict_types=1);

namespace App\Repository;

use App\Model\Usuario;
use App\Repository\UsuarioRepository;
use DomainException;
use Override;

// [4.3] Implementación del repositorio de usuarios que guarda en var/usuarios.json.
// Reutiliza ArchivoJson (que solo sabe leer/escribir listas JSON) y aquí se
// decide el "esquema" de cada usuario y cómo convertirlo en objeto Usuario.
final class JsonUsuarioRepository implements UsuarioRepository
{
    public function __construct(private ArchivoJson $archivo) {}

    // [4.3] Comprueba que una fila del JSON tiene el formato correcto:
    // campos de texto no vacíos, id entero positivo, rol permitido
    // y email válido guardado en minúsculas y sin espacios.
    private function filaValida(array $f): bool
    {
        foreach (['nombre', 'email', 'passwordHash', 'rol'] as $clave) {
            if (!is_string($f[$clave] ?? null) || $f[$clave] === '') {
                return false;
            }
        }

        return is_int($f['id'] ?? null) && $f['id'] > 0
            && in_array($f['rol'], ['ROLE_USER', 'ROLE_LIBRARIAN', 'ROLE_ADMIN'], true)
            && filter_var($f['email'], FILTER_VALIDATE_EMAIL) !== false
            && $f['email'] === strtolower(trim($f['email']));
    }

    // [4.3] Lee todas las filas y valida que ninguna sea incorrecta ni tenga
    // id o email repetido. Si el archivo está corrupto, se lanza una excepción
    // en lugar de seguir trabajando con datos malos.
    private function leerFilas(): array
    {
        $filas = $this->archivo->leer();

        $ids = [];
        $emails = [];

        foreach ($filas as $fila) {
            if (
                !is_array($fila) || !$this->filaValida($fila)
                || in_array($fila['id'], $ids, true)
                || in_array($fila['email'], $emails, true)
            ) {
                throw new \RuntimeException('Usuario JSON no válido o repetido');
            }
            $ids[] = $fila['id'];
            $emails[] = $fila['email'];
        }
        return $filas;
    }

    // [4.3] "Hidratar" = convertir un array del JSON en un objeto Usuario.
    // Ojo: en el JSON la clave es "email" y en el modelo la propiedad es "correo".
    private function hidratar(array $fila): Usuario
    {
        return new Usuario(
            id: $fila['id'],
            nombre: $fila['nombre'],
            correo: $fila['email'],
            passwordHash: $fila['passwordHash'],
            rol: $fila['rol'],
        );
    }

    // [4.3] #[Override] indica que el método implementa uno de la interfaz;
    // PHP avisa si el nombre no coincide con ninguno.
    #[Override]
    public function buscarPorCorreo(string $email): ?Usuario
    {
        foreach ($this->leerFilas() as $fila) {
            if ($fila['email'] === $email) {
                return $this->hidratar($fila);
            }
        }
        return null;
    }

    #[Override]
    public function buscarPorId(int $id): ?Usuario
    {
        foreach ($this->leerFilas() as $fila) {
            if ($fila['id'] === $id) {
                return $this->hidratar($fila);
            }
        }
        return null;
    }

    // [4.3] Siguiente id libre: el mayor id existente + 1 (o 1 si no hay usuarios).
    #[Override]
    public function siguienteId(): int
    {
        $ids = array_column($this->leerFilas(), 'id');
        return $ids === [] ? 1 : max($ids) + 1;
    }

    // [4.3] Guarda un usuario: si ya existe su id lo sustituye (actualizar),
    // si no, lo añade al final (crear). No permite dos usuarios con el mismo email.
    #[Override]
    public function guardar(Usuario $usuario): void
    {
        // [4.3] Pasamos el objeto a array con las claves del JSON.
        $nueva = [
            'id' => $usuario->id,
            'nombre' => $usuario->nombre,
            'email' => $usuario->correo,
            'passwordHash' => $usuario->passwordHash,
            'rol' => $usuario->rol
        ];

        if (!$this->filaValida($nueva))
            throw new DomainException('Usuario no válido');

        $filas = $this->leerFilas();
        $posicion = null;
        foreach ($filas as $i => $fila) {
            // [4.3] Mismo email con otro id => correo ya usado por otra cuenta.
            if ($fila['email'] === $usuario->correo && $fila['id'] !== $usuario->id) {
                throw new DomainException('Error de registro');
            }
            if ($fila['id'] === $usuario->id)
                $posicion = $i;
        }
        if ($posicion === null) {
            $filas[] = $nueva;
        } else {
            $filas[$posicion] = $nueva;
        }
        $this->archivo->escribir($filas);
    }
}
