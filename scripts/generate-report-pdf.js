const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const HEADER = `
  <div style="width:100%; padding:0 14mm; font-family:'Segoe UI',Arial,sans-serif; font-size:7pt; display:flex; justify-content:space-between; align-items:center; border-bottom:0.5px solid #e4e4e7; padding-bottom:3px;">
    <span style="color:#15803d; font-weight:700; text-transform:uppercase; letter-spacing:0.06em;">UC-096 &middot; QUANTUMORBIT &mdash; ENGINE 2</span>
    <span style="color:#52525b; font-weight:600; text-transform:uppercase; letter-spacing:0.04em;">TECHNICAL &amp; MARKET BENCHMARK REPORT</span>
  </div>`;

const FOOTER = `
  <div style="width:100%; padding:0 14mm; font-family:'Segoe UI',Arial,sans-serif; font-size:6.5pt; color:#52525b; display:flex; justify-content:space-between; align-items:center; border-top:0.5px solid #e4e4e7; padding-top:3px;">
    <span>Autonomous Space Debris Collision Avoidance System</span>
    <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
  </div>`;

async function generatePDF() {
  const browser = await chromium.launch({
    executablePath: '/snap/bin/chromium',
    headless: true
  });
  const page = await browser.newPage();

  const htmlPath = path.resolve(__dirname, '../outputs/UC096_Engine2_Executive_Report.html');
  await page.goto(`file://${htmlPath}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);

  const pdfOptions = {
    format: 'A4',
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: HEADER,
    footerTemplate: FOOTER,
    margin: { top: '15mm', right: '14mm', bottom: '14mm', left: '14mm' }
  };

  const targets = [
    path.resolve(__dirname, '../UC096_Engine2_Executive_Report.pdf'),
    path.resolve(__dirname, '../outputs/UC096_Engine2_Executive_Report.pdf')
  ];

  for (const target of targets) {
    await page.pdf({ path: target, ...pdfOptions });
    console.log('PDF generated at:', target);
  }

  // Full-page preview for quick inspection
  const tmpDir = path.resolve(__dirname, '../tmp');
  if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });
  await page.setViewportSize({ width: 794, height: 1123 * 2 });
  const pngPath = path.resolve(tmpDir, 'report_full.png');
  await page.screenshot({ path: pngPath, fullPage: true });
  console.log('Full report PNG rendered at:', pngPath);

  await browser.close();
}

generatePDF().catch((err) => {
  console.error(err);
  process.exit(1);
});
