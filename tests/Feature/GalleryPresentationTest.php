<?php

namespace Tests\Feature;

use App\Models\Work;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Str;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class GalleryPresentationTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_presentation_follows_the_gallery_rating_and_shows_one_work_at_a_time(): void
    {
        $older = $this->createWork('Первая по дате');
        $favorite = $this->createWork('Первая по рейтингу');
        $favorite->likes()->create(['visitor_id' => (string) Str::uuid()]);
        $this->createWork('Скрытая работа', 'hidden');

        $this->get(route('gallery.presentation'))
            ->assertOk()->assertSee($favorite->title)->assertSee('1 из 2')
            ->assertSee(route('gallery.presentation', $older))->assertDontSee($older->title);

        $this->get(route('gallery.presentation', $older))
            ->assertOk()->assertSee($older->title)->assertSee('2 из 2')
            ->assertSee(route('gallery.presentation', $favorite))->assertDontSee($favorite->title);
    }

    #[TestWith(['hidden'])]
    #[TestWith(['pending'])]
    public function test_presentation_cannot_open_an_unpublished_work(string $status): void
    {
        $work = $this->createWork('Работа в кабинете', $status);
        $this->get(route('gallery.presentation', $work))->assertNotFound();
    }

    public function test_presentation_shows_a_link_to_the_gallery_when_no_works_are_published(): void
    {
        $this->get(route('gallery.presentation'))->assertOk()
            ->assertSee('Пока нет опубликованных работ.')
            ->assertSee(route('gallery'));
    }

    private function createWork(string $title, string $status = 'approved'): Work
    {
        return Work::forceCreate([
            'title' => $title,
            'status' => $status,
            'workshop' => 'postcard',
            'project_data' => ['blocks' => [['tag' => 'P', 'text' => $title]]],
        ]);
    }
}
