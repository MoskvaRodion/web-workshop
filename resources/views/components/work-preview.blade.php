<article class="page-content work-preview" data-page-theme="{{ $theme }}"@if ($background !== null) style="background-color: {{ $background }}"@endif>
    @if ($blocks === [])
        <p>В этой работе пока нет блоков для просмотра.</p>
    @else
        @include('components.work-preview-blocks', ['blocks' => $blocks])
    @endif
</article>
