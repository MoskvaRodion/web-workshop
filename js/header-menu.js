import { buttonClearCanvas, headerMenu } from "./elements.js";

export function setupHeaderMenu(){
    buttonClearCanvas.addEventListener("click", ()=>{
        headerMenu.open = false
    })
}