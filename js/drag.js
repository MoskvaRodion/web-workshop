import { editor, canvas } from "./elements.js"
import { state } from "./state.js"

export function makeDraggable(element) {
    element.draggable = true
    element.addEventListener("dragstart", (event) => {
        event.stopPropagation()
        if (editor.classList.contains("preview-mode")) {
            event.preventDefault()
            return
        }
        state.draggedBlock = element
        element.classList.add("dragging")
    })
    element.addEventListener("dragend", (event) => {
        event.stopPropagation()
        state.draggedBlock = null
        element.classList.remove("dragging")
    })
}

function getMiddleY(element) {
    const { top, height } = element.getBoundingClientRect()
    return top + height / 2
}

export function setupDropZone(onChange) {
    canvas.addEventListener("dragover", (event) => {
        if (state.draggedBlock) {
            event.preventDefault()
        }
    })
    canvas.addEventListener("drop", (event) => {
        const draggedBlock = state.draggedBlock
        if (!draggedBlock) return

        event.preventDefault()
        const targetColumn = event.target.closest(".column")

        if (targetColumn && !draggedBlock.classList.contains("columns-block")) {
            if (targetColumn.children.length === 0) targetColumn.replaceChildren()

            const nextBlock = Array.from(targetColumn.children).find((block) => {
                return block !== draggedBlock && event.clientY < getMiddleY(block)
            })
            targetColumn.insertBefore(draggedBlock, nextBlock ?? null)
            onChange()
            return
        }

        const targetBlock = event.target.closest("#canvas > *")
        if (targetBlock === draggedBlock) return

        let nextBlock = null
        if (targetBlock) {
            nextBlock = event.clientY < getMiddleY(targetBlock) ? targetBlock : targetBlock.nextElementSibling
        }
        canvas.insertBefore(draggedBlock, nextBlock)
        onChange()
    })
}
