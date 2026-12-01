// export.json is consumed as official monthly USD trade values by industry.
// No authenticated official API key/verified endpoint is available in this repository yet.
// Deliberately do not fabricate values or overwrite an existing valid export.json.
if (!process.env.KOREA_TRADE_API_KEY) {
  console.log('SKIP: KOREA_TRADE_API_KEY not configured; export.json is not generated.');
  process.exit(0);
}
throw new Error('API key exists but the official endpoint/schema has not been verified. Refusing to publish unverified export data.');
