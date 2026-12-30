import { buttonUndo, buttonRedo } from "./elements.js";
import { state } from "./state.js";
import { getProjectData, restoreProject, saveProject } from "./storage.js";

const MAX_HISTORY = 50
const MAX_HISTORY_CHARS = 16 * 1024 * 1024

export function recordHistory() {
    const snapshot = JSON.stringify(getProjectData())
    if (snapshot === state.history[state.historyIndex]) {
        return
    }
    state.history = state.history.slice(0, state.historyIndex + 1)
    state.history.push(snapshot)
    let totalLength = state.history.reduce((size, entry) => size + entry.length, 0)
    while (state.history.length > 2 && (state.history.length > MAX_HISTORY || totalLength > MAX_HISTORY_CHARS)) {
        totalLength -= state.history.shift().length
    }
    state.historyIndex = state.history.length - 1
    updateHistoryControls()
}
export function undo(onChange) {
    if (state.historyIndex <= 0) {
        return
    }
    state.historyIndex--
    const projectData = JSON.parse(state.history[state.historyIndex])
    restoreProject(projectData, onChange)
    saveProject()
    updateHistoryControls()
}
export function redo(onChange) {
    if (state.historyIndex >= state.history.length - 1) {
        return
    }
    state.historyIndex++
    const projectData = JSON.parse(state.history[state.historyIndex])
    restoreProject(projectData, onChange)
    saveProject()
    updateHistoryControls()
}
export function setupHistoryControls(onChange) {
    buttonUndo.addEventListener("click", () => {
        undo(onChange)
    })
    buttonRedo.addEventListener("click", () => {
        redo(onChange)
    })
}
export function updateHistoryControls() {
    buttonUndo.disabled = state.historyIndex <= 0
    buttonRedo.disabled = state.historyIndex >= state.history.length - 1
}
