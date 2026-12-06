import './globals.css'
import { SiteShell } from '@/components/Storefront'

export const metadata = {
  title: 'NOVA — Product Showcase',
  description: 'Discover a curated collection of modern products.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body><SiteShell>{children}</SiteShell></body>
    </html>
  )
}
