<?php

namespace App\Http\Controllers;

use App\Models\Work;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class TeacherWorkController extends Controller
{
    private const WORK_LISTS = [
        'pending' => ['tab' => 'На проверке', 'title' => 'Работы на проверке', 'empty' => 'Пока нет работ на проверке'],
        'approved' => ['tab' => 'Опубликованные', 'title' => 'Опубликованные работы', 'empty' => 'Пока нет опубликованных работ'],
        'hidden' => ['tab' => 'Скрытые', 'title' => 'Скрытые работы', 'empty' => 'Пока нет скрытых работ'],
    ];

    public function index(Request $request): View
    {
        $status = $request->query('status');
        if (! is_string($status) || ! isset(self::WORK_LISTS[$status])) {
            $status = 'pending';
        }

        $works = Work::query()
            ->where('status', $status)
            ->orderBy('id')
            ->get(['id', 'title', 'status']);

        return view('teacher.works', ['works' => $works, 'status' => $status, 'lists' => self::WORK_LISTS]);
    }

    public function show(Work $work): View
    {
        $list = isset(self::WORK_LISTS[$work->status]) ? ['status' => $work->status] : [];

        return view('work', [
            'work' => $work,
            'moderating' => true,
            'backToListUrl' => route('works', $list),
        ]);
    }

    public function updateStatus(Request $request, Work $work): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:approved,rejected'],
        ]);
        $status = $validated['status'];

        if (! $this->changeStatus($work, 'pending', $status)) {
            return to_route('works')->with('moderation_error', 'Решение по этой работе уже принято.');
        }

        $message = $status === 'approved' ? 'Работа принята.' : 'Работа отклонена.';

        return to_route('works')->with('moderation_status', $message);
    }

    public function updateVisibility(Request $request, Work $work): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:approved,hidden'],
        ]);
        $status = $validated['status'];
        $previousStatus = $status === 'hidden' ? 'approved' : 'hidden';
        $list = to_route('works', ['status' => $previousStatus]);

        if (! $this->changeStatus($work, $previousStatus, $status)) {
            return $list->with('moderation_error', 'Статус работы уже изменился. Проверьте списки работ.');
        }

        $message = $status === 'hidden' ? 'Работа скрыта из галереи.' : 'Работа возвращена в галерею.';

        return $list->with('moderation_status', $message);
    }

    public function destroy(Work $work): RedirectResponse
    {
        $status = $work->status;
        $isGalleryWork = in_array($status, ['approved', 'hidden'], true);
        $list = to_route('works', $isGalleryWork ? ['status' => $status] : []);

        if (! $isGalleryWork || Work::query()->whereKey($work->getKey())->where('status', $status)->delete() !== 1) {
            return $list->with('moderation_error', 'Удаление доступно для опубликованных и скрытых работ. Проверьте статус работы.');
        }

        return $list->with('moderation_status', 'Работа удалена.');
    }

    private function changeStatus(Work $work, string $previousStatus, string $status): bool
    {
        return Work::query()
            ->whereKey($work->getKey())
            ->where('status', $previousStatus)
            ->update(['status' => $status]) === 1;
    }
}
