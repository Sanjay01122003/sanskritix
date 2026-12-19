import { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

const RASTER_STYLE = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [{ id: 'osm-layer', type: 'raster', source: 'osm' }],
};

function clusterItems(map, items, pixelRadius = 38) {
  const zoom = map.getZoom();
  if (zoom >= 9.5) {
    return items.map((item) => ({
      items: [item],
      coordinates: item.coordinates,
    }));
  }

  const projected = items.map((item) => ({
    item,
    point: map.project(item.coordinates),
  }));

  const clusters = [];
  const used = new Set();

  for (let i = 0; i < projected.length; i++) {
    if (used.has(i)) continue;
    used.add(i);

    const group = [projected[i].item];
    const base = projected[i].point;

    for (let j = i + 1; j < projected.length; j++) {
      if (used.has(j)) continue;
      const dx = base.x - projected[j].point.x;
      const dy = base.y - projected[j].point.y;
      if (Math.hypot(dx, dy) <= pixelRadius) {
        used.add(j);
        group.push(projected[j].item);
      }
    }

    const avgLng = group.reduce((sum, it) => sum + it.coordinates[0], 0) / group.length;
    const avgLat = group.reduce((sum, it) => sum + it.coordinates[1], 0) / group.length;

    clusters.push({
      items: group,
      coordinates: [avgLng, avgLat],
    });
  }

  return clusters;
}

export default function IndiaMap({ items, selectedRegion, selectedId, onSelectItem }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const latestPropsRef = useRef({ items, selectedId, onSelectItem });

  latestPropsRef.current = { items, selectedId, onSelectItem };

  const renderMarkers = () => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    const { items: currentItems, selectedId: currentSelectedId, onSelectItem: selectItem } =
      latestPropsRef.current;

    const clusters = clusterItems(map, currentItems);

    clusters.forEach((cluster) => {
      if (cluster.items.length > 1) {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'map-cluster';
        const states = [...new Set(cluster.items.map((it) => it.state))].join(', ');
        el.title = `${cluster.items.length} heritage sites (${states}) — click to zoom in`;
        el.textContent = String(cluster.items.length);

        el.addEventListener('click', () => {
          map.flyTo({
            center: cluster.coordinates,
            zoom: Math.min(map.getZoom() + 2.4, 11),
            duration: 600,
          });
        });

        const marker = new maplibregl.Marker({ element: el })
          .setLngLat(cluster.coordinates)
          .addTo(map);
        markersRef.current.push(marker);
      } else {
        const item = cluster.items[0];
        const wrapper = document.createElement('div');
        wrapper.className = 'pin-wrap';

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `map-pin ${item.id === currentSelectedId ? 'map-pin--active' : ''}`;
        btn.textContent = '•';
        btn.setAttribute('aria-label', `${item.title} (${item.state})`);
        btn.addEventListener('click', () => selectItem(item.id));

        const tip = document.createElement('span');
        tip.className = 'pin-tooltip';
        tip.textContent = `${item.title} • ${item.state}`;

        wrapper.appendChild(btn);
        wrapper.appendChild(tip);

        const marker = new maplibregl.Marker({ element: wrapper })
          .setLngLat(item.coordinates)
          .addTo(map);
        markersRef.current.push(marker);
      }
    });
  };

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: RASTER_STYLE,
      center: selectedRegion.center,
      zoom: selectedRegion.zoom,
      minZoom: 3.5,
      maxZoom: 12,
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    map.on('zoomend', renderMarkers);
    mapRef.current = map;

    renderMarkers();

    return () => {
      map.off('zoomend', renderMarkers);
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedRegion) return;
    map.flyTo({
      center: selectedRegion.center,
      zoom: selectedRegion.zoom,
      duration: 700,
    });
  }, [selectedRegion]);

  useEffect(() => {
    renderMarkers();
  }, [items, selectedId]);

  return (
    <div className="map-shell">
      <div ref={containerRef} className="map-canvas" />
      <p className="map-note">
        Client-side MapLibre + OpenStreetMap tiles • Click numbered clusters to zoom in, or hover
        pins for details.
      </p>
    </div>
  );
}