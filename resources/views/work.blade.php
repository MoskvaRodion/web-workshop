<!DOCTYPE html>
<html lang="ru">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $work->title }}</title>
    <link rel="icon" type="image/svg+xml" href="{{ asset('images/icon/favicon.svg') }}">
    <link rel="stylesheet" href="{{ asset('style/variables.css') }}">
    <link rel="stylesheet" href="{{ asset('style/hub.css') }}?v={{ filemtime(public_path('style/hub.css')) }}">
    <link rel="stylesheet" href="{{ asset('style/page-content.css') }}?v={{ filemtime(public_path('style/page-content.css')) }}">
    @unless ($moderating)
        <meta name="csrf-token" content="{{ csrf_token() }}">
        <script src="{{ asset('js/likes.js') }}" type="module"></script>
        @if ($total > 1)
            <script src="{{ asset('js/work-navigation.js') }}" type="module"></script>
        @endif
        @if ($work->workshop === 'postcard')
            <script src="{{ asset('js/work-download.js') }}" type="module"></script>
        @endif
    @endunless
</head>

<body>
    <header>
        <div class="hub-header">
            <img src="{{ asset('images/icon/workshop-logo.svg') }}" alt="" height="56" width="47">
            <div>
                <strong>Веб-мастерская ВТК</strong>
                <p>ГАПОУ ВО «ВТК» · Мастерская «Веб-дизайн и разработка»</p>
            </div>
            <div class="teacher-work-header-controls">
                @if ($moderating)
                    <a href="{{ $backToListUrl }}" class="hub-nav-link hub-nav-link--back">К списку</a>
                    @include('teacher.work-actions', ['work' => $work])
                @else
                    <a href="{{ route($isExample ? 'hub' : 'gallery') }}" class="hub-nav-link hub-nav-link--back">
                        {{ $isExample ? 'К мастер-классам' : 'К галерее' }}
                    </a>
                    @if ($isExample)
                        <a href="{{ route('editor', ['workshop' => $work->workshop]) }}" class="hub-nav-link hub-nav-link--primary">Начать задание</a>
                    @endif
                    @if ($work->workshop === 'postcard')
                        <button type="button" id="download-work-png" class="hub-nav-link">Скачать PNG</button>
                    @endif
                @endif
            </div>
        </div>
    </header>
    <main class="work-view">
        <div class="work-view-heading">
            <h1>{{ $work->title }}</h1>
            @unless ($moderating)
                <div class="work-view-actions">
                    @if ($total > 1)
                        <nav class="work-navigation" aria-label="Работы галереи">
                            @if ($previous !== null)
                                <a class="work-navigation-arrow" href="{{ route('gallery.works.show', $previous) }}" rel="prev" aria-label="Предыдущая работа">←</a>
                            @else
                                <span class="work-navigation-arrow" aria-hidden="true">←</span>
                            @endif
                            <span class="work-navigation-counter">{{ $position }} из {{ $total }}</span>
                            @if ($next !== null)
                                <a class="work-navigation-arrow" href="{{ route('gallery.works.show', $next) }}" rel="next" aria-label="Следующая работа">→</a>
                            @else
                                <span class="work-navigation-arrow" aria-hidden="true">→</span>
                            @endif
                        </nav>
                    @endif
                    @include('work-like-button', [
                        'likeUrl' => route('gallery.works.like', $work),
                        'likesCount' => $work->likes_count,
                        'liked' => $liked,
                    ])
                </div>
            @endunless
        </div>
        <x-work-preview :project-data="$work->project_data" />
    </main>
</body>

</html>
