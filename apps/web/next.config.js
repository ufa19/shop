/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@shop/ui', '@shop/types'],
  images: {
    domains: ['localhost'],
  },
};

module.exports = nextConfig;
