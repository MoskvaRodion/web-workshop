import { setupPreview } from "./preview.js";
import { clearSelection } from "./selection.js"
import { setupDropZone } from "./drag.js"
import { saveProject, loadProject, restoreProject, getProjectData } from "./storage.js";
import { setupBlockButtons, setupBlockActions } from "./blocks.js"
import { setupSettings } from "./settings.js"
import { buttonHide, editor, canvas, canvasTitle, workshopHint, workshopResume, continueWorkshop, restartWorkshop, buttonSubmitWork, projectStatus } from "./elements.js";
import { recordHistory, setupHistoryControls } from "./history.js";
import { setupHeaderMenu } from "./header-menu.js";
import { setupExport } from "./export.js"
import { state } from "./state.js"
import { workshopTemplates } from "./templates.js";


const params = new URLSearchParams(window.location.search)
const workshop = params.get("workshop")
const workshopTitles = {
    "about": "Сайт обо мне",
    "redesign": "Прокачай плохой сайт",
    "redesign-cafe": `Редизайн кафе "Лимон"`,
    "poster": "Создай афишу события",
    "postcard": "Твоя первая веб-открытка",
}
const workshopHints = {
    "about": "Замени фото. Добавь свои интересы. Расскажи об одном проекте.",
    "redesign": "Перенеси кнопку под описание кружка. Выдели время и место встречи. Подбери читаемые цвета.",
    "redesign-cafe": "Подними название кафе наверх. Укажи часы работы и адрес. Поставь кнопку после меню.",
    "poster": "Выбери обложку для афиши. Укажи дату, время и место. Обнови программу события.",
    "postcard": "Выбери иллюстрацию. Напиши своё поздравление. Подпиши открытку своим именем.",
}
const title = workshopTitles[workshop]
if (typeof title === "string") {
    state.projectStorageKey = `web-workshop-project:${workshop}`
    canvasTitle.textContent = title
}

setupBlockButtons(handleProjectChange)
setupBlockActions(handleProjectChange)
setupSettings(handleProjectChange, saveProject)
setupHistoryControls(handleProjectChange)
setupHeaderMenu()
setupExport()


buttonSubmitWork.addEventListener("click", async () => {
    buttonSubmitWork.disabled = true
    projectStatus.textContent = "Отправляем работу…"
    projectStatus.dataset.state = "idle"
    try {
        const project = getProjectData()
        const payload = {
            title: project.title,
            workshop: workshop,
            project_data: project,
        }
        const response = await fetch('/api/works', { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(payload) })
        const result = await response.json()
        if (response.ok) {
            projectStatus.textContent = "Работа отправлена на проверку"
            projectStatus.dataset.state = "success"
        }
        else if (response.status === 422 && result.errors?.title) {
            projectStatus.textContent = "Укажи название сайта"
            projectStatus.dataset.state = "error"
        }
        else {
            projectStatus.textContent = "Не удалось отправить работу"
            projectStatus.dataset.state = "error"
        }
    }
    catch
    {
        projectStatus.textContent = "Не удалось отправить работу"
        projectStatus.dataset.state = "error"
    }
    finally {
        buttonSubmitWork.disabled = false
    }
})
canvas.addEventListener("click", (event) => {
    if (event.target === canvas) clearSelection()
})

function handleProjectChange() {
    saveProject()
    recordHistory()
}
// buttonSaveProject.addEventListener("click", saveProject)

setupPreview(editor, buttonHide, canvas)
setupDropZone(handleProjectChange)
clearSelection()

const hint = workshopHints[workshop]
if (typeof hint === "string") {
    workshopHint.textContent = hint
    workshopHint.hidden = false
}

const template = workshopTemplates[workshop]

editor.inert = true
const loadResult = await loadProject(handleProjectChange)
if (loadResult !== "loaded" && Array.isArray(template)) {
    restoreProject(template, handleProjectChange)
    if (loadResult === "error") {
        projectStatus.textContent = "Не удалось восстановить черновик. Открыт стартовый шаблон."
    }
}
else if (loadResult === "loaded" && Array.isArray(template)) {
    workshopResume.hidden = false
    continueWorkshop.addEventListener("click", () => {
        workshopResume.hidden = true
    })
    restartWorkshop.addEventListener("click", () => {
        restoreProject(template, handleProjectChange)
        handleProjectChange()
        workshopResume.hidden = true
    })
}
editor.inert = false
recordHistory()
