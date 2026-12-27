// Browser verification: load preview, generate identity via real SDK (WASM),
// load demo batch, screenshot. Run: node scripts/verify-browser.mjs [url]
import { chromium } from "/home/hatch/workspace/shot-tools/node_modules/playwright-core/index.mjs";

const url = process.argv[2] || "http://localhost:4173/";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto(url, { waitUntil: "load", timeout: 30000 });
await page.click("#gen-identity");
await page.waitForTimeout(4000);
const identity = await page.textContent("#identity-out");
console.log("IDENTITY:", identity?.slice(0, 300));
await page.click("#load-demo");
await page.waitForTimeout(3000);
const plan = await page.textContent("#plan-out");
console.log("PLAN:", plan?.slice(0, 300));
await page.screenshot({ path: "screenshot.png", fullPage: true });
console.log("ERRORS:", JSON.stringify(errors));
await browser.close();
