import type { Metadata } from "next";
import "./globals.css";
import Script from "next/script";

const TITLE_EN =
  "The Book of Elon · An Analytical Companion to Eric Jorgenson's Anthology of Elon Musk's Operating Principles";
const TITLE_ZH =
  "《埃隆之书》深度解读 · 马斯克操作系统的原理拆解";
const DESC =
  "A bilingual analytical companion to Eric Jorgenson's 'The Book of Elon' — a structural map of the four-part framework (Purpose, Extreme Hard Work, Building Companies, On Behalf of Humanity), the Algorithm, first-principles thinking, the founder's capital-recycling arc from Zip2 to SpaceX, and the distilled Musk Laws, with original interactive visualizations. Independent commentary and study guide, not the book itself.";

export const metadata: Metadata = {
  metadataBase: new URL("https://book-of-elon.psyverse.fun"),
  title: `${TITLE_EN} | ${TITLE_ZH}`,
  description: DESC,
  keywords: [
    "The Book of Elon", "Eric Jorgenson", "Elon Musk", "Elon Musk principles", "first principles thinking",
    "the algorithm", "Musk algorithm", "delete simplify accelerate", "idiot index", "extreme hardcore",
    "factory is the product", "manufacturing moat", "Tesla", "SpaceX", "PayPal", "Zip2", "Neuralink",
    "multiplanetary", "Mars", "sustainable abundance", "existential risk", "founder mode", "engineering",
    "bottleneck", "extreme urgency", "operating principles", "mental models", "book summary", "study guide",
    "book analysis", "Almanack", "wisdom anthology", "build companies", "value creation",
    "埃隆之书", "埃里克·乔根森", "埃隆·马斯克", "马斯克原理", "第一性原理", "算法之道",
    "删除 简化 加速 自动化", "白痴指数", "极限硬核", "工厂即产品", "制造护城河", "特斯拉",
    "太空探索技术公司", "Zip2", "PayPal", "Neuralink", "多行星物种", "火星", "可持续富足",
    "生存风险", "创始人", "工程", "瓶颈", "极致紧迫感", "操作系统", "思维模型", "读书笔记", "深度解读",
  ],
  authors: [{ name: "Gewenbo", url: "https://psyverse.fun" }],
  alternates: { canonical: "/", languages: { en: "/", "zh-CN": "/", "x-default": "/" } },
  openGraph: {
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "The Book of Elon · 《埃隆之书》深度解读 — An Analytical Companion to Eric Jorgenson’s Anthology of Elon Musk’s Operating Principles" }],
    title: "The Book of Elon — An Analytical Companion",
    description:
      "A bilingual study guide to Eric Jorgenson's anthology of Elon Musk's operating principles: the four-part framework, the Algorithm, first-principles thinking, the Zip2→SpaceX arc, and the distilled Musk Laws — with original interactive visualizations. Independent commentary, not the book.",
    url: "https://book-of-elon.psyverse.fun/",
    siteName: "Psyverse",
    type: "website",
    locale: "en_US",
    alternateLocale: ["zh_CN"],
  },
  twitter: {
    images: ["/twitter-image.png"],
    card: "summary_large_image",
    title: "The Book of Elon — An Analytical Companion",
    description: "A bilingual analytical companion to Eric Jorgenson's 'The Book of Elon': the four-part framework, the Algorithm, first principles, the founder's arc, and the Musk Laws — with original interactive visualizations.",
  },
  robots: { index: true, follow: true },
  other: { "theme-color": "#08080a" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,400&family=Newsreader:ital,opsz,wght@0,6..72,300;0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&family=JetBrains+Mono:wght@300;400;500&family=Noto+Serif+SC:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: TITLE_EN,
              alternateName: TITLE_ZH,
              description: DESC,
              url: "https://book-of-elon.psyverse.fun/",
              inLanguage: ["en", "zh-CN"],
              about: { "@type": "Book", name: "The Book of Elon", author: { "@type": "Person", name: "Eric Jorgenson" } },
              author: { "@type": "Person", name: "Gewenbo", url: "https://psyverse.fun/" },
              publisher: { "@type": "Organization", name: "Psyverse", url: "https://psyverse.fun/" },
            }),
          }}
        />
      </head>
      <body className="bg-void-950 text-ink-100 antialiased">
        {children}
        <Script src="https://analytics-dashboard-two-blue.vercel.app/tracker.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
