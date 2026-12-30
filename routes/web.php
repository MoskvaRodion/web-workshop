<?php

use App\Http\Controllers\GalleryWorkController;
use App\Http\Controllers\TeacherWorkController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

Route::view('/', 'hub')->name('hub');
Route::view('/editor', 'editor')->name('editor');
Route::get('/gallery', [GalleryWorkController::class, 'index'])->name('gallery');
Route::get('/gallery/presentation/{work?}', [GalleryWorkController::class, 'redirectPresentation'])
    ->whereNumber('work')->name('gallery.presentation');
Route::get('/gallery/works/{work}', [GalleryWorkController::class, 'show'])->name('gallery.works.show');
Route::match(['post', 'delete'], '/gallery/works/{work}/like', [GalleryWorkController::class, 'like'])
    ->name('gallery.works.like');
Route::middleware('auth')->prefix('teacher/works')->group(function (): void {
    Route::get('/', [TeacherWorkController::class, 'index'])->name('works');
    Route::get('/{work}', [TeacherWorkController::class, 'show'])->name('teacher.works.show');
    Route::patch('/{work}/status', [TeacherWorkController::class, 'updateStatus'])->name('teacher.works.status');
    Route::patch('/{work}/visibility', [TeacherWorkController::class, 'updateVisibility'])->name('teacher.works.visibility');
    Route::delete('/{work}', [TeacherWorkController::class, 'destroy'])->name('teacher.works.destroy');
});

Route::view('/teacher/login', 'teacher.login')->name('login');
Route::post('/teacher/login', function (Request $request) {
    $validate = $request->validate([
        'email' => ['required', 'email'],
        'password' => ['required', 'string'],
    ], [
        'email.required' => 'Введите электронную почту.',
        'email.email' => 'Укажите корректный адрес электронной почты.',
        'password.required' => 'Введите пароль.',
        'password.string' => 'Введите пароль.',
    ]);
    if (Auth::attempt($validate)) {
        $request->session()->regenerate();

        return redirect()->route('works');
    }

    return back()
        ->withErrors(['email' => 'Неверная почта или пароль'])
        ->withInput($request->only('email'));
});
