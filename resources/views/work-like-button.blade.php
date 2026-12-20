<div class="work-like">
    <button class="gallery-like-button" type="button" data-like-url="{{ $likeUrl }}" data-liked="{{ $liked ? 'true' : 'false' }}">
        <span data-like-label>{{ $liked ? 'Снять лайк' : 'Нравится' }}</span>
        <span class="work-like-count" data-like-count aria-live="polite">{{ $likesCount }}</span>
    </button>
    <p class="work-like-error" data-like-error role="status" hidden></p>
</div>
