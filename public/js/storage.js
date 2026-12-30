import { canvas, pageBackground, pageTheme, projectStatus, siteTitle } from "./elements.js"
import { clearSelection, setupBlockSelection } from "./selection.js"
import { makeDraggable } from "./drag.js"
import { makeEditable, makeListEditable } from "./editable.js"
import { createColumnsBlock, setColumnRatio } from "./columns.js"
import { state } from "./state.js"
import { createImageBlock, getBlockImage, getImageRadius, setImageRadius } from "./image-block.js"
import { applyPageTheme } from "./themes.js"
import { isSectionId, makeSectionId } from "./links.js"
import { readDraft, writeDraft } from "./draft-db.js"

const SAVING = "Сохраняем черновик…"
let pendingDraft
let saving = false
let legacyDraftKey

function warnBeforeLeaving(event) {
    event.preventDefault()
    event.returnValue = true
}

async function flushDrafts() {
    saving = true
    window.addEventListener("beforeunload", warnBeforeLeaving)
    projectStatus.textContent = SAVING
    projectStatus.dataset.state = "idle"
    let failed = false

    while (pendingDraft) {
        const { key, project } = pendingDraft
        pendingDraft = undefined
        try {
            await writeDraft(key, project)
            failed = false
            if (legacyDraftKey === key) {
                try {
                    localStorage.removeItem(key)
                    legacyDraftKey = undefined
                } catch (error) {
                    console.warn(error)
                }
            }
        } catch (error) {
            failed = true
            console.error(error)
        }
    }
    saving = false

    if (failed) {
        projectStatus.textContent = "Ошибка сохранения черновика. Скачай HTML перед закрытием."
        projectStatus.dataset.state = "error"
        return
    }

    window.removeEventListener("beforeunload", warnBeforeLeaving)
    if (projectStatus.textContent === SAVING) {
        projectStatus.textContent = "Изменения сохранены"
        projectStatus.dataset.state = "success"
    }
}

export function saveProject() {
    pendingDraft = { key: state.projectStorageKey, project: getProjectData() }
    if (!saving) void flushDrafts()
}

async function readSavedProject(key) {
    let stored
    let databaseError
    try {
        stored = await readDraft(key)
    } catch (error) {
        databaseError = error
    }

    if (stored !== undefined) return stored

    const legacy = localStorage.getItem(key)
    if (legacy !== null) {
        const project = JSON.parse(legacy)
        legacyDraftKey = key
        return project
    }
    if (databaseError) throw databaseError
    return undefined
}

export async function loadProject(onChange) {
    try {
        const draft = await readSavedProject(state.projectStorageKey)
        if (draft !== undefined) {
            const project = normalizeProjectData(draft)
            const allowedTags = ["H2", "H3", "P", "IMG", "BUTTON", "DIV", "HR", "UL", "BLOCKQUOTE", "DETAILS"]
            project.blocks.forEach((blockData) => {
                if (!blockData || typeof (blockData) !== "object" || !allowedTags.includes(blockData.tag)) {
                    throw new Error("Некорректный блок проекта")
                }
                if (typeof blockData.text !== "string" || typeof blockData.style !== "string") {
                    throw new Error("Некорректные данные блока")
                }
                if (blockData.tag === "IMG" && (typeof (blockData.alt) !== "string" || typeof (blockData.src) !== "string")) {
                    throw new Error("Некорректные данные изображения")
                }
            })

            restoreProject(project, onChange)
            projectStatus.textContent = "Проект восстановлен"
            projectStatus.dataset.state = "success"
            return "loaded"
        }
        return "missing"
    }
    catch (error) {
        projectStatus.textContent = "Не удалось загрузить сохранённый проект"
        projectStatus.dataset.state = "error"
        console.error(error)
        return "error"
    };

}
export function getBlockData(element) {
    const image = getBlockImage(element)
    const obj = {
        tag: element.tagName,
        text: element.textContent,
        style: element.style.cssText,
        src: element.getAttribute("src"),
        alt: element.getAttribute("alt"),
    }
    if (element.tagName === "UL") {
        obj.items = Array.from(element.children, item => item.textContent)
    }
    if (element.tagName === "BUTTON") {
        obj.link = element.dataset.link ?? ""
    }
    if (element.matches("h2, h3")) {
        obj.sectionId = element.id
    }
    if (element.tagName === "DETAILS") {
        obj.text = element.querySelector("summary").textContent
        obj.message = element.querySelector(".greeting-message").textContent
    }
    if (image) {
        obj.tag = "IMG"
        obj.src = image.getAttribute("src")
        obj.alt = image.getAttribute("alt")
        obj.caption = image.dataset.caption ?? ""
        const radius = getImageRadius(image)
        if (radius > 0) obj.radius = radius
    }
    if (element.classList.contains("columns-block")) {
        if (element.dataset.columnRatio) obj.columnRatio = element.dataset.columnRatio
        obj.columns = []
        for (const column of element.children) {
            const blocks = Array.from(column.children).map(getBlockData)
            obj.columns.push(blocks)
        }
    }
    return obj
}

export function copyBlockData(element) {
    const data = getBlockData(element)
    const sectionIds = new Map()
    const buttons = []

    function collectLinks(block) {
        if (block.sectionId) {
            const newId = makeSectionId()
            sectionIds.set(block.sectionId, newId)
            block.sectionId = newId
        }
        if (block.tag === "BUTTON") buttons.push(block)
        for (const column of block.columns ?? []) {
            column.forEach(collectLinks)
        }
    }

    collectLinks(data)
    for (const button of buttons) {
        if (!button.link.startsWith("#")) continue
        const sectionId = sectionIds.get(button.link.slice(1))
        if (sectionId) button.link = `#${sectionId}`
    }
    return data
}

export function getProjectData() {
    const blocks = Array.from(canvas.children)
    const projectData = []
    blocks.forEach((element) => {
        projectData.push(getBlockData(element))
    })
    return {
        blocks: projectData,
        backgroundColor: pageBackground.value,
        theme: pageTheme.value,
        title: siteTitle.value,
    }
}
export function createBlockFromData(blockData, onChange) {
    let element
    if (blockData.tag === "DIV") {
        element = createColumnsBlock()
        setColumnRatio(element, blockData.columnRatio)
        if (Array.isArray(blockData.columns)) {
            Array.from(element.children).forEach((column, index) => {
                const savedBlocks = blockData.columns[index]
                if (!Array.isArray(savedBlocks) || savedBlocks.length === 0) return
                column.replaceChildren()
                savedBlocks.forEach((childData) => {
                    const restoredBlock = createBlockFromData(childData, onChange)
                    column.append(restoredBlock)
                })
            })
        }
    } else if (blockData.tag === "DETAILS") {
        element = document.createElement("details")
        element.className = "greeting-block"
        const label = document.createElement("summary")
        label.textContent = blockData.text || "Открыть поздравление"
        const message = document.createElement("p")
        message.className = "greeting-message"
        message.textContent = typeof blockData.message === "string" ? blockData.message : ""
        element.append(label, message)
    } else if (blockData.tag === "UL") {
        element = document.createElement("ul")
        const items = Array.isArray(blockData.items) && blockData.items.length > 0
            ? blockData.items
            : (blockData.text ?? "").split("\n").filter(Boolean)

        for (const elem of items) {
            const newLi = document.createElement("li")
            newLi.textContent = elem
            element.append(newLi)
        }
    } else {
        element = document.createElement(blockData.tag)
        element.textContent = blockData.text
    }
    if (blockData.tag === "IMG") {
        element.src = blockData.src
        element.alt = blockData.alt
        element.dataset.caption = blockData.caption ?? ""
        setImageRadius(element, blockData.radius)
        element = createImageBlock(element)
    }
    element.style.cssText = blockData.style
    if (blockData.tag === "BUTTON") {
        element.type = "button"
        element.dataset.link = blockData.link ?? ""
    }
    if (element.matches("h2, h3")) {
        element.id = isSectionId(blockData.sectionId) ? blockData.sectionId : makeSectionId()
        element.tabIndex = -1
    }
    setupBlockSelection(element)
    makeDraggable(element)
    if (blockData.tag === "UL") {
        makeListEditable(element, onChange)
    }
    if (blockData.tag === "H2" || blockData.tag === "H3" || blockData.tag === "P" || blockData.tag === "BLOCKQUOTE") {
        makeEditable(element, onChange)
    }
    return element
}
export function normalizeProjectData(projectData) {
    if (Array.isArray(projectData)) {
        return { blocks: projectData, backgroundColor: "#ffffff" }
    }
    if (projectData && Array.isArray(projectData.blocks)) {
        return projectData
    }
    else {
        throw new Error("Некорректный формат проекта")
    }
}
export function restoreProject(projectData, onChange) {
    const project = normalizeProjectData(projectData)
    applyPageTheme(project.theme, project.backgroundColor)
    siteTitle.value = project.title ?? ""

    clearSelection()
    canvas.replaceChildren()
    project.blocks.forEach((blockData) => {
        const element = createBlockFromData(blockData, onChange)
        canvas.append(element)
    })
}
