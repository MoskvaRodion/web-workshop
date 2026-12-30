@foreach ($blocks as $block)
    @php
        $tag = $block['tag'];
        $style = $block['style'];
    @endphp

    @if ($tag === 'img')
        <figure class="image-block"@if ($style !== '') style="{{ $style }}"@endif>
            <img src="{{ $block['src'] }}" alt="{{ $block['alt'] }}" loading="lazy"@if ($block['radius'] !== null) style="border-radius: {{ $block['radius'] }}%"@endif>
            @if ($block['caption'] !== '')
                <figcaption>{{ $block['caption'] }}</figcaption>
            @endif
        </figure>
    @elseif ($tag === 'div')
        <div class="columns-block"@if ($style !== '') style="{{ $style }}"@endif @if ($block['columnRatio'] !== null)data-column-ratio="{{ $block['columnRatio'] }}"@endif>
            @foreach ($block['columns'] as $column)
                <div class="column">
                    @include('components.work-preview-blocks', ['blocks' => $column])
                </div>
            @endforeach
        </div>
    @elseif ($tag === 'ul')
        @if ($block['items'] !== [])
            <ul @if ($style !== '') style="{{ $style }}"@endif>
                @foreach ($block['items'] as $item)
                    <li>{{ $item }}</li>
                @endforeach
            </ul>
        @endif
    @elseif ($tag === 'hr')
        <hr @if ($style !== '') style="{{ $style }}"@endif>
    @elseif ($tag === 'details')
        <details class="greeting-block"@if ($style !== '') style="{{ $style }}"@endif>
            <summary>{{ $block['text'] }}</summary>
            <p class="greeting-message">{{ $block['message'] }}</p>
        </details>
    @elseif ($tag === 'button')
        @php
            $href = $block['link'];
            $isSection = $href !== null && str_starts_with($href, '#');
        @endphp
        @if ($href !== null && (!$isSection || isset($sectionIds[substr($href, 1)])))
            <a class="page-button" href="{{ $href }}"@unless ($isSection) target="_blank" rel="noopener noreferrer"@endunless @if ($style !== '')style="{{ $style }}"@endif>{{ $block['text'] }}</a>
        @else
            <button type="button" disabled @if ($style !== '') style="{{ $style }}"@endif>{{ $block['text'] }}</button>
        @endif
    @elseif (isset($block['sectionId']))
        <{{ $tag }} id="{{ $block['sectionId'] }}" tabindex="-1"@if ($style !== '') style="{{ $style }}"@endif>{{ $block['text'] }}</{{ $tag }}>
    @else
        <{{ $tag }}@if ($style !== '') style="{{ $style }}"@endif>{{ $block['text'] }}</{{ $tag }}>
    @endif
@endforeach
