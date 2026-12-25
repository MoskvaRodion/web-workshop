<!DOCTYPE html>
<html lang="ru">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Галерея работ</title>
    <link rel="icon" type="image/svg+xml" href="{{asset('images/icon/favicon.svg')}}">
    <link rel="stylesheet" href="{{asset('style/variables.css')}}">
    <link rel="stylesheet" href="{{ asset('style/hub.css') }}?v={{ filemtime(public_path('style/hub.css')) }}">
    <script src="{{ asset('js/gallery.js') }}?v={{ filemtime(public_path('js/gallery.js')) }}" type="module"></script>
</head>

<body>
    <header>
        <div class="hub-header">
            <img src="images/icon/workshop-logo.svg" alt="" height="56" width="47">
            <div>
                <strong>Веб-мастерская ВТК</strong>
                <p>ГАПОУ ВО «ВТК» · Мастерская «Веб-дизайн и разработка»</p>
            </div>
            <a href="{{route('hub')}}" class="hub-nav-link hub-nav-link--back">К мастер-классам</a>
        </div>
    </header>
    <main>
        <div class="work-view-heading">
            <h1>Галерея работ</h1>
            <a href="{{ route('gallery.presentation') }}" class="presentation-link">Режим показа</a>
        </div>
        <p id="gallery-status" role="status" hidden></p>
        <div class="workshop-grid" id="gallery-works" data-work-url="{{ url('/gallery/works') }}" data-liked-work-ids="{{ json_encode($likedWorkIds) }}"></div>
        <template id="gallery-like-template">
            @include('work-like-button', ['likeUrl' => '', 'likesCount' => 0, 'liked' => false])
        </template>
    </main>
</body>

</html>
