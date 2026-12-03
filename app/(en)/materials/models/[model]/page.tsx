import { ModelPage, modelMetadata, modelIds } from '@/components/pages/ModelsPage';
type P = { params: Promise<{ model: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return modelIds.map((model) => ({ model })); }
export async function generateMetadata({ params }: P) { const { model } = await params; return modelMetadata('en', model); }
export default async function Page({ params }: P) { const { model } = await params; return <ModelPage locale="en" id={model} />; }
