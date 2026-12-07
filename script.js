const events = [
    { id: "engagement", name: "Engagement" },
    { id: "haldi", name: "Haldi" },
    { id: "mehendi", name: "Mehendi" },
    { id: "phere", name: "Phere" },
    { id: "reception", name: "Reception" }
];

const galleryContainer = document.getElementById("event-galleries");

let currentPhotos = [];
let currentPhotoIndex = 0;

// Create photo viewer
const lightbox = document.createElement("div");
lightbox.className = "gallery-lightbox";

lightbox.innerHTML = `
    <button class="lightbox-close" aria-label="Close">&times;</button>
    <button class="lightbox-prev" aria-label="Previous photo">&#10094;</button>
    <img class="lightbox-image" alt="Wedding photo">
    <button class="lightbox-next" aria-label="Next photo">&#10095;</button>
    <a class="lightbox-download" download>Download Photo</a>
`;

document.body.appendChild(lightbox);

const lightboxImage = lightbox.querySelector(".lightbox-image");
const lightboxDownload = lightbox.querySelector(".lightbox-download");

function showPhoto(index) {
    if (!currentPhotos.length) return;

    currentPhotoIndex =
        (index + currentPhotos.length) % currentPhotos.length;

    const photo = currentPhotos[currentPhotoIndex];

    lightboxImage.src = photo;
    lightboxDownload.href = photo;
}

function openPhoto(photos, index) {
    currentPhotos = photos;
    showPhoto(index);
    lightbox.classList.add("active");
}

function closePhoto() {
    lightbox.classList.remove("active");
    lightboxImage.src = "";
}

lightbox.querySelector(".lightbox-close").onclick = closePhoto;

lightbox.querySelector(".lightbox-prev").onclick = () => {
    showPhoto(currentPhotoIndex - 1);
};

lightbox.querySelector(".lightbox-next").onclick = () => {
    showPhoto(currentPhotoIndex + 1);
};

lightbox.addEventListener("click", event => {
    if (event.target === lightbox) closePhoto();
});

document.addEventListener("keydown", event => {
    if (!lightbox.classList.contains("active")) return;

    if (event.key === "Escape") closePhoto();
    if (event.key === "ArrowLeft") showPhoto(currentPhotoIndex - 1);
    if (event.key === "ArrowRight") showPhoto(currentPhotoIndex + 1);
});

// Create a gallery card
function createCard(src, type, photos = [], index = 0) {
    const card = document.createElement("div");
    card.className = "gallery-item";

    card.dataset.search = src.split("/").pop().toLowerCase();

    card.dataset.search = src.split("/").pop().toLowerCase();

    if (type === "photo") {
        const image = document.createElement("img");

        image.src = src;
        image.alt = "Wedding photo";
        image.loading = "lazy";
        image.onclick = function () {
    console.log("Photo clicked:", src);
    openPhoto(photos, index);
};

        card.appendChild(image);
    } else {
        const video = document.createElement("video");

        video.src = src;
        video.controls = true;
        video.preload = "metadata";

        card.appendChild(video);
    }

    const download = document.createElement("a");

    download.href = src;
    download.download = "";
    download.textContent =
        type === "photo" ? "Download Photo" : "Download Video";

    card.appendChild(download);

    return card;
}

// Build each event section
function createEventSection(event, media) {
    const section = document.createElement("section");
    section.className = "event-section";
    section.id = event.id;

    const heading = document.createElement("h2");
    heading.textContent = event.name;

    section.appendChild(heading);
    // Search bar only for Engagement
if (event.id === "engagement") {
    const search = document.createElement("input");

    search.type = "text";
    search.placeholder = "Search Engagement photos and videos...";
    search.className = "engagement-search";

    search.addEventListener("input", () => {
        const query = search.value.toLowerCase().trim();

        section.querySelectorAll(".gallery-item").forEach(card => {
            card.style.display =
                card.dataset.search.includes(query) ? "" : "none";
        });
    });

    section.appendChild(search);
}

    // Photos
    const photoHeading = document.createElement("h3");
    photoHeading.textContent = `Photos (${media.photos.length})`;

    section.appendChild(photoHeading);

    const photoGrid = document.createElement("div");
    photoGrid.className = "event-media-grid";

    media.photos.forEach((photo, index) => {
        photoGrid.appendChild(
            createCard(photo, "photo", media.photos, index)
        );
    });

    if (!media.photos.length) {
        photoGrid.textContent = "No photos added yet.";
    }

    section.appendChild(photoGrid);

    // Videos
    const videoHeading = document.createElement("h3");
    videoHeading.textContent = `Videos (${media.videos.length})`;

    section.appendChild(videoHeading);

    const videoGrid = document.createElement("div");
    videoGrid.className = "event-media-grid";

    media.videos.forEach(video => {
        videoGrid.appendChild(createCard(video, "video"));
    });

    if (!media.videos.length) {
        videoGrid.textContent = "No videos added yet.";
    }

    section.appendChild(videoGrid);

    galleryContainer.appendChild(section);
}

// Load local media.json and Google Drive Engagement gallery
async function loadGallery() {
    try {
        const response = await fetch("./media.json");

        if (!response.ok) {
            throw new Error("media.json could not be loaded.");
        }

        const media = await response.json();

        // Update ONLY Engagement from Google Drive
        try {
            const engagementResponse = await fetch(
                "https://script.google.com/macros/s/AKfycbz-tnlHi3NyAuTyxRI6PNWP_d00zWss-WG0f89zUmlZk5EoUw4rxfMgkfqr22amY12C/exec",
                { cache: "no-store" }
            );

            if (!engagementResponse.ok) {
                throw new Error("Engagement API request failed.");
            }

            const driveData = await engagementResponse.json();
            const engagement = driveData.engagement;

            if (
                !engagement ||
                !Array.isArray(engagement.photos) ||
                !Array.isArray(engagement.videos)
            ) {
                throw new Error("Invalid Engagement API data.");
            }

            media.engagement = {
                photos: engagement.photos,
                videos: engagement.videos
            };

            console.log("Engagement Google Drive gallery loaded.");

        } catch (apiError) {
            console.error(
                "Engagement API error. Using existing media.json:",
                apiError
            );
        }

        galleryContainer.innerHTML = "";

        // Build all five events
        events.forEach(event => {
            const eventMedia = media[event.id] || {
                photos: [],
                videos: []
            };

            createEventSection(event, eventMedia);
        });

    } catch (error) {
        console.error("Gallery loading error:", error);

        galleryContainer.textContent =
            "Gallery could not load. Please check media.json.";
    }
}
async function loadGallery() {
    try {
        const response = await fetch("./media.json");

        if (!response.ok) {
            throw new Error("media.json could not be loaded.");
        }

        const media = await response.json();

        galleryContainer.innerHTML = "";

        events.forEach(event => {
            const eventMedia = media[event.id] || {
                photos: [],
                videos: []
            };

            createEventSection(event, eventMedia);
        });

    } catch (error) {
        console.error("Gallery loading error:", error);
        galleryContainer.textContent =
            "Gallery could not load. Please check media.json and Live Server.";
    }
}

loadGallery();
// SEARCH AND EVENT FILTER
const searchInput = document.getElementById("gallery-search");
const eventFilter = document.getElementById("event-filter");

function filterGallery() {
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedEvent = eventFilter.value;

    document.querySelectorAll(".event-section").forEach(section => {
        const eventMatches =
            selectedEvent === "all" ||
            section.id === selectedEvent;

        let hasVisibleCards = false;

        section.querySelectorAll(".gallery-item").forEach(card => {
            const matchesSearch =
                card.dataset.search.includes(searchText);

            const visible = eventMatches && matchesSearch;

            card.style.display = visible ? "" : "none";

            if (visible) hasVisibleCards = true;
        });

        section.style.display =
            eventMatches && (hasVisibleCards || searchText === "")
                ? ""
                : "none";
    });
}

searchInput.addEventListener("input", filterGallery);
eventFilter.addEventListener("change", filterGallery);
