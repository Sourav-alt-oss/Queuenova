import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
    transpilePackages: ["@queuenova/shared"],

    turbopack: {
        root: path.resolve(__dirname, "../.."),
    },

    allowedDevOrigins: ["10.29.141.36"],
};

export default nextConfig;