import { buildSearchIndex } from '@/lib/content/search-index';
import { isLocale, secondaryLocales } from '@/lib/i18n/config';
export const dynamic = 'force-static';
export function generateStaticParams() { return secondaryLocales.map((locale) => ({ locale })); }
export async function GET(_req: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return Response.json(buildSearchIndex(isLocale(locale) ? locale : 'en'));
}
