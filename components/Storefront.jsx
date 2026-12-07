'use client'

import { useEffect, useMemo, useState, createContext, useContext } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ShoppingBag, Sun, Moon, Menu, X, ArrowRight, ArrowUpRight, Star, Minus, Plus, Check, Package, Search, Sparkles, Trash2 } from 'lucide-react'
import { products, brands, categories } from '@/data/products'

const StoreContext = createContext(null)
const useStore = () => useContext(StoreContext)
const money = n => `$${Number(n || 0).toFixed(2)}`

export function SiteShell({ children }) {
  const [theme, setTheme] = useState('light')
  const [cartItems, setCartItems] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [cartReady, setCartReady] = useState(false)

  useEffect(() => {
    const savedTheme = localStorage.getItem('nova-theme') || 'light'
    setTheme(savedTheme)
    document.documentElement.dataset.theme = savedTheme

    try {
      const savedCart = JSON.parse(localStorage.getItem('nova-cart') || '[]')
      if (Array.isArray(savedCart)) setCartItems(savedCart)
    } catch {
      localStorage.removeItem('nova-cart')
    }
    setCartReady(true)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('nova-theme', theme)
  }, [theme])

  useEffect(() => {
    if (cartReady) localStorage.setItem('nova-cart', JSON.stringify(cartItems))
  }, [cartItems, cartReady])

  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0)

  const addToCart = (product, qty) => {
    setCartItems(current => {
      const existing = current.find(item => item.id === product.id)
      if (existing) {
        return current.map(item => item.id === product.id
          ? { ...item, qty: Math.min(10, item.qty + qty) }
          : item)
      }
      return [...current, { ...product, qty: Math.min(10, Math.max(1, qty)) }]
    })
    setCartOpen(true)
  }

  const updateCartQty = (id, amount) => {
    setCartItems(current => current.map(item =>
      item.id === id
        ? { ...item, qty: Math.min(10, Math.max(1, item.qty + amount)) }
        : item
    ))
  }

  const removeFromCart = id => {
    setCartItems(current => current.filter(item => item.id !== id))
  }

  const store = {
    theme, setTheme, cartCount, cartItems, cartOpen, setCartOpen,
    addToCart, updateCartQty, removeFromCart
  }

  return (
    <StoreContext.Provider value={store}>
      <div className="app-shell">
        <Header mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
        <main>{children}</main>
        <Footer />
        {cartOpen && <CartDrawer />}
      </div>
    </StoreContext.Provider>
  )
}

export default function Storefront({ page, productId }) {
  return (
    <>
      {page === 'home' && <HomePage />}
      {page === 'brands' && <BrandsPage />}
      {page === 'categories' && <CategoriesPage />}
      {page === 'product' && <ProductPage id={productId} />}
      {page === 'not-found' && <NotFound />}
    </>
  )
}

function Header({ mobileOpen, setMobileOpen }) {
  const { theme, setTheme, cartCount, setCartOpen } = useStore()
  const pathname = usePathname()
  useEffect(() => setMobileOpen(false), [pathname, setMobileOpen])
  const links = [['Home', '/'], ['Brands', '/brands'], ['Categories', '/categories']]

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand-logo"><span className="logo-mark">n.</span><span>NOVA<small>OBJECTS FOR EVERYDAY</small></span></Link>
        <nav className={`main-nav ${mobileOpen ? 'is-open' : ''}`}>
          {links.map(([label, path]) => <Link key={path} href={path} className={pathname === path ? 'active' : ''}>{label}</Link>)}
        </nav>
        <div className="header-actions">
          <button className="icon-btn theme-toggle" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label="Toggle theme">
            {theme === 'light' ? <Moon size={18}/> : <Sun size={18}/>}
          </button>
          <button className="cart-pill" onClick={() => setCartOpen(true)} aria-label={`Open bag containing ${cartCount} items`}>
            <ShoppingBag size={17}/><span>Bag</span><b>{cartCount}</b>
          </button>
          <button className="icon-btn menu-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle navigation">
            {mobileOpen ? <X/> : <Menu/>}
          </button>
        </div>
      </div>
    </header>
  )
}

function CartDrawer() {
  const { cartItems, setCartOpen, updateCartQty, removeFromCart } = useStore()
  const total = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0)
  const itemCount = cartItems.reduce((sum, item) => sum + item.qty, 0)

  useEffect(() => {
    const onKeyDown = event => {
      if (event.key === 'Escape') setCartOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [setCartOpen])

  return (
    <>
      <style jsx global>{`
        .nova-cart-overlay{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.55);display:flex;justify-content:flex-end}
        .nova-cart-drawer{width:min(100%,460px);height:100%;overflow-y:auto;background:var(--surface,#fff);color:var(--text,#222);padding:26px;box-shadow:-8px 0 35px rgba(0,0,0,.18);display:flex;flex-direction:column}
        .nova-cart-header{display:flex;justify-content:space-between;align-items:center;padding-bottom:22px;border-bottom:1px solid var(--border,#ddd)}
        .nova-cart-kicker,.nova-cart-brand{display:block;font-size:10px;letter-spacing:.15em;text-transform:uppercase;opacity:.65}
        .nova-cart-header h2{font-size:26px;margin:5px 0 0}
        .nova-cart-header h2 span{font-size:15px;opacity:.6}
        .nova-cart-close{border:0;background:transparent;color:inherit;cursor:pointer;padding:8px}
        .nova-cart-empty{margin:auto;text-align:center;max-width:300px;display:flex;align-items:center;flex-direction:column;gap:13px}
        .nova-cart-empty h3{font-size:22px;margin:4px 0 0}.nova-cart-empty p{opacity:.7;line-height:1.6;margin:0 0 10px}
        .nova-cart-items{flex:1}.nova-cart-item{display:flex;gap:15px;padding:19px 0;border-bottom:1px solid var(--border,#ddd)}
        .nova-cart-item>img{width:94px;height:112px;object-fit:cover;border-radius:5px;background:#eee}
        .nova-cart-item-info{flex:1;min-width:0}.nova-cart-item-info h3{font-size:15px;margin:5px 0 8px}.nova-cart-item-info>strong{font-size:14px}
        .nova-cart-item-actions{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px}
        .nova-cart-qty{display:flex;align-items:center;border:1px solid var(--border,#ccc);border-radius:4px;gap:13px;padding:5px 8px}
        .nova-cart-qty button,.nova-cart-remove{border:0;background:transparent;color:inherit;cursor:pointer;display:flex;align-items:center;gap:5px}.nova-cart-qty button:disabled{opacity:.3;cursor:not-allowed}
        .nova-cart-remove{font-size:12px;opacity:.7}.nova-cart-summary{border-top:1px solid var(--border,#ddd);padding-top:20px;margin-top:12px}
        .nova-cart-subtotal{display:flex;justify-content:space-between;font-size:18px}.nova-cart-summary p{font-size:12px;opacity:.65;line-height:1.5}
        .nova-cart-continue{width:100%;justify-content:center;margin-top:12px}
        @media(max-width:480px){.nova-cart-drawer{padding:20px}.nova-cart-item>img{width:78px;height:95px}}
      `}</style>
      <div className="nova-cart-overlay" onMouseDown={() => setCartOpen(false)}>
      <aside
        className="nova-cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
        onMouseDown={event => event.stopPropagation()}
      >
        <div className="nova-cart-header">
          <div><span className="nova-cart-kicker">YOUR SELECTION</span><h2>My Bag <span>({itemCount})</span></h2></div>
          <button className="nova-cart-close" onClick={() => setCartOpen(false)} aria-label="Close bag"><X size={22}/></button>
        </div>

        {cartItems.length === 0 ? (
          <div className="nova-cart-empty">
            <ShoppingBag size={42} strokeWidth={1.3}/>
            <h3>Your bag is empty</h3>
            <p>Discover something you love and add it to your bag.</p>
            <button className="primary-btn" onClick={() => setCartOpen(false)}>Continue shopping <ArrowRight size={16}/></button>
          </div>
        ) : (
          <>
            <div className="nova-cart-items">
              {cartItems.map(item => (
                <article className="nova-cart-item" key={item.id}>
                  <img src={item.image} alt={item.name}/>
                  <div className="nova-cart-item-info">
                    <span className="nova-cart-brand">{item.brand}</span>
                    <h3>{item.name}</h3>
                    <strong>{money(item.price * item.qty)}</strong>
                    <div className="nova-cart-item-actions">
                      <div className="nova-cart-qty">
                        <button onClick={() => updateCartQty(item.id, -1)} disabled={item.qty <= 1} aria-label={`Decrease ${item.name} quantity`}><Minus size={13}/></button>
                        <span>{item.qty}</span>
                        <button onClick={() => updateCartQty(item.id, 1)} disabled={item.qty >= 10} aria-label={`Increase ${item.name} quantity`}><Plus size={13}/></button>
                      </div>
                      <button className="nova-cart-remove" onClick={() => removeFromCart(item.id)}><Trash2 size={13}/> Remove</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <div className="nova-cart-summary">
              <div className="nova-cart-subtotal"><span>Subtotal</span><strong>{money(total)}</strong></div>
              <p>Shipping and taxes are not included in this showcase demo.</p>
              <button className="primary-btn nova-cart-continue" onClick={() => setCartOpen(false)}>Continue shopping <ArrowRight size={16}/></button>
            </div>
          </>
        )}
      </aside>
      </div>
    </>
  )
}

function Footer() {
  return <footer className="footer">
    <div className="footer-main">
      <div><Link href="/" className="brand-logo footer-logo"><span className="logo-mark">n.</span><span>NOVA<small>OBJECTS FOR EVERYDAY</small></span></Link><p className="footer-note">Thoughtful finds. Everyday essentials. A little more inspiration for the way you live.</p></div>
      <div className="footer-links"><strong>EXPLORE</strong><Link href="/">Home</Link><Link href="/brands">Brands</Link><Link href="/categories">Categories</Link></div>
      <div className="footer-links"><strong>DISCOVER</strong><a href="#top">Our collection</a><a href="mailto:hello@nova.example">Contact us</a><a href="#top">Back to top ↑</a></div>
      <div className="footer-news"><strong>THE NOVA NOTE</strong><p>Good design, good finds, delivered occasionally.</p><a href="mailto:hello@nova.example">Say hello <ArrowUpRight size={15}/></a></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} NOVA. Product showcase project.</span><span>Made for curious everyday living.</span></div>
  </footer>
}

function ProductCard({ product, index = 0 }) {
  return <Link href={`/product/${product.id}`} className="product-card" style={{'--delay': `${index * 45}ms`}}>
    <div className="product-image-wrap">
      <img src={product.image} alt={product.name} loading="lazy" />
      {product.tag && <span className="product-tag">{product.tag}</span>}
      <span className="quick-view">View details <ArrowUpRight size={15}/></span>
    </div>
    <div className="product-meta"><span>{product.brand}</span><span className="rating"><Star size={12} fill="currentColor"/> {product.rating}</span></div>
    <h3>{product.name}</h3>
    <div className="price-line"><strong>{money(product.price)}</strong>{product.oldPrice && <del>{money(product.oldPrice)}</del>}</div>
  </Link>
}

function ProductGrid({ items }) {
  if (!items.length) return <div className="empty-state"><Package size={30}/><h3>No products found</h3><p>Try another selection.</p></div>
  return <div className="product-grid">{items.map((p, i) => <ProductCard key={p.id} product={p} index={i}/>)}</div>
}

function HomePage() {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const filtered = useMemo(() => products.filter(p => (activeCategory === 'All' || p.category === activeCategory) && `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(search.toLowerCase())), [search, activeCategory])
  return <div className="page-wrap">
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/> THE EVERYDAY EDITION</div><h1>Find your next<br/><em>favourite thing.</em></h1><p>A considered collection of useful, beautiful things. Made to fit your everyday, and make it a little better.</p><a className="primary-btn" href="#collection">Explore the collection <ArrowRight size={17}/></a><div className="hero-footnote"><Sparkles size={14}/> CURATED FINDS, JUST FOR YOU</div></div>
      <div className="hero-visual"><img src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1200&q=90" alt="Carefully curated modern lifestyle objects"/><div className="image-caption"><span>01 / THE NOVA EDIT</span><strong>Less, but better.</strong></div><div className="hero-stamp">GOOD<br/>THINGS<br/><span>INSIDE</span></div></div>
      <div className="hero-index">01 — 03</div>
    </section>
    <section className="collection-section" id="collection">
      <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> HANDPICKED FOR YOU</div><h2>The collection<span className="heading-dot">.</span></h2></div><p>Everyday essentials, elevated.<br/>Explore pieces worth keeping.</p></div>
      <div className="filter-row"><div className="category-pills">{['All', ...categories].map(c => <button key={c} onClick={() => setActiveCategory(c)} className={activeCategory === c ? 'filter-pill active' : 'filter-pill'}>{c}</button>)}</div><label className="search-box"><Search size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Find something..." aria-label="Search products"/></label></div>
      <div className="results-label"><span>{filtered.length} PRODUCTS</span><span>SHOWING OUR LATEST FINDS</span></div>
      <ProductGrid items={filtered}/>
    </section>
    <section className="manifesto"><div className="manifesto-mark">n.</div><div><div className="eyebrow"><span className="eyebrow-line"/> THE NOVA POINT OF VIEW</div><h2>Good design isn't<br/>just seen. It's <em>felt.</em></h2></div><p>We believe the things around us should earn their place. That's why this collection is all about thoughtful details, useful design and everyday joy.</p></section>
    <section className="bottom-cta"><div><div className="eyebrow"><span className="eyebrow-line"/> KEEP EXPLORING</div><h2>There's more to<br/><em>discover.</em></h2></div><Link href="/brands" className="outline-btn">Explore our brands <ArrowUpRight size={17}/></Link></section>
  </div>
}

function PageIntro({ eyebrow, title, text }) {
  return <section className="page-intro"><div className="eyebrow"><span className="eyebrow-line"/>{eyebrow}</div><h1>{title}</h1><p>{text}</p></section>
}

function BrandsPage() {
  const [selected, setSelected] = useState('All')
  const items = selected === 'All' ? products : products.filter(p => p.brand === selected)
  return <div className="page-wrap inner-page">
    <PageIntro eyebrow="THE MAKERS" title={<>Brands with<br/><em>a point of view.</em></>} text="Get to know the names behind the pieces. Select a brand to explore its collection."/>
    <div className="selection-layout"><aside className="selection-sidebar"><span className="sidebar-label">SELECT A BRAND</span><button className={selected === 'All' ? 'side-filter selected' : 'side-filter'} onClick={() => setSelected('All')}>All brands <span>{products.length}</span></button>{brands.map(b => <button key={b} className={selected === b ? 'side-filter selected' : 'side-filter'} onClick={() => setSelected(b)}>{b}<span>{products.filter(p => p.brand === b).length}</span></button>)}</aside><section className="selection-results"><div className="selection-title"><div><div className="eyebrow">THE BRAND DIRECTORY</div><h2>{selected === 'All' ? 'All brands' : selected}</h2></div><span>{items.length} PRODUCTS FOUND</span></div><ProductGrid items={items}/></section></div>
  </div>
}

function CategoriesPage() {
  const [selected, setSelected] = useState('All')
  const items = selected === 'All' ? products : products.filter(p => p.category === selected)
  return <div className="page-wrap inner-page">
    <PageIntro eyebrow="BROWSE YOUR WAY" title={<>A place for<br/><em>everything.</em></>} text="From the home to the everyday carry, find just what you're looking for by category."/>
    <div className="category-feature-grid">{categories.map((c, i) => <button key={c} className={`category-feature category-${i}`} onClick={() => setSelected(c)}><span>0{i+1} / CATEGORY</span><strong>{c}</strong><span className="category-arrow"><ArrowUpRight/></span></button>)}</div>
    <div className="category-results"><div className="selection-title"><div><div className="eyebrow">THE CATEGORY EDIT</div><h2>{selected === 'All' ? 'All products' : selected}</h2></div><span>{items.length} PRODUCTS FOUND</span></div><div className="category-pills category-pills-spaced"><button className={selected === 'All' ? 'filter-pill active' : 'filter-pill'} onClick={() => setSelected('All')}>All</button>{categories.map(c => <button key={c} className={selected === c ? 'filter-pill active' : 'filter-pill'} onClick={() => setSelected(c)}>{c}</button>)}</div><ProductGrid items={items}/></div>
  </div>
}

function ProductPage({ id }) {
  const router = useRouter()
  const { addToCart } = useStore()
  const product = products.find(p => p.id === Number(id))
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  if (!product) return <NotFound />
  const related = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 3)
  const changeQty = amount => setQty(v => Math.min(10, Math.max(1, v + amount)))
  const handleAdd = () => {
    addToCart(product, qty)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1800)
  }
  return <div className="page-wrap detail-page">
    <button className="back-link" onClick={() => router.back()}>← Back to collection</button>
    <div className="detail-layout"><div className="detail-image"><img src={product.image} alt={product.name}/><span className="detail-image-note">NOVA / OBJECT NO. {String(product.id).padStart(3, '0')}</span></div><div className="detail-info"><div className="eyebrow"><span className="eyebrow-line"/>{product.brand}</div><h1>{product.name}</h1><div className="detail-rating"><span><Star size={15} fill="currentColor"/> {product.rating}</span><span>CURATED SELECTION</span></div><div className="detail-price">{money(product.price)} {product.oldPrice && <del>{money(product.oldPrice)}</del>}</div><p className="detail-description">{product.description}</p><div className="detail-facts"><div><span>BRAND</span><strong>{product.brand}</strong></div><div><span>CATEGORY</span><strong>{product.category}</strong></div><div><span>AVAILABILITY</span><strong className="in-stock"><i/> In stock</strong></div></div><div className="purchase-row"><div className="quantity-control"><button onClick={() => changeQty(-1)} disabled={qty === 1} aria-label="Decrease quantity"><Minus size={15}/></button><strong>{qty}</strong><button onClick={() => changeQty(1)} disabled={qty === 10} aria-label="Increase quantity"><Plus size={15}/></button></div><span className="quantity-limit">MIN 1 / MAX 10</span></div><div className="total-line"><span>TOTAL PRICE</span><strong>{money(product.price * qty)}</strong></div><button className="primary-btn add-cart-btn" onClick={handleAdd}>{added ? <><Check size={17}/> Added to bag</> : <><ShoppingBag size={17}/> Add to bag <ArrowRight size={17}/></>}</button><p className="detail-disclaimer">Showcase demo — bag items are saved in this browser.</p></div></div>
    <section className="related-section"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> YOU MAY ALSO LIKE</div><h2>More to explore<span className="heading-dot">.</span></h2></div><Link href="/categories" className="text-link">Browse categories <ArrowUpRight size={16}/></Link></div><ProductGrid items={related}/></section>
  </div>
}

function NotFound() {
  return <div className="not-found"><div className="eyebrow">404 / NOT FOUND</div><h1>Well, this is<br/><em>unexpected.</em></h1><p>We couldn't find the page you're looking for.</p><Link href="/" className="primary-btn">Back to home <ArrowRight size={17}/></Link></div>
}
