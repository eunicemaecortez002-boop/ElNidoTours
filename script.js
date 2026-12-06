// Google Maps API key 
const API_KEY = "AIzaSyDWef6ybel8dDfR8rrwch_M_j9-4iVzzUI";
const colors = {A:"#087e83", B:"#b67824", C:"#285fc0", D:"#438341"};
const center = {lat:11.16,lng:119.34};
let destinations=[], map, infoWindow, AdvancedMarkerElement, PinElement, userMarker;
const markers = new Map();
const $ = id => document.getElementById(id);
const status = message => $("status").textContent=message;
const mapped = d => Number.isFinite(d.lat) && Number.isFinite(d.lng);
const mapLink = d => "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(d.name+", El Nido, Palawan, Philippines");
// Destination photos
function getPhotos(d) {
  const photos = Array.isArray(d.images) ? d.images.filter(Boolean) : [];
  return photos.length ? photos : (d.image ? [d.image] : []);
}
function imagePath(path) {
  return path.split("/").map(encodeURIComponent).join("/");
}
function photo(d) {
  const photos = getPhotos(d);
  if (!photos.length) return null;
  const img = document.createElement("img");
  img.alt = d.name;
  img.src = imagePath(photos[0]);
  img.onerror = () => img.remove();
  return img;
}

// Full-size photo viewer
let viewerPhotos = [], viewerIndex = 0, viewerName = "";
function updateViewer() {
  $("fullPhoto").src = imagePath(viewerPhotos[viewerIndex]);
  $("fullPhoto").alt = viewerName + " - Photo " + (viewerIndex + 1);
  $("viewerCount").textContent = (viewerIndex + 1) + " / " + viewerPhotos.length;
}
function openViewer(name, photos, index) {
  viewerName = name;
  viewerPhotos = photos;
  viewerIndex = index;
  $("photoTitle").textContent = name;
  $("viewerPrev").disabled = $("viewerNext").disabled = photos.length < 2;
  updateViewer();
  $("photoViewer").showModal();
}
function moveViewer(step) {
  if (!viewerPhotos.length) return;
  viewerIndex = (viewerIndex + step + viewerPhotos.length) % viewerPhotos.length;
  updateViewer();
}
$("viewerPrev").onclick = () => moveViewer(-1);
$("viewerNext").onclick = () => moveViewer(1);
$("closePhoto").onclick = () => $("photoViewer").close();
$("photoViewer").addEventListener("keydown", event => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    moveViewer(event.key === "ArrowLeft" ? -1 : 1);
  }
});

// Photo carousel
function createCarousel(d) {
  const photos = getPhotos(d);
  if (!photos.length) return null;
  const carousel = $("destinationCarousel").content.firstElementChild.cloneNode(true);
  const img = carousel.querySelector(".carousel-image");
  const count = carousel.querySelector(".carousel-count");
  const prev = carousel.querySelector(".carousel-prev");
  const next = carousel.querySelector(".carousel-next");
  let index = 0;
  function update() {
    img.src = imagePath(photos[index]);
    img.alt = d.name + " - Photo " + (index + 1);
    count.textContent = (index + 1) + " / " + photos.length;
  }
  prev.disabled = next.disabled = photos.length < 2;
  prev.onclick = () => {
    index = (index - 1 + photos.length) % photos.length;
    update();
  };
  next.onclick = () => {
    index = (index + 1) % photos.length;
    update();
  };
  carousel.querySelector(".carousel-enlarge").onclick = () => openViewer(d.name, photos, index);
  update();
  return carousel;
}

// Destination cards
function card(d, gallery=false){
  const box=document.createElement("article"); box.className="spot-card";
  const image=createCarousel(d);
  if(image) box.append(image);
  else {const placeholder=document.createElement("div");placeholder.className="placeholder";placeholder.textContent="TOUR "+d.tour;box.append(placeholder);}
  const h=document.createElement("h3");h.textContent=d.name;box.append(h);
  if(!gallery){
    const p=document.createElement("p");p.textContent=d.description;box.append(p);
    const button=document.createElement("button");button.textContent="View on Map";button.onclick=()=>{ $("map").scrollIntoView(); selectDestination(d); };box.append(button);
  }
  return box;
}
function renderCards(tour="all"){
  $("spotList").replaceChildren(...destinations.filter(d=>tour==="all"||d.tour===tour).map(d=>card(d)));
  for(const b of $("tourFilters").children) b.setAttribute("aria-pressed",String(b.dataset.tour===tour));
}
function filterMap(tour, fit=true){
  $("mapFilter").value=tour;
  if(!map)return;
  infoWindow.close();
  const bounds=new google.maps.LatLngBounds(); let count=0;
  for(const d of destinations){
    const marker=markers.get(d.id); if(!marker)continue;
    const visible=tour==="all"||d.tour===tour;
    marker.map=visible?map:null;
    if(visible){bounds.extend(marker.position);count++;}
  }
  if(fit&&count>1)map.fitBounds(bounds,60);
  else if(fit&&count===1){map.setCenter(bounds.getCenter());map.setZoom(15);}
  const total=destinations.filter(d=>tour==="all"||d.tour===tour).length;
  status(count+" mapped destinations shown. "+(total-count)+" awaiting coordinate verification.");
}
function selectDestination(d){
  if(!mapped(d)){status(d.name+": coordinates not yet verified. Use the Google Maps search link below.");const a=document.createElement("a");a.href=mapLink(d);a.target="_blank";a.rel="noopener";a.textContent=" Open Google Maps";$("status").append(a);return;}
  if(!map){status("Map is not ready. Check API key and connection.");return;}
  if($("mapFilter").value!=="all"&&$("mapFilter").value!==d.tour)filterMap(d.tour,false);
  map.panTo({lat:d.lat,lng:d.lng});map.setZoom(16);
  const content=document.createElement("div");content.className="popup";
  const img=photo(d);if(img)content.append(img);
  const h=document.createElement("h3");h.textContent=d.name;content.append(h);
  const p=document.createElement("p");p.textContent="Tour "+d.tour+" • "+d.description;content.append(p);
  const a=document.createElement("a");a.href=mapLink(d);a.target="_blank";a.rel="noopener";a.textContent="Open in Google Maps";content.append(a);
  infoWindow.setContent(content);infoWindow.open({map,anchor:markers.get(d.id)});
  status("Selected: "+d.name+" — ask your tour operator about boat access.");
}
window.initMap=async function(){
  try{
    const lib=await google.maps.importLibrary("maps");
    ({AdvancedMarkerElement,PinElement}=await google.maps.importLibrary("marker"));
    map=new lib.Map($("googleMap"),{center,zoom:12,mapId:"DEMO_MAP_ID"});
    infoWindow=new lib.InfoWindow();
    for(const d of destinations.filter(mapped)){
      const pin=new PinElement({background:colors[d.tour],borderColor:"#ffffff",glyphColor:"#ffffff",glyphText:d.tour});
      const marker=new AdvancedMarkerElement({map,position:{lat:d.lat,lng:d.lng},title:d.name});
      marker.append(pin);marker.addListener("click",()=>selectDestination(d));markers.set(d.id,marker);
    }
    filterMap($("mapFilter").value);
  }catch(e){console.error(e);status("Google Maps failed to load. Check the browser console.");}
};
window.gm_authFailure=()=>status("Google Maps authorization failed. Check the key and website restrictions.");
$("searchForm").addEventListener("submit",e=>{e.preventDefault();const q=$("searchInput").value.trim().toLowerCase();if(!q)return status("Enter a destination name.");const d=destinations.find(d=>d.name.toLowerCase().includes(q));d?selectDestination(d):status("Destination not found.");});
$("mapFilter").onchange=e=>filterMap(e.target.value);
$("resetMap").onclick=()=>{if(userMarker){userMarker.map=null;userMarker=null;} $("searchInput").value=""; if(map){map.setCenter(center);map.setZoom(12);} renderCards("all");filterMap("all");};
$("myLocation").onclick=()=>{if(!map)return status("Map is not ready.");if(!navigator.geolocation)return status("Location unavailable.");status("Requesting location permission...");navigator.geolocation.getCurrentPosition(({coords})=>{if(userMarker)userMarker.map=null;const position={lat:coords.latitude,lng:coords.longitude};userMarker=new AdvancedMarkerElement({map,position,title:"Your location"});userMarker.append(new PinElement({background:"#4285f4",glyphText:"U",glyphColor:"#fff"}));infoWindow.close();map.panTo(position);map.setZoom(15);status("Your location is displayed. Reset to return to El Nido.");},()=>status("Location permission denied or unavailable."),{timeout:15000});};
const dateInput=$("bookingForm").elements.date;
const today=new Date();dateInput.min=[today.getFullYear(),String(today.getMonth()+1).padStart(2,"0"),String(today.getDate()).padStart(2,"0")].join("-");
// Save booking
$("bookingForm").onsubmit = function(event) {
  event.preventDefault();

  const form = event.target;
  if (!form.reportValidity()) return;

  const values = Object.fromEntries(new FormData(form));

  if (!values.boat || !form.elements.terms?.checked) {
    $("bookingStatus").textContent = "Select a boat and accept the terms to continue.";
    return;
  }

  if (values.date < dateInput.min) {
    $("bookingStatus").textContent = "Please select a valid tour date.";
    return;
  }

  try {
    const bookings = JSON.parse(localStorage.getItem("elNidoDemoBookings") || "[]");

    bookings.push({
      tour: values.tour,
      boat: values.boat,
      date: values.date,
      guests: values.guests
    });

    localStorage.setItem("elNidoDemoBookings", JSON.stringify(bookings));
    form.reset();
    window.location.href = "webpage/thankyou.html";
  } catch (error) {
    console.error(error);
    $("bookingStatus").textContent = "Unable to save your booking. Please try again.";
  }
};
async function start(){
  try{const response=await fetch("destinations.json");if(!response.ok)throw Error("JSON not found");destinations=await response.json();
    for(const t of ["all","A","B","C","D"]){const b=document.createElement("button");b.textContent=t==="all"?"All Tours":"Tour "+t;b.dataset.tour=t;b.onclick=()=>{renderCards(t);filterMap(t);};$("tourFilters").append(b);}
    renderCards();$("galleryList").replaceChildren(...destinations.map(d=>card(d,true)));
    if(!API_KEY || API_KEY==="YOUR_API_KEY"){status("Add your Google Maps API key in script.js to display the map.");return;}
    const script=document.createElement("script");script.src="https://maps.googleapis.com/maps/api/js?key="+encodeURIComponent(API_KEY)+"&callback=initMap&loading=async&v=weekly";script.async=true;script.onerror=()=>status("Unable to load Google Maps.");document.head.append(script);
  }catch(e){console.error(e);status("Unable to load destinations.json. Check that the file is uploaded and use GitHub Pages or Live Server.");}
}
start();

// destination collection and map filter.
document.querySelectorAll(".package-explore").forEach(button=>{
  button.addEventListener("click",()=>{
    const tour=button.dataset.tour;
    renderCards(tour);filterMap(tour);
    $("spots").scrollIntoView({behavior:"smooth"});
  });
});
// destination images
fetch("destinations.json").then(r=>r.json()).then(data=>{
  for(const tour of ["A","B","C","D"]){
    const cover=data.find(d=>d.tour===tour&&getPhotos(d).length);
    if(cover){
      const img=new Image();
      img.onload=()=>{document.querySelector('[data-package="'+tour+'"] .package-photo').style.backgroundImage='linear-gradient(0deg,#123e4955,transparent),url("'+img.src+'")';};
      img.src=imagePath(getPhotos(cover)[0]);
    }
  }
}).catch(()=>{});
