import { Metadata } from "next";
import { supabase } from "../../lib/supabase";
import Hero from "../../components/Hero";
import Services from "../../components/Services";
import AboutSummary from "../../components/AboutSummary";
import CallToAction from "../../components/CallToAction";
import RecentBlogs from "../../components/RecentBlogs";
import ContactPreview from "../../components/ContactPreview";

export const revalidate = 60;

// 1. DİNAMİK SEO, CANONICAL & OPEN GRAPH
export async function generateMetadata(): Promise<Metadata> {
  const { data: settings } = await supabase
    .from("site_settings")
    .select("meta_title, meta_description")
    .limit(1)
    .single();

  const title =
    settings?.meta_title ||
    "Antalya EMDR Terapisi ve Psikolojik Danışmanlık | Meryem Gül Eren";

  const rawDescription =
    settings?.meta_description ||
    "Antalya'da Avrupa Akredite EMDR uzmanı eşliğinde EMDR terapisi, bireysel danışmanlık, çift-aile danışmanlığı ve online psikolog desteği.";
  const description = rawDescription
    .replace(/tedavisi/gi, "terapisi")
    .replace(/tedavi/gi, "danışmanlık");

  return {
    title,
    description,
    alternates: {
      canonical: "https://www.antalyaemdr.com.tr",
    },
    openGraph: {
      title,
      description,
      url: "https://www.antalyaemdr.com.tr",
      siteName: "Antalya EMDR",
      locale: "tr_TR",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function Home() {
  // Tüm ana sayfa verilerini sunucuda paralel olarak çekiyoruz
  const [
    { data: settings },
    { data: homeData },
    { data: services },
    { data: blogs },
  ] = await Promise.all([
    supabase.from("site_settings").select("*").limit(1).single(),
    supabase.from("home_page").select("*").eq("id", 1).single(),
    supabase.from("services").select("*").order("sort_order", { ascending: true }),
    supabase
      .from("blogs")
      .select("*")
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(3),
  ]);

  const cleanAddress = (
    settings?.address || "Meydan Kavağı ve Yeşilbahçe Mah., Muratpaşa / Antalya"
  )
    .replace(/\(.*?\)/g, "")
    .trim();

  // 2. SCHEMA.ORG YAPISAL VERİSİ (ProfessionalService)
  const schemaData = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "Antalya EMDR ve Psikolojik Danışmanlık",
    url: "https://www.antalyaemdr.com.tr",
    image: "https://www.antalyaemdr.com.tr/images/logo/logo.webp",
    telephone: settings?.phone || "+90 544 570 21 26",
    founder: {
      "@type": "Person",
      name: "Meryem Gül Eren",
      jobTitle: "Psikolog, Avrupa Akredite EMDR Terapisti, Çift ve Aile Danışmanı",
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: cleanAddress,
      addressLocality: "Muratpaşa",
      addressRegion: "Antalya",
      addressCountry: "TR",
    },
    areaServed: [
      { "@type": "City", name: "Antalya" },
      { "@type": "Country", name: "Türkiye" },
    ],
  };

  return (
    <div className="flex flex-col min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
      />

      <Hero data={homeData} />
      <Services services={services || []} />
      <AboutSummary />
      <CallToAction />
      <RecentBlogs blogs={blogs || []} />
      <ContactPreview />
    </div>
  );
}
