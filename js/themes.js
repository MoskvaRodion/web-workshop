import { canvas, pageBackground, pageTheme } from "./elements.js"

const pageThemes = {
    classic: { background: "#ffffff", text: "#1f2937", button: "#135a9f" },
    poster: { background: "#fff4df", text: "#422116", button: "#a43d12" },
    postcard: { background: "#fff0f5", text: "#59243f", button: "#a92461" },
}

export function applyPageTheme(themeId, backgroundColor) {
    const theme = typeof themeId === "string" && Object.hasOwn(pageThemes, themeId) ? pageThemes[themeId] : null
    pageTheme.value = theme ? themeId : ""
    pageBackground.value = backgroundColor ?? theme?.background ?? "#ffffff"
    canvas.style.backgroundColor = pageBackground.value
    canvas.style.setProperty("--page-text-color", theme?.text ?? "")
    canvas.style.setProperty("--page-button-background", theme?.button ?? "")
}
