<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Work extends Model
{
    public function likes(): HasMany
    {
        return $this->hasMany(WorkLike::class);
    }

    protected function casts(): array
    {
        return ['project_data' => 'array'];
    }
}
