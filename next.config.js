/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  
  // For WebGL/Three.js compatibility
  transpilePackages: ['three', 'globe.gl'],
  
  // Webpack config for Three.js and Globe.GL
  webpack: (config) => {
    config.externals = [...(config.externals || []), { canvas: 'canvas' }];
    return config;
  },
  
  // Environment variables (client-side accessible)
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  },
};

module.exports = nextConfig;
