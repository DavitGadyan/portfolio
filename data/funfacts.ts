import type { FunFact } from '@/lib/content/types';

export const funfacts: FunFact[] = [
  { label: { en: 'Total earnings', es: 'Ingresos totales' }, value: 500, prefix: '$', suffix: 'K+', icon: '/images/icons/earnings.png' },
  { label: { en: 'Finished projects', es: 'Proyectos entregados' }, value: 190, suffix: '+', icon: '/images/icons/project.png' },
  { label: { en: 'Long-term clients', es: 'Clientes de larga duración' }, value: 50, suffix: '+', icon: '/images/icons/happy.png' },
  { label: { en: 'Hours worked', es: 'Horas trabajadas' }, value: 10000, suffix: '+', icon: '/images/icons/hours-worked.png' },
  { label: { en: 'Years shipping AI', es: 'Años lanzando IA' }, value: 9, suffix: '+', icon: '/images/icons/works.png' },
];
