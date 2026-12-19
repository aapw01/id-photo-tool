import { NextIntlClientProvider, useMessages } from 'next-intl'

type Namespace = keyof typeof import('./messages/en.json')

// Select on the server so every static page only serializes the translations
// its client components need. Nested providers replace the parent messages.
export function ClientMessages({
  namespaces,
  children,
}: {
  namespaces: Namespace[]
  children: React.ReactNode
}) {
  const messages = useMessages()
  const selected = Object.fromEntries(namespaces.map((name) => [name, messages[name]]))
  return <NextIntlClientProvider messages={selected}>{children}</NextIntlClientProvider>
}
