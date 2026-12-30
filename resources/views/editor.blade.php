<!DOCTYPE html>
<html lang="ru">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Веб-мастерская ВТК</title>
    <link rel="icon" type="image/svg+xml" href="{{ asset('images/icon/favicon.svg')}}">
    <link rel="stylesheet" href="{{ asset('style/variables.css') }}">
    <link rel="stylesheet" href="{{ asset('style/page-content.css') }}?v={{ filemtime(public_path('style/page-content.css')) }}">
    <link rel="stylesheet" href="{{ asset('style/style.css') }}?v={{ filemtime(public_path('style/style.css')) }}">
    <link rel="stylesheet" href="{{ asset('style/responsive.css') }}?v={{ filemtime(public_path('style/responsive.css')) }}">
    @php
        $editorImports = [];
        foreach (glob(public_path('js/*.js')) as $script) {
            $url = asset('js/'.basename($script));
            $editorImports[$url] = $url.'?v='.filemtime($script);
        }
    @endphp
    <script type="importmap">{!! Illuminate\Support\Js::encode(['imports' => $editorImports]) !!}</script>
    <script src="{{ $editorImports[asset('js/main.js')] }}" type="module"></script>
</head>

<body>
    <header>
        <a class="header-brand" href="{{ route('hub') }}" title="Все мастер-классы">
            <img src="{{asset('images/icon/workshop-logo.svg')}}" alt="" height="56" width="47">
            <h1>Веб-мастерская ВТК</h1>
        </a>

        <div class="header-actions">
            <!-- <button type="button" id="save-project">Сохранить проект</button> -->
            <button type="button" id="buttonHide">Предпросмотр</button>
            <button type="button" id="undo-project" class="history-button" aria-label="Отменить действие"
                title="Отменить действие">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"
                    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                    <path d="m9 4-5 5 5 5" />
                    <path d="M4 9h9a6 6 0 0 1 6 6v3" />
                </svg>
            </button>
            <button type="button" id="redo-project" class="history-button" aria-label="Повторить действие"
                title="Повторить действие">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"
                    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                    <path d="m15 4 5 5-5 5" />
                    <path d="M20 9h-9a6 6 0 0 0-6 6v3" />
                </svg>
            </button>
            <details class="header-menu">
                <summary aria-label="Дополнительные действия" title="Дополнительные действия">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"
                        focusable="false">
                        <circle cx="5" cy="12" r="2" />
                        <circle cx="12" cy="12" r="2" />
                        <circle cx="19" cy="12" r="2" />
                    </svg>
                </summary>
                <div class="header-menu-content">
                    <button type="button" id="download-html">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
                            stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
                            focusable="false">
                            <path d="M12 3v12m-5-5 5 5 5-5M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" />
                        </svg>
                        Скачать HTML
                    </button>
                    @if (request()->query('workshop') === 'postcard')
                        <button type="button" id="download-png">Скачать PNG</button>
                    @endif
                    <button type="button" id="submit-work">Отправить в галерею</button>
                    <button type="button" id="clear-canvas">Очистить страницу</button>
                </div>
            </details>
        </div>
        <p id="project-status" role="status" data-state="idle">Готово к работе</p>

    </header>
    <main class="editor">

        <aside class="blocks-panel" id="blocks-panel">
            <h2>Блоки</h2>
            <button type="button" id="add-heading">Заголовок</button>
            <button type="button" id="add-text">Текст</button>
            <button type="button" id="add-image">Изображение</button>
            <button type="button" id="add-button">Кнопка</button>
            @if (request()->query('workshop') === 'postcard')
                <button type="button" id="add-greeting">Поздравление</button>
            @endif

            <details class="panel-group">
                <summary>Ещё блоки</summary>
                <div class="block-group-items">
                    <button type="button" id="add-subheading">Подзаголовок</button>
                    <button type="button" id="add-list">Список</button>
                    <button type="button" id="add-quote">Цитата</button>
                    <button type="button" id="add-divider">Разделитель</button>
                    <button type="button" id="add-columns">Две колонки</button>
                </div>
            </details>

            <details class="panel-group">
                <summary>Готовые секции</summary>
                <div class="block-group-items">
                    <button type="button" id="add-photo-text">Фото с текстом</button>
                    <button type="button" id="add-cover">Обложка</button>
                    <button type="button" id="add-event-card">Карточка события</button>
                </div>
            </details>
        </aside>

        <section class="canvas-panel">
            <h2 id="canvas-title">Моя страница</h2>
            <p id="workshop-hint" hidden></p>
            <div id="workshop-resume" hidden>
                <p>Есть сохранённая работа</p>
                <button type="button" id="continue-workshop">Продолжить</button>
                <button type="button" id="restart-workshop">Начать с шаблона</button>
            </div>
            <div id="canvas" class="page-content"></div>
        </section>

        <aside class="settings-panel" id="settings-panel">
            <h2>Настройки</h2>
            <div class="page-setting">
                <label for="site-title">Название сайта</label>
                <input type="text" id="site-title" placeholder="Моя страница">
            </div>
            <details class="panel-group appearance-settings">
                <summary>Оформление</summary>
                <div class="page-setting">
                    <label for="page-theme">Тема</label>
                    <select id="page-theme">
                        <option value="">Без темы</option>
                        <option value="classic">Классика</option>
                        <option value="poster">Яркая афиша</option>
                        <option value="postcard">Открытка</option>
                    </select>
                </div>
                <div class="page-setting">
                    <label for="page-background">Фон страницы</label>
                    <input type="color" id="page-background" value="#ffffff">
                </div>
            </details>
            <p id="settings-hint">Выбери блок мышью или клавишей Tab. Нажми Enter, чтобы перейти к его настройкам.</p>

            <div class="text-settings">
                <h3>Текст</h3>
                <label for="block-text">Текст блока</label>
                <textarea id="block-text" placeholder="Сначала выберите блок" cols="20"></textarea>

                <label for="block-color">Цвет текста</label>
                <input type="color" id="block-color">

                <label for="block-size">Размер текста</label>
                <input type="number" id="block-size" min="12" max="96" step="1">

                <div id="block-font-settings" hidden>
                    <label for="block-font">Шрифт</label>
                    <select id="block-font">
                        <option value="Arial, sans-serif">Arial</option>
                        <option value="Georgia, serif">Georgia</option>
                        <option value="Courier New, monospace">Courier New</option>
                    </select>
                </div>

                <label id="block-align-label" for="block-align">Выравнивание текста</label>
                <select id="block-align">
                    <option value="left">Слева</option>
                    <option value="center">По центру</option>
                    <option value="right">Справа</option>
                </select>

                <div id="button-link-settings" hidden>
                    <label for="button-destination">Куда ведёт кнопка</label>
                    <select id="button-destination">
                        <option value="">Без действия</option>
                        <option value="external">Внешняя ссылка</option>
                        <optgroup id="button-sections" label="Разделы страницы" hidden></optgroup>
                    </select>
                    <div id="button-url-settings" hidden>
                        <label for="button-link">Адрес сайта</label>
                        <input type="url" id="button-link" placeholder="https://example.com">
                    </div>
                </div>
            </div>

            <div id="block-layout-settings" hidden>
                <div class="range-setting-label">
                    <label for="block-width">Ширина блока</label>
                    <output id="block-width-value" for="block-width">100 %</output>
                </div>
                <input type="range" id="block-width" min="40" max="100" step="5" value="100">

                <label for="block-position">Положение блока</label>
                <select id="block-position">
                    <option value="left">Слева</option>
                    <option value="center">По центру</option>
                    <option value="right">Справа</option>
                </select>

                <div id="column-ratio-settings" hidden>
                    <label for="column-ratio">Пропорции</label>
                    <select id="column-ratio">
                        <option value="equal">Поровну</option>
                        <option value="left-wide">Левая шире</option>
                        <option value="right-wide">Правая шире</option>
                    </select>
                </div>
            </div>

            <div class="greeting-settings" hidden>
                <label for="greeting-label">Текст кнопки</label>
                <input type="text" id="greeting-label" placeholder="Открыть поздравление">

                <label for="greeting-message">Поздравление</label>
                <textarea id="greeting-message"></textarea>
            </div>

            <div class="image-settings">
                <h3>Изображение</h3>
                <label for="image-alt">Описание изображения</label>
                <input type="text" id="image-alt">

                <label for="image-caption">Подпись под фото</label>
                <input type="text" id="image-caption">

                <label for="image-width">Ширина изображения, px</label>
                <input type="number" id="image-width" min="20" step="1">

                <div class="range-setting-label">
                    <label for="image-radius">Закругление углов</label>
                    <output id="image-radius-value" for="image-radius">0 %</output>
                </div>
                <input type="range" id="image-radius" min="0" max="50" value="0">

                <label for="image-align">Выравнивание изображения</label>
                <select id="image-align">
                    <option value="left">Слева</option>
                    <option value="center">По центру</option>
                    <option value="right">Справа</option>
                </select>

                <label for="image-source">Изображения</label>
                <select id="image-source">
                    <option value="" disabled>Выберите</option>
                    <option value="images/notebook.jpg">Блокнот и карандаш</option>
                    <option value="images/lake.jpg">Озеро</option>
                    <option value="images/branch.jpg">Ветка в вазе</option>
                </select>

                <input type="file" class="image-upload-input" id="image-upload" accept="image/*" aria-describedby="image-upload-hint">
                <label class="image-upload-label" for="image-upload">Загрузить своё фото</label>
                <p class="image-upload-hint" id="image-upload-hint">Можно вставить фото через <kbd>Ctrl+V</kbd> или <kbd>⌘V</kbd>. До 500 КБ.</p>
            </div>

            <div class="block-actions">
                <button type="button" id="delete-block">Удалить</button>
                <button type="button" id="move-up">Выше</button>
                <button type="button" id="move-down">Ниже</button>
                <button type="button" id="duplicate-block">Копировать</button>
            </div>
        </aside>

    </main>
    <footer>
        <p class="footer-info">ГАПОУ ВО «ВТК» | Мастерская «Веб-дизайн и разработка»</p>
        <p class="footer-author">Разработчик: Московкин Р.А.</p>
    </footer>
</body>

</html>
