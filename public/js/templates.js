export const aboutTemplate = [
    { tag: "H2", text: "Привет, меня зовут…", style: "" },
    { tag: "P", text: "Расскажи, чем ты увлекаешься", style: "" },
    { tag: "IMG", text: "", style: "width: 180px;", src: "images/notebook.jpg", alt: "Блокнот и карандаш на столе", caption: "Блокнот и карандаш" },
    { tag: "H3", text: "Мои интересы", style: "" },
    { tag: "UL", text: "", style: "", items: ["Фотография", "Настольные игры"] },
    { tag: "H3", text: "Мой мини-проект", style: "" },
    { tag: "P", text: "Расскажи, что ты сделал и чему научился", style: "" },
]
export const posterTemplate = [
    { tag: "H2", text: "Кино под открытым небом", style: "" },
    { tag: "IMG", text: "", style: "width: 240px;", src: "images/lake.jpg", alt: "Озеро и деревья на берегу", caption: "Летний пейзаж" },
    { tag: "P", text: "Суббота, 18:00 · Городской парк", style: "" },
    { tag: "H3", text: "Программа", style: "" },
    { tag: "UL", text: "", style: "", items: ["Сбор гостей", "Показ фильма", "Обсуждение после сеанса"] },
]
export const redesignTemplate = [
    { tag: "BUTTON", text: "Вступить в кружок", style: "" },
    {
        tag: "H2",
        text: "Кружок настольных игр",
        style: "font-size: 40px; color: #b91c1c; text-align: center;",
    },
    {
        tag: "P",
        text: "Хочешь сыграть в любимую настолку или попробовать новую? Приходи к нам после занятий!",
        style: "font-size: 13px; color: #0e7490; text-align: right;",
    },
    {
        tag: "IMG",
        text: "",
        style: "width: 180px; margin-left: auto; margin-right: 0;",
        src: "images/notebook.jpg",
        alt: "Блокнот и карандаш на столе",
    },
    {
        tag: "DIV",
        text: "",
        style: "",
        columns: [
            [
                { tag: "H2", text: "Что взять с собой", style: "font-size: 28px; color: #7e22ce;" },
                { tag: "P", text: "Если есть любимая настолка, захвати её. В кружке тоже есть игры.", style: "" },
            ],
            [
                { tag: "H2", text: "Когда и где", style: "font-size: 18px; color: #9a3412; text-align: right;" },
                { tag: "P", text: "По пятницам в 15:30\nКабинет 210", style: "text-align: right;" },
            ],
        ],
    },
    {
        tag: "P",
        text: "Приходи, даже если ты новичок. Объясним правила и найдём тебе компанию.",
        style: "font-size: 12px;",
    },
]
export const redesignCafeTemplate = [
    { tag: "BUTTON", text: "Посмотреть меню", style: "" },
    { tag: "H2", text: "Кафе „Лимон“", style: "" },
    { tag: "P", text: "Часы работы, Адрес", style: "" },
    { tag: "UL", text: "", style: "", items: ["Кофе", "Чай", "Пирожное"] },
]

export const greetingBlock = {
    tag: "DETAILS",
    text: "Открыть поздравление",
    message: "Пусть сегодня будет повод улыбнуться!",
    style: "",
}

export const postcardTemplate = [
    { tag: "H2", text: "С днём рождения!", style: "text-align: center" },
    { tag: "IMG", text: "", style: "width: 180px; margin-left: auto; margin-right: auto;", src: "images/branch.jpg", alt: "Зелёная ветка в светлой вазе", caption: "Ветка в вазе" },
    greetingBlock,
    { tag: "P", text: "С теплом, Автор", style: "text-align: center" },
]
export const photoTextSection =
{
    tag: "DIV",
    text: "",
    style: "",
    columns: [
        [
            { tag: "IMG", text: "", style: "", src: "images/notebook.jpg", alt: "Блокнот и карандаш на столе" }
        ],
        [
            { tag: "H2", text: "Обо мне", style: "" },
            { tag: "P", text: "Расскажи о себе в двух предложениях", style: "" },
        ],
    ],
}
export const coverSection = [
    {tag: "H2", text: "Название моего сайта", style: ""},
    {tag: "P", text: "Коротко расскажи о себе", style: ""},
    { tag: "IMG", text: "", style: "width: 180px;", src: "images/notebook.jpg", alt: "Блокнот и карандаш на столе" }
]
export const eventCardSection = [
    {tag: "H2", text: "Вечер настольных игр", style: ""},
    {tag: "P", text: "Приглашаем всех на наш вечер игр", style: ""},
    { tag: "UL", text: "", style: "", items: ["Дата", "Время", "Место"] },
    { tag: "BUTTON", text: "Записаться", style: "" },

]
export const workshopTemplates = {
    about: aboutTemplate,
    poster: posterTemplate,
    redesign: redesignTemplate,
    "redesign-cafe": redesignCafeTemplate,
    postcard: postcardTemplate,
}
