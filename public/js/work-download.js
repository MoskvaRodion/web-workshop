import { setupPngDownload } from "./png-export.js"

const button = document.getElementById("download-work-png")
setupPngDownload(button, document.querySelector(".work-preview"), () => document.title)
