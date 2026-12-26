import { makeDraggable } from "./drag.js"
import {
    canvas, buttonAddHeading, buttonAddSubheading, buttonAddText, buttonAddImage, buttonAddButton, buttonAddGreeting,
    buttonDeleteBlock, buttonDuplicateBlock, buttonMoveUp, buttonMoveDown, buttonClearCanvas,
    buttonAddColumns, buttonAddDivider, buttonAddList, buttonAddQuote, buttonAddPhotoText, buttonAddCover, buttonAddEventCard,
} from "./elements.js"
import { state } from "./state.js"
import { clearSelection, setupBlockSelection } from "./selection.js"
import { makeEditable, makeListEditable } from "./editable.js"
import { createColumnsBlock } from "./columns.js"
import { copyBlockData, createBlockFromData } from "./storage.js"
import { createImageBlock } from "./image-block.js"
import { coverSection, eventCardSection, greetingBlock, photoTextSection } from "./templates.js"

export function setupBlockButtons(onChange) {
    function addHeading(tag, text) {
        const heading = createBlockFromData({ tag, text, style: "" }, onChange)
        canvas.append(heading)
        onChange()
    }

    buttonAddHeading.addEventListener("click", () => addHeading("H2", "Мой заголовок"))
    buttonAddSubheading.addEventListener("click", () => addHeading("H3", "Мой подзаголовок"))
    buttonAddText.addEventListener("click", () => {
        const newText = document.createElement("p")
        newText.textContent = "Здесь будет мой текст"
        canvas.append(newText)
        setupBlockSelection(newText)
        makeDraggable(newText)
        makeEditable(newText, onChange)
        onChange()
    })
    buttonAddList.addEventListener("click", ()=>{
        const newList = document.createElement("ul")
        const subElements = ["Первый пункт", "Второй пункт", "Третий пункт"]
        for (const elem of subElements) {
            const newLi = document.createElement("li")
            newLi.textContent = elem
            newList.append(newLi)
        }
        canvas.append(newList)
        setupBlockSelection(newList)
        makeDraggable(newList)
        makeListEditable(newList, onChange)
        onChange()
    })
    buttonAddImage.addEventListener("click", () => {
        const newImage = document.createElement("img")
        newImage.src = "images/placeholder.jpg"
        newImage.alt = "Изображение не выбрано"
        const imageBlock = createImageBlock(newImage)
        canvas.append(imageBlock)
        setupBlockSelection(imageBlock)
        makeDraggable(imageBlock)
        onChange()
    })

    buttonAddButton.addEventListener("click", () => {
        const newButton = document.createElement("button")
        newButton.type = "button"
        newButton.textContent = "Нажми меня"
        canvas.append(newButton)
        setupBlockSelection(newButton)
        makeDraggable(newButton)
        onChange()
    })
    buttonAddGreeting?.addEventListener("click", () => {
        canvas.append(createBlockFromData(greetingBlock, onChange))
        onChange()
    })
    buttonAddDivider.addEventListener("click", () => {
        const newHr = document.createElement("hr")
        canvas.append(newHr)
        setupBlockSelection(newHr)
        makeDraggable(newHr)
        onChange()
    })
    buttonAddQuote.addEventListener("click", () => {
        const newQuote = document.createElement("blockquote")
        newQuote.textContent = "Здесь будет моя цитата"
        canvas.append(newQuote)
        setupBlockSelection(newQuote)
        makeDraggable(newQuote)
        makeEditable(newQuote, onChange)
        onChange()
    })
    buttonAddColumns.addEventListener("click", () => {
        const newColumns = createColumnsBlock()
        canvas.append(newColumns)
        setupBlockSelection(newColumns)
        makeDraggable(newColumns)
        onChange()
    })
    buttonAddPhotoText.addEventListener("click", ()=>{
        const newElem = createBlockFromData(photoTextSection, onChange)
        canvas.append(newElem)
        onChange()
    })
    buttonAddCover.addEventListener("click", ()=>{
        for (const element of coverSection) {
             const newElem = createBlockFromData(element, onChange)
             canvas.append(newElem)
        }
        onChange()
    })
    buttonAddEventCard.addEventListener("click", ()=>{
        for (const element of eventCardSection) {
             const newElem = createBlockFromData(element, onChange)
             canvas.append(newElem)
        }
        onChange()
    })
}
export function setupBlockActions(onChange) {
    buttonDuplicateBlock.addEventListener('click', () => {
        if (state.selectedBlock) {
            const copy = createBlockFromData(copyBlockData(state.selectedBlock), onChange)
            state.selectedBlock.parentElement.append(copy)
        }
        onChange()
    })
    buttonDeleteBlock.addEventListener("click", () => {
        if (state.selectedBlock) {
            state.selectedBlock.remove()
            clearSelection()
        }
        onChange()
    })
    buttonMoveUp.addEventListener("click", () => {
        if (state.selectedBlock) {
            const previousBlock = state.selectedBlock.previousElementSibling
            if (previousBlock) {
                state.selectedBlock.parentElement.insertBefore(state.selectedBlock, previousBlock)
            }
        }
        onChange()
    })
    buttonMoveDown.addEventListener("click", () => {
        if (state.selectedBlock) {
            const nextBlock = state.selectedBlock.nextElementSibling
            if (nextBlock) {
                state.selectedBlock.parentElement.insertBefore(nextBlock, state.selectedBlock)
            }
        }
        onChange()
    })
    buttonClearCanvas.addEventListener("click", () => {
        canvas.replaceChildren()
        clearSelection()
        onChange()
    })

}
