<!DOCTYPE html>
<html lang="ru">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Работы на проверке</title>
    <link rel="icon" type="image/svg+xml" href="{{ asset('images/icon/favicon.svg') }}">
    <link rel="stylesheet" href="{{ asset('style/variables.css') }}">
    <link rel="stylesheet" href="{{ asset('style/hub.css') }}">
</head>

<body>
    <header>
        <div class="hub-header">
            <img src="{{ asset('images/icon/workshop-logo.svg')}}" alt="" height="56" width="47">
            <div>
                <strong>Веб-мастерская ВТК</strong>
                <p>ГАПОУ ВО «ВТК» · Мастерская «Веб-дизайн и разработка»</p>
            </div>
            <a href="{{route('gallery')}}" class="hub-nav-link">К галерее</a>
        </div>
    </header>
    <main>
        <h1 id="teacher-works-title">Работы на проверке</h1>
        @if (session('moderation_status'))
            <p class="teacher-works-message" role="status">{{ session('moderation_status') }}</p>
        @endif
        @if (session('moderation_error'))
            <p class="teacher-works-message teacher-works-message--error" role="alert">{{ session('moderation_error') }}</p>
        @endif
        @error('status')
            <p class="teacher-works-message teacher-works-message--error" role="alert">{{ $message }}</p>
        @enderror

        @if ($works->isEmpty())
            <p>Пока нет работ на проверке</p>
        @else
            <div class="teacher-works-table-wrap">
                <table class="teacher-works-table" aria-labelledby="teacher-works-title">
                    <thead>
                        <tr>
                            <th scope="col">Работа</th>
                            <th scope="col">Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach ($works as $work)
                            <tr>
                                <th scope="row">
                                    <a href="{{ route('teacher.works.show', $work) }}">{{ $work->title }}</a>
                                </th>
                                <td>
                                    @include('teacher.work-actions', ['work' => $work])
                                </td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        @endif
    </main>
</body>

</html>
