// Record 90s pitch walkthrough of local preview with burned-in caption bar.
import { chromium } from "/home/hatch/workspace/shot-tools/node_modules/playwright-core/index.mjs";

const url = process.argv[2] || "http://localhost:4173/";
const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir: "pitch-video", size: { width: 1280, height: 800 } },
});
const page = await ctx.newPage();
const caption = async (text) => {
  await page.evaluate((t) => {
    let el = document.getElementById("pitch-caption");
    if (!el) {
      el = document.createElement("div");
      el.id = "pitch-caption";
      el.style.cssText =
        "position:fixed;left:0;right:0;bottom:0;background:rgba(10,40,30,.94);color:#fff;" +
        "font:600 26px/1.35 system-ui;padding:18px 40px;text-align:center;z-index:99999";
      document.body.appendChild(el);
    }
    el.textContent = t;
  }, text);
};
const wait = (ms) => page.waitForTimeout(ms);

await page.goto(url, { waitUntil: "load", timeout: 30000 });
await caption("Pay seasonal workers on a public chain, and every wage is public forever.");
await wait(9000);
await caption("UpahDiam means quiet wages. Private payroll on AnomaPay.");
await page.click("#gen-identity");
await wait(7000);
await caption("A real AnomaPay Pay Address, generated in-browser with the official SDK. It can receive shielded pay. It cannot spend.");
await page.click("#check-btn");
await wait(9000);
await caption("The cooperative plans the whole batch: pseudonyms, wages, duplicate and invalid address checks.");
await page.click("#load-demo");
await wait(8000);
await caption("Six workers, real Pay Addresses, total 440.75 USDT. One typo and the batch refuses to proceed.");
await page.evaluate(() => document.getElementById("aggregate").scrollIntoView());
await wait(8000);
await caption("The public sees only the total and headcount. Accountability without exposure.");
await page.evaluate(() => document.getElementById("planner").scrollIntoView());
await page.click("#make-receipts");
await wait(8000);
await caption("Each worker keeps a receipt they can open selectively: prove income to a bank, reveal nobody else's wage.");
await page.evaluate(() => document.getElementById("leakage").scrollIntoView());
await wait(9000);
await caption("Our leakage checker shows what stays hidden, and the honest edges, like cashing out too fast.");
await page.evaluate(() => document.getElementById("planner").scrollIntoView());
await page.click("#send-shielded");
await wait(8000);
await caption("The shielded send needs Heliax credentials, so we show that honestly. No fake transaction hash.");
await page.evaluate(() => window.scrollTo(0, 0));
await caption("UpahDiam: payroll the village cannot read. faisalridhomp.github.io/upahdiam");
await wait(6000);
await ctx.close();
await browser.close();
console.log("recorded to pitch-video/");
