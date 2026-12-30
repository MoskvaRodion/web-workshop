<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkshopExample extends Model
{
    protected $primaryKey = 'workshop';

    protected $keyType = 'string';

    public $incrementing = false;

    public $timestamps = false;

    public function work(): BelongsTo
    {
        return $this->belongsTo(Work::class);
    }

    #[Scope]
    protected function published(Builder $query): void
    {
        $query->whereHas('work', fn (Builder $work) => $work->where('status', 'approved'));
    }
}
