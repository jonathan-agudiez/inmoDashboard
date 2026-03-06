<?php

namespace App\Http\Controllers;

use App\Http\Requests\AdminUsuario\StoreAdminUsuarioRequest;
use App\Http\Requests\AdminUsuario\UpdateAdminUsuarioRequest;
use App\Models\User;
use App\Support\Mappers\UserMapper;
use Illuminate\Http\Request;

class AdminUsuarioController extends Controller
{
    public function index(Request $request)
    {
        $this->authorize('viewAny', User::class);

        $q = trim((string) $request->query('q', ''));
        $limit = (int) $request->query('limit', 10);
        if ($limit < 1) {
            $limit = 10;
        }
        if ($limit > 100) {
            $limit = 100;
        }

        $consulta = User::query()->select('id', 'name', 'username', 'email', 'role', 'avatar_path', 'created_at');

        if ($q !== '') {
            $consulta->where(function ($sub) use ($q) {
                $sub->where('name', 'like', '%' . $q . '%')
                    ->orWhere('username', 'like', '%' . $q . '%')
                    ->orWhere('email', 'like', '%' . $q . '%');
            });
        }

        $paginador = $consulta->orderBy('id', 'desc')->paginate($limit)->appends($request->query());
        $usuarios = collect($paginador->items())->map(fn (User $usuario) => UserMapper::admin($usuario))->values();

        return $this->ok([
            'usuarios' => $usuarios,
            'paginacion' => [
                'total' => $paginador->total(),
                'por_pagina' => $paginador->perPage(),
                'pagina_actual' => $paginador->currentPage(),
                'ultima_pagina' => $paginador->lastPage(),
            ],
        ]);
    }

    public function show(User $usuario)
    {
        $this->authorize('view', $usuario);

        return $this->ok(['usuario' => UserMapper::admin($usuario)]);
    }

    public function store(StoreAdminUsuarioRequest $request)
    {
        $this->authorize('create', User::class);
        $datos = $request->validated();

        $usuario = User::create([
            'name' => trim($datos['name']),
            'username' => isset($datos['username']) && $datos['username'] !== '' ? trim($datos['username']) : null,
            'email' => trim($datos['email']),
            'role' => $datos['role'],
            'password' => $datos['password'],
        ]);

        return $this->created(['usuario' => UserMapper::admin($usuario)]);
    }

    public function update(UpdateAdminUsuarioRequest $request, User $usuario)
    {
        $this->authorize('update', $usuario);
        $datos = $request->validated();

        if ($request->user()->id === $usuario->id && $request->user()->role === User::ROLE_ADMIN && $datos['role'] !== User::ROLE_ADMIN) {
            return $this->fail('No puedes quitarte el rol de administrador a ti mismo.', 422);
        }

        $usuario->name = trim($datos['name']);
        $usuario->username = isset($datos['username']) && $datos['username'] !== '' ? trim($datos['username']) : null;
        $usuario->email = trim($datos['email']);
        $usuario->role = $datos['role'];

        if (!empty($datos['password'])) {
            $usuario->password = $datos['password'];
        }

        $usuario->save();

        return $this->ok(['usuario' => UserMapper::admin($usuario)]);
    }

    public function destroy(Request $request, User $usuario)
    {
        $this->authorize('delete', $usuario);

        if ($request->user()->id === $usuario->id) {
            return $this->fail('No puedes eliminar tu propio usuario desde el panel admin.', 422);
        }

        $usuario->delete();

        return $this->ok([]);
    }
}
