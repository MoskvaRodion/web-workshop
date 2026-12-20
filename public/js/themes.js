import { canvas, pageBackground, pageTheme } from "./elements.js"

export function applyPageTheme(themeId, backgroundColor) {
    pageTheme.value = typeof themeId === "string" ? themeId : ""
    if (pageTheme.selectedIndex === -1) pageTheme.value = ""
    canvas.dataset.pageTheme = pageTheme.value

    const themeBackground = getComputedStyle(canvas).getPropertyValue("--page-theme-background").trim()
    pageBackground.value = backgroundColor ?? (themeBackground || "#ffffff")
    canvas.style.backgroundColor = pageBackground.value
}
