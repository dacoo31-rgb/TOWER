const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const os = require("os");

const HOME = os.homedir();
const ROOT = __dirname;
const PROFILE = path.join(HOME, ".tower-browser-profile");
const EXTENSIONS_DIR = path.join(ROOT, "extensions");

process.env.DISPLAY = process.env.DISPLAY || ":1";
// Keep TOWER's working sound sink when it exists; otherwise use the desktop default.
try {
  const { execFileSync } = require("child_process");
  const sinks = execFileSync("pactl", ["list", "short", "sinks"], { encoding: "utf8" });
  if (sinks.includes("TowerAudio")) process.env.PULSE_SINK = "TowerAudio";
} catch (_) {}

function getExtensions(dir, depth = 0) {
  if (!fs.existsSync(dir) || depth > 3) return [];
  if (fs.existsSync(path.join(dir, "manifest.json"))) return [dir];
  let result = [];
  try {
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
      if (item.isDirectory() && !item.name.startsWith(".")) {
        result = result.concat(getExtensions(path.join(dir, item.name), depth + 1));
      }
    }
  } catch (error) {
    console.warn("Extension scan warning:", error.message);
  }
  return [...new Set(result)];
}

(async () => {
  let context;
  try {
    fs.mkdirSync(PROFILE, { recursive: true });
    fs.mkdirSync(EXTENSIONS_DIR, { recursive: true });

    const extensions = getExtensions(EXTENSIONS_DIR);
    const extensionArgs = extensions.length
      ? [
          "--disable-extensions-except=" + extensions.join(","),
          "--load-extension=" + extensions.join(",")
        ]
      : [];

    console.log("Launching TOWER Chromium...");
    console.log("Profile:", PROFILE);
    console.log("Unpacked extensions found:", extensions.length);
    console.log("Audio output:", process.env.PULSE_SINK || "system default");

    context = await chromium.launchPersistentContext(PROFILE, {
      headless: false,
      executablePath: chromium.executablePath(),
      ignoreDefaultArgs: ["--disable-extensions"],
      args: [
        "--no-sandbox",
        "--disable-dev-shm-usage",
        "--enable-extensions",
        "--autoplay-policy=no-user-gesture-required",
        "--disable-features=MediaRouter",
        // Reduce background services that are unnecessary for this standalone browser.
        "--disable-background-networking",
        "--disable-component-update",
        "--disable-domain-reliability",
        "--disable-sync",
        "--disable-default-apps",
        "--no-first-run",
        "--disable-breakpad",
        ...extensionArgs
      ],
      viewport: null
    });

    context.on("close", () => console.log("TOWER Chromium closed."));
    const pages = context.pages();
    const page = pages[0] || await context.newPage();
    if (page.url() === "about:blank") {
      try {
        await page.goto("https://www.google.com", {
          waitUntil: "domcontentloaded",
          timeout: 20000
        });
      } catch (error) {
        console.warn("Start page did not load; browser remains open:", error.message);
      }
    }
    console.log("TOWER Chromium is running.");
  } catch (error) {
    console.error("TOWER Chromium failed to start:", error);
    if (context) await context.close().catch(() => {});
    process.exit(1);
  }
})();
