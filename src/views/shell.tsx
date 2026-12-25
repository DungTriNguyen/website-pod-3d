import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { getCategories, getPolicies, hasSamples } from "@/data";
import { Footer, Header } from "@/features/chrome";
import { Toaster } from "@/features/contact";
import { Motion } from "@/features/motion";
import { type Locale, clientDict, getDict } from "@/i18n";
import { I18nProvider } from "@/i18n/client";
import { channels, site } from "@/shared/config/site";
import { organizationRef, pageMetadata } from "@/shared/lib/seo";
import { themeColors, themeScript } from "@/shared/lib/theme";
import { absoluteUrl } from "@/shared/lib/utils";
import { JsonLd } from "@/shared/page";

export const shellMetadata = (locale: Locale): Metadata => ({
  metadataBase: new URL(absoluteUrl("/")),
  ...pageMetadata({ locale, route: "home", description: getDict(locale).pages.home.description }),
  ...(!site.indexable && { robots: { index: false, follow: false } }),
});

export const shellViewport: Viewport = {
  viewportFit: "cover",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: themeColors.light },
    { media: "(prefers-color-scheme: dark)", color: themeColors.dark },
  ],
};

/** Khung của mọi trang: thẻ html, đầu trang, chân trang. Mỗi ngôn ngữ có một layout gọi vào đây. */
export function Shell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const t = getDict(locale);
  const categories = getCategories(locale).map(({ id, slug, name }) => ({ id, slug, name }));
  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <I18nProvider dict={clientDict(t)}>
          <a
            href="#noi-dung"
            className="sr-only z-50 bg-ink px-5 py-3 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
          >
            {t.ui.skip}
          </a>
          {hasSamples && <aside className="bg-deep px-4 py-2 text-center text-sm text-white">{t.ui.preview}</aside>}
          <Header locale={locale} categories={categories} />
          <main id="noi-dung">{children}</main>
          <Footer
            locale={locale}
            categories={categories}
            policies={getPolicies(locale).map(({ slug, title }) => ({ slug, title }))}
          />
          <Toaster />
          <Motion />
        </I18nProvider>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            ...organizationRef(),
            slogan: site.tagline[locale],
            sameAs: channels.flatMap((c) => c.url ?? []),
          }}
        />
      </body>
    </html>
  );
}
