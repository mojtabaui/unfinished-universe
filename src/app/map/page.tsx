import type { Metadata } from "next";
import MapView from "@/components/MapView";

export const metadata: Metadata = {
  title: "Map",
  description: "Six small worlds: about, projects, teaching, AI experiments, personal interests and contact.",
};

export default function MapPage() {
  return <MapView />;
}
