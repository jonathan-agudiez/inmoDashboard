<?php

namespace App\Http\Controllers;

use App\Services\DashboardResumenService;
use Illuminate\Support\Facades\Auth;

class DashboardController extends Controller
{
    public function __construct(private DashboardResumenService $service)
    {
    }

    public function resumen()
    {
        $user = Auth::user();

        return $this->ok($this->service->generar($user));
    }
}
