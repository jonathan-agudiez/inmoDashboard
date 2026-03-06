<?php

namespace App\Http\Responses;

use Illuminate\Http\JsonResponse;

/**
 * Respuesta JSON homogénea (estilo profesor).
 *
 * Contrato:
 *  - Éxito: {"error": false, "message": "...", "code": 200, ...data }
 *  - Error: {"error": true,  "message": "...", "code": 4xx/5xx, "errors"?: {...} }
 */
class MiRespuesta
{
    public static function ok(array $data = [], int $status = 200): JsonResponse
    {
        $payload = array_merge([
            'error' => false,
            'message' => 'OK',
            'code' => $status,
        ], $data);

        return response()->json($payload, $status, [], JSON_UNESCAPED_UNICODE);
    }

    public static function created(array $data = []): JsonResponse
    {
        $payload = array_merge([
            'error' => false,
            'message' => 'Creado correctamente',
            'code' => 201,
        ], $data);

        return response()->json($payload, 201, [], JSON_UNESCAPED_UNICODE);
    }

    public static function fail(string $message, int $status = 422, array $errors = []): JsonResponse
    {
        $payload = [
            'error' => true,
            'message' => $message,
            'code' => $status,
        ];
        if (!empty($errors)) {
            $payload['errors'] = $errors;
        }

        return response()->json($payload, $status, [], JSON_UNESCAPED_UNICODE);
    }

    public static function notFound(string $message = 'Recurso no encontrado.'): JsonResponse
    {
        return self::fail($message, 404);
    }

    public static function forbidden(string $message = 'No tienes permisos.'): JsonResponse
    {
        return self::fail($message, 403);
    }
}
