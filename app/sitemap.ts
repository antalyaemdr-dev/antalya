import { MetadataRoute } from 'next';
import { createClient } from '@supabase/supabase-js';

export const revalidate = 60;

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
);

const BASE_URL = 'https://www.antalyaemdr.com.tr';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // 1. Ana Statik Sayfalar
  const coreRoutes = [
    { path: '', priority: 1.0, changeFrequency: 'weekly' as const },
    { path: '/emdr-danismanlik', priority: 0.9, changeFrequency: 'weekly' as const },
    { path: '/hizmetlerimiz', priority: 0.9, changeFrequency: 'weekly' as const },
    { path: '/hakkimda', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/blog', priority: 0.8, changeFrequency: 'daily' as const },
    { path: '/oneriler', priority: 0.7, changeFrequency: 'weekly' as const },
    { path: '/online-testler', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/randevu', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/iletisim', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/yasal-uyarilar', priority: 0.3, changeFrequency: 'yearly' as const },
    { path: '/gizlilik-politikasi', priority: 0.3, changeFrequency: 'yearly' as const },
  ];

  const staticPages: MetadataRoute.Sitemap = coreRoutes.map((route) => ({
    url: `${BASE_URL}${route.path}`,
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  // 2. Sadece Yayında Olan (published) Blog Yazıları
  let blogPages: MetadataRoute.Sitemap = [];
  const { data: blogs } = await supabase
    .from('blogs')
    .select('slug, created_at')
    .eq('status', 'published');

  if (blogs) {
    blogPages = blogs
      .filter((post) => Boolean(post.slug))
      .map((post) => ({
        url: `${BASE_URL}/blog/${post.slug.trim()}`,
        lastModified: post.created_at ? new Date(post.created_at) : new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      }));
  }

  // 3. Hizmet Tekil Sayfaları
  let servicePages: MetadataRoute.Sitemap = [];
  const { data: services } = await supabase
    .from('services')
    .select('slug, created_at');

  if (services) {
    servicePages = services
      .filter((service) => Boolean(service.slug))
      .map((service) => ({
        url: `${BASE_URL}/hizmetlerimiz/${service.slug.trim()}`,
        lastModified: service.created_at ? new Date(service.created_at) : new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.9,
      }));
  }

  // 4. Öneri Tekil Sayfaları
  let recommendationPages: MetadataRoute.Sitemap = [];
  const { data: recommendations } = await supabase
    .from('recommendations')
    .select('id, created_at');

  if (recommendations) {
    recommendationPages = recommendations.map((item) => ({
      url: `${BASE_URL}/oneriler/${item.id}`,
      lastModified: item.created_at ? new Date(item.created_at) : new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    }));
  }

  return [...staticPages, ...servicePages, ...blogPages, ...recommendationPages];
}
