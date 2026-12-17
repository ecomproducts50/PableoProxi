import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";
import { existsSync } from "node:fs";
import express from "express";
import wisp from "wisp-server-node";
import { uvPath } from "@titaniumnetwork-dev/ultraviolet";
import { epoxyPath } from "@mercuryworkshop/epoxy-transport";
import { baremuxPath } from "@mercuryworkshop/bare-mux/node";
import { scramjetPath } from "@mercuryworkshop/scramjet/path";
import { controllerPath } from "@mercuryworkshop/scramjet-controller/path";

// libcurl-transport has no path helper, so find its browser files from where Node resolves the package.
const libcurlPath = dirname(fileURLToPath(import.meta.resolve("@mercuryworkshop/libcurl-transport")));

const publicPath = join(fileURLToPath(new URL(".", import.meta.url)), "public");
const app = express();

if (!existsSync(join(publicPath, "index.html"))) console.error("public/index.html is missing. Keep the public folder next to server.js.");

// Our files first, so public/uv/uv.config.js and public/uv/sw.js override Ultraviolet's defaults.
app.use(express.static(publicPath));
app.use("/uv/", express.static(uvPath));
app.use("/epoxy/", express.static(epoxyPath));
app.use("/baremux/", express.static(baremuxPath));
// Scramjet (backup proxy): its core, its page/service-worker controller, and the libcurl transport it tunnels through.
app.use("/scramjet/", express.static(scramjetPath));
app.use("/controller/", express.static(controllerPath));
app.use("/libcurl/", express.static(libcurlPath));

app.use((req, res) => {
  if (/\.[a-z0-9]+$/i.test(req.path)) return res.status(404).end();
  res.sendFile(join(publicPath, "index.html"));
});

const server = createServer(app);

// Wisp tunnel used by Epoxy (Ultraviolet) and libcurl (Scramjet) for proxied traffic.
server.on("upgrade", (req, socket, head) => {
  if (req.url && req.url.endsWith("/wisp/")) wisp.routeRequest(req, socket, head);
  else socket.destroy();
});

const port = Number(process.env.PORT) || 8080;
server.listen({ port, host: "0.0.0.0" }, () => console.log("Pablo Prox listening on port " + port));

const stop = () => { server.close(); process.exit(0); };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
