<?php

namespace App\View\Components;

use enshrined\svgSanitize\Sanitizer;
use Illuminate\Contracts\View\View;
use Illuminate\View\Component;

class WorkPreview extends Component
{
    private const IMAGE_PATHS = [
        'images/apple.png',
        'images/banana.png',
        'images/branch.jpg',
        'images/flower.png',
        'images/lake.jpg',
        'images/notebook.jpg',
        'images/placeholder.jpg',
        'images/examples/board-games.webp',
        'images/examples/lemonade.webp',
        'images/examples/thank-you.webp',
    ];

    private const MAX_IMAGE_BYTES = 500 * 1024;

    private const COLOR_PATTERN = '~\A(?:\#[a-f0-9]{3,4}|\#[a-f0-9]{6}|\#[a-f0-9]{8}|[a-z]+|(?:rgb|hsl)a?\([\d.,% /+-]+\))\z~i';

    private const SECTION_ID_PATTERN = '~\Asection-[a-f0-9]{16}\z~';

    private const STYLE_PATTERNS = [
        'color' => self::COLOR_PATTERN,
        'background-color' => self::COLOR_PATTERN,
        'font-size' => '~\A\d{1,2}(?:\.\d{1,2})?px\z~i',
        'font-family' => '~\A(?:Arial, sans-serif|Georgia, serif|(?:"Courier New"|Courier New), monospace)\z~i',
        'text-align' => '~\A(?:left|center|right|justify)\z~i',
        'width' => '~\A\d{1,4}(?:\.\d{1,2})?(?:px|%)\z~i',
        'margin-left' => '~\A(?:auto|0|\d{1,4}(?:\.\d{1,2})?px)\z~i',
        'margin-right' => '~\A(?:auto|0|\d{1,4}(?:\.\d{1,2})?px)\z~i',
    ];

    public array $blocks;

    public array $sectionIds = [];

    public string $theme;

    public ?string $background;

    public function __construct(mixed $projectData)
    {
        $projectData = is_array($projectData) ? $projectData : [];
        $theme = $projectData['theme'] ?? null;
        $background = $projectData['backgroundColor'] ?? null;

        $this->blocks = $this->prepareBlocks(array_is_list($projectData) ? $projectData : ($projectData['blocks'] ?? []));
        $this->theme = in_array($theme, ['classic', 'poster', 'postcard'], true) ? $theme : '';
        $this->background = is_string($background) && preg_match(self::COLOR_PATTERN, $background) ? $background : null;
    }

    public function render(): View
    {
        return view('components.work-preview');
    }

    private function prepareBlocks(mixed $blocks): array
    {
        if (! is_array($blocks)) {
            return [];
        }

        $prepared = [];

        foreach ($blocks as $block) {
            if (! is_array($block)) {
                continue;
            }

            $tag = $block['tag'] ?? null;
            $text = $block['text'] ?? null;
            $content = match ($tag) {
                'H2', 'H3', 'P', 'BLOCKQUOTE' => is_string($text) ? ['text' => $text] : null,
                'BUTTON' => is_string($text) ? ['text' => $text, 'link' => $this->buttonLink($block['link'] ?? null)] : null,
                'DETAILS' => is_string($block['message'] ?? null) ? [
                    'text' => is_string($text) && trim($text) !== '' ? $text : 'Открыть поздравление',
                    'message' => $block['message'],
                ] : null,
                'HR' => [],
                'UL' => ['items' => $this->listItems($block['items'] ?? null, $text)],
                'IMG' => $this->prepareImage($block),
                'DIV' => $this->prepareColumns($block['columns'] ?? null, $block['columnRatio'] ?? null),
                default => null,
            };

            if ($content === null) {
                continue;
            }

            $sectionId = $block['sectionId'] ?? null;
            if (in_array($tag, ['H2', 'H3'], true) && is_string($sectionId)
                && preg_match(self::SECTION_ID_PATTERN, $sectionId) && ! isset($this->sectionIds[$sectionId])) {
                $this->sectionIds[$sectionId] = true;
                $content['sectionId'] = $sectionId;
            }

            $prepared[] = ['tag' => strtolower($tag), 'style' => $this->blockStyle($block['style'] ?? null)] + $content;
        }

        return $prepared;
    }

    private function prepareColumns(mixed $columns, mixed $ratio): ?array
    {
        if (! is_array($columns)) {
            return null;
        }

        return [
            'columns' => [
                $this->prepareBlocks($columns[0] ?? []),
                $this->prepareBlocks($columns[1] ?? []),
            ],
            'columnRatio' => in_array($ratio, ['left-wide', 'right-wide'], true) ? $ratio : null,
        ];
    }

    private function listItems(mixed $items, mixed $text): array
    {
        if (! is_array($items) || $items === []) {
            $items = is_string($text) ? explode("\n", $text) : [];
        }

        return array_filter($items, static fn (mixed $item): bool => is_string($item) && $item !== '');
    }

    private function prepareImage(array $block): ?array
    {
        $source = $block['src'] ?? null;

        if (! is_string($source)) {
            return null;
        }

        $source = in_array($source, self::IMAGE_PATHS, true) ? asset($source) : $this->uploadedImage($source);

        if ($source === null) {
            return null;
        }

        $alt = $block['alt'] ?? null;
        $caption = $block['caption'] ?? null;
        $radius = $block['radius'] ?? null;

        return [
            'src' => $source,
            'alt' => is_string($alt) ? $alt : '',
            'caption' => is_string($caption) ? trim($caption) : '',
            'radius' => is_int($radius) && $radius >= 1 && $radius <= 50 ? $radius : null,
        ];
    }

    private function uploadedImage(string $source): ?string
    {
        if (! preg_match('~\Adata:(image/[a-z0-9.+-]+);base64,~i', $source, $header)) {
            return null;
        }

        $encoded = substr($source, strlen($header[0]));
        if (strlen($encoded) > 4 * (int) ceil(self::MAX_IMAGE_BYTES / 3)) {
            return null;
        }

        $bytes = base64_decode($encoded, true);
        if ($bytes === false || $bytes === '' || strlen($bytes) > self::MAX_IMAGE_BYTES) {
            return null;
        }

        $declaredMime = strtolower($header[1]);
        if ($declaredMime === 'image/svg+xml') {
            $sanitizer = new Sanitizer;
            $sanitizer->removeRemoteReferences(true);
            $svg = $sanitizer->sanitize($bytes);

            return is_string($svg) && $svg !== '' ? 'data:image/svg+xml;base64,'.base64_encode($svg) : null;
        }

        $mime = match ((@getimagesizefromstring($bytes))[2] ?? null) {
            IMAGETYPE_JPEG => 'image/jpeg',
            IMAGETYPE_PNG => 'image/png',
            IMAGETYPE_GIF => 'image/gif',
            IMAGETYPE_WEBP => 'image/webp',
            IMAGETYPE_AVIF => 'image/avif',
            IMAGETYPE_BMP => 'image/bmp',
            IMAGETYPE_ICO => 'image/x-icon',
            default => null,
        };
        $declaredMime = match ($declaredMime) {
            'image/pjpeg', 'image/jpg' => 'image/jpeg',
            'image/apng', 'image/x-png' => 'image/png',
            'image/x-ms-bmp' => 'image/bmp',
            'image/vnd.microsoft.icon' => 'image/x-icon',
            default => $declaredMime,
        };

        return $mime !== null && $mime === $declaredMime
            ? 'data:'.$mime.';base64,'.base64_encode($bytes)
            : null;
    }

    private function buttonLink(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $link = trim($value);
        if (str_starts_with($link, '#') && preg_match(self::SECTION_ID_PATTERN, substr($link, 1))) {
            return $link;
        }

        return preg_match('~\Ahttps?://~i', $link) && filter_var($link, FILTER_VALIDATE_URL) ? $link : null;
    }

    private function blockStyle(mixed $style): string
    {
        if (! is_string($style)) {
            return '';
        }

        $declarations = [];

        foreach (explode(';', $style) as $declaration) {
            [$property, $value] = array_pad(explode(':', $declaration, 2), 2, '');
            $property = strtolower(trim($property));
            $value = trim($value);

            if (isset(self::STYLE_PATTERNS[$property]) && preg_match(self::STYLE_PATTERNS[$property], $value)) {
                $declarations[$property] = $property.': '.$value;
            }
        }

        return implode('; ', $declarations);
    }
}
