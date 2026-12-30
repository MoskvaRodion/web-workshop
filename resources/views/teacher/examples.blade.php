<!DOCTYPE html>
<html lang="ru">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Примеры для заданий · Веб-мастерская ВТК</title>
    <link rel="icon" type="image/svg+xml" href="{{ asset('images/icon/favicon.svg') }}">
    <link rel="stylesheet" href="{{ asset('style/variables.css') }}">
    <link rel="stylesheet" href="{{ asset('style/hub.css') }}?v={{ filemtime(public_path('style/hub.css')) }}">
</head>

<body>
    <header>
        <div class="hub-header">
            <img src="{{ asset('images/icon/workshop-logo.svg') }}" alt="" height="56" width="47">
            <div>
                <strong>Веб-мастерская ВТК</strong>
                <p>ГАПОУ ВО «ВТК» · Мастерская «Веб-дизайн и разработка»</p>
            </div>
            <a href="{{ route('hub') }}" class="hub-nav-link">К мастер-классам</a>
        </div>
    </header>
    <main>
        <h1>Примеры для заданий</h1>
        @include('teacher.work-nav', ['status' => null])
        <p>Выбери опубликованную работу для задания. Участники увидят ссылку на неё в хабе.</p>

        @if (session('example_status'))
            <p class="teacher-works-message" role="status">{{ session('example_status') }}</p>
        @endif
        @error('work_id')
            <p class="teacher-works-message teacher-works-message--error" role="alert">{{ $message }}</p>
        @enderror

        <div class="teacher-examples">
            @foreach ($workshops as $workshop => $title)
                @php
                    $current = $examples->get($workshop)?->work;
                    $works = $candidates->get($workshop, collect());
                @endphp
                <section class="teacher-example" aria-labelledby="example-title-{{ $workshop }}">
                    <h2 id="example-title-{{ $workshop }}">{{ $title }}</h2>
                    @if ($current || $works->isNotEmpty())
                        <form class="teacher-example-form" action="{{ route('teacher.examples.update', $workshop) }}" method="POST">
                            @csrf
                            @method('PUT')
                            <label for="example-{{ $workshop }}">Работа из галереи</label>
                            <select id="example-{{ $workshop }}" name="work_id" aria-describedby="example-title-{{ $workshop }}">
                                <option value="">Без примера</option>
                                @foreach ($works as $work)
                                    <option value="{{ $work->id }}" @selected($current?->id === $work->id)>{{ $work->title }}</option>
                                @endforeach
                            </select>
                            <button type="submit" class="workshop-link">Сохранить</button>
                        </form>

                        @if ($current?->status === 'approved')
                            <a class="teacher-example-preview" href="{{ route('gallery.works.show', ['work' => $current, 'example' => 1]) }}">Открыть текущий пример</a>
                        @elseif ($current)
                            <p>Текущий пример скрыт в галерее.</p>
                        @endif
                    @else
                        <p>Опубликуй работу для этого задания, чтобы выбрать пример.</p>
                    @endif
                </section>
            @endforeach
        </div>
    </main>
</body>

</html>
