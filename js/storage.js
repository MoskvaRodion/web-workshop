import { canvas, projectStatus } from "./elements.js"
import { selectBlock, clearSelection } from "./selection.js"
import { makeDraggable } from "./drag.js"
import { makeEditable } from "./editable.js"



export function saveProject() {
    try {
        const projectData = getProjectData()
        const projectJson = JSON.stringify(projectData)
        localStorage.setItem("web-workshop-project", projectJson)
        projectStatus.textContent = "Изменения сохранены";
        projectStatus.dataset.state = "success"
    }
    catch (error) {
        projectStatus.textContent = "Не удалось сохранить проект. Не закрывайте страницу."
        projectStatus.dataset.state = "error"
        console.error(error)
    }
}
export function loadProject(onChange) {
    try {
        const projectJson = localStorage.getItem("web-workshop-project")
        if (projectJson) {
            const projectData = JSON.parse(projectJson)
            if (!Array.isArray(projectData)){
                throw new Error("Некорректный формат проекта")
            }
            const allowedTags = ["H2", "P", "IMG", "BUTTON"]
            projectData.forEach((blockData)=>{
                if (!blockData || typeof(blockData) !== "object" || !allowedTags.includes(blockData.tag)){
                    throw new Error("Некорректный блок проекта")
                }
                if(typeof blockData.text !== "string" || typeof blockData.style !== "string"){
                    throw new Error("Некорректные данные блока")
                }
                if(blockData.tag === "IMG" && (typeof(blockData.alt) !== "string" || typeof(blockData.src) !== "string")){
                    throw new Error("Некорректные данные изображения")
                }
            })
            restoreProject(projectData, onChange)
            projectStatus.textContent = "Проект восстановлен"
            projectStatus.dataset.state = "success"
        }
    }
    catch (error) {
        projectStatus.textContent = "Не удалось загрузить сохранённый проект"
        projectStatus.dataset.state = "error"
        console.error(error)
    };

}
export function getProjectData() {
    const blocks = Array.from(canvas.children)
    const projectData = []
    blocks.forEach((element) => {
        const obj = {
            tag: element.tagName,
            text: element.textContent,
            style: element.style.cssText,
            src: element.getAttribute("src"),
            alt: element.getAttribute("alt")
        }
        projectData.push(obj)
    })
    return projectData
}
export function restoreProject(projectData, onChange) {
    clearSelection()
    canvas.replaceChildren()
    projectData.forEach((blockData) => {
        const element = document.createElement(blockData.tag)
        element.textContent = blockData.text
        element.style.cssText = blockData.style
        if (blockData.tag === "IMG") {
            element.src = blockData.src
            element.alt = blockData.alt
        }
        if (blockData.tag === "BUTTON") {
            element.type = "button"
        }
        canvas.append(element)
        element.addEventListener("click", () => {
            selectBlock(element)
        })
        makeDraggable(element)
        if (blockData.tag === "H2" || blockData.tag === "P") {
            makeEditable(element, onChange)
        }
    })
}