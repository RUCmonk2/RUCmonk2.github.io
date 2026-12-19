import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, Locale, NextIntlClientProvider } from "next-intl";
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";
import { ThemeProvider } from "next-themes";

import Footer from "@/components/blocks/footer";
import Navbar from "@/components/blocks/navbar/navbar";
import { OptionalFonts } from "@/components/blocks/optional-fonts";
import { ScrollRestore } from "@/components/blocks/scroll-restore";
import JsonLdScripts from "@/components/jsonld-scripts";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DEFAULT_LOCALE, routing } from "@/i18n/routing";
import { blogSource } from "@/lib/blog-source";
import { constructMetadata } from "@/lib/metadata";
import { cn } from "@/lib/utils";

/* Fonts */
const fontSans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

/* Metadata */
type MetadataProps = {
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: MetadataProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });

  return constructMetadata({
    description: t("headline"),
    locale: locale as Locale,
    path: `/`,
  });
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Validate locale - if invalid, trigger 404
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);

  const messages = await getMessages();
  const translatedBlogSlugs = blogSource
    .list(locale === "en" ? "zh" : "en")
    .map((post) => post.slug);

  return (
    <html
      lang={locale || DEFAULT_LOCALE}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <JsonLdScripts locale={locale} />
      </head>

      <body
        className={cn(
          "study-site bg-background flex min-h-screen flex-col font-sans antialiased",
          fontSans.variable,
        )}
      >
        <OptionalFonts href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;500;600&display=swap" />
        <OptionalFonts href="https://cdn.jsdelivr.net/npm/@free-fonts/zhuque-fangsong@1.0.0/zhuque-fangsong.css" />
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
            <TooltipProvider delayDuration={0}>
              <ScrollRestore />
              <Navbar translatedBlogSlugs={translatedBlogSlugs} />
              {children}
              <Footer />
            </TooltipProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
