import type { NextConfig } from "next";
import { NextFederationPlugin } from "@module-federation/nextjs-mf";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  webpack(config, { isServer }) {
    config.plugins.push(
      new NextFederationPlugin({
        name: "module_a",
        filename: "static/chunks/remoteEntry.js",
        exposes: {
          /**
           * The shell imports this component via Module Federation.
           * It must be the single entry point for this module.
           * All internal routing is handled within ModuleApp itself.
           */
          "./ModuleApp": "./src/components/ModuleApp.tsx",
        },
        remotes: {},
        shared: {
          react: {
            singleton: true,
            requiredVersion: "^18.3.1",
            eager: !isServer,
          },
          "react-dom": {
            singleton: true,
            requiredVersion: "^18.3.1",
            eager: !isServer,
          },
          "@tanstack/react-query": {
            singleton: true,
            requiredVersion: "^5.0.0",
          },
        },
        extraOptions: {
          exposePages: false,
          enableImageLoaderFix: true,
          enableUrlLoaderFix: true,
          automaticPageStitching: false,
        },
      })
    );
    return config;
  },
};

export default nextConfig;
