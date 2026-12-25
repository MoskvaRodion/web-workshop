import { galleryWorks } from "./elements.js"
import { updateLikeButton } from "./likes.js"

const template = document.getElementById("gallery-like-template")
const galleryStatus = document.getElementById("gallery-status")
const likedWorkIds = new Set(JSON.parse(galleryWorks.dataset.likedWorkIds).map(String))
const cardsById = new Map()
let hasLoaded = false

function getWorkCard(work) {
    const id = String(work.id)
    if (cardsById.has(id)) {
        const card = cardsById.get(id)
        const likeButton = card.querySelector("[data-like-url]")
        if (!likeButton.disabled) {
            likeButton.querySelector("[data-like-count]").textContent = work.likes_count
        }
        return card
    }

    const card = document.createElement("article")
    const link = document.createElement("a")
    const like = template.content.cloneNode(true)
    const likeButton = like.querySelector("[data-like-url]")
    card.dataset.workId = id
    card.classList.add("workshop-card", "gallery-work-card")
    link.classList.add("gallery-work-link")
    link.href = galleryWorks.dataset.workUrl + "/" + encodeURIComponent(id)
    likeButton.dataset.likeUrl = link.href + "/like"
    updateLikeButton(likeButton, likedWorkIds.has(id), work.likes_count)

    const title = document.createElement("h2")
    title.textContent = work.title
    link.append(title)
    card.append(link, like)
    // Если работу вернут в галерею, используем прежнюю кнопку с состоянием лайка.
    cardsById.set(id, card)
    return card
}

async function refreshGallery() {
    const response = await fetch("/api/works", { cache: "no-store" })
    if (!response.ok) throw new Error("Ошибка HTTP " + response.status)

    const works = await response.json()
    let nextCard = galleryWorks.firstElementChild
    for (const work of works) {
        const card = getWorkCard(work)
        if (card !== nextCard) galleryWorks.insertBefore(card, nextCard)
        nextCard = card.nextElementSibling
    }
    while (nextCard) {
        const obsoleteCard = nextCard
        nextCard = nextCard.nextElementSibling
        obsoleteCard.remove()
    }

    galleryStatus.hidden = works.length > 0
    galleryStatus.textContent = galleryStatus.hidden ? "" : "Пока нет опубликованных работ."
    hasLoaded = true
}

async function pollGallery(initialLoad = false) {
    try {
        if (initialLoad || !document.hidden) await refreshGallery()
    } catch (error) {
        console.error(error)
        if (!hasLoaded) {
            galleryStatus.hidden = false
            galleryStatus.textContent = "Не удалось загрузить работы. Повторяем попытку…"
        }
    } finally {
        setTimeout(pollGallery, 4000)
    }
}

pollGallery(true)
