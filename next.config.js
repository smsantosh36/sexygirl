/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  // Naye upload hui thumbnails (jo build ke baad bani) bhi serve ho jayen
  async rewrites() {
    return {
      fallback: [{ source: "/thumbs/:name", destination: "/api/thumb/:name" }],
    };
  },
};
