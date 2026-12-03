const fs = require("node:fs");
const path = require("node:path");
const { execSync } = require("node:child_process");

const apiDir = path.join(__dirname, "..", "src", "app", "api");
const tempApiDir = path.join(__dirname, "..", "src", "_api_backup");

// Temporarily move src/app/api aside for Next.js static export (output: 'export')
let moved = false;
try {
  if (fs.existsSync(apiDir)) {
    fs.renameSync(apiDir, tempApiDir);
    moved = true;
  }

  console.log("📦 Building static mobile bundle (out/)...");
  execSync("npx next build", {
    stdio: "inherit",
    env: { ...process.env, CAPACITOR_BUILD: "true" },
  });

  console.log("🔄 Syncing Capacitor native projects...");
  execSync("npx cap sync", { stdio: "inherit" });

  console.log("✅ Mobile build & Capacitor sync complete!");
} finally {
  if (moved && fs.existsSync(tempApiDir)) {
    fs.renameSync(tempApiDir, apiDir);
  }
}
