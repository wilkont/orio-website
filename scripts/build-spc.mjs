import {readFile,mkdir,writeFile,copyFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {pages} from '../site/pages.mjs';
import {enhance,supplemental,productionPages,productionCSS} from './production-pages.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const out=path.join(root,'public/spc-3');
await mkdir(path.join(out,'assets'),{recursive:true});
const escape=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const directory=prefix=>'<nav class="directory" aria-label="Explore ORIO"><a href="'+prefix+'whitepaper/">Technical whitepaper</a>'+pages.map(([slug,title])=>`<a href="${prefix}${slug}/">${escape(title)}</a>`).join('')+'</nav>';
const readiness=JSON.parse(await readFile(path.join(root,'site/launch-readiness.json'),'utf8'));
let home=await readFile(path.join(root,'site/home.html'),'utf8');
home=home.replace(/proposed /g,'founder-approved ').replace('content="#101f23"','content="#1355e9"');
home=home.replace('A new architecture<br>for <em>value.</em>','Money designed<br>to <em>progress.</em>');
home=home.replace('A new architecture for value','Money designed to progress');
home=home.replace('Bootstrap, fixed-point rounding and residual policies still require resolution.','Zero-holder purchases also allocate the entire fee to the company. Mint and payout round down, conversion fees round up, and ordinary holder allocation includes the collected-fee remainder. Network gas is separate and paid by the user.');
home=home.replace('Proposed conversion fee · 1%','Conversion fee · 1%');
home=home.replace('Illustrative conversion amount <span>USDC</span>','Illustrative conversion amount <span>USDC</span>');
home=home.replace('min="100" max="1000000" step="100"','min="0.000001" max="1000000" step="0.000001"');
home=home.replace('<div class="flow-card">','<div class="flow-card"><label for="scenario">Allocation scenario</label><select id="scenario"><option value="ordinary">Ordinary conversion · existing holders</option><option value="zero-holder">Purchase · no existing holders</option><option value="full-redemption">Full-supply redemption</option></select>');
home=home.replace('<small>20% of the fee</small>','<small id="company-rule">20% of collected fee, rounded down</small>').replace('<small>80% of the fee</small>','<small id="holder-rule">Remainder of collected fee</small>');
home=home.replace('<strong id="fee">','<strong aria-live="polite" id="fee">');
home=home.replace(/<section id="readiness"[\s\S]*?<\/section>/,'<section id="readiness" class="readiness"><div class="wrap"><div class="section-heading"><div><div class="eyebrow">TRANSPARENCY FIRST</div><h2>Progress, with<br>the evidence.</h2></div><p>Financial services are not launched. A successful engineering check is one part of readiness.</p></div><div class="readiness-grid"><article><span class="status local">LOCAL VALIDATION</span><h3>Monetary execution</h3><p>Monetary and accounting checks passed in a disposable test environment. These are not production results.</p></article><article><span class="status installed">TEST ASSETS ONLY</span><h3>Base Sepolia settlement</h3><p>The hosted ledger reconciled a purchase, redemption and payout on Base Sepolia. A repeated payout created no second entry.</p></article><article><span class="status pending">NOT LAUNCHED</span><h3>Financial services</h3><p>The public metadata service is read-only. Production contracts, hosted settlement and gas, reserve arrangements, and release approval remain outstanding.</p></article></div><p class="asof">Engineering snapshot: '+escape(readiness.asOfLabel)+'. This is not a live uptime monitor.</p><div class="gate-line"><strong>No financial activation.</strong><a href="status/">Read the complete status →</a></div></div></section>');
home=home.replace('resolve remaining economic policies, and obtain','apply the approved economics consistently, and obtain');
home=home.replace('The foundational database work and local tests do not establish end-to-end production qualification.','Local execution and test-network connectivity do not establish end-to-end production qualification.');
home=home.replace('<a href="#readiness">Release readiness ↗</a></footer>','<a href="status/">Release status ↗</a></footer>'+directory(''));
home=home.replace('<script src="app.js"></script>','<script type="module" src="app.mjs"></script>');
home=home.replace('</head>','<link rel="canonical" href="https://orio.io/"></head>');
home=home.replace('<a href="#mechanism">The mechanism</a>','<a href="#mechanism">The mechanism</a><a href="whitepaper/">Whitepaper</a>');
await writeFile(path.join(out,'index.html'),enhance(home,'','ORIO — Money designed to progress','Explore ORIO monetary economics, the complete whitepaper and verified release status.'));
for(const [slug,title,subtitle,sections] of pages){
 const links='<div class="doc-actions"><a class="button primary" href="../docs/">Documentation</a><a href="../status/">Release status →</a>'+(slug==='contact'?'<a href="mailto:contact@orio.io">Email contact@orio.io</a>':'')+(['docs','developers','protocol','security','status'].includes(slug)?'<a href="https://github.com/wilkont/orio" rel="noopener">Engineering source ↗</a>':'')+'</div>';
 const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="'+escape(subtitle)+'"><title>'+escape(title)+' — ORIO</title><link rel="stylesheet" href="../styles.css"><link rel="canonical" href="https://orio.io/'+slug+'/"></head><body><a class="skip" href="#main">Skip to content</a><header><a class="brand" href="../" aria-label="ORIO home"><img class="original-logo" src="../assets/orio-original-blue.png" alt="ORIO"><span class="version">SPC / 3</span></a><nav aria-label="Main navigation"><a href="../how-it-works/">How it works</a><a href="../docs/">Documentation</a><a href="../status/">Status</a></nav><a class="nav-cta" href="../fees/">Pricing and fees ↗</a></header><main id="main" class="wrap document"><p class="eyebrow">ORIO.IO LAB · SPC / 3</p><h1>'+escape(title)+'</h1><p class="lede">'+escape(subtitle)+'</p><p class="release-note"><span class="pill">PRE-LAUNCH</span> Financial services are not enabled.</p>'+sections.map(([heading,text])=>'<section><h2>'+escape(heading)+'</h2><p>'+escape(text)+'</p></section>').join('')+links+'<p class="asof">Publication snapshot: November 14, 2026.</p></main><footer class="wrap"><a class="brand" href="../">ORIO</a><p>ORIO.IO Lab · Informational release</p><a href="../risks/">Risk disclosures</a></footer>'+directory('../')+'</body></html>';
 const dated=['status','launch-readiness'].includes(slug)
  ? html.replace('Publication snapshot: November 14, 2026.','Evidence snapshot: '+escape(readiness.asOfLabel)+'.')
  : html;
 const complete=dated.replace(links,supplemental(slug,readiness)+links);
 await mkdir(path.join(out,slug),{recursive:true});await writeFile(path.join(out,slug,'index.html'),enhance(complete,'../',title+' — ORIO',subtitle));
}
let css=await readFile(path.join(root,'site/styles.css'),'utf8');
css=css.replace(/@import[^;]+;/g,''); // No external font/analytics request in this static release.
css+='\n.document{max-width:1000px;margin:auto;padding-top:65px;padding-bottom:65px}.document h1{font-size:clamp(38px,6vw,68px);letter-spacing:-2px;line-height:1.08;margin:20px 0}.document section{margin-top:42px;max-width:740px}.document h2{font-size:25px;letter-spacing:-.5px;margin-bottom:14px}.document section p{font-size:16px;line-height:1.8;color:var(--muted)}.doc-actions{display:flex;flex-wrap:wrap;align-items:center;gap:24px;margin-top:45px}.directory{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px!important;padding:35px max(24px,6vw);background:#f3f7fd}.directory a{font-size:12px}.flow-card select{padding:12px;width:100%;border:1px solid #b2c9ed;border-radius:8px;margin:8px 0 22px;color:#102a61;background:#fff;font:inherit}.flow-card label{font-size:12px}.model-warning{font-size:12px}.helper{font-size:12px}.release-note{line-height:1.7}@media(max-width:390px){.hero h1{font-size:44px}.outer{width:300px;height:300px}.middle{width:255px;height:255px}.hero-art{overflow:hidden}}\n';
await writeFile(path.join(out,'styles.css'),css+productionCSS);
for(const name of ['app.mjs','fees.mjs'])await copyFile(path.join(root,'site',name),path.join(out,name));
await copyFile(path.join(root,'site/assets/orio-original-blue.png'),path.join(out,'assets/orio-original-blue.png'));
const publication=await productionPages(root,out,directory,pages,readiness);
await writeFile(path.join(out,'release.json'),JSON.stringify({publicationDate:'2026-11-14',readinessSnapshotDate:readiness.observedAt,financialExecutionEnabled:false,pageCount:publication.pageCount,whitepaperVersion:publication.paper.version,whitepaperSourceSHA256:publication.manifest.sourceSHA256,providerEvidenceObservedAt:'2026-11-14T18:44:58.170Z'},null,2)+'\n');
await writeFile(path.join(out,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: https://orio.io/sitemap.xml\n');
console.log('Built '+publication.pageCount+' static pages and a source-verified whitepaper. Financial execution disabled.');
