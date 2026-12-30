<nav class="teacher-works-nav" aria-label="Списки работ и примеры">
    @foreach ($lists as $listStatus => $list)
        <a href="{{ route('works', ['status' => $listStatus]) }}"@if ($status === $listStatus) aria-current="page"@endif>
            {{ $list['tab'] }}
        </a>
    @endforeach
    <a href="{{ route('teacher.examples.index') }}"@if ($status === null) aria-current="page"@endif>Примеры</a>
</nav>
