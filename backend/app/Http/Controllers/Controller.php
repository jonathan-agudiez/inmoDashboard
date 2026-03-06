<?php

namespace App\Http\Controllers;

use App\Http\Responses\MiRespuesta;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Foundation\Validation\ValidatesRequests;
use Illuminate\Routing\Controller as BaseController;

abstract class Controller extends BaseController
{
    use AuthorizesRequests;
    use ValidatesRequests;

    protected function ok(array $data = [], int $status = 200)
    {
        return MiRespuesta::ok($data, $status);
    }

    protected function created(array $data = [])
    {
        return MiRespuesta::created($data);
    }

    protected function fail(string $message, int $status = 422, array $errors = [])
    {
        return MiRespuesta::fail($message, $status, $errors);
    }
}
