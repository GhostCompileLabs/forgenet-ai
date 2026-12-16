import react from "@vitejs/plugin-react";
function briefingAlias(server) {
  server.middlewares.use((req, res, next) => {
    if (req.url === "/briefing") {
      res.writeHead(302, { Location: "/forgenet-ai/#/briefing" });
      res.end();
    } else next();
  });
}
export default {
  base: "/forgenet-ai/",
  plugins: [
    react(),
    {
      name: "briefing-alias",
      configureServer: briefingAlias,
      configurePreviewServer: briefingAlias,
    },
  ],
};
