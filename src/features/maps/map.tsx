"use client";
import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";
import type { InteractiveMapProps } from "./interactive-map";
const LazyMap = dynamic(() => import("./interactive-map"), {
  ssr: false,
  loading: () => (
    <div className="map-loading" aria-busy="true">
      Loading interactive map…
    </div>
  ),
});
class MapBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="map-loading" role="status">
        The map could not be loaded. Your route and budget are still available.
      </div>
    ) : (
      this.props.children
    );
  }
}
export function TravelMap(props: InteractiveMapProps) {
  return (
    <MapBoundary>
      <LazyMap {...props} />
    </MapBoundary>
  );
}
