@if (in_array($work->status, ['pending', 'approved', 'hidden'], true))
    <div class="teacher-work-actions">
        <form method="POST"
            action="{{ route($work->status === 'pending' ? 'teacher.works.status' : 'teacher.works.visibility', $work) }}">
            @csrf
            @method('PATCH')

            <div class="teacher-work-action-buttons">
                @if ($work->status === 'pending')
                    <button type="submit" name="status" value="approved">Принять работу</button>
                    <button type="submit" name="status" value="rejected" class="teacher-work-reject">Отклонить работу</button>
                @elseif ($work->status === 'approved')
                    <button type="submit" name="status" value="hidden">Скрыть из галереи</button>
                @else
                    <button type="submit" name="status" value="approved">Вернуть в галерею</button>
                @endif
            </div>
        </form>

        @if ($work->status !== 'pending')
            <form method="POST" action="{{ route('teacher.works.destroy', $work) }}"
                onsubmit="return confirm('Удалить работу и все её лайки навсегда?')">
                @csrf
                @method('DELETE')
                <button type="submit" class="teacher-work-reject">Удалить работу</button>
            </form>
        @endif
    </div>
@endif
