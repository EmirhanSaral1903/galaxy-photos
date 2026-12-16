// aladin-lite paketinin tip tanımı yok; burada sadece kullandığımız kısmı tanımlıyoruz.
declare module 'aladin-lite' {
  export interface Overlay {
    add(shape: unknown): void
  }
  export interface ImageLayer {
    setOpacity(opacity: number): void
  }
  export interface Aladin {
    gotoRaDec(ra: number, dec: number): void
    setFoV(fovDegrees: number): void
    addOverlay(overlay: Overlay): void
    setOverlayImageLayer(layer: ImageLayer, name?: string): void
  }
  export interface AladinStatic {
    /** WebAssembly modülü yüklenince çözülür. */
    init: Promise<void>
    aladin(element: HTMLElement | string, options: Record<string, unknown>): Aladin
    graphicOverlay(options?: { color?: string; lineWidth?: number; name?: string }): Overlay
    polygon(corners: [number, number][], options?: Record<string, unknown>): unknown
    circle(ra: number, dec: number, radiusDegrees: number, options?: Record<string, unknown>): unknown
    image(
      url: string,
      options: {
        name?: string
        imgFormat?: 'jpeg' | 'png'
        successCallback?: (ra: number, dec: number, fov: number, image: ImageLayer) => void
        errorCallback?: (error: unknown) => void
      },
    ): ImageLayer
  }
  const A: AladinStatic
  export default A
}
