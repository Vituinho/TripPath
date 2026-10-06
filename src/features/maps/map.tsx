"use client";
import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";
import type { InteractiveMapProps } from "./interactive-map";
import { useT } from "@/i18n/client";
function MapLoading() {
  const t = useT();
  return (
    <div className="map-loading" aria-busy="true">
      {t("Loading interactive map…")}
    </div>
  );
}
const LazyMap = dynamic(() => import("./interactive-map"), {
  ssr: false,
  loading: MapLoading,
});
class MapBoundary extends Component<
  { children: ReactNode; fallbackText: string },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="map-loading" role="status">
        {this.props.fallbackText}
      </div>
    ) : (
      this.props.children
    );
  }
}
export function TravelMap(props: InteractiveMapProps) {
  const t = useT();
  return (
    <MapBoundary
      fallbackText={t(
        "The map could not be loaded. Your route and budget are still available.",
      )}
    >
      <LazyMap {...props} />
    </MapBoundary>
  );
}
