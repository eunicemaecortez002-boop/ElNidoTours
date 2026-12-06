// Boat photos and Moments at Sea
(function () {
    const boats = [
        ["Traditional Outrigger Filipino Boat", "Classic island-hopping experience.", "traditional outrigger filipino boat.jpg"],
        ["Premium 2-Deck Boat", "Spacious option for groups.", "premium 2 deck boat.jpg"],
        ["Speedboat Island Hopping", "An option for shorter transfers.", "speedboat island hoping.jpg"],
        ["Catamaran Boat", "A comfortable sailing experience.", "catamaran boat.jpg"]
    ];

    function loadExtraImages() {
        const boatList = document.getElementById("boatList");
        const momentsList = document.getElementById("momentsList");

        if (boatList) {
            boatList.replaceChildren();
            boats.forEach(([name, description, filename]) => {
                const card = document.createElement("article");
                card.className = "spot-card";
                const img = document.createElement("img");
                img.src = "images/boat/" + encodeURIComponent(filename);
                img.alt = name;
                img.style.cssText = "width:100%;height:200px;object-fit:cover;display:block";
                img.loading = "lazy";
                const title = document.createElement("h3");
                title.textContent = name;
                const text = document.createElement("p");
                text.textContent = description;
                card.append(img, title, text);
                boatList.append(card);
            });
        }

        if (momentsList) {
            const photos = Array.from({length: 8}, (_, i) => "images/moments/moment" + (i + 1) + ".png");
            momentsList.replaceChildren();
            photos.forEach((path, index) => {
                const img = document.createElement("img");
                img.src = path;
                img.alt = "El Nido travel moment " + (index + 1);
                img.loading = "lazy";
                if (typeof openViewer === "function" && document.getElementById("photoViewer")) {
                    img.style.cursor = "zoom-in";
                    img.addEventListener("click", () => openViewer("Moments at Sea", photos, index));
                }
                momentsList.append(img);
            });
        }

        // Keep existing tour highlights; add them only if missing.
        fetch("destinations.json").then(response => {
            if (!response.ok) throw new Error("Destinations unavailable");
            return response.json();
        }).then(data => {
            document.querySelectorAll(".package-card").forEach(card => {
                const button = card.querySelector(".package-explore");
                if (!button || card.querySelector(".package-highlights") || card.querySelector("ul")) return;
                const list = document.createElement("ul");
                list.className = "package-highlights";
                data.filter(d => d.tour === card.dataset.package).forEach(d => {
                    const item = document.createElement("li");
                    item.textContent = d.name;
                    list.append(item);
                });
                button.before(list);
            });
        }).catch(console.warn);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", loadExtraImages, {once: true});
    } else {
        loadExtraImages();
    }
})();
