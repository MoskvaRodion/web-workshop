<?php

namespace Tests\Feature;

use App\Models\Work;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Str;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class GalleryNavigationTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_work_navigation_follows_the_gallery_rating_and_skips_unpublished_works(): void
    {
        $older = $this->createWork('Первая по дате');
        $favorite = $this->createWork('Первая по рейтингу');
        $favorite->likes()->create(['visitor_id' => (string) Str::uuid()]);
        $hidden = $this->createWork('Скрытая работа', 'hidden');

        $this->get(route('gallery.works.show', $favorite))
            ->assertOk()->assertSee($favorite->title)->assertSee('1 из 2')
            ->assertSee('href="'.route('gallery.works.show', $older).'" rel="next"', false)
            ->assertDontSee('rel="prev"', false)
            ->assertDontSee(route('gallery.works.show', $hidden))
            ->assertDontSee($older->title);

        $this->get(route('gallery.works.show', $older))
            ->assertOk()->assertSee($older->title)->assertSee('2 из 2')
            ->assertSee('href="'.route('gallery.works.show', $favorite).'" rel="prev"', false)
            ->assertDontSee('rel="next"', false)
            ->assertDontSee($favorite->title);
    }

    #[TestWith(['hidden'])]
    #[TestWith(['pending'])]
    public function test_presentation_cannot_open_an_unpublished_work(string $status): void
    {
        $work = $this->createWork('Работа в кабинете', $status);
        $this->get(route('gallery.presentation', $work))->assertNotFound();
    }

    public function test_old_presentation_links_redirect_to_the_gallery_or_work(): void
    {
        $work = $this->createWork('Опубликованная работа');

        $this->get(route('gallery.presentation'))->assertRedirectToRoute('gallery');
        $this->get(route('gallery.presentation', $work))->assertRedirectToRoute('gallery.works.show', $work);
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
