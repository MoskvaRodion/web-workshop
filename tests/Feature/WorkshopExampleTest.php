<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Work;
use App\Models\WorkshopExample;
use Database\Seeders\WorkshopExamplesSeeder;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Testing\TestResponse;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class WorkshopExampleTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_the_built_in_examples_render_for_all_assignments_and_can_be_loaded_again(): void
    {
        $this->seed(WorkshopExamplesSeeder::class);
        $examples = WorkshopExample::query()->with('work')->get()->keyBy('workshop');
        $this->assertEqualsCanonicalizing(array_keys(config('workshops')), $examples->keys()->all());
        WorkshopExample::query()->whereKey('redesign-cafe')->delete();

        $this->seed(WorkshopExamplesSeeder::class);

        $this->assertDatabaseCount('works', 5);
        $this->assertSame(
            $examples->get('redesign-cafe')->work_id,
            WorkshopExample::query()->findOrFail('redesign-cafe')->work_id,
        );

        $hub = $this->get(route('hub'))->assertOk();
        foreach ($examples as $example) {
            $hub->assertSee($this->exampleUrl($example->work));
            $this->get($this->exampleUrl($example->work))->assertOk()
                ->assertSee('class="image-block"', false)
                ->assertSee(route('editor', ['workshop' => $example->workshop]));
        }
    }

    public function test_loading_built_in_examples_keeps_the_teachers_choice(): void
    {
        $custom = $this->createWork('poster', 'Афиша преподавателя');
        $this->actingAs(User::factory()->create());
        $this->setExample('poster', $custom)->assertRedirectToRoute('teacher.examples.index');

        $this->seed(WorkshopExamplesSeeder::class);

        $this->assertDatabaseHas('workshop_examples', ['workshop' => 'poster', 'work_id' => $custom->id]);
        $this->assertDatabaseCount('workshop_examples', 5);
        $this->assertDatabaseCount('works', 5);
    }

    public function test_the_teacher_chooses_and_replaces_one_example_for_each_redesign(): void
    {
        $boardGames = $this->createWork('redesign', 'Настольные игры · Версия 1');
        $replacement = $this->createWork('redesign', 'Настольные игры · Версия 2');
        $cafe = $this->createWork('redesign-cafe', 'Готовое меню кафе');
        $this->createWork('redesign', 'Черновик на проверке', 'pending');
        $teacher = User::factory()->create();

        $this->actingAs($teacher)->get(route('teacher.examples.index'))
            ->assertOk()->assertSee($boardGames->title)->assertSee($cafe->title)
            ->assertDontSee('Черновик на проверке');

        $this->setExample('redesign', $boardGames)->assertRedirectToRoute('teacher.examples.index');
        $this->setExample('redesign-cafe', $cafe)->assertRedirectToRoute('teacher.examples.index');
        $this->setExample('redesign', $replacement)->assertRedirectToRoute('teacher.examples.index');

        $this->assertDatabaseCount('workshop_examples', 2);
        $this->actingAsGuest()->get(route('hub'))->assertOk()
            ->assertSee($this->exampleUrl($replacement))
            ->assertSee($this->exampleUrl($cafe))
            ->assertDontSee($this->exampleUrl($boardGames));
        $this->get($this->exampleUrl($cafe))->assertOk()
            ->assertSee('Начать задание')
            ->assertSee(route('editor', ['workshop' => 'redesign-cafe']));
        $this->get($this->exampleUrl($boardGames))->assertOk()->assertDontSee('Начать задание');
    }

    #[TestWith(['poster', 'approved'])]
    #[TestWith(['about', 'pending'])]
    #[TestWith(['about', 'hidden'])]
    public function test_a_work_must_be_published_and_match_the_assignment(string $workshop, string $status): void
    {
        $invalid = $this->createWork($workshop, 'Работа вне списка', $status);
        $original = $this->createWork('about', 'Действующий пример');
        $this->actingAs(User::factory()->create());
        $this->setExample('about', $original)->assertRedirectToRoute('teacher.examples.index');

        $this->from(route('teacher.examples.index'))->setExample('about', $invalid)
            ->assertRedirectToRoute('teacher.examples.index')
            ->assertSessionHasErrors('work_id');

        $this->assertDatabaseHas('workshop_examples', ['workshop' => 'about', 'work_id' => $original->id]);
    }

    public function test_the_teacher_can_remove_an_example_and_a_guest_cannot_change_it(): void
    {
        $work = $this->createWork('poster', 'Готовая афиша');
        $this->get(route('teacher.examples.index'))->assertRedirectToRoute('login');
        $this->setExample('poster', $work)->assertRedirectToRoute('login');
        $this->assertDatabaseEmpty('workshop_examples');

        $this->actingAs(User::factory()->create());
        $this->setExample('poster', $work)->assertRedirectToRoute('teacher.examples.index');
        $this->put(route('teacher.examples.update', 'poster'), ['work_id' => ''])
            ->assertRedirectToRoute('teacher.examples.index');

        $this->assertDatabaseEmpty('workshop_examples');
        $this->get(route('hub'))->assertOk()->assertDontSee($this->exampleUrl($work));
    }

    public function test_hiding_and_restoring_a_work_controls_its_example_link_and_deletion_clears_the_slot(): void
    {
        $work = $this->createWork('postcard', 'Готовая открытка');
        $this->actingAs(User::factory()->create());
        $this->setExample('postcard', $work)->assertRedirectToRoute('teacher.examples.index');

        $this->patch(route('teacher.works.visibility', $work), ['status' => 'hidden'])->assertRedirect();
        $this->get(route('teacher.examples.index'))->assertOk()->assertSee('Текущий пример скрыт в галерее.');
        $this->get(route('hub'))->assertOk()->assertDontSee($this->exampleUrl($work));

        $this->patch(route('teacher.works.visibility', $work), ['status' => 'approved'])->assertRedirect();
        $this->get(route('hub'))->assertOk()->assertSee($this->exampleUrl($work));

        $this->delete(route('teacher.works.destroy', $work))->assertRedirect();
        $this->assertDatabaseEmpty('workshop_examples');
        $this->get(route('hub'))->assertOk()->assertDontSee($this->exampleUrl($work));
    }

    private function setExample(string $workshop, Work $work): TestResponse
    {
        return $this->put(route('teacher.examples.update', $workshop), ['work_id' => $work->id]);
    }

    private function exampleUrl(Work $work): string
    {
        return route('gallery.works.show', ['work' => $work, 'example' => 1]);
    }

    private function createWork(string $workshop, string $title, string $status = 'approved'): Work
    {
        return Work::forceCreate([
            'workshop' => $workshop,
            'title' => $title,
            'status' => $status,
            'project_data' => ['blocks' => [['tag' => 'P', 'text' => 'Содержимое примера']]],
        ]);
    }
}
