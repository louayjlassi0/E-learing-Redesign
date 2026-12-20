<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Internship extends Model
{
    protected $fillable = ['title', 'company', 'location', 'mode', 'duration', 'skills', 'description', 'status'];

    public const MODES = ['Remote', 'Hybrid', 'On-site'];

    protected function casts(): array
    {
        return ['skills' => 'array'];
    }

    public function poster(): BelongsTo
    {
        return $this->belongsTo(User::class, 'posted_by');
    }

    public function applications(): HasMany
    {
        return $this->hasMany(Application::class);
    }

    public function scopeOpen(Builder $query): Builder
    {
        return $query->where('status', 'open');
    }

    public function toCard(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'company' => $this->company,
            'location' => $this->location,
            'mode' => $this->mode,
            'duration' => $this->duration,
            'skills' => $this->skills ?? [],
            'description' => $this->description,
            'posted' => $this->created_at?->diffForHumans(),
        ];
    }
}
