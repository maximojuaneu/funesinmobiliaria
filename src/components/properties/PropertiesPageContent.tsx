'use client'
import { useState, useMemo, useRef, useEffect, useTransition, Fragment } from 'react'
import { Suspense } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import PropertyCard from './PropertyCard'
import PropertyFilters from './PropertyFilters'
import PropertyMapView from './PropertyMapView'
import type { TokkoProperty } from '@/types/tokko'
import { getOperationPrice } from '@/lib/tokko'
import { isPopNavigation } from '@/lib/nav-intent'

const SCROLL_KEY = 'prop-list-scroll'
const PAGE_SIZE = 24

type SortKey = 'default' | 'recent' | 'price_asc' | 'price_desc' | 'featured'

interface Props {
  properties: TokkoProperty[]
  operationType: 'Sale' | 'Rent' | 'TempRent'
  initialView?: 'list' | 'map'
}

function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (p: number) => void }) {
  if (totalPages <= 1) return null
  const delta = 2
  const start = Math.max(1, page - delta)
  const end   = Math.min(totalPages, page + delta)
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i)
  const btn = (label: React.ReactNode, target: number, active = false, disabled = false) => (
    <button key={`${typeof label === 'object' ? 'arrow' : 'n'}-${target}`} onClick={() => !disabled && onChange(target)} disabled={disabled}
      className={`w-10 h-10 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center ${active ? 'bg-brand-green text-white shadow-sm' : disabled ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-100'}`}>
      {label}
    </button>
  )
  return (
    <div className="flex items-center justify-center gap-1 mt-12">
      {btn(<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>, page - 1, false, page === 1)}
      {start > 1 && <>{btn(1, 1)}{start > 2 && <span className="w-10 text-center text-gray-400">…</span>}</>}
      {pages.map(p => btn(p, p, p === page))}
      {end < totalPages && <>{end < totalPages - 1 && <span className="w-10 text-center text-gray-400">…</span>}{btn(totalPages, totalPages)}</>}
      {btn(<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>, page + 1, false, page === totalPages)}
    </div>
  )
}

export default function PropertiesPageContent({ properties, operationType, initialView = 'list' }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [view, setView] = useState<'list' | 'map'>(initialView)
  const [sort, setSort] = useState<SortKey>('default')
  const [page, setPage] = useState(() => {
    const p = parseInt(searchParams.get('page') ?? '1', 10)
    return isNaN(p) || p < 1 ? 1 : p
  })
  const [showMobileFilters, setShowMobileFilters] = useState(false)
  const [showBackToTop, setShowBackToTop] = useState(false)
  const filtersRef = useRef<HTMLDivElement>(null)

  // Mientras se aplican los filtros, el listado se atenúa (el servidor tarda en responder).
  const [isFiltering, startFiltering] = useTransition()
  const navigateFilters = (url: string, scroll: boolean) =>
    startFiltering(() => router.push(url, { scroll }))

  // Sube cada vez que cambia el contenido del listado (filtros, orden, página o vista), salvo en la
  // carga inicial: re-monta la lista para que las tarjetas entren con animación. En la primera carga
  // no se anima nada, así lo principal aparece sin demora.
  const listKeyRef = useRef({ properties, sort, page, view, n: 0 })
  const lk = listKeyRef.current
  if (lk.properties !== properties || lk.sort !== sort || lk.page !== page || lk.view !== view) {
    listKeyRef.current = { properties, sort, page, view, n: lk.n + 1 }
  }
  const listKey = listKeyRef.current.n
  const enter = (i: number) => (listKey > 0 ? Math.min(i, 8) * 45 : undefined)

  useEffect(() => {
    const el = filtersRef.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => setShowBackToTop(!entry.isIntersecting), { threshold: 0 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const savedY = sessionStorage.getItem(SCROLL_KEY)
    if (!savedY) return
    const y = parseInt(savedY, 10)
    sessionStorage.removeItem(SCROLL_KEY)
    // Solo al volver con "atrás": si se llegó desde el menú o un enlace, el listado abre arriba.
    if (!isPopNavigation()) return
    requestAnimationFrame(() => requestAnimationFrame(() => { window.scrollTo({ top: y, behavior: 'instant' }) }))
  }, [])

  const baseOpType: 'Sale' | 'Rent' | 'Temporary Rent' =
    operationType === 'Sale' ? 'Sale' : operationType === 'TempRent' ? 'Temporary Rent' : 'Rent'

  const sorted = useMemo(() => {
    const arr = [...properties]
    // Por defecto: primero las destacadas y después el resto, cada grupo de la más reciente a la más antigua.
    // En "Más recientes" y en los órdenes por precio van todas mezcladas.
    if (sort === 'default' || sort === 'featured') {
      return arr.sort((a, b) => Number(!!b.is_starred_on_web) - Number(!!a.is_starred_on_web) || b.id - a.id)
    }
    if (sort === 'recent') return arr.sort((a, b) => b.id - a.id)
    return arr.sort((a, b) => {
      const pa = getOperationPrice(a, baseOpType)?.amount ?? 0
      const pb = getOperationPrice(b, baseOpType)?.amount ?? 0
      return sort === 'price_asc' ? pa - pb : pb - pa
    })
  }, [properties, sort, baseOpType])

  const featuredCount = useMemo(() => properties.filter(p => p.is_starred_on_web).length, [properties])

  const filterKey = useMemo(() => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('page')
    params.delete('view')
    return params.toString()
  }, [searchParams])

  const prevFilterKey = useRef(filterKey)
  const prevSort = useRef(sort)
  const isMounted = useRef(false)

  useEffect(() => {
    if (!isMounted.current) {
      isMounted.current = true
      prevFilterKey.current = filterKey
      prevSort.current = sort
      return
    }
    const filtersChanged = prevFilterKey.current !== filterKey
    const sortChanged    = prevSort.current !== sort
    prevFilterKey.current = filterKey
    prevSort.current = sort
    if (filtersChanged || sortChanged) setPage(1)
  }, [filterKey, sort])

  // Las destacadas van mezcladas con el resto según el orden elegido; solo "Solo destacadas" las separa.
  const displayPool = useMemo(
    () => (sort === 'featured' ? sorted.filter(p => p.is_starred_on_web) : sorted),
    [sorted, sort]
  )
  const displayTotal = displayPool.length
  const totalPages   = Math.ceil(displayTotal / PAGE_SIZE)

  const paginated = useMemo(
    () => displayPool.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [displayPool, page]
  )

  const handlePageChange = (p: number) => {
    setPage(p)
    const params = new URLSearchParams(searchParams.toString())
    params.set('page', String(p))
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
    requestAnimationFrame(() => requestAnimationFrame(() => { window.scrollTo({ top: 0, behavior: 'smooth' }) }))
  }

  return (
    <>
      {view === 'map' && (
        <div className="md:hidden fixed inset-x-0 bottom-0 z-[900] flex flex-col bg-white" style={{ top: 80 }}>
          <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 flex-shrink-0">
            <button type="button" onClick={() => setShowMobileFilters(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 bg-white shadow-sm">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/>
              </svg>
              Filtros
            </button>
            <select value={sort === 'featured' ? 'featured' : 'all'} onChange={e => setSort(e.target.value === 'featured' ? 'featured' : 'default')}
              className="bg-white border border-gray-200 rounded-xl px-2.5 py-2 text-[13px] font-semibold text-gray-700 shadow-sm focus:outline-none">
              <option value="all">Todas ({properties.length})</option>
              {(featuredCount > 0 || sort === 'featured') && <option value="featured">Solo destacadas ({featuredCount})</option>}
            </select>
          </div>
          <div className="flex-1 min-h-0">
            <PropertyMapView properties={displayPool} operationType={baseOpType} hideSideList />
          </div>
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[1100]">
            <button type="button" onClick={() => setView('list')}
              className="flex items-center gap-2.5 bg-gray-900 text-white px-7 py-3.5 rounded-full shadow-2xl text-sm font-semibold">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
                <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
              </svg>
              Lista
            </button>
          </div>
        </div>
      )}

      <div className={`max-w-7xl mx-auto px-6 pt-5 pb-12 ${view === 'map' ? 'hidden md:block' : ''}`}>
        <div className="flex items-center gap-3 mb-6">
          <div className="flex items-center gap-1.5 md:hidden overflow-x-auto flex-1 min-w-0 pr-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button type="button" onClick={() => setShowMobileFilters(true)}
              className="flex items-center gap-1 px-2.5 py-2 rounded-xl border border-gray-200 text-[13px] font-semibold text-gray-700 bg-white shadow-sm flex-shrink-0 whitespace-nowrap">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/>
              </svg>
              Filtros
            </button>
            <button type="button" onClick={() => setView('map')}
              className="flex items-center gap-1 px-2.5 py-2 rounded-xl border border-gray-200 text-[13px] font-semibold text-gray-700 bg-white shadow-sm flex-shrink-0 whitespace-nowrap">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/>
                <line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>
              </svg>
              Mapa
            </button>
            {/* En celulares la letra de las listas se fuerza a 16 px y un select visible queda enorme:
                se muestra un botón igual a los otros y la lista va transparente encima */}
            <div className="relative flex-shrink-0">
              <span aria-hidden="true" className="flex items-center gap-1 px-2.5 py-2 rounded-xl border border-gray-200 text-[13px] font-semibold text-gray-700 bg-white shadow-sm whitespace-nowrap">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"/>
                </svg>
                Ordenar
              </span>
              <select value={sort} onChange={e => setSort(e.target.value as SortKey)}
                aria-label="Ordenar propiedades"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer">
                <option value="default">Destacadas primero</option>
                <option value="price_asc">Menor precio</option>
                <option value="price_desc">Mayor precio</option>
                <option value="recent">Más recientes</option>
                {featuredCount > 0 && <option value="featured">Solo destacadas</option>}
              </select>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3 ml-auto">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-500 whitespace-nowrap">{view === 'map' ? 'Mostrar' : 'Ordenar por'}</span>
              <div className="relative">
                {view === 'map' ? (
                  <select value={sort === 'featured' ? 'featured' : 'all'} onChange={e => setSort(e.target.value === 'featured' ? 'featured' : 'default')}
                    className="appearance-none bg-white border border-gray-200 rounded-xl px-4 py-2 pr-8 text-sm font-semibold text-gray-700 shadow-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-green/30">
                    <option value="all">Todas las propiedades</option>
                    {(featuredCount > 0 || sort === 'featured') && <option value="featured">Solo destacadas</option>}
                  </select>
                ) : (
                <select value={sort} onChange={e => setSort(e.target.value as SortKey)}
                  className="appearance-none bg-white border border-gray-200 rounded-xl px-4 py-2 pr-8 text-sm font-semibold text-gray-700 shadow-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-green/30">
                  <option value="default">Destacadas primero</option>
                  <option value="price_asc">Menor precio</option>
                  <option value="price_desc">Mayor precio</option>
                <option value="recent">Más recientes</option>
                  {featuredCount > 0 && <option value="featured">Solo destacadas</option>}
                </select>
                )}
                <svg className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </div>
            </div>
            <div className="inline-flex rounded-xl border border-gray-200 overflow-hidden shadow-sm bg-white">
              <button type="button" onClick={() => setView('list')}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold transition-colors ${view === 'list' ? 'bg-brand-green text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/>
                  <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
                </svg>
                Lista
              </button>
              <button type="button" onClick={() => setView('map')}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold transition-colors ${view === 'map' ? 'bg-brand-green text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/>
                  <line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>
                </svg>
                Mapa
              </button>
            </div>
          </div>
        </div>

        <div className="flex gap-8 items-start">
          <div ref={filtersRef} className="hidden lg:block w-72 flex-shrink-0">
            <Suspense><PropertyFilters operationType={operationType} onNavigate={navigateFilters} /></Suspense>
          </div>

          <div
            className={`flex-1 min-w-0 transition-opacity duration-300 ease-soft ${isFiltering ? 'opacity-60' : ''}`}
            aria-busy={isFiltering}
          >
            {view === 'map' ? (
              <div key={listKey} className={listKey > 0 ? 'animate-fade-soft' : undefined}>
                <PropertyMapView properties={displayPool} operationType={baseOpType} />
              </div>
            ) : sorted.length > 0 ? (
              <Fragment key={listKey}>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {paginated.map((p, i) => <PropertyCard key={p.id} property={p} operationType={baseOpType} enterDelay={enter(i)} />)}
                </div>
                <Pagination page={page} totalPages={totalPages} onChange={handlePageChange} />
              </Fragment>
            ) : (
              <div className="text-center py-20 text-gray-400">
                <p className="text-lg font-medium">No se encontraron propiedades en esta zona.</p>
                <p className="text-sm mt-1">Probá ajustando los filtros.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {showBackToTop && (
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-8 left-6 z-[800] flex items-center justify-center w-12 h-12 rounded-full bg-brand-green text-white shadow-lg hover:bg-brand-green/90 transition-all duration-200 animate-rise-in"
          aria-label="Volver arriba">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="18 15 12 9 6 15"/>
          </svg>
        </button>
      )}

      {showMobileFilters && (
        <div className="md:hidden fixed inset-0 z-[1300] flex flex-col justify-end">
          <div className="absolute inset-0 bg-black/50 animate-fade-soft" onClick={() => setShowMobileFilters(false)} />
          <div className="relative bg-white rounded-t-2xl max-h-[88vh] flex flex-col shadow-2xl animate-sheet-up">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 flex-shrink-0">
              <h2 className="text-lg font-bold text-gray-900">Filtros</h2>
              <button type="button" onClick={() => setShowMobileFilters(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200" aria-label="Cerrar filtros">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
            <div className="overflow-y-auto flex-1">
              <Suspense>
                <PropertyFilters operationType={operationType} mobile onClose={() => setShowMobileFilters(false)} onNavigate={navigateFilters} />
              </Suspense>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
