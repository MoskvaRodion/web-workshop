<?php

namespace App\Http\Controllers;

use App\Models\Work;
use App\Models\WorkLike;
use App\Models\WorkshopExample;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Str;

class GalleryWorkController extends Controller
{
    private const VISITOR_COOKIE = 'workshop_visitor';

    public function show(Request $request, Work $work): Response
    {
        abort_unless($work->status === 'approved', 404);

        $workIds = Work::query()->select('id')->galleryRanked()->pluck('id')->all();
        $position = array_search($work->getKey(), $workIds, true);
        abort_if($position === false, 404);

        $visitorId = $this->visitorId($request);
        $work->loadCount('likes');
        $liked = $visitorId !== null && $work->likes()->where('visitor_id', $visitorId)->exists();
        $isExample = $request->boolean('example') && WorkshopExample::query()
            ->whereKey($work->workshop)
            ->where('work_id', $work->id)
            ->exists();

        return $this->withVisitorCookie(response()->view('work', [
            'work' => $work,
            'moderating' => false,
            'liked' => $liked,
            'isExample' => $isExample,
            'position' => $position + 1,
            'total' => count($workIds),
            'previous' => $workIds[$position - 1] ?? null,
            'next' => $workIds[$position + 1] ?? null,
        ]), $visitorId);
    }

    public function index(Request $request): Response
    {
        $visitorId = $this->visitorId($request);
        $likedWorkIds = $visitorId === null
            ? []
            : WorkLike::query()->where('visitor_id', $visitorId)->pluck('work_id')->all();

        return $this->withVisitorCookie(response()->view('gallery', ['likedWorkIds' => $likedWorkIds]), $visitorId);
    }

    public function redirectPresentation(?Work $work = null): RedirectResponse
    {
        if ($work === null) {
            return to_route('gallery');
        }

        abort_unless($work->status === 'approved', 404);

        return to_route('gallery.works.show', $work);
    }

    public function like(Request $request, Work $work): JsonResponse
    {
        abort_unless($work->status === 'approved', 404);

        $visitorId = $this->visitorId($request);
        abort_if($visitorId === null, 422);

        $liked = $request->isMethod('POST');
        if ($liked) {
            $work->likes()->firstOrCreate(['visitor_id' => $visitorId]);
        } else {
            $work->likes()->where('visitor_id', $visitorId)->delete();
        }

        return response()->json(['liked' => $liked, 'likes_count' => $work->likes()->count()]);
    }

    private function visitorId(Request $request): ?string
    {
        $visitorId = $request->cookie(self::VISITOR_COOKIE);

        return is_string($visitorId) && Str::isUuid($visitorId) ? $visitorId : null;
    }

    private function withVisitorCookie(Response $response, ?string $visitorId): Response
    {
        if ($visitorId === null) {
            $response->cookie(self::VISITOR_COOKIE, (string) Str::uuid(), 43_200);
        }

        return $response;
    }
}
