import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/webinar",
        destination: "/webbinar",
        permanent: true,
      },
      {
        source: "/webinar/",
        destination: "/webbinar",
        permanent: true,
      },
      {
        source: "/4webbinar",
        destination: "/webbinar",
        permanent: true,
      },
      {
        source: "/4webbinar/",
        destination: "/webbinar",
        permanent: true,
      },
      {
        source: "/webbinarium",
        destination: "/webbinar",
        permanent: true,
      },
      {
        source: "/webbinarium/",
        destination: "/webbinar",
        permanent: true,
      },
      {
        source: "/kurser",
        destination: "/webbinar",
        permanent: true,
      },
      {
        source: "/kurser/",
        destination: "/webbinar",
        permanent: true,
      },
      {
        source: "/utbildning",
        destination: "/webbinar",
        permanent: true,
      },
      {
        source: "/utbildning/",
        destination: "/webbinar",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "4days.ai" }],
        destination: "https://www.4days.ai/:path*",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/:filename.txt",
        destination: "/api/indexnow-verify?filename=:filename",
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/og-image.jpg",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/og-image-v4.jpg",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/og-image-v5.jpg",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/og-image-v6.jpg",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/images/bok-fyra-dagar-full-lon.jpg",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
