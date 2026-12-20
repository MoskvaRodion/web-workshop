<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use App\Models\User;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');


Artisan::command('teacher:create', function () {
    $name = $this->ask('Имя преподавателя?');
    $email = $this->ask('Почта преподавателя?');
    $password = $this->secret('Пароль');
    User::create(['name'  => $name, 'email' => $email, 'password' => $password]);
});