import { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getCaseStudy,
  getAllCaseStudySlugs,
} from "@/lib/caseStudies";
import { CaseStudyContent } from "./CaseStudyContent";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllCaseStudySlugs().map((slug) => ({ slug }));
}

function trimDescription(text: string, maxLength = 160): string {
  if (text.length <= maxLength) return text;
  const sliced = text.slice(0, maxLength - 3);
  const lastSpace = sliced.lastIndexOf(" ");
  const clean = lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced;
  return `${clean.replace(/[,:;.\s-]+$/, "")}...`;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);

  if (!study) {
    return {
      title: "Case Study Coming Soon",
      description: "This case study is being written.",
    };
  }

  const rawDescription =
    study.overview.length >= 120
      ? study.overview
      : `${study.subtitle}. ${study.overview}`;
  const description = trimDescription(rawDescription, 160);
  const ogDescription = trimDescription(study.overview, 160);

  return {
    title: `${study.title} - Case Study`,
    description,
    alternates: {
      canonical: `https://dev.maxwellyoung.info/case-study/${study.slug}`,
    },
    openGraph: {
      title: `${study.title} - Case Study`,
      description: ogDescription,
      url: `https://dev.maxwellyoung.info/case-study/${study.slug}`,
      type: "article",
      siteName: "Maxwell Young",
      images: [
        {
          url: study.heroImage || "/meta.png",
          width: 1200,
          height: 630,
          alt: study.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${study.title} - Case Study`,
      description: study.subtitle,
      images: [study.heroImage || "/meta.png"],
    },
  };
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const study = getCaseStudy(slug);

  if (!study) {
    notFound();
  }

  const structuredData = study
    ? {
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        headline: `${study.title} - Case Study`,
        name: study.title,
        description: study.overview,
        url: `https://dev.maxwellyoung.info/case-study/${study.slug}`,
        image: study.heroImage
          ? `https://dev.maxwellyoung.info${study.heroImage}`
          : "https://dev.maxwellyoung.info/meta.png",
        author: {
          "@type": "Person",
          name: "Maxwell Young",
          url: "https://dev.maxwellyoung.info",
        },
        about: study.tools,
      }
    : null;

  return (
    <>
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData),
          }}
        />
      )}
      <CaseStudyContent slug={slug} study={study} />
    </>
  );
}
