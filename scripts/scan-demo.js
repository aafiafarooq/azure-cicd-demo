// Safe "scan" for the Sentinel demo.
// It asks YOUR OWN web app for 30 pages that do not exist (like /wp-login.php
// or /.env). Real attackers do this to look for weak spots. Each request gets
// a 404 (Not Found), App Service logs it, and the Sentinel rule
// "Possible web scan" turns the burst into an incident.
//
// Usage:  node scripts/scan-demo.js https://<your-app>.azurewebsites.net
//
// For safety it only runs against *.azurewebsites.net or localhost, so it
// cannot be pointed at someone else's website by mistake.

const COMMON_SCAN_PATHS = [
  '/admin', '/login', '/wp-login.php', '/wp-admin/', '/.env', '/.git/config',
  '/phpmyadmin/', '/config.php', '/backup.zip', '/db.sql', '/server-status',
  '/admin.php', '/xmlrpc.php', '/.aws/credentials', '/api/v1/users',
  '/cgi-bin/test.cgi', '/console', '/actuator/env', '/old/', '/test.php',
  '/shell.php', '/.htaccess', '/web.config', '/install.php', '/debug',
  '/private/', '/uploads/', '/admin/login', '/database.yml', '/secret.txt',
];

const USER_AGENT = 'class-demo-scanner/1.0 (cloud computing final project)';

function checkTarget(rawUrl) {
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error('Please give the full address, for example https://myapp.azurewebsites.net');
  }
  const host = url.hostname;
  const allowed = host.endsWith('.azurewebsites.net') || host === 'localhost' || host === '127.0.0.1';
  if (!allowed) {
    throw new Error(`Refusing to scan ${host}: only your own *.azurewebsites.net app or localhost is allowed.`);
  }
  return url.origin;
}

async function main() {
  const origin = checkTarget(process.argv[2] || '');
  console.log(`Sending ${COMMON_SCAN_PATHS.length} requests for missing pages to ${origin}`);
  const counts = {};
  for (const path of COMMON_SCAN_PATHS) {
    const res = await fetch(origin + path, { headers: { 'User-Agent': USER_AGENT } });
    counts[res.status] = (counts[res.status] || 0) + 1;
    console.log(`${res.status}  ${path}`);
    await new Promise((resolve) => setTimeout(resolve, 200)); // be gentle with the Free tier
  }
  console.log('Status codes received:', counts);
  console.log('Done. App Service logs usually reach Sentinel within 5 to 15 minutes.');
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
