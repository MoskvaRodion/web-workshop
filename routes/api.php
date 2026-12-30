<?php

use App\Models\Work;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Validation\Rule;

Route::get('/works', function (Request $request) {
    $workshop = $request->query('workshop');
    $query = Work::query()->select(['id', 'title', 'workshop'])->galleryRanked();

    if (is_string($workshop) && $workshop !== '') {
        $query->where('workshop', $workshop);
    }

    return response()->json($query->get());
});

Route::post('/works', function (Request $request) {
    $validated = $request->validate([
        'title' => ['required', 'string', 'max:255'],
        'workshop' => ['required', 'string', Rule::in(array_keys(config('workshops')))],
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
