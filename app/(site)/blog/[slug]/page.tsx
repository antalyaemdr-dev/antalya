import { supabase } from "../../../../lib/supabase";
import Link from "next/link";
import { ChevronRight, Clock, Calendar, ArrowRight } from "lucide-react";
import { Metadata } from "next";
import { notFound } from "next/navigation";

export const revalidate = 60;

interface PageProps {
  params: Promise<{ slug: string }>;
}

const BASE_URL = "https://www.antalyaemdr.com.tr";

// 1. DİNAMİK SEO, CANONICAL & OPEN GRAPH
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;

  const [{ data: blog }, { data: settings }] = await Promise.all([
    supabase
      .from("blogs")
      .select("title, meta_title, meta_description, image_url, created_at")
      .eq("slug", slug)
      .eq("status", "published")
      .single(),
    supabase
      .from("site_settings")
      .select("meta_title, meta_description")
      .limit(1)
      .single(),
  ]);

  if (!blog) return { title: "Yazı Bulunamadı | Antalya EMDR" };

  const finalTitle =
    blog.meta_title || `${blog.title} | Antalya EMDR ve Psikolojik Danışmanlık`;
  const finalDescription =
    blog.meta_description ||
    settings?.meta_description ||
    "Antalya EMDR ve psikolojik danışmanlık süreçleri hakkında uzman rehberi.";
  const canonicalUrl = `${BASE_URL}/blog/${slug}`;

  return {
    title: finalTitle,
    description: finalDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: finalTitle,
      description: finalDescription,
      url: canonicalUrl,
      siteName: "Antalya EMDR",
      locale: "tr_TR",
      type: "article",
      publishedTime: blog.created_at,
      images: blog.image_url ? [{ url: blog.image_url, alt: blog.title }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: finalTitle,
      description: finalDescription,
      images: blog.image_url ? [blog.image_url] : [],
    },
  };
}

// 2. SAYFANIN KENDİSİ (Server Component)
export default async function BlogDetay({ params }: PageProps) {
  const { slug } = await params;

  const { data: blog } = await supabase
    .from("blogs")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .single();

  if (!blog) notFound();

  const getCleanContent = (html: string) => {
    if (!html) return "";
    return html.replace(/&nbsp;/g, " ");
  };

  const plainText = (blog.content || "").replace(/<[^>]*>?/gm, "").trim();
  const readingMinutes = Math.max(1, Math.ceil(plainText.split(/\s+/).length / 200));
  const canonicalUrl = `${BASE_URL}/blog/${slug}`;

  // 3. E-E-A-T UYUMLU BLOGPOSTING & BREADCRUMB SCHEMA
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    description: blog.meta_description || plainText.substring(0, 160),
    image: blog.image_url ? [blog.image_url] : [`${BASE_URL}/images/logo/logo.webp`],
    datePublished: blog.created_at,
    dateModified: blog.updated_at || blog.created_at,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    author: {
      "@type": "Person",
      name: "Meryem Gül Eren",
      jobTitle: "Psikolog, Avrupa Akredite EMDR Terapisti, Çift ve Aile Danışmanı",
      url: `${BASE_URL}/hakkimda`,
    },
    publisher: {
      "@type": "Organization",
      name: "Antalya EMDR ve Psikolojik Danışmanlık",
      logo: {
        "@type": "ImageObject",
        url: `${BASE_URL}/images/logo/logo.webp`,
      },
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: BASE_URL },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${BASE_URL}/blog` },
      { "@type": "ListItem", position: 3, name: blog.title, item: canonicalUrl },
    ],
  };

  return (
    <div className="min-h-screen bg-white pt-32 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* GİZLİ KOPYALA-YAPIŞTIR STİLLERİNİ EZEN KESİN ZIRH */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .clean-text * {
          background-color: transparent !important;
          background: transparent !important;
          white-space: normal !important;
          word-break: normal !important;
          overflow-wrap: break-word !important;
          letter-spacing: normal !important;
        }
      `,
        }}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500 font-medium mb-8">
          <Link href="/" className="hover:text-[#006699]">
            Ana Sayfa
          </Link>
          <ChevronRight size={14} />
          <Link href="/blog" className="hover:text-[#006699]">
            Blog
          </Link>
          <ChevronRight size={14} />
          <span className="text-[#006699]">{blog.title}</span>
        </div>

        <div className="mb-8">
          {blog.category && (
            <span className="bg-[#e6c15c]/20 text-[#031321] font-bold px-3 py-1 rounded-full text-sm">
              {blog.category}
            </span>
          )}
          <h1 className="text-3xl md:text-5xl font-extrabold text-[#031321] mt-4 mb-4 leading-tight">
            {blog.title}
          </h1>
          <div className="flex items-center gap-4 text-gray-500 font-medium text-sm">
            <span>{new Date(blog.created_at).toLocaleDateString("tr-TR")}</span>
            <span className="flex items-center gap-1">
              <Clock size={16} /> {readingMinutes} dk okuma
            </span>
          </div>
        </div>

        {blog.image_url && (
          <img
            src={blog.image_url}
            alt={blog.title}
            className="w-full aspect-video object-cover rounded-3xl mb-12 shadow-lg"
          />
        )}

        <div
          className="clean-text prose prose-lg max-w-none w-full prose-headings:text-[#031321] prose-headings:font-bold prose-p:text-gray-600 prose-p:leading-loose prose-a:text-[#006699] prose-strong:text-[#031321] prose-img:rounded-xl"
          dangerouslySetInnerHTML={{ __html: getCleanContent(blog.content) }}
        />

        {/* E-E-A-T UZMAN BİLGİ & DÖNÜŞÜM KUTUSU */}
        <div className="mt-16 p-8 rounded-3xl bg-[#FAFAFA] border border-gray-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#006699]">
              Uzman Değerlendirmesi
            </span>
            <h2 className="text-xl font-extrabold text-[#031321] mt-1">
              Meryem Gül Eren
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Psikolog · Avrupa Akredite EMDR Terapisti · Çift ve Aile Danışmanı (Antalya &amp; Online)
            </p>
          </div>
          <Link
            href="/randevu"
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#006699] text-white font-bold rounded-xl hover:bg-[#004d73] transition-colors shrink-0"
          >
            <Calendar size={18} />
            Randevu Planla
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
