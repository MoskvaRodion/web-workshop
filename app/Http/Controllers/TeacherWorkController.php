<?php

namespace App\Http\Controllers;

use App\Models\Work;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class TeacherWorkController extends Controller
{
    public function index(): View
    {
        $works = Work::query()
            ->where('status', 'pending')
            ->orderBy('id')
            ->get(['id', 'title']);

        return view('teacher.works', ['works' => $works]);
    }

    public function show(Work $work): View
    {
        return view('work', ['work' => $work, 'moderating' => true]);
    }

    public function updateStatus(Request $request, Work $work): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:approved,rejected'],
        ]);
        $status = $validated['status'];

        $updated = Work::query()
            ->whereKey($work->getKey())
            ->where('status', 'pending')
            ->update(['status' => $status]);

        if ($updated === 0) {
            return to_route('works')->with('moderation_error', 'Решение по этой работе уже принято.');
        }

        $message = $status === 'approved' ? 'Работа принята.' : 'Работа отклонена.';

        return to_route('works')->with('moderation_status', $message);
    }
}
