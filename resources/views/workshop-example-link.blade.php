@isset($examples[$workshop])
    <a class="workshop-example-link"
        href="{{ route('gallery.works.show', ['work' => $examples[$workshop], 'example' => 1]) }}"
        aria-label="Посмотреть пример · {{ config('workshops')[$workshop] }}">
        Посмотреть пример
    </a>
@endisset
