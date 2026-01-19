declare module 'globe.gl' {
  import { Scene, Camera, WebGLRenderer, Object3D, Light } from 'three';
  import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

  interface GlobeInstance {
    (element: HTMLElement): GlobeInstance;

    // Container layout
    width(): number;
    width(width: number): GlobeInstance;
    height(): number;
    height(height: number): GlobeInstance;
    backgroundColor(): string;
    backgroundColor(color: string): GlobeInstance;
    backgroundImageUrl(): string | null;
    backgroundImageUrl(url: string | null): GlobeInstance;

    // Globe layer
    globeImageUrl(): string | null;
    globeImageUrl(url: string | null): GlobeInstance;
    bumpImageUrl(): string | null;
    bumpImageUrl(url: string | null): GlobeInstance;
    showAtmosphere(): boolean;
    showAtmosphere(show: boolean): GlobeInstance;
    atmosphereColor(): string;
    atmosphereColor(color: string): GlobeInstance;
    atmosphereAltitude(): number;
    atmosphereAltitude(altitude: number): GlobeInstance;
    showGraticules(): boolean;
    showGraticules(show: boolean): GlobeInstance;

    // Points layer
    pointsData(): object[];
    pointsData(data: object[]): GlobeInstance;
    pointLat(accessor: string | ((d: object) => number)): GlobeInstance;
    pointLng(accessor: string | ((d: object) => number)): GlobeInstance;
    pointColor(accessor: string | ((d: object) => string)): GlobeInstance;
    pointAltitude(accessor: string | number | ((d: object) => number)): GlobeInstance;
    pointRadius(accessor: string | number | ((d: object) => number)): GlobeInstance;
    pointResolution(): number;
    pointResolution(resolution: number): GlobeInstance;
    pointsMerge(): boolean;
    pointsMerge(merge: boolean): GlobeInstance;
    pointsTransitionDuration(): number;
    pointsTransitionDuration(duration: number): GlobeInstance;

    // Arcs layer
    arcsData(): object[];
    arcsData(data: object[]): GlobeInstance;
    arcStartLat(accessor: string | ((d: object) => number)): GlobeInstance;
    arcStartLng(accessor: string | ((d: object) => number)): GlobeInstance;
    arcEndLat(accessor: string | ((d: object) => number)): GlobeInstance;
    arcEndLng(accessor: string | ((d: object) => number)): GlobeInstance;
    arcColor(accessor: string | ((d: object) => string | string[])): GlobeInstance;
    arcAltitude(accessor: string | number | ((d: object) => number) | null): GlobeInstance;
    arcAltitudeAutoScale(): number;
    arcAltitudeAutoScale(scale: number): GlobeInstance;
    arcStroke(accessor: string | number | ((d: object) => number) | null): GlobeInstance;
    arcCurveResolution(): number;
    arcCurveResolution(resolution: number): GlobeInstance;
    arcCircularResolution(): number;
    arcCircularResolution(resolution: number): GlobeInstance;
    arcDashLength(accessor: string | number | ((d: object) => number)): GlobeInstance;
    arcDashGap(accessor: string | number | ((d: object) => number)): GlobeInstance;
    arcDashInitialGap(accessor: string | number | ((d: object) => number)): GlobeInstance;
    arcDashAnimateTime(accessor: string | number | ((d: object) => number)): GlobeInstance;
    arcsTransitionDuration(): number;
    arcsTransitionDuration(duration: number): GlobeInstance;

    // Rings layer
    ringsData(): object[];
    ringsData(data: object[]): GlobeInstance;
    ringLat(accessor: string | ((d: object) => number)): GlobeInstance;
    ringLng(accessor: string | ((d: object) => number)): GlobeInstance;
    ringAltitude(accessor: string | number | ((d: object) => number)): GlobeInstance;
    ringColor(accessor: string | ((d: object) => string | string[])): GlobeInstance;
    ringResolution(): number;
    ringResolution(resolution: number): GlobeInstance;
    ringMaxRadius(accessor: string | number | ((d: object) => number)): GlobeInstance;
    ringPropagationSpeed(accessor: string | number | ((d: object) => number)): GlobeInstance;
    ringRepeatPeriod(accessor: string | number | ((d: object) => number)): GlobeInstance;

    // Labels layer
    labelsData(): object[];
    labelsData(data: object[]): GlobeInstance;
    labelLat(accessor: string | ((d: object) => number)): GlobeInstance;
    labelLng(accessor: string | ((d: object) => number)): GlobeInstance;
    labelText(accessor: string | ((d: object) => string)): GlobeInstance;
    labelColor(accessor: string | ((d: object) => string)): GlobeInstance;
    labelAltitude(accessor: string | number | ((d: object) => number)): GlobeInstance;
    labelSize(accessor: string | number | ((d: object) => number)): GlobeInstance;
    labelTypeFace(): object;
    labelTypeFace(typeface: object): GlobeInstance;
    labelRotation(accessor: string | number | ((d: object) => number)): GlobeInstance;
    labelResolution(): number;
    labelResolution(resolution: number): GlobeInstance;
    labelIncludeDot(): boolean;
    labelIncludeDot(include: boolean): GlobeInstance;
    labelDotRadius(accessor: string | number | ((d: object) => number)): GlobeInstance;
    labelDotOrientation(accessor: string | ((d: object) => string)): GlobeInstance;
    labelsTransitionDuration(): number;
    labelsTransitionDuration(duration: number): GlobeInstance;

    // HTML elements layer
    htmlElementsData(): object[];
    htmlElementsData(data: object[]): GlobeInstance;
    htmlLat(accessor: string | ((d: object) => number)): GlobeInstance;
    htmlLng(accessor: string | ((d: object) => number)): GlobeInstance;
    htmlAltitude(accessor: string | number | ((d: object) => number)): GlobeInstance;
    htmlElement(accessor: string | ((d: object) => HTMLElement)): GlobeInstance;
    htmlTransitionDuration(): number;
    htmlTransitionDuration(duration: number): GlobeInstance;

    // Polygons layer
    polygonsData(): object[];
    polygonsData(data: object[]): GlobeInstance;
    polygonGeoJsonGeometry(accessor: string | ((d: object) => object)): GlobeInstance;
    polygonCapColor(accessor: string | ((d: object) => string)): GlobeInstance;
    polygonSideColor(accessor: string | ((d: object) => string)): GlobeInstance;
    polygonStrokeColor(accessor: string | ((d: object) => string | null)): GlobeInstance;
    polygonAltitude(accessor: string | number | ((d: object) => number)): GlobeInstance;
    polygonCapCurvatureResolution(accessor: string | number | ((d: object) => number)): GlobeInstance;
    polygonsTransitionDuration(): number;
    polygonsTransitionDuration(duration: number): GlobeInstance;

    // Paths layer
    pathsData(): object[];
    pathsData(data: object[]): GlobeInstance;
    pathPoints(accessor: string | ((d: object) => object[])): GlobeInstance;
    pathPointLat(accessor: string | ((point: object, d: object) => number)): GlobeInstance;
    pathPointLng(accessor: string | ((point: object, d: object) => number)): GlobeInstance;
    pathPointAlt(accessor: string | number | ((point: object, d: object) => number)): GlobeInstance;
    pathResolution(): number;
    pathResolution(resolution: number): GlobeInstance;
    pathColor(accessor: string | ((d: object) => string | string[])): GlobeInstance;
    pathStroke(accessor: string | number | ((d: object) => number) | null): GlobeInstance;
    pathDashLength(accessor: string | number | ((d: object) => number)): GlobeInstance;
    pathDashGap(accessor: string | number | ((d: object) => number)): GlobeInstance;
    pathDashInitialGap(accessor: string | number | ((d: object) => number)): GlobeInstance;
    pathDashAnimateTime(accessor: string | number | ((d: object) => number)): GlobeInstance;
    pathTransitionDuration(): number;
    pathTransitionDuration(duration: number): GlobeInstance;

    // Camera controls
    pointOfView(): { lat: number; lng: number; altitude: number };
    pointOfView(pov: { lat?: number; lng?: number; altitude?: number }, transitionMs?: number): GlobeInstance;

    // Render control
    pauseAnimation(): GlobeInstance;
    resumeAnimation(): GlobeInstance;
    enablePointerInteraction(): boolean;
    enablePointerInteraction(enable: boolean): GlobeInstance;

    // Utility
    getGlobeRadius(): number;
    getCoords(lat: number, lng: number, altitude?: number): { x: number; y: number; z: number };
    getScreenCoords(lat: number, lng: number, altitude?: number): { x: number; y: number };
    toGeoCoords(coords: { x: number; y: number; z: number }): { lat: number; lng: number; altitude: number };
    toGlobeCoords(x: number, y: number): { lat: number; lng: number } | null;

    // Access internals
    scene(): Scene;
    camera(): Camera;
    renderer(): WebGLRenderer;
    controls(): OrbitControls;
    lights(): Light[];
    lights(lights: Light[]): GlobeInstance;

    // Events
    onGlobeClick(callback: ((coords: { lat: number; lng: number }, event: MouseEvent) => void) | null): GlobeInstance;
    onGlobeRightClick(callback: ((coords: { lat: number; lng: number }, event: MouseEvent) => void) | null): GlobeInstance;
    onPointClick(callback: ((point: object, event: MouseEvent) => void) | null): GlobeInstance;
    onPointRightClick(callback: ((point: object, event: MouseEvent) => void) | null): GlobeInstance;
    onPointHover(callback: ((point: object | null, prevPoint: object | null) => void) | null): GlobeInstance;
    onArcClick(callback: ((arc: object, event: MouseEvent) => void) | null): GlobeInstance;
    onArcRightClick(callback: ((arc: object, event: MouseEvent) => void) | null): GlobeInstance;
    onArcHover(callback: ((arc: object | null, prevArc: object | null) => void) | null): GlobeInstance;
    onPolygonClick(callback: ((polygon: object, event: MouseEvent, coords: { lat: number; lng: number }) => void) | null): GlobeInstance;
    onPolygonRightClick(callback: ((polygon: object, event: MouseEvent, coords: { lat: number; lng: number }) => void) | null): GlobeInstance;
    onPolygonHover(callback: ((polygon: object | null, prevPolygon: object | null) => void) | null): GlobeInstance;
    onLabelClick(callback: ((label: object, event: MouseEvent) => void) | null): GlobeInstance;
    onLabelRightClick(callback: ((label: object, event: MouseEvent) => void) | null): GlobeInstance;
    onLabelHover(callback: ((label: object | null, prevLabel: object | null) => void) | null): GlobeInstance;
    onZoom(callback: ((pov: { lat: number; lng: number; altitude: number }) => void) | null): GlobeInstance;
  }

  function Globe(): GlobeInstance;

  export default Globe;
}
