// Public camera directories and SOCIB beach-monitoring imagery. These are source links,
// not scraped stream URLs: camera owners control embedding and availability.
export const CAMERA_SOURCES = [
  {name: 'SOCIB BEAMON · Playa de Palma', area: 'Palma', url: 'https://apps.socib.es/beamon/', type: 'Beach monitoring', note: 'Beach snapshots, wave and weather observations.'},
  {name: 'SOCIB BEAMON · Cala Millor', area: 'East coast', url: 'https://apps.socib.es/beamon/', type: 'Beach monitoring', note: 'Beach snapshots, wave and weather observations.'},
  {name: 'Balearsmeteo · Mallorca webcams', area: 'Island-wide', url: 'https://www.balearsmeteo.com/menut/webcams_mallorca.php', type: 'Camera directory', note: 'A directory of public coastal and inland cameras.'},
  {name: 'WhatsUpCams · Mallorca', area: 'Island-wide', url: 'https://www.whatsupcams.com/en/webcams/spain/balearic-islands/mallorca/', type: 'Live webcams', note: 'Public streams including Son Serra, Cala Agulla and Peguera.'},
  {name: 'SkylineWebcams · Mallorca', area: 'Island-wide', url: 'https://www.skylinewebcams.com/en/webcam/espana/islas-baleares/mallorca.html', type: 'Live webcams', note: 'Public coastal streams including Pollença Bay and Can Pastilla.'}
];

export function camerasNearSpot(spot) {
  const text = `${spot.name} ${spot.notes || ''}`.toLowerCase();
  const matches = [];
  if (/palma|can pastilla|molinar|cala major/.test(text)) matches.push(CAMERA_SOURCES[0]);
  if (/cala millor|manacor|llevant/.test(text)) matches.push(CAMERA_SOURCES[1]);
  matches.push(CAMERA_SOURCES[2], CAMERA_SOURCES[3], CAMERA_SOURCES[4]);
  return [...new Map(matches.map(item => [item.name, item])).values()];
}

const SOCIB_API = 'https://apps.socib.es/DataDiscovery';
function distanceKm(aLat, aLon, bLat, bLon) {
  const rad = value => value * Math.PI / 180;
  const dLat = rad(bLat-aLat), dLon = rad(bLon-aLon);
  const h = Math.sin(dLat/2)**2 + Math.cos(rad(aLat))*Math.cos(rad(bLat))*Math.sin(dLon/2)**2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

// SOCIB publishes the latest SIRENA beach-monitoring images as a public JSON service.
// This is a still-image preview, not a continuous video stream.
export async function fetchNearbySocibSnapshots(spot, fetcher = fetch) {
  const response = await fetcher(`${SOCIB_API}/list-beaches`);
  if (!response.ok) throw new Error(`SOCIB beach directory unavailable (${response.status})`);
  const payload = await response.json();
  const beaches = Array.isArray(payload) ? payload : payload.beaches || payload.data || [];
  const candidates = beaches.map(beach => ({
    ...beach,
    distance: distanceKm(spot.lat, spot.lon, Number(beach.lat), Number(beach.lon))
  })).filter(beach => Number.isFinite(beach.distance) && beach.distance <= 45)
    .sort((a,b) => a.distance-b.distance).slice(0,2);
  const snapshots = await Promise.all(candidates.map(async beach => {
    const imagesResponse = await fetcher(`${SOCIB_API}/beach-latest-images?code=${encodeURIComponent(beach.code)}&image_type=desktop`);
    if (!imagesResponse.ok) return [];
    const imagesPayload = await imagesResponse.json();
    const images = Array.isArray(imagesPayload) ? imagesPayload : imagesPayload.images || imagesPayload.data || [];
    return images.filter(item => item.image).map(item => ({
      name: item.title || beach.name || 'SOCIB beach camera',
      image: item.image,
      beach: beach.name || 'Mallorca monitoring station',
      distance: beach.distance,
      updatedAt: item.timestamp || null,
      sourceUrl: 'https://apps.socib.es/beamon/'
    }));
  }));
  return snapshots.flat();
}