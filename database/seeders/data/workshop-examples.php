<?php

return [
    'about' => [
        'title' => 'Лера · мои первые веб-проекты',
        'theme' => 'classic',
        'backgroundColor' => '#f4f4ff',
        'blocks' => [
            ['tag' => 'H2', 'text' => 'Привет, я Лера!', 'style' => 'font-size: 40px; font-family: Georgia, serif; color: #33345c;'],
            ['tag' => 'P', 'text' => 'Рисую, фотографирую и учусь превращать эскизы в веб-страницы.', 'style' => 'font-size: 19px;'],
            [
                'tag' => 'DIV', 'text' => '', 'style' => '', 'columnRatio' => 'right-wide',
                'columns' => [
                    [
                        [
                            'tag' => 'IMG', 'text' => '', 'src' => 'images/notebook.jpg',
                            'alt' => 'Блокнот и карандаш на рабочем столе',
                            'caption' => 'Здесь начинаются мои эскизы',
                            'style' => 'width: 100%;', 'radius' => 6,
                        ],
                    ],
                    [
                        ['tag' => 'H3', 'text' => 'Что мне нравится', 'style' => 'font-size: 24px; color: #33345c;'],
                        [
                            'tag' => 'UL', 'text' => '', 'style' => '',
                            'items' => ['Гулять с камерой', 'Подбирать цвета', 'Придумывать обложки для проектов'],
                        ],
                        ['tag' => 'BUTTON', 'text' => 'Мой первый проект', 'link' => '#section-0000000000000101', 'style' => ''],
                    ],
                ],
            ],
            ['tag' => 'HR', 'text' => '', 'style' => ''],
            [
                'tag' => 'H3', 'text' => 'Фотоистория одной прогулки',
                'style' => 'font-size: 24px; color: #33345c;',
                'sectionId' => 'section-0000000000000101',
            ],
            [
                'tag' => 'P',
                'text' => 'Я собрала страницу из трёх фотографий и подписала, что заметила в каждом кадре. Больше всего мне понравилось искать порядок, в котором снимки складываются в историю.',
                'style' => 'width: 80%;',
            ],
        ],
    ],
    'redesign' => [
        'title' => 'Кружок настольных игр · пятничная встреча',
        'theme' => 'classic',
        'backgroundColor' => '#edf7f8',
        'blocks' => [
            ['tag' => 'H2', 'text' => 'Кружок настольных игр', 'style' => 'font-size: 38px; color: #18434b;'],
            ['tag' => 'P', 'text' => 'Пятница · 15:30 · кабинет 210', 'style' => 'font-size: 20px; color: #285762;'],
            [
                'tag' => 'DIV', 'text' => '', 'style' => '',
                'columns' => [
                    [
                        [
                            'tag' => 'IMG', 'text' => '', 'src' => 'images/examples/board-games.webp',
                            'alt' => 'Деревянное игровое поле, разноцветные фишки и два кубика',
                            'style' => 'width: 100%;', 'radius' => 5,
                        ],
                    ],
                    [
                        ['tag' => 'H3', 'text' => 'Во что играем', 'style' => 'font-size: 24px; color: #18434b;'],
                        ['tag' => 'P', 'text' => 'Начинаем с коротких игр, потом выбираем настолку на весь вечер. Новичкам объясним правила прямо за столом.', 'style' => ''],
                        ['tag' => 'BUTTON', 'text' => 'Как присоединиться', 'link' => '#section-0000000000000201', 'style' => ''],
                    ],
                ],
            ],
            ['tag' => 'HR', 'text' => '', 'style' => ''],
            [
                'tag' => 'H3', 'text' => 'Как присоединиться', 'style' => 'font-size: 24px; color: #18434b;',
                'sectionId' => 'section-0000000000000201',
            ],
            [
                'tag' => 'UL', 'text' => '', 'style' => '',
                'items' => ['Загляни в кабинет 210 к началу встречи.', 'Можешь принести любимую игру.', 'Можно прийти одному или с друзьями.'],
            ],
        ],
    ],
    'redesign-cafe' => [
        'title' => 'Кафе «Лимон» · домашний лимонад и десерты',
        'theme' => 'poster',
        'backgroundColor' => '#fff9e6',
        'blocks' => [
            ['tag' => 'H2', 'text' => 'Кафе «Лимон»', 'style' => 'font-size: 42px; font-family: Georgia, serif; color: #224637;'],
            ['tag' => 'P', 'text' => 'Домашний лимонад, фильтр-кофе и кусочек пирога к разговору.', 'style' => 'font-size: 19px;'],
            ['tag' => 'BUTTON', 'text' => 'Посмотреть меню', 'link' => '#section-0000000000000301', 'style' => ''],
            [
                'tag' => 'DIV', 'text' => '', 'style' => '',
                'columns' => [
                    [
                        [
                            'tag' => 'H3', 'text' => 'Меню', 'style' => 'font-size: 25px; color: #224637;',
                            'sectionId' => 'section-0000000000000301',
                        ],
                        [
                            'tag' => 'UL', 'text' => '', 'style' => '',
                            'items' => ['Лимонад с мятой — 190 ₽', 'Фильтр-кофе — 160 ₽', 'Лимонный пирог — 220 ₽'],
                        ],
                        ['tag' => 'H3', 'text' => 'Часы работы', 'style' => 'font-size: 23px; color: #224637;'],
                        ['tag' => 'P', 'text' => 'Каждый день с 10:00 до 20:00', 'style' => ''],
                    ],
                    [
                        [
                            'tag' => 'IMG', 'text' => '', 'src' => 'images/examples/lemonade.webp',
                            'alt' => 'Стакан лимонада с мятой и свежие лимоны на столе',
                            'caption' => 'Домашний лимонад с мятой',
                            'style' => 'width: 100%;', 'radius' => 6,
                        ],
                    ],
                ],
            ],
        ],
    ],
    'poster' => [
        'title' => 'Кино под открытым небом',
        'theme' => 'poster',
        'backgroundColor' => '#fff2db',
        'blocks' => [
            ['tag' => 'H2', 'text' => 'Кино под открытым небом', 'style' => 'font-size: 40px; font-family: Georgia, serif;'],
            ['tag' => 'P', 'text' => 'Суббота · 18:00 · городской парк', 'style' => 'font-size: 21px; color: #743719;'],
            [
                'tag' => 'DIV', 'text' => '', 'style' => '', 'columnRatio' => 'left-wide',
                'columns' => [
                    [
                        [
                            'tag' => 'IMG', 'text' => '', 'src' => 'images/lake.jpg',
                            'alt' => 'Летний парк у озера', 'style' => 'width: 100%;', 'radius' => 4,
                        ],
                    ],
                    [
                        ['tag' => 'H3', 'text' => 'Программа', 'style' => 'font-size: 24px;'],
                        [
                            'tag' => 'UL', 'text' => '', 'style' => '',
                            'items' => ['18:00 — сбор гостей', '18:30 — начало показа', '20:00 — обсуждение фильма'],
                        ],
                        ['tag' => 'P', 'text' => 'Вход свободный. Возьми плед и тёплую одежду.', 'style' => ''],
                    ],
                ],
            ],
        ],
    ],
    'postcard' => [
        'title' => 'Открытка «Спасибо, что вдохновляешь»',
        'theme' => 'postcard',
        'backgroundColor' => '#fff1f4',
        'blocks' => [
            [
                'tag' => 'H2', 'text' => 'Спасибо, что вдохновляешь!',
                'style' => 'font-size: 39px; text-align: center; font-family: Georgia, serif;',
            ],
            ['tag' => 'P', 'text' => 'Маленькая открытка с большими словами.', 'style' => 'font-size: 18px; text-align: center;'],
            [
                'tag' => 'IMG', 'text' => '', 'src' => 'images/examples/thank-you.webp',
                'alt' => 'Нарисованный букет коралловых и кремовых цветов на розовой бумаге',
                'style' => 'width: 420px; margin-left: auto; margin-right: auto;', 'radius' => 5,
            ],
            [
                'tag' => 'DETAILS', 'text' => 'Открыть пожелание',
                'message' => 'Спасибо, что помогаешь верить в свои идеи. Пусть у тебя всегда будет время на любимые дела и рядом будут люди, с которыми приятно делиться радостью.',
                'style' => 'width: 80%; margin-left: auto; margin-right: auto;',
            ],
            ['tag' => 'P', 'text' => 'С теплом, Лера', 'style' => 'text-align: center;'],
        ],
    ],
];
