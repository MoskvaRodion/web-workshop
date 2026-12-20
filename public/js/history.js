import { buttonUndo, buttonRedo } from "./elements.js";
import { state } from "./state.js";
import { getProjectData, restoreProject, saveProject } from "./storage.js";

const MAX_HISTORY = 50

export function recordHistory() {
    const snapshot = JSON.stringify(getProjectData())
    if (snapshot === state.history[state.historyIndex]) {
        return
    }
    state.history = state.history.slice(0, state.historyIndex + 1)
    state.history.push(snapshot)
    if (state.history.length > MAX_HISTORY) state.history.shift()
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