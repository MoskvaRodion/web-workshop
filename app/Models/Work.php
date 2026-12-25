<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Work extends Model
{
    #[Scope]
    protected function galleryRanked(Builder $query): void
    {
        $query->where('status', 'approved')
            ->withCount('likes')
            ->orderByDesc('likes_count')
            ->orderBy('id');
    }

    public function likes(): HasMany
    {
        return $this->hasMany(WorkLike::class);
    }

    protected function casts(): array
    {
        return ['project_data' => 'array'];
    }
}
