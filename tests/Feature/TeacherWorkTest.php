<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Work;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Str;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class TeacherWorkTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_a_failed_sign_in_restores_only_the_email(): void
    {
        $email = User::factory()->create()->email;

        $this->from(route('login'))->post(route('login'), [
            'email' => $email,
            'password' => 'incorrect-password',
        ])->assertRedirectToRoute('login')
            ->assertSessionHasErrors(['email' => 'Неверная почта или пароль'])
            ->assertSessionHasInput('email', $email)
            ->assertSessionMissing('_old_input.password');
        $this->assertGuest();
    }

    public function test_preview_displays_built_in_images_and_moderation_buttons(): void
    {
        $work = $this->createWork([
            'blocks' => [
                ['tag' => 'H2', 'text' => 'Мой заголовок'],
                ['tag' => 'IMG', 'src' => 'images/lake.jpg', 'alt' => 'Озеро & лес', 'caption' => 'Фото <озера>', 'radius' => 51],
                ['tag' => 'UL', 'items' => ['Первый пункт', 'Второй пункт']],
            ],
        ]);

        $response = $this->actingAs(User::factory()->create())->get(route('teacher.works.show', $work));

        $response->assertOk()->assertSeeInOrder([
            '<header>',
            'К списку',
            'action="'.route('teacher.works.status', $work).'"',
            'Принять работу',
            'Отклонить работу',
            '</header>',
            '<h2>Мой заголовок</h2>',
            'src="'.url('/images/lake.jpg').'"',
            'alt="Озеро &amp; лес"',
            '<figcaption>Фото &lt;озера&gt;</figcaption>',
            '<li>Первый пункт</li>',
            '<li>Второй пункт</li>',
        ], false)->assertDontSee('border-radius:', false);
    }

    public function test_preview_handles_invalid_blocks_and_older_lists(): void
    {
        $work = $this->createWork([
            'blocks' => [
                false,
                ['tag' => 'P', 'text' => ['Повреждённый текст']],
                ['tag' => 'UL', 'items' => [['Повреждённый пункт'], 'Допустимый пункт']],
                ['tag' => 'UL', 'text' => "Старый первый пункт\nСтарый второй пункт"],
                ['tag' => 'IMG', 'src' => 'https://example.test/other.jpg'],
                ['tag' => 'IMG', 'src' => 'images/notebook.jpg', 'alt' => [], 'caption' => []],
            ],
        ]);

        $response = $this->actingAs(User::factory()->create())->get(route('teacher.works.show', $work));

        $response->assertOk()
            ->assertSeeInOrder([
                '<li>Допустимый пункт</li>',
                '<li>Старый первый пункт</li>',
                '<li>Старый второй пункт</li>',
                'src="'.url('/images/notebook.jpg').'" alt=""',
            ], false)
            ->assertDontSee('Повреждённый текст')
            ->assertDontSee('Повреждённый пункт')
            ->assertDontSee('https://example.test/other.jpg', false)
            ->assertDontSee('<figcaption>', false);
    }

    public function test_preview_accepts_an_invalid_blocks_array(): void
    {
        $work = $this->createWork(['blocks' => 'Повреждённый список блоков']);

        $response = $this->actingAs(User::factory()->create())->get(route('teacher.works.show', $work));

        $response->assertOk()
            ->assertSee('Моя работа')
            ->assertSee('В этой работе пока нет блоков для просмотра.')
            ->assertDontSee('Повреждённый список блоков');
    }

    public function test_the_teacher_and_gallery_show_the_same_saved_content(): void
    {
        $image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0yQAAAAASUVORK5CYII=';
        $projectData = [
            'theme' => 'poster',
            'backgroundColor' => '#f0f8ff',
            'blocks' => [
                ['tag' => 'H2', 'text' => 'Заголовок с засечками', 'style' => 'font-family: Georgia, serif;'],
                [
                    'tag' => 'DIV',
                    'style' => 'width: 75%; margin-left: auto; margin-right: auto;',
                    'columnRatio' => 'right-wide',
                    'columns' => [
                        [['tag' => 'IMG', 'src' => $image, 'caption' => 'Загруженное фото', 'style' => 'width: 240px;', 'radius' => 24]],
                        [
                            ['tag' => 'P', 'text' => 'Текст в половину колонки', 'style' => 'width: 50%; font-family: "Courier New", monospace; margin-left: auto; margin-right: 0px;'],
                            ['tag' => 'BLOCKQUOTE', 'text' => 'Цитата участника', 'style' => 'color: rgb(25, 30, 45); text-align: center;'],
                        ],
                    ],
                ],
                ['tag' => 'HR'],
                ['tag' => 'BUTTON', 'text' => 'Перейти к проекту', 'link' => 'https://example.test/details', 'style' => 'margin-left: auto; margin-right: auto'],
            ],
        ];

        $submission = $this->postJson('/api/works', [
            'title' => 'Сайт участника',
            'workshop' => 'about',
            'project_data' => $projectData,
        ]);
        $submission->assertCreated()->assertJsonPath('status', 'pending');
        $work = Work::findOrFail($submission->json('id'));
        $teacher = $this->actingAs(User::factory()->create())->get(route('teacher.works.show', $work));
        $this->patch(route('teacher.works.status', $work), ['status' => 'approved'])->assertRedirectToRoute('works');
        $public = $this->actingAsGuest()->get(route('gallery.works.show', $work));

        $public->assertOk()->assertSeeInOrder([
            'data-page-theme="poster" style="background-color: #f0f8ff"',
            '<h2 style="font-family: Georgia, serif">Заголовок с засечками</h2>',
            'class="columns-block" style="width: 75%; margin-left: auto; margin-right: auto"',
            'data-column-ratio="right-wide"',
            'class="column"',
            'width: 240px',
            'src="'.$image.'"',
            'style="border-radius: 24%"',
            '<figcaption>Загруженное фото</figcaption>',
            'class="column"',
            '<p style="width: 50%; font-family: &quot;Courier New&quot;, monospace; margin-left: auto; margin-right: 0px">Текст в половину колонки</p>',
            '<blockquote style="color: rgb(25, 30, 45); text-align: center">Цитата участника</blockquote>',
            '<hr',
            'href="https://example.test/details"',
            'style="margin-left: auto; margin-right: auto"',
            '>Перейти к проекту</a>',
        ], false);
        $public->assertDontSee('Принять работу')->assertDontSee('Отклонить работу');
        $this->assertSame(1, preg_match('~<article class="page-content work-preview".*?</article>~s', $public->getContent(), $preview));
        $teacher->assertOk()->assertSee($preview[0], false);
    }

    public function test_preview_keeps_supported_styles_and_ignores_invalid_images_and_links(): void
    {
        $work = $this->createWork([
            ['tag' => 'H2', 'text' => 'Старый проект', 'style' => 'font-size: 24px; position: fixed; font-family: Fantasia;'],
            ['tag' => 'IMG', 'src' => 'data:image/png;base64,'.base64_encode('not an image'), 'caption' => 'Неверное фото'],
            ['tag' => 'BUTTON', 'text' => 'Записаться', 'link' => 'mailto:team@example.test'],
        ], 'approved');

        $response = $this->get(route('gallery.works.show', $work));

        $response->assertOk()
            ->assertSee('<h2 style="font-size: 24px">Старый проект</h2>', false)
            ->assertSee('type="button" disabled', false)
            ->assertSee('Записаться')
            ->assertDontSee('Неверное фото')
            ->assertDontSee('mailto:')
            ->assertDontSee('position: fixed');
    }

    public function test_a_saved_svg_is_sanitized_and_visible_in_the_gallery(): void
    {
        $validSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" fill="#269db5"/><image href="https://example.test/illustration.png"/></svg>';
        $work = $this->createWork([
            ['tag' => 'IMG', 'alt' => 'Векторный рисунок', 'src' => 'data:image/svg+xml;base64,'.base64_encode($validSvg)],
            ['tag' => 'IMG', 'alt' => 'Повреждённый рисунок', 'src' => 'data:image/svg+xml;base64,'.base64_encode('<svg')],
        ], 'approved');

        $response = $this->get(route('gallery.works.show', $work))->assertOk();
        $response->assertSee('alt="Векторный рисунок"', false)->assertDontSee('Повреждённый рисунок');
        $this->assertSame(1, preg_match('~src="data:image/svg\+xml;base64,([A-Za-z0-9+/=]+)"~', $response->getContent(), $image));
        $svg = base64_decode($image[1], true);
        $this->assertStringContainsString('<rect ', $svg);
        $this->assertStringNotContainsString('example.test', $svg);
    }

    public function test_section_buttons_link_only_to_headings_in_the_same_work(): void
    {
        $sectionId = 'section-0000000000000001';
        $nonHeadingId = 'section-0000000000000002';
        $work = $this->createWork([
            ['tag' => 'BUTTON', 'text' => 'Читать программу', 'link' => '#'.$sectionId],
            ['tag' => 'BUTTON', 'text' => 'К абзацу', 'link' => '#'.$nonHeadingId],
            ['tag' => 'BUTTON', 'text' => 'Ушедший раздел', 'link' => '#section-0000000000000003'],
            [
                'tag' => 'DIV',
                'columns' => [
                    [['tag' => 'H3', 'text' => 'Программа', 'sectionId' => $sectionId]],
                    [['tag' => 'P', 'text' => 'Расписание', 'sectionId' => $nonHeadingId]],
                ],
            ],
            ['tag' => 'H2', 'text' => 'Дубликат', 'sectionId' => $sectionId],
        ], 'approved');

        $response = $this->get(route('gallery.works.show', $work))->assertOk();
        $html = $response->getContent();

        $this->assertMatchesRegularExpression('~<a class="page-button" href="#'.$sectionId.'"\s*>Читать программу</a>~', $html);
        $this->assertMatchesRegularExpression('~<h3 id="'.$sectionId.'" tabindex="-1"\s*>Программа</h3>~', $html);
        $this->assertSame(1, substr_count($html, 'id="'.$sectionId.'"'));
        $this->assertMatchesRegularExpression('~<button type="button" disabled\s*>К абзацу</button>~', $html);
        $this->assertMatchesRegularExpression('~<button type="button" disabled\s*>Ушедший раздел</button>~', $html);
    }

    public function test_a_published_greeting_uses_a_closed_disclosure_and_escapes_its_content(): void
    {
        $work = $this->createWork([
            [
                'tag' => 'DETAILS',
                'text' => 'Открыть <сюрприз>',
                'message' => 'С праздником! <b>Текст</b>',
            ],
        ], 'approved');

        $this->get(route('gallery.works.show', $work))->assertOk()->assertSeeInOrder([
            '<details class="greeting-block">',
            '<summary>Открыть &lt;сюрприз&gt;</summary>',
            '<p class="greeting-message">С праздником! &lt;b&gt;Текст&lt;/b&gt;</p>',
            '</details>',
        ], false);
    }

    #[TestWith(['pending'])]
    #[TestWith(['rejected'])]
    public function test_unpublished_works_do_not_open_in_the_gallery(string $status): void
    {
        $work = $this->createWork([], $status);

        $response = $this->get(route('gallery.works.show', $work));

        $response->assertNotFound();
    }

    public function test_queue_displays_only_pending_works_with_links_and_actions(): void
    {
        $pending = $this->createWork([], 'pending', 'Работа на проверке');
        $this->createWork([], 'approved', 'Уже принятая работа');
        $this->createWork([], 'rejected', 'Уже отклонённая работа');

        $response = $this->actingAs(User::factory()->create())->get(route('works'));

        $response->assertOk()
            ->assertSeeInOrder([
                '<table',
                'href="'.route('teacher.works.show', $pending).'"',
                'Работа на проверке',
                'action="'.route('teacher.works.status', $pending).'"',
                'Принять работу',
                'Отклонить работу',
            ], false)
            ->assertDontSee('Уже принятая работа')
            ->assertDontSee('Уже отклонённая работа');
    }

    #[TestWith(['approved', 'Работа принята.'])]
    #[TestWith(['rejected', 'Работа отклонена.'])]
    public function test_a_moderation_decision_removes_the_work_from_the_queue(string $status, string $message): void
    {
        $work = $this->createWork();
        $this->actingAs(User::factory()->create());

        $response = $this->post(route('teacher.works.status', $work), ['_method' => 'PATCH', 'status' => $status]);

        $response->assertRedirectToRoute('works')->assertSessionHas('moderation_status', $message);
        $this->assertDatabaseHas('works', ['id' => $work->id, 'status' => $status]);
        $this->get(route('works'))->assertOk()->assertSee('Пока нет работ на проверке');
        $this->get(route('teacher.works.show', $work))->assertOk()->assertDontSee('Принять работу');
        $this->getJson('/api/works')->assertOk()->assertJsonCount($status === 'approved' ? 1 : 0);
    }

    public function test_an_existing_decision_cannot_be_overwritten(): void
    {
        $work = $this->createWork([], 'approved');

        $response = $this->actingAs(User::factory()->create())
            ->patch(route('teacher.works.status', $work), ['status' => 'rejected']);

        $response->assertRedirectToRoute('works')->assertSessionHas('moderation_error');
        $this->assertDatabaseHas('works', ['id' => $work->id, 'status' => 'approved']);
    }

    public function test_a_guest_cannot_moderate_a_work(): void
    {
        $work = $this->createWork();

        $response = $this->patch(route('teacher.works.status', $work), ['status' => 'approved']);

        $response->assertRedirectToRoute('login');
        $this->assertDatabaseHas('works', ['id' => $work->id, 'status' => 'pending']);
    }

    public function test_invalid_moderation_status_is_rejected(): void
    {
        $work = $this->createWork();

        $response = $this->actingAs(User::factory()->create())->from(route('works'))
            ->patch(route('teacher.works.status', $work), ['status' => 'pending']);

        $response->assertRedirectToRoute('works')->assertSessionHasErrors('status');
        $this->assertDatabaseHas('works', ['id' => $work->id, 'status' => 'pending']);
    }

    public function test_a_teacher_can_hide_and_restore_a_published_work_with_its_likes(): void
    {
        $work = $this->createWork([], 'approved');
        $teacher = User::factory()->create();
        $visitor = (string) Str::uuid();
        $work->likes()->create(['visitor_id' => $visitor]);
        $visibilityUrl = route('teacher.works.visibility', $work);
        $publicUrl = route('gallery.works.show', $work);

        $this->actingAs($teacher)->get(route('works', ['status' => 'approved']))
            ->assertOk()->assertSee($work->title)->assertSee('Скрыть из галереи');
        $this->get(route('teacher.works.show', $work))
            ->assertOk()->assertSee('Скрыть из галереи');

        $this->patch($visibilityUrl, ['status' => 'hidden'])
            ->assertRedirectToRoute('works', ['status' => 'approved'])
            ->assertSessionHas('moderation_status', 'Работа скрыта из галереи.');
        $this->assertDatabaseHas('works', ['id' => $work->id, 'status' => 'hidden']);

        $this->actingAsGuest()->withCredentials()->withCookie('workshop_visitor', $visitor);
        $this->getJson('/api/works')->assertOk()->assertExactJson([]);
        $this->get($publicUrl)->assertNotFound();
        $this->deleteJson(route('gallery.works.like', $work))->assertNotFound();

        $this->actingAs($teacher)->get(route('works', ['status' => 'hidden']))
            ->assertOk()->assertSee($work->title)->assertSee('Вернуть в галерею');
        $this->get(route('teacher.works.show', $work))
            ->assertOk()->assertSee('Вернуть в галерею');

        $this->patch($visibilityUrl, ['status' => 'approved'])
            ->assertRedirectToRoute('works', ['status' => 'hidden'])
            ->assertSessionHas('moderation_status', 'Работа возвращена в галерею.');
        $this->assertDatabaseHas('works', ['id' => $work->id, 'status' => 'approved']);
        $this->assertDatabaseHas('work_likes', ['work_id' => $work->id, 'visitor_id' => $visitor]);

        $this->actingAsGuest()->getJson('/api/works')->assertOk()
            ->assertJsonPath('0.id', $work->id)->assertJsonPath('0.likes_count', 1);
        $this->get($publicUrl)->assertOk()->assertSee('Снять лайк');
    }

    public function test_a_guest_cannot_hide_a_published_work(): void
    {
        $work = $this->createWork([], 'approved');

        $this->patch(route('teacher.works.visibility', $work), ['status' => 'hidden'])
            ->assertRedirectToRoute('login');

        $this->assertDatabaseHas('works', ['id' => $work->id, 'status' => 'approved']);
    }

    #[TestWith(['pending', 'hidden'])]
    #[TestWith(['rejected', 'approved'])]
    #[TestWith(['hidden', 'hidden'])]
    public function test_visibility_updates_require_the_expected_previous_status(string $current, string $next): void
    {
        $work = $this->createWork([], $current);

        $this->actingAs(User::factory()->create())
            ->patch(route('teacher.works.visibility', $work), ['status' => $next])
            ->assertSessionHas('moderation_error');

        $this->assertDatabaseHas('works', ['id' => $work->id, 'status' => $current]);
    }

    public function test_visibility_cannot_change_the_moderation_decision(): void
    {
        $work = $this->createWork([], 'approved');

        $this->actingAs(User::factory()->create())
            ->patch(route('teacher.works.visibility', $work), ['status' => 'rejected'])
            ->assertSessionHasErrors('status');

        $this->assertDatabaseHas('works', ['id' => $work->id, 'status' => 'approved']);
    }

    #[TestWith(['approved'])]
    #[TestWith(['hidden'])]
    public function test_a_teacher_can_delete_a_gallery_work_and_its_likes(string $status): void
    {
        $work = $this->createWork([], $status);
        $work->likes()->create(['visitor_id' => (string) Str::uuid()]);
        $deleteUrl = route('teacher.works.destroy', $work);

        $this->actingAs(User::factory()->create())->get(route('works', ['status' => $status]))
            ->assertOk()->assertSee($deleteUrl)->assertSee('Удалить работу');
        $this->get(route('teacher.works.show', $work))
            ->assertOk()->assertSee('Удалить работу');

        $this->delete($deleteUrl)->assertRedirectToRoute('works', ['status' => $status])
            ->assertSessionHas('moderation_status', 'Работа удалена.');

        $this->assertModelMissing($work);
        $this->assertDatabaseMissing('work_likes', ['work_id' => $work->id]);
        $this->get(route('teacher.works.show', $work))->assertNotFound();
        $this->actingAsGuest()->get(route('gallery.works.show', $work))->assertNotFound();
    }

    public function test_a_guest_cannot_delete_a_gallery_work(): void
    {
        $work = $this->createWork([], 'approved');

        $this->delete(route('teacher.works.destroy', $work))->assertRedirectToRoute('login');

        $this->assertModelExists($work);
    }

    public function test_a_work_pending_moderation_cannot_be_deleted_through_the_gallery(): void
    {
        $work = $this->createWork();

        $this->actingAs(User::factory()->create())->delete(route('teacher.works.destroy', $work))
            ->assertRedirectToRoute('works')->assertSessionHas('moderation_error');

        $this->assertModelExists($work);
    }

    private function createWork(array $projectData = [], string $status = 'pending', string $title = 'Моя работа'): Work
    {
        return Work::forceCreate([
            'title' => $title,
            'workshop' => 'about',
            'status' => $status,
            'project_data' => $projectData,
        ]);
    }
}
