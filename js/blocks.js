import { selectBlock } from "./selection.js"
import { makeDraggable } from "./drag.js"
import { canvas, buttonAddHeading, buttonAddText, buttonAddImage, buttonAddButton, buttonDeleteBlock, buttonDuplicateBlock, buttonMoveUp, buttonMoveDown, buttonClearCanvas, editor } from "./elements.js"
import { state } from "./state.js"
import { clearSelection } from "./selection.js"
import { makeEditable } from "./editable.js"

export function setupBlockButtons(onChange) {
    buttonAddHeading.addEventListener("click", () => {
        const newHead = document.createElement("h2")
        newHead.textContent = "Мой заголовок"
        canvas.append(newHead)
        newHead.addEventListener("click", () => {
            selectBlock(newHead)
        })
        makeDraggable(newHead)
        makeEditable(newHead, onChange)
        onChange()

    })
    buttonAddText.addEventListener("click", () => {
        const newText = document.createElement("p")
        newText.textContent = "Здесь будет мой текст"
        canvas.append(newText)
        newText.addEventListener("click", () => {
            selectBlock(newText)
        })
        makeDraggable(newText)
        makeEditable(newText, onChange)
        onChange()
    })

    buttonAddImage.addEventListener("click", () => {
        const newImage = document.createElement("img")
        newImage.src = "images/placeholder.jpg"
        newImage.alt = "Изображение не выбрано"
        canvas.append(newImage)
        newImage.addEventListener("click", () => {
            selectBlock(newImage)
        })
        makeDraggable(newImage)
        onChange()
    })

    buttonAddButton.addEventListener("click", () => {
        const newButton = document.createElement("button")
        newButton.type = "button"
        newButton.textContent = "Нажми меня"
        canvas.append(newButton)
        newButton.addEventListener("click", () => {
            selectBlock(newButton)
        })
        makeDraggable(newButton)
        onChange()
    })
}
export function setupBlockActions(onChange) {
    buttonDuplicateBlock.addEventListener('click', () => {
        if (state.selectedBlock) {
            const copy = state.selectedBlock.cloneNode(true)
            copy.classList.remove("selected")
            canvas.append(copy)
            copy.addEventListener("click", () => {
                selectBlock(copy)
            })
            makeDraggable(copy)
            if (copy.tagName === "H2" || copy.tagName === "P") {
                makeEditable(copy, onChange)
            }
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
                canvas.insertBefore(state.selectedBlock, previousBlock)
            }
        }
        onChange()
    })
    buttonMoveDown.addEventListener("click", () => {
        if (state.selectedBlock) {
            const nextBlock = state.selectedBlock.nextElementSibling
            if (nextBlock) {
                canvas.insertBefore(nextBlock, state.selectedBlock)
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