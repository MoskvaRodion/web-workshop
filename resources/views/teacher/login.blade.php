<!DOCTYPE html>
<html lang="ru">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Вход для преподавателя · Веб-мастерская ВТК</title>
    <link rel="icon" type="image/svg+xml" href="{{ asset('images/icon/favicon.svg') }}">
    <link rel="stylesheet" href="{{ asset('style/variables.css') }}">
    <link rel="stylesheet" href="{{ asset('style/teacher-login.css') }}?v={{ filemtime(public_path('style/teacher-login.css')) }}">
</head>

<body class="teacher-login">
    <main class="login-card">
        <div class="login-brand">
            <img src="{{ asset('images/icon/workshop-logo.svg') }}" alt="" width="47" height="56">
            <div>
                <strong>Веб-мастерская ВТК</strong>
                <p>ГАПОУ ВО «ВТК»<br>Мастерская «Веб-дизайн и разработка»</p>
            </div>
        </div>
        <div class="login-content">
            <h1>Вход для преподавателя</h1>

            <form class="login-form" action="{{ route('login') }}" method="POST">
                @csrf
                <div class="login-field">
                    <label for="email">Электронная почта</label>
                    <input type="email" id="email" name="email" autocomplete="username" required
                        value="{{ is_string(old('email')) ? old('email') : '' }}"
                        @error('email') aria-invalid="true" aria-describedby="email-error" @enderror>
                    @error('email')
                        <p id="email-error" class="login-error" role="alert">{{ $message }}</p>
                    @enderror
                </div>

                <div class="login-field">
                    <label for="password">Пароль</label>
                    <input type="password" id="password" name="password" autocomplete="current-password" required
                        @error('password') aria-invalid="true" aria-describedby="password-error" @enderror>
                    @error('password')
                        <p id="password-error" class="login-error" role="alert">{{ $message }}</p>
                    @enderror
                </div>

                <button type="submit">Войти</button>
            </form>

            <a class="login-back" href="{{ route('hub') }}"><span aria-hidden="true">←</span> К мастер-классам</a>
        </div>
    </main>
</body>

</html>
