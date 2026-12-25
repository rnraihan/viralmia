const fs = require('fs');
const path = require('path');

const HOST = 'viralmia.me';
const SITE_URL = `https://${HOST}`;
const INDEXNOW_KEY = '8f4c2e9a7b1d4063a5e8c2f19d3b704e';
const KEY_LOCATION = `${SITE_URL}/${INDEXNOW_KEY}.txt`;

async function pingIndexNow() {
  const submitAll = process.argv.includes('--all');
  let urlList = [];

  if (submitAll) {
    const sitemapPath = path.join(__dirname, 'dist', 'sitemap.xml');
    if (fs.existsSync(sitemapPath)) {
      const xml = fs.readFileSync(sitemapPath, 'utf8');
      urlList = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
    }
  } else {
    const postsDir = path.join(__dirname, 'posts');
    const posts = fs.readdirSync(postsDir)
      .filter(f => f.endsWith('.json'))
      .map(f => {
        const full = path.join(postsDir, f);
        const data = JSON.parse(fs.readFileSync(full, 'utf8'));
        return { slug: data.slug, date: data.date, mtime: fs.statSync(full).mtimeMs };
      })
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0) || b.mtime - a.mtime);

    urlList = [
      `${SITE_URL}/`,
      `${SITE_URL}/feed.xml`,
      ...posts.slice(0, 3).map(p => `${SITE_URL}/recipes/${p.slug}/`)
    ];
  }

  urlList = [...new Set(urlList)].slice(0, 10000);
  if (urlList.length === 0) {
    console.log('⚠️ No URLs found to submit to IndexNow.');
    return;
  }

  console.log(`📡 Pinging IndexNow (Bing/Yahoo/DuckDuckGo) with ${urlList.length} URL(s)...`);

  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        host: HOST,
        key: INDEXNOW_KEY,
        keyLocation: KEY_LOCATION,
        urlList
      })
    });

    if (res.status === 200 || res.status === 202) {
      console.log(`✅ IndexNow accepted! HTTP ${res.status} — submitted ${urlList.length} URL(s).`);
    } else {
      const body = await res.text();
      console.warn(`⚠️ IndexNow returned HTTP ${res.status}: ${body.slice(0, 200)}`);
    }
  } catch (err) {
    console.warn(`⚠️ IndexNow ping skipped (non-fatal): ${err.message}`);
  }
}

pingIndexNow();
