import type { Localized } from '@/lib/content/types';

/** Roles typed out under the name in the hero (see components/home/Typewriter.tsx). The first one is server-rendered. */
export const occupations: Localized<string[]> = {
  en: [
    'Data Scientist',
    'Machine Learning',
    'Deep Learning',
    'Generative AI',
    'Forward Deployed Engineer',
    'Computer Vision',
    'Full Stack',
    'UX/UI Designer',
    'Database Management',
    'DevOps + MLOps + AIOps + LLMOps',
    'Algorithmic Trading',
    'Security & Compliance',
    'Marketing',
  ],
  es: [
    'Científico de datos',
    'Machine Learning',
    'Deep Learning',
    'IA generativa',
    'Forward Deployed Engineer', // the role name stays in English in Spanish job posts too
    'Visión artificial',
    'Full Stack',
    'Diseñador UX/UI',
    'Gestión de bases de datos',
    'DevOps + MLOps + AIOps + LLMOps',
    'Trading algorítmico',
    'Seguridad y cumplimiento',
    'Marketing',
  ],
};
