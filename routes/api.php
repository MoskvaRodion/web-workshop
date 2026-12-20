<?php

use App\Models\Work;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/works', function (Request $request) {
    $workshop = $request->query('workshop');
    $query = Work::query()->where('status', 'approved');

    if (is_string($workshop) && $workshop !== '') {
        $query->where('workshop', $workshop);
    }

    $works = $query->select(['id', 'title', 'workshop'])
        ->withCount('likes')
        ->orderByDesc('likes_count')
        ->orderBy('id')
        ->get();

    return response()->json($works);
});

Route::post('/works', function (Request $request) {
    $validated = $request->validate([
        'title' => ['required', 'string', 'max:255'],
        'workshop' => ['required', 'string', 'in:about,redesign,redesign-cafe,poster,postcard'],
        'project_data' => ['required', 'array'],
    ]);
    $work = new Work;
    $work->title = $validated['title'];
    $work->workshop = $validated['workshop'];
    $work->project_data = $validated['project_data'];
    $work->save();
    $work->refresh();

    return response()->json(['id' => $work->id, 'status' => $work->status], 201);
});
