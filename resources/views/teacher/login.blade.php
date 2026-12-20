<!DOCTYPE html>
<html lang="ru">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Авторизация</title>
</head>

<body>
    <h1>Вход для преподавателя</h1>
    <form action="{{ route('login') }}" method="POST">
        @csrf
        <input type="email" name="email" id="">
        @error('email')
            <p>{{ $message }}</p>
        @enderror
        <input type="password" name="password" id="">
        @error('password')
            <p>{{ $message }}</p>
        @enderror
        <button type="submit">Войти</button>
    </form>
</body>

</html>