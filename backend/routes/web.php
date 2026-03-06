<?php

use App\Http\Responses\MiRespuesta;
use Illuminate\Support\Facades\Route;

// Web mínimo: este proyecto trabaja principalmente como API.
Route::get('/', function () {
    return MiRespuesta::ok(['app' => 'InmoDashboard backend']);
});
