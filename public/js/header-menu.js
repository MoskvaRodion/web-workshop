import { buttonClearCanvas, headerMenu } from "./elements.js";

export function setupHeaderMenu() {
    buttonClearCanvas.addEventListener("click", () => {
        headerMenu.open = false
    })
    document.addEventListener("click", (event) => {
        if (!headerMenu.contains(event.target)) {
            headerMenu.open = false
        }
    })
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            headerMenu.open = false
        }
    })
}