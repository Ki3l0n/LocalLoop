import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, MapPin, Navigation, Store } from "lucide-react";
import {
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  Popup,
  setWorkerUrl,
  type Map as MapInstance,
} from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";
import type { LocalOffer, Store as LocalStore } from "./types";
import { productImageFor } from "./imageCatalog";

setWorkerUrl(workerUrl);

export type StoreResult = {
  store: LocalStore;
  offers: LocalOffer[];
  distanceKm: number;
};

type ResultsMapProps = {
  areaName: string;
  center: { lat: number; lng: number };
  locations: StoreResult[];
  onOpenOffer: (offer: LocalOffer) => void;
};

function formatPrice(value: number) {
  return new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 2 }).format(value);
}

function directionsUrl(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

function conditionLabel(condition: LocalOffer["condition"]) {
  return condition.replaceAll("-", " ");
}

export default function ResultsMap({ areaName, center, locations, onOpenOffer }: ResultsMapProps) {
  const mapHostRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapInstance | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const markerElementsRef = useRef(new Map<string, HTMLButtonElement>());
  const locationsRef = useRef(locations);
  const centerRef = useRef(center);
  const syncMarkersRef = useRef<() => void>(() => {});
  const showPreviewRef = useRef<(location: StoreResult, pinned: boolean) => void>(() => {});
  const onOpenOfferRef = useRef(onOpenOffer);
  const [selectedStoreId, setSelectedStoreId] = useState(locations[0]?.store.id ?? "");
  const [mapError, setMapError] = useState(false);

  locationsRef.current = locations;
  centerRef.current = center;
  onOpenOfferRef.current = onOpenOffer;

  useEffect(() => {
    setSelectedStoreId((current) => locations.some((item) => item.store.id === current) ? current : locations[0]?.store.id ?? "");
  }, [locations]);

  useEffect(() => {
    const host = mapHostRef.current;
    if (!host) return;

    const map = new MapLibreMap({
      container: host,
      style: "https://tiles.openfreemap.org/styles/positron",
      center: [centerRef.current.lng, centerRef.current.lat],
      zoom: 12,
      maxZoom: 18,
      cooperativeGestures: true,
    });
    map.addControl(new NavigationControl({ showCompass: false }), "top-right");
    mapRef.current = map;

    let activePopup: Popup | null = null;
    let activePopupStoreId = "";
    let popupIsPinned = false;
    let closeTimer: number | undefined;

    const cancelScheduledClose = () => {
      if (closeTimer !== undefined) window.clearTimeout(closeTimer);
      closeTimer = undefined;
    };

    const scheduleClose = () => {
      cancelScheduledClose();
      if (popupIsPinned) return;
      closeTimer = window.setTimeout(() => {
        if (!popupIsPinned) activePopup?.remove();
      }, 220);
    };

    const showPreview = (location: StoreResult, pinned: boolean) => {
      cancelScheduledClose();
      if (activePopup && activePopupStoreId === location.store.id) {
        if (pinned) popupIsPinned = true;
        return;
      }
      activePopup?.remove();
      popupIsPinned = pinned;

      const offer = location.offers[0];
      if (!offer) return;

      const content = document.createElement("div");
      content.className = "map-poi-preview";
      const storeName = document.createElement("div");
      storeName.className = "map-poi-preview-store";
      storeName.textContent = location.store.name;
      content.append(storeName);

      const itemButton = document.createElement("button");
      itemButton.type = "button";
      itemButton.className = "map-poi-preview-item";
      itemButton.setAttribute("aria-label", `Open ${offer.title}, ${formatPrice(offer.price)}, at ${location.store.name}`);
      const imageSrc = productImageFor(offer);
      if (imageSrc) {
        const image = document.createElement("img");
        image.className = "map-poi-preview-image";
        image.src = imageSrc;
        image.alt = "";
        image.loading = "lazy";
        image.decoding = "async";
        image.addEventListener("error", () => { image.style.visibility = "hidden"; });
        itemButton.append(image);
      }

      const copy = document.createElement("span");
      copy.className = "map-poi-preview-copy";
      const label = document.createElement("small");
      label.textContent = `${conditionLabel(offer.condition)} · ${location.distanceKm.toFixed(1)} km away`;
      const title = document.createElement("b");
      title.textContent = offer.title;
      copy.append(label, title);
      const price = document.createElement("strong");
      price.textContent = formatPrice(offer.price);
      itemButton.append(copy, price);
      itemButton.addEventListener("click", () => {
        activePopup?.remove();
        onOpenOfferRef.current(offer);
      });
      content.append(itemButton);

      const popup = new Popup({
        className: "poi-preview-popup",
        closeButton: true,
        closeOnClick: false,
        closeOnMove: false,
        maxWidth: "280px",
        offset: 18,
      })
        .setLngLat([location.store.lng, location.store.lat])
        .setDOMContent(content)
        .addTo(map);
      activePopup = popup;
      activePopupStoreId = location.store.id;
      popup.on("close", () => {
        if (activePopup === popup) {
          activePopup = null;
          activePopupStoreId = "";
          popupIsPinned = false;
        }
      });
      popup.getElement().addEventListener("mouseenter", cancelScheduledClose);
      popup.getElement().addEventListener("mouseleave", scheduleClose);
    };
    showPreviewRef.current = showPreview;

    const syncMarkers = () => {
      activePopup?.remove();
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      markerElementsRef.current.clear();

      const currentLocations = locationsRef.current;
      currentLocations.forEach((location) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "map-marker";
        button.setAttribute("aria-label", `${location.store.name}, ${location.offers.length} matching ${location.offers.length === 1 ? "find" : "finds"}`);
        button.title = `${location.store.name} · ${location.offers.length} ${location.offers.length === 1 ? "find" : "finds"}`;
        const count = document.createElement("span");
        count.textContent = String(location.offers.length);
        button.append(count);
        button.addEventListener("mouseenter", () => showPreview(location, false));
        button.addEventListener("mouseleave", scheduleClose);
        button.addEventListener("focus", () => showPreview(location, true));
        button.addEventListener("click", () => {
          setSelectedStoreId(location.store.id);
          showPreview(location, true);
        });
        markerElementsRef.current.set(location.store.id, button);
        markersRef.current.push(new Marker({ element: button, anchor: "bottom" })
          .setLngLat([location.store.lng, location.store.lat])
          .addTo(map));
      });

      if (currentLocations.length === 0) return;
      const points = [centerRef.current, ...currentLocations.map(({ store }) => ({ lat: store.lat, lng: store.lng }))];
      const longitudes = points.map((point) => point.lng);
      const latitudes = points.map((point) => point.lat);
      map.fitBounds(
        [[Math.min(...longitudes), Math.min(...latitudes)], [Math.max(...longitudes), Math.max(...latitudes)]],
        { padding: { top: 58, right: 54, bottom: 52, left: 54 }, maxZoom: 13, duration: 450 },
      );
    };
    syncMarkersRef.current = syncMarkers;

    const handleLoad = () => syncMarkersRef.current();
    const handleMapError = () => setMapError(true);
    map.on("load", handleLoad);
    map.on("error", handleMapError);

    return () => {
      map.off("load", handleLoad);
      map.off("error", handleMapError);
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      activePopup?.remove();
      showPreviewRef.current = () => {};
      markerElementsRef.current.clear();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (mapRef.current?.loaded()) syncMarkersRef.current();
  }, [locations, center]);

  useEffect(() => {
    markerElementsRef.current.forEach((element, storeId) => {
      element.classList.toggle("is-selected", storeId === selectedStoreId);
    });
    const selected = locationsRef.current.find((item) => item.store.id === selectedStoreId);
    if (selected) mapRef.current?.easeTo({ center: [selected.store.lng, selected.store.lat], zoom: 13, duration: 450 });
  }, [selectedStoreId]);

  const selectedLocation = locations.find((item) => item.store.id === selectedStoreId) ?? locations[0];

  return (
    <div className="map-results-layout">
      <div className="map-frame">
        <div className="map-top-label"><MapPin size={14} /> Around {areaName} <span>· {locations.length} {locations.length === 1 ? "shop" : "shops"}</span></div>
        <div ref={mapHostRef} className="results-map" role="region" aria-label={`Map of nearby shops around ${areaName}`} />
        {mapError && <div className="map-error-note" role="status">Map tiles couldn’t load. Use the shop list to explore nearby finds.</div>}
      </div>

      <aside className="map-sidebar" aria-label="Shops with matching finds">
        <div className="map-sidebar-heading"><span className="eyebrow"><Store size={14} /> NEARBY STOCKISTS</span><small>Demo inventory · confirm before visiting</small></div>
        <div className="map-store-list">
          {locations.map((location) => (
            <button
              className={`map-store-option${location.store.id === selectedLocation?.store.id ? " is-selected" : ""}`}
              type="button"
              key={location.store.id}
              aria-pressed={location.store.id === selectedLocation?.store.id}
              onClick={() => {
                setSelectedStoreId(location.store.id);
                showPreviewRef.current(location, true);
              }}
            >
              <span className="map-store-count">{location.offers.length}</span>
              <span className="map-store-name"><b>{location.store.name}</b><small>{location.store.neighbourhood}</small></span>
              <span className="map-store-distance">{location.distanceKm.toFixed(1)} km</span>
            </button>
          ))}
        </div>

        {selectedLocation && (
          <div className="map-store-detail">
            <div className="map-detail-topline"><span className="store-avatar"><Store size={14} /></span><b>{selectedLocation.store.name}</b><span><Navigation size={12} /> {selectedLocation.distanceKm.toFixed(1)} km</span></div>
            <p>{selectedLocation.store.address}</p>
            <a className="map-directions" href={directionsUrl(selectedLocation.store.address)} target="_blank" rel="noreferrer">Directions <ArrowUpRight size={14} /></a>
            <div className="map-products-heading">{selectedLocation.offers.length} matching {selectedLocation.offers.length === 1 ? "find" : "finds"}</div>
            <div className="map-product-list">
              {selectedLocation.offers.map((offer) => (
                <button className="map-product-option" type="button" key={offer.id} onClick={() => onOpenOffer(offer)}>
                  <img className="map-product-image" src={productImageFor(offer)} alt="" loading="lazy" decoding="async" onError={(event) => { event.currentTarget.style.visibility = "hidden"; }} />
                  <span><b>{offer.title}</b><small>{offer.condition.replaceAll("-", " ")}</small></span>
                  <strong>{formatPrice(offer.price)}</strong>
                </button>
              ))}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
