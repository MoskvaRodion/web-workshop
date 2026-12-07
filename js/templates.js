export const aboutTemplate = [{
    tag: "H2", text: "Привет, меня зовут…", style: ""},
     { tag: "P", text: "Расскажи, чем ты увлекаешься", style: "" }
]
export const posterTemplate = [
    {tag: "H2", text: "Кино под открытым небом", style: ""},
    {tag: "P", text: "Суббота, 18:00 · Городской парк", style: ""},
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
        src: "images/placeholder.jpg",
        alt: "Заглушка для фотографии кружка",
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
export const postcardTemplate = [
    {tag: "H2", text: "С днём рождения!", style: ""},
    {tag: "P", text: "Пусть сегодня будет повод улыбнуться", style: ""},
    { tag: "IMG", text: "", style: "width: 180px;", src: "images/flower.png", alt: "Розовый цветок" }
]
export const workshopTemplates = {
    about: aboutTemplate,
    poster: posterTemplate,
    redesign: redesignTemplate,
    postcard: postcardTemplate,
}
