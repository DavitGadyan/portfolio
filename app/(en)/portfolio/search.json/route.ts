import { buildSearchIndex } from '@/lib/content/search-index';
export const dynamic = 'force-static';
export function GET() { return Response.json(buildSearchIndex('en')); }
