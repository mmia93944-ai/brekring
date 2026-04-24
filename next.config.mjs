/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      { source: "/open-rings", destination: "/", permanent: true },
      { source: "/news", destination: "/", permanent: true },
      { source: "/pairs", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
