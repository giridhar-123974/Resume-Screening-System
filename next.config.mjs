/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "5mb",
    },
  },
  images: {
    domains: ["lh3.googleusercontent.com", "media.licdn.com", "avatars.githubusercontent.com", "gravatar.com", "github.com", "example.com"], 
  },
};

export default nextConfig;
