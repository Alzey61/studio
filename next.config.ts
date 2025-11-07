import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'scontent-ham3-1.xx.fbcdn.net',
        port: '',
        pathname: '/**',
      }
    ],
  },
  // This is the correct place for allowedDevOrigins
  experimental: {
    // allowedDevOrigins was here, but it's not an experimental feature anymore.
  },
  allowedDevOrigins: ["https://*.cloudworkstations.dev"],
};

export default nextConfig;
