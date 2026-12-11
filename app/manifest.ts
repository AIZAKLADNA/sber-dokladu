import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sběr dokladů",
    short_name: "Sběr dokladů",
    description: "Sběr faktur a účtenek pro Jana Palle s.r.o.",
    start_url: "/",
    display: "standalone",
    background_color: "#fdf8f2",
    theme_color: "#6a4e97",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
