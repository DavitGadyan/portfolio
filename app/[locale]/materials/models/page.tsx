import { ModelsPage, modelsMetadata } from '@/components/pages/ModelsPage';
import type { Locale } from '@/lib/i18n/config';
type P = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: P) { const { locale } = await params; return modelsMetadata(locale as Locale); }
export default async function Page({ params }: P) { const { locale } = await params; return <ModelsPage locale={locale as Locale} />; }
