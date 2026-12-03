import { ModelPage, modelMetadata, modelIds } from '@/components/pages/ModelsPage';
import { secondaryLocales, type Locale } from '@/lib/i18n/config';
type P = { params: Promise<{ locale: string; model: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return secondaryLocales.flatMap((locale) => modelIds.map((model) => ({ locale, model }))); }
export async function generateMetadata({ params }: P) { const { locale, model } = await params; return modelMetadata(locale as Locale, model); }
export default async function Page({ params }: P) { const { locale, model } = await params; return <ModelPage locale={locale as Locale} id={model} />; }
