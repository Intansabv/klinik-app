<?php

use Illuminate\Support\Facades\Route;

// Semua request web diarahkan ke blade entry point, React Router yang handle sisanya
Route::get('/{any}', function () {
    return view('welcome');
})->where('any', '.*');