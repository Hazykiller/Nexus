// Database maintenance belongs in a local operator session.
export function GET() {
  return new Response(null, { status: 410 });
}
