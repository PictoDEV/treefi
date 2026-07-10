// TEMPORARY DEBUG ROUTE — DELETE AFTER FIXING
// Visit /api/debug-env after deploying to see what Vercel sees at runtime
export async function GET() {
  const dbUrl = process.env.DATABASE_URL;

  return Response.json({
    DATABASE_URL_exists: !!dbUrl,
    DATABASE_URL_length: dbUrl?.length ?? 0,
    DATABASE_URL_prefix: dbUrl ? dbUrl.substring(0, 20) + '...' : 'MISSING',
    NODE_ENV: process.env.NODE_ENV,
  });
}
