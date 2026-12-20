<?php

namespace Tests\Feature;

use App\Models\Work;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class GalleryLikesTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_a_visitor_can_like_a_work_opened_directly_and_sees_the_same_like_in_the_gallery(): void
    {
        $work = $this->createWork();
        $pageUrl = route('gallery.works.show', $work);
        $likeUrl = route('gallery.works.like', $work);

        $preview = $this->get($pageUrl);
        $preview->assertOk()->assertCookie('workshop_visitor')->assertSee('Нравится');
        $visitorId = $preview->getCookie('workshop_visitor')->getValue();

        $this->withCookie('workshop_visitor', $visitorId)->withCredentials();
        $this->postJson($likeUrl)->assertOk()->assertExactJson(['liked' => true, 'likes_count' => 1]);
        $this->postJson($likeUrl)->assertOk()->assertExactJson(['liked' => true, 'likes_count' => 1]);

        $this->get($pageUrl)->assertOk()->assertSee('Снять лайк')->assertCookieMissing('workshop_visitor');
        $this->get(route('gallery'))->assertOk()->assertViewHas('likedWorkIds', [$work->id]);
        $this->getJson('/api/works')->assertOk()->assertJsonPath('0.likes_count', 1)->assertJsonMissingPath('0.project_data');
        $this->assertDatabaseCount('work_likes', 1);
    }

    public function test_distinct_visitors_can_like_the_same_work(): void
    {
        $work = $this->createWork();
        $url = route('gallery.works.like', $work);

        $this->withCredentials()->withCookie('workshop_visitor', (string) Str::uuid())
            ->postJson($url)->assertOk()->assertJsonPath('likes_count', 1);
        $this->withCookie('workshop_visitor', (string) Str::uuid())
            ->postJson($url)->assertOk()->assertJsonPath('likes_count', 2);
        $this->assertDatabaseCount('work_likes', 2);
    }

    public function test_a_visitor_can_remove_and_restore_only_their_own_like(): void
    {
        $work = $this->createWork();
        $url = route('gallery.works.like', $work);
        $visitor = (string) Str::uuid();
        $anotherVisitor = (string) Str::uuid();
        $work->likes()->create(['visitor_id' => $visitor]);
        $work->likes()->create(['visitor_id' => $anotherVisitor]);

        $this->withCredentials()->withCookie('workshop_visitor', $visitor)
            ->deleteJson($url)->assertOk()->assertExactJson(['liked' => false, 'likes_count' => 1]);
        $this->deleteJson($url)->assertOk()->assertExactJson(['liked' => false, 'likes_count' => 1]);
        $this->assertDatabaseHas('work_likes', ['work_id' => $work->id, 'visitor_id' => $anotherVisitor]);
        $this->get(route('gallery.works.show', $work))->assertOk()->assertSee('Нравится')->assertDontSee('Снять лайк');

        $this->postJson($url)->assertOk()->assertExactJson(['liked' => true, 'likes_count' => 2]);
    }

    public function test_it_rejects_likes_without_a_visitor_and_for_unpublished_works(): void
    {
        $approved = $this->createWork();
        $pending = $this->createWork('pending');

        $this->postJson(route('gallery.works.like', $approved))->assertUnprocessable();
        $this->withCredentials()->withCookie('workshop_visitor', (string) Str::uuid())
            ->postJson(route('gallery.works.like', $pending))->assertNotFound();
        $this->assertDatabaseCount('work_likes', 0);
    }

    private function createWork(string $status = 'approved'): Work
    {
        return Work::forceCreate([
            'title' => 'Пример работы',
            'workshop' => 'about',
            'status' => $status,
            'project_data' => ['blocks' => []],
        ]);
    }
}
