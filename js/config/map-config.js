/* ==========================================================
   MAP-CONFIG.JS V2 Open — Configuración inicial del mapa
   ==========================================================
   Conserva de V2:
     - MAP_CONFIG (lat, lng, zoom, gestureHandling, fullscreenControl, mapTypeControl)
     - PROPIEDADES_IGNORADAS_POPUP
     - ALIAS_CAMPOS_POPUP
   Añade para OpenLayers:
     - MAPAS_BASE (Esri Topo + Imagery, coherente con V3 Open)
     - CAPA_LUGARES / CAPA_TRANSPORTE (etiquetas)
     - mapaBaseActivo, capaBase, capaLugares, capaTransporte
   ========================================================== */

/* ----------------------------------------------------------
   Configuración inicial del mapa
   Ajusta lat/lng/zoom a la ubicación de tu proyecto.
   En V2 Open usamos por defecto Acapulco (coherente con V3 Open).
   ---------------------------------------------------------- */
const MAP_CONFIG = {
    lat: 16.855,          // latitud (EPSG:4326)
    lng: -99.880,         // longitud (EPSG:4326)
    zoom: 12,
    gestureHandling: "greedy",   // no aplica en OpenLayers; se conserva por compatibilidad
    fullscreenControl: false,    // control propio en ui/fullscreen.js
    mapTypeControl: true         // se implementa como selector Mapa/Satélite en map-init.js
};

/* ----------------------------------------------------------
   Propiedades técnicas o de estilo generadas al convertir KML a GeoJSON
   que no se mostrarán en el popup de información.
   ---------------------------------------------------------- */
const PROPIEDADES_IGNORADAS_POPUP = [
    "description",
    "styleUrl",
    "styleHash",
    "styleMapHash",
    "stroke",
    "stroke-opacity",
    "stroke-width",
    "strokeColor",
    "strokeWeight",
    "fill",
    "fill-opacity",
    "fillColor",
    "fillOpacity",
    "visible_custom",
    "icon",
    "strokeOpacity",
    "marker-symbol",
    "visibility"
];

/* ----------------------------------------------------------
   Etiquetas legibles para campos provenientes de los datos geográficos.
   ---------------------------------------------------------- */
const ALIAS_CAMPOS_POPUP = {
    name: "Nombre",
    FIELD_NAME: "Nombre",
    FIELD_TYPE: "Tipo",
    FIELD_CODE: "Código"
};

/* ----------------------------------------------------------
   MAPAS BASE GRATUITOS (ESRI, sin API key ni token)
   Coherentes con V3 Open:
     - roadmap   → Esri World Topo Map
     - satellite → Esri World Imagery
   ---------------------------------------------------------- */
const MAPAS_BASE = {
    roadmap: {
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
        attributions: 'Tiles © Esri — Esri, DeLorme, NAVTEQ, TomTom, USGS, FAO, NPS, NRCAN, GeoBase, Kadaster NL',
        crossOrigin: 'anonymous'
    },
    satellite: {
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        attributions: 'Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics, USDA, USGS, AeroGRID, IGN',
        crossOrigin: 'anonymous'
    }
};

const CAPA_LUGARES = {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
    attributions: 'Tiles © Esri — Boundaries and Places',
    crossOrigin: 'anonymous'
};

const CAPA_TRANSPORTE = {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}',
    attributions: 'Tiles © Esri — Transportation',
    crossOrigin: 'anonymous'
};

/* ----------------------------------------------------------
   Estado compartido de OpenLayers
   ---------------------------------------------------------- */
var map = null;
var infowindow = null;
var mapaBaseActivo = 'roadmap';
var capaBase = null;
var capaLugares = null;
var capaTransporte = null;

/* Centro y zoom iniciales en EPSG:4326 (se convierten en map-init.js) */
const CENTRO_INICIAL = [MAP_CONFIG.lng, MAP_CONFIG.lat];
const ZOOM_INICIAL = MAP_CONFIG.zoom;