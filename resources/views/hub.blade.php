<!DOCTYPE html>
<html lang="ru">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Мастер-классы</title>
    <link rel="icon" type="image/svg+xml" href="{{ asset('images/icon/favicon.svg') }}">
    <link rel="stylesheet" href="{{ asset('style/variables.css') }}">
    <link rel="stylesheet" href="{{ asset('style/hub.css') }}?v={{ filemtime(public_path('style/hub.css')) }}">
</head>

<body>
    <header>
        <div class="hub-header">
            <img src="images/icon/workshop-logo.svg" alt="" height="56" width="47">
            <div>
                <strong>Веб-мастерская ВТК</strong>
                <p>ГАПОУ ВО «ВТК» · Мастерская «Веб-дизайн и разработка»</p>
            </div>
            <a href="{{route('gallery')}}" class="hub-nav-link">Галерея работ</a>
        </div>
    </header>
    <main>
        <h1>Выбери мастер-класс</h1>
        <div class="workshop-grid">

            <article class="workshop-card">
                <div class="workshop-card-title">
                    <div class="workshop-icon">
                        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
                            stroke-width="2" stroke-linecap="round" aria-hidden="true">
                            <circle cx="12" cy="8" r="3" />
                            <path d="M5 20v-1a7 7 0 0 1 14 0v1" />
                        </svg>
                    </div>
                    <h2>Сайт обо мне</h2>
                </div>

                <p>Собери страницу о себе из готовых блоков</p>
                <div class="workshop-card-actions">
                    <a href="{{ route('editor', ['workshop' => 'about']) }}" class="workshop-link">Начать</a>
                    @include('workshop-example-link', ['workshop' => 'about'])
                </div>
            </article>
            <article class="workshop-card">
                <div class="workshop-card-title">
                    <div class="workshop-icon">
                        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
                            stroke-width="2" stroke-linecap="round" aria-hidden="true">
                            <path d="M4 6h16M4 12h16M4 18h16M9 4v4M15 10v4M8 16v4" />
                        </svg>
                    </div>
                    <h2>Прокачай плохой сайт</h2>
                </div>
                <p>Переставь блоки и подбери цвета, чтобы страницу было легче читать.</p>
                <div class="workshop-variants">
                    <div class="workshop-variant">
                        <a href="{{ route('editor', ['workshop' => 'redesign']) }}" class="workshop-link">Настольные игры</a>
                        @include('workshop-example-link', ['workshop' => 'redesign'])
                    </div>
                    <div class="workshop-variant">
                        <a href="{{ route('editor', ['workshop' => 'redesign-cafe']) }}" class="workshop-link">Кафе „Лимон“</a>
                        @include('workshop-example-link', ['workshop' => 'redesign-cafe'])
                    </div>
                </div>
            </article>
            <article class="workshop-card">
                <div class="workshop-card-title">
                    <div class="workshop-icon">
                        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
                            stroke-width="2" stroke-linecap="round" aria-hidden="true">
                            <rect x="5" y="3" width="14" height="18" rx="2" />
                            <path d="M8 8h8M8 12h8m-8 4h5" />
                        </svg>
                    </div>
                    <h2>Создай афишу события</h2>
                </div>

                <p>Придумай событие и сделай афишу, на которую захочется обратить внимание.</p>
                <div class="workshop-card-actions">
                    <a href="{{ route('editor', ['workshop' => 'poster']) }}" class="workshop-link">Начать</a>
                    @include('workshop-example-link', ['workshop' => 'poster'])
                </div>
            </article>
            <article class="workshop-card">
                <div class="workshop-card-title">
                    <div class="workshop-icon">
                        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
                            stroke-width="2" stroke-linecap="round" aria-hidden="true">
                            <rect x="3" y="5" width="18" height="14" rx="2" />
                            <path d="m3 7 9 6 9-6" />
                        </svg>
                    </div>
                    <h2>Твоя первая веб-открытка</h2>
                </div>

                <p>Собери открытку с поздравлением и картинкой.</p>
                <div class="workshop-card-actions">
                    <a href="{{ route('editor', ['workshop' => 'postcard']) }}" class="workshop-link">Начать</a>
                    @include('workshop-example-link', ['workshop' => 'postcard'])
                </div>
            </article>

        </div>
    </main>
</body>

</html>
