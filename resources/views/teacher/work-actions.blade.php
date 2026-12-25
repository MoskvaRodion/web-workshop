@if (in_array($work->status, ['pending', 'approved', 'hidden'], true))
    <form class="teacher-work-actions" method="POST"
        action="{{ route($work->status === 'pending' ? 'teacher.works.status' : 'teacher.works.visibility', $work) }}">
        @csrf
        @method('PATCH')

        @if ($work->status === 'pending')
            <button type="submit" name="status" value="approved">Принять работу</button>
            <button type="submit" name="status" value="rejected" class="teacher-work-reject">Отклонить работу</button>
        @elseif ($work->status === 'approved')
            <button type="submit" name="status" value="hidden">Скрыть из галереи</button>
        @else
            <button type="submit" name="status" value="approved">Вернуть в галерею</button>
        @endif
    </form>
@endif
