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

export function getDropPosition(event, draggedBlock) {
    const column = event.target.closest(".column")
    const container = column && !draggedBlock.classList.contains("columns-block") ? column : canvas
    const nextBlock = Array.from(container.children).find((block) => {
        return block !== draggedBlock && event.clientY < getMiddleY(block)
    }) ?? null

    if (container === draggedBlock.parentElement && nextBlock === draggedBlock.nextElementSibling) {
        return null
    }
    return { container, nextBlock }
}

function showDropIndicator(indicator, { container, nextBlock }) {
    const panelBounds = indicator.parentElement.getBoundingClientRect()
    const containerBounds = container.getBoundingClientRect()
    let lineY = containerBounds.top + 10

    if (nextBlock) {
        const nextTop = nextBlock.getBoundingClientRect().top
        const previousBottom = nextBlock.previousElementSibling?.getBoundingClientRect().bottom ?? nextTop - 8
        lineY = (previousBottom + nextTop) / 2
    } else if (container.lastElementChild) {
        lineY = container.lastElementChild.getBoundingClientRect().bottom + 4
    }

    indicator.style.top = `${lineY - panelBounds.top}px`
    indicator.style.left = `${containerBounds.left - panelBounds.left + 8}px`
    indicator.style.right = `${panelBounds.right - containerBounds.right + 8}px`
    indicator.hidden = false
}

export function setupDropZone(onChange) {
    const indicator = document.createElement("div")
    indicator.className = "drop-indicator"
    indicator.setAttribute("aria-hidden", "true")
    indicator.hidden = true
    canvas.after(indicator)

    function hideDropIndicator() {
        indicator.hidden = true
    }

    canvas.addEventListener("dragover", (event) => {
        const draggedBlock = state.draggedBlock
        if (!draggedBlock) return

        event.preventDefault()
        const position = getDropPosition(event, draggedBlock)
        if (position) {
            showDropIndicator(indicator, position)
        } else {
            hideDropIndicator()
        }
    })
    canvas.addEventListener("dragleave", (event) => {
        if (!canvas.contains(event.relatedTarget)) hideDropIndicator()
    })
    canvas.addEventListener("dragend", hideDropIndicator, true)
    canvas.addEventListener("drop", (event) => {
        hideDropIndicator()
        const draggedBlock = state.draggedBlock
        if (!draggedBlock) return

        event.preventDefault()
        const position = getDropPosition(event, draggedBlock)
        if (position === null) return

        position.container.insertBefore(draggedBlock, position.nextBlock)
        onChange()
    })
}
