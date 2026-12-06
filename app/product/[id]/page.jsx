import Storefront from '@/components/Storefront'

export function generateStaticParams() {
  return Array.from({ length: 12 }, (_, i) => ({ id: String(i + 1) }))
}

export default async function ProductPage({ params }) {
  const { id } = await params
  return <Storefront page="product" productId={id} />
}
