import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { fontMono, fontSans } from '@/lib/fonts'
import { JsonLd } from '@/components/jsonld'
import { ClientMessages } from '@/i18n/client-messages'
import { isRtlLocale, routing } from '@/i18n/routing'
import type { Locale } from '@/i18n/routing'
import { Toaster } from '@/components/ui/sonner'
import { organizationSchema } from '@/lib/seo/jsonld'
import { BRAND_PRIMARY_HEX, SITE_NAME_FULL, SITE_URL } from '@/lib/seo/site-config'
import { VercelAnalytics } from '@/components/vercel-analytics'
import { GoogleAnalytics } from '@/components/google-analytics'

// The analytics scripts are only served on Vercel deployments.
const ON_VERCEL = process.env.VERCEL === '1'
const sampleRate = Number(process.env.PIXFIT_WEB_ANALYTICS_SAMPLE_RATE?.trim() || '1')
const ANALYTICS_SAMPLE_RATE = sampleRate >= 0 && sampleRate <= 1 ? sampleRate : 1
const ADSENSE_CLIENT_ID = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || 'ca-pub-3623293518183352'

export const dynamicParams = false

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

/**
 * `metadataBase` anchors every per-route `generateMetadata` result so
 * Next can resolve relative OG / Twitter image paths against the
 * canonical host. Per-route `generateMetadata` still owns title /
 * description / canonical / alternates, but the brand-suffix
 * `title.template` lives here so every inner page automatically gets
 * "<page> · Pixfit · 像配" without duplicating the suffix at every
 * `generateMetadata` call site.
 *
 * `default` is the bare brand label used when a route omits its own
 * title — keeps the SERP entry sensible if a future route ships
 * before its `generateMetadata` does.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME_FULL,
    template: `%s · ${SITE_NAME_FULL}`,
  },
  other: {
    'google-adsense-account': ADSENSE_CLIENT_ID,
  },
}

/**
 * `viewport` + `themeColor` ride on the dedicated `viewport` export
 * since Next.js 14; keeping them here means every page inherits the
 * same crawler-friendly defaults without per-route boilerplate.
 */
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: BRAND_PRIMARY_HEX,
  colorScheme: 'light',
}

interface LocaleLayoutProps {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)

  // Organization JSON-LD lives in the locale layout (not the page-
  // level layouts) so every public route inherits the same brand
  // identity node. We pull the description from `Home.metaDescription`
  // — the canonical 1-sentence summary of what Pixfit is — so the
  // knowledge-graph copy stays in lock-step with the home page.
  const tHome = await getTranslations({ locale, namespace: 'Home' })
  const organization = organizationSchema(locale as Locale, {
    description: tHome('metaDescription'),
  })

  const dir = isRtlLocale(locale as Locale) ? 'rtl' : 'ltr'

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${fontSans.variable} ${fontMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <ClientMessages namespaces={['Common', 'Nav', 'LanguageSwitcher', 'Errors']}>
          {children}
          <Toaster position="top-right" richColors closeButton />
        </ClientMessages>
        <JsonLd data={organization} />
        {ON_VERCEL && (
          <>
            <VercelAnalytics sampleRate={ANALYTICS_SAMPLE_RATE} />
            <SpeedInsights sampleRate={0.1} />
          </>
        )}
        <GoogleAnalytics measurementId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID} />
      </body>
    </html>
  )
}
