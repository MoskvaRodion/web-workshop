<?php

namespace Database\Seeders;

use App\Models\Work;
use App\Models\WorkshopExample;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class WorkshopExamplesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $projects = require __DIR__.'/data/workshop-examples.php';

        DB::transaction(function () use ($projects): void {
            foreach ($projects as $workshop => $project) {
                if (WorkshopExample::query()->whereKey($workshop)->exists()) {
                    continue;
                }

                $work = Work::query()
                    ->where('workshop', $workshop)
                    ->where('status', 'approved')
                    ->where('title', $project['title'])
                    ->get()
                    ->first(fn (Work $candidate): bool => $candidate->project_data == $project)
                    ?? Work::query()->forceCreate([
                        'workshop' => $workshop,
                        'title' => $project['title'],
                        'status' => 'approved',
                        'project_data' => $project,
                    ]);

                $inserted = WorkshopExample::query()->insertOrIgnore([
                    'workshop' => $workshop,
                    'work_id' => $work->id,
                ]);
                if ($inserted === 0 && $work->wasRecentlyCreated) {
                    $work->delete();
                }
            }
        });
    }
}
