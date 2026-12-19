import { setupPreview } from "./preview.js";
import { clearSelection } from "./selection.js"
import { setupDropZone } from "./drag.js"
import { saveProject, loadProject, restoreProject } from "./storage.js";
import { setupBlockButtons, setupBlockActions } from "./blocks.js"
import { setupSettings } from "./settings.js"
import { buttonHide, editor, canvas, canvasTitle, workshopHint } from "./elements.js";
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
    "redesign-cafe": "Редизайн кафе „Лимон“",
    "poster": "Создай афишу события",
    "postcard": "Твоя первая веб-открытка",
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

canvas.addEventListener("click", (event) => {
    if (event.target === canvas) clearSelection()
})

function handleProjectChange(){
    saveProject()
    recordHistory()
}
// buttonSaveProject.addEventListener("click", saveProject)

setupPreview(editor, buttonHide, canvas)
setupDropZone(handleProjectChange)
clearSelection()

const template = workshopTemplates[workshop]

const loadResult = loadProject(handleProjectChange)
if (loadResult === "missing" && Array.isArray(template)) {
    restoreProject(template, handleProjectChange)
}
if (workshop === "redesign" || workshop === "redesign-cafe") {
    workshopHint.textContent = "Перетащи кнопку под описание, выровняй текст и подбери цвета. Когда закончишь, открой меню «⋯» и нажми «Скачать HTML»."
    workshopHint.hidden = false
}
recordHistory()
