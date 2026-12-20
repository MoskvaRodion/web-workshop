<form class="teacher-work-actions" method="POST" action="{{ route('teacher.works.status', $work) }}">
    @csrf
    @method('PATCH')
    <button type="submit" name="status" value="approved">Принять работу</button>
    <button type="submit" name="status" value="rejected" class="teacher-work-reject">Отклонить работу</button>
</form>
