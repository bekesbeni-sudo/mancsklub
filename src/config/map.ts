// The map tiles for the owner app's clinic map. One place, so the provider is easy to change.
// OpenStreetMap's own tiles need no key, but their usage policy allows only light use and asks for a
// proper provider once traffic grows. Pick a provider before launch (see DECISIONS.md, 2026-11-23).
// The tiles are light; owner.css turns them dark to match the app.
export const mapTiles = {
  url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  maxZoom: 19,
  credits: [{ label: "OpenStreetMap", href: "https://www.openstreetmap.org/copyright" }],
};

// Budapest, for when no clinic has a location yet.
export const mapHome = { lat: 47.4979, lng: 19.0402, zoom: 12 };
