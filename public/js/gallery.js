import { galleryWorks } from "./elements.js";
import { updateLikeButton } from "./likes.js";

try {
    const template = document.getElementById("gallery-like-template")
    const likedWorkIds = new Set(JSON.parse(galleryWorks.dataset.likedWorkIds).map(String))
    const response = await fetch("/api/works")
    if (!response.ok) throw new Error("Ошибка HTTP " + response.status)

    const works = await response.json()
    if (works.length === 0) {
        galleryWorks.textContent = "Пока нет опубликованных работ."
    }

    for (const work of works) {
        const card = document.createElement("article")
        const link = document.createElement("a")
        const like = template.content.cloneNode(true)
        const likeButton = like.querySelector("[data-like-url]")
        card.dataset.workId = work.id
        card.classList.add("workshop-card", "gallery-work-card")
        link.classList.add("gallery-work-link")
        link.href = galleryWorks.dataset.workUrl + "/" + encodeURIComponent(work.id)
        likeButton.dataset.likeUrl = link.href + "/like"
        updateLikeButton(likeButton, likedWorkIds.has(String(work.id)), work.likes_count)

        const title = document.createElement("h2")
        title.textContent = work.title
        link.append(title)
        card.append(link, like)
        galleryWorks.append(card)
    }
} catch (error) {
    console.error(error)
    galleryWorks.textContent = "Не удалось загрузить работы. Обновите страницу."
}
async function refreshRating() {
    const response = await fetch("/api/works", { cache: "no-store" })
    if (!response.ok) return
    const works = await response.json()
    const cards = []
    for (const work of works) {
        const card = galleryWorks.querySelector(`[data-work-id="${work.id}"]`)
        if (!card) continue
        card.querySelector("[data-like-count]").textContent = work.likes_count
        cards.push(card)
    }
    galleryWorks.append(...cards)
}
async function pollRating() {
    try {
        if (!document.hidden) await refreshRating()
    } finally {
        setTimeout(pollRating, 4000)
    }
}

setTimeout(pollRating, 4000)
