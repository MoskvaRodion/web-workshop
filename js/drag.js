import { editor, canvas } from "./elements.js"
import { state } from "./state.js"

export function makeDraggable(element) {
    element.draggable = true
    element.addEventListener("dragstart", (event) => {
        if (editor.classList.contains("preview-mode")) {
            event.preventDefault()
            return
        }
        state.draggedBlock = element
        element.classList.add("dragging")
    })
    element.addEventListener("dragend", () => {
        state.draggedBlock = null
        element.classList.remove("dragging")
    })
}
export function setupDropZone(onChange) {
    canvas.addEventListener("dragover", (event) => {
        if (state.draggedBlock) {
            event.preventDefault()
        }
    })
    canvas.addEventListener("drop", (event) => {
        if (state.draggedBlock) {
            event.preventDefault()
            const targetBlock = event.target.closest("#canvas > *") || canvas
            if (targetBlock !== canvas && targetBlock !== state.draggedBlock) {
                const rect = targetBlock.getBoundingClientRect()
                const middleY = rect.top + (rect.height / 2)
                if (event.clientY < middleY) {
                    canvas.insertBefore(state.draggedBlock, targetBlock)
                }
                else {
                    canvas.insertBefore(state.draggedBlock, targetBlock.nextElementSibling)
                }
            }
            else if (targetBlock === canvas) {
                canvas.append(state.draggedBlock)
            }
        }
        onChange()
    })
}