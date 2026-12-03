import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Resume",
  description:
    "Resume for Maxwell Young, a software engineer working across mobile, web, APIs, background workers, and clinical research software.",
  alternates: {
    canonical: "https://dev.maxwellyoung.info/resume",
  },
  openGraph: {
    title: "Resume - Maxwell Young",
    description:
      "Experience, selected work, education, and technical skills for Auckland software engineer Maxwell Young.",
    url: "https://dev.maxwellyoung.info/resume",
    type: "profile",
    images: [
      {
        url: "/meta.png",
        width: 1200,
        height: 630,
        alt: "Maxwell Young - Software Engineer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Resume - Maxwell Young",
    description:
      "Experience, selected work, education, and technical skills for Auckland software engineer Maxwell Young.",
    images: ["/meta.png"],
  },
};

export default function ResumeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
