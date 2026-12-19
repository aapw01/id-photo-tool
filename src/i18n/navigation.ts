import { createNavigation } from 'next-intl/navigation'
import { createElement, type ComponentProps } from 'react'
import { routing } from '@/i18n/routing'

const navigation = createNavigation(routing)
export const { redirect, usePathname, useRouter, getPathname } = navigation

// Catalogs can expose dozens of static pages in a single viewport.
// Fetch their RSC payloads on navigation unless a link explicitly opts in.
export function Link({ prefetch = false, ...props }: ComponentProps<typeof navigation.Link>) {
  return createElement(navigation.Link, { ...props, prefetch })
}
