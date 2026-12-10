import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/content';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
    const base = SITE.url;
    return [
        { url: `${base}/`, changeFrequency: 'monthly', priority: 1 },
        { url: `${base}/recruiter/`, changeFrequency: 'monthly', priority: 0.95 },
        { url: `${base}/blueprint/`, changeFrequency: 'yearly', priority: 0.4 },
        ...['engineer', 'student', 'client', 'explore'].map((p) => ({ url: `${base}/${p}/`, changeFrequency: 'monthly' as const, priority: 0.85 })),
        { url: `${base}/projects/`, changeFrequency: 'monthly', priority: 0.8 },
    ];
}
