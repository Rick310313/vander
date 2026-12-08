const security = [
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];
export default {
  serverExternalPackages: ["bcryptjs", "@prisma/client", ".prisma/client"],
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  images: { unoptimized: true },
  poweredByHeader: false,
  async headers() { return [{ source: "/:path*", headers: security }]; },
};

// Permite testar com a Cloudflare no "npm run dev".
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
