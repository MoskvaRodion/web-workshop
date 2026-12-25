<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $work ? $work->title.' · Режим показа' : 'Режим показа работ' }}</title>
    <link rel="icon" type="image/svg+xml" href="{{ asset('images/icon/favicon.svg') }}">
    <link rel="stylesheet" href="{{ asset('style/variables.css') }}">
    <link rel="stylesheet" href="{{ asset('style/hub.css') }}?v={{ filemtime(public_path('style/hub.css')) }}">
    <link rel="stylesheet" href="{{ asset('style/page-content.css') }}?v={{ filemtime(public_path('style/page-content.css')) }}">
    <script src="{{ asset('js/presentation.js') }}" type="module"></script>
</head>

<body>
    <main class="presentation-view">
        <nav class="presentation-toolbar" aria-label="Управление показом">
            <a href="{{ route('gallery') }}" class="presentation-link" id="exit-presentation">К галерее</a>
            @if ($work)
                <div class="presentation-navigation">
                    @if ($previous !== null)
                        <a href="{{ route('gallery.presentation', $previous) }}" class="presentation-link" rel="prev">← Назад</a>
                    @else
                        <span class="presentation-link" aria-disabled="true">← Назад</span>
                    @endif
                    <span class="presentation-counter">{{ $position }} из {{ $total }}</span>
                    @if ($next !== null)
                        <a href="{{ route('gallery.presentation', $next) }}" class="presentation-link" rel="next">Дальше →</a>
                    @else
                        <span class="presentation-link" aria-disabled="true">Дальше →</span>
                    @endif
                </div>
            @endif
        </nav>

        @if ($work)
            <h1>{{ $work->title }}</h1>
            <x-work-preview :project-data="$work->project_data" />
        @else
            <h1>Режим показа работ</h1>
            <p>Пока нет опубликованных работ.</p>
        @endif
    </main>
</body>
</html>
