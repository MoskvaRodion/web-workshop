import { setupPreview } from "./preview.js";
import { clearSelection } from "./selection.js"
import { setupDropZone } from "./drag.js"
import { saveProject, loadProject } from "./storage.js";
import { setupBlockButtons, setupBlockActions } from "./blocks.js"
import { setupSettings } from "./settings.js"
import { buttonHide, editor, canvas,buttonUndo } from "./elements.js";
import { recordHistory, setupHistoryControls, undo } from "./history.js";
import { setupHeaderMenu } from "./header-menu.js";


setupBlockButtons(handleProjectChange)
setupBlockActions(handleProjectChange)
setupSettings(handleProjectChange, saveProject)
setupHistoryControls(handleProjectChange)
setupHeaderMenu()

canvas.addEventListener("click", (event) => {
    if (event.target === canvas) clearSelection()
})

function handleProjectChange(){
    saveProject()
    recordHistory()
}
// buttonSaveProject.addEventListener("click", saveProject)

setupPreview(editor, buttonHide)
setupDropZone(handleProjectChange)
clearSelection()
loadProject(handleProjectChange)
recordHistory()