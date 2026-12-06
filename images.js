// Display the existing local photo collection
async function loadExtraImages() {
    const boatList = document.getElementById("boatList");
    const momentsList = document.getElementById("momentsList");
    let photos = {boats: [], moments: []};
    try {
        const response = await fetch("image-list.json");
        if (response.ok) photos = await response.json();
    } catch (error) {
        console.log("Image list unavailable.");
    }
    const boats = [
        ["Traditional Outrigger Filipino Boat", "Classic island-hopping experience.", "traditional"],
        ["Premium 2-Deck Boat", "Spacious option for groups.", "premium"],
        ["Speedboat Island Hopping", "An option for shorter transfers.", "speedboat"],
        ["Catamaran Boat", "A comfortable sailing experience.", "catamaran"]
    ];
    boats.forEach(([name, description, keyword]) => {
        const card = document.createElement("article");
        card.className = "spot-card";
        const boatImages = {
    traditional: "images/boat/traditional outrigger filipino boat.jpg",
    premium: "images/boat/premium 2 deck boat.jpg",
    speedboat: "images/boat/speedboat island hoping.jpg",
    catamaran: "images/boat/catamaran boat.jpg"
};

const path = boatImages[keyword];
        if (path) {
    const img = document.createElement("img");

    img.src = path;
    img.alt = name;
    img.style.width = "100%";
    img.style.height = "200px";
    img.style.objectFit = "cover";
    img.style.display = "block";

    card.append(img);
}
        const title = document.createElement("h3");
        title.textContent = name;
        const text = document.createElement("p");
        text.textContent = description;
        card.append(title, text);
        boatList.append(card);
    });
    photos.moments.forEach(path => {
        const img = document.createElement("img");
        img.src = "./" + path;
        img.alt = "El Nido travel moment";
        img.loading = "lazy";
        img.style.cursor = "zoom-in";
        img.addEventListener("click", () => openViewer("Moments at Sea", photos.moments, photos.moments.indexOf(path)));
        momentsList.append(img);
    });
    if (!photos.moments.length) momentsList.textContent = "Travel photos will appear after the image list is generated.";
    try {
        const response = await fetch("destinations.json");
        const data = await response.json();
        document.querySelectorAll(".package-card").forEach(card => {
            const list = document.createElement("ul");
            list.className = "package-highlights";
            data.filter(d => d.tour === card.dataset.package).forEach(d => {
                const item = document.createElement("li");
                item.textContent = d.name;
                list.append(item);
            });
            card.querySelector(".package-explore").before(list);
        });
    } catch (error) {
        console.log("Tour highlights unavailable.");
    }
}
loadExtraImages();
