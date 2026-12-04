'use client'
import Link from 'next/link'
import Image from 'next/image'
import { useRef, useEffect } from 'react'
import type { TokkoProperty } from '@/types/tokko'
import { getOperationPrice, getMainPhoto, translateMonth } from '@/lib/tokko'
import { formatAmount } from '@/lib/format'

const GAP = 20
// En celular no hay carrusel automático: se desliza con el scroll nativo (ver estilos más abajo).
const MOBILE_QUERY = '(max-width: 639px)'
const isMobile = () => window.matchMedia(MOBILE_QUERY).matches

function CarouselCard({ property, duplicate }: { property: TokkoProperty; duplicate?: boolean }) {
  const opType     = property.operations[0]?.operation_type
  const isTemp     = opType?.toLowerCase() === 'temporary rent'
  const price      = getOperationPrice(property, opType)
  const tempPrices = isTemp
    ? (property.operations.find((o: any) => o.operation_type?.toLowerCase() === 'temporary rent')?.prices ?? [])
    : []
  const displayAmount = isTemp && tempPrices.length > 0
    ? Math.min(...tempPrices.map((p: any) => p.price))
    : price?.amount
  const photo   = getMainPhoto(property)
  const address = (property as any).fake_address || property.address
  const city    = property.location?.full_location?.split(' | ')[2] ?? ''

  return (
    <Link
      href={`/propiedades/${property.id}`}
      className={`featured-card ${duplicate ? 'featured-card-dup' : ''} group block bg-white rounded-xl overflow-hidden isolate shadow-sm hover:shadow-md transition-shadow duration-300 ease-soft flex-shrink-0`}
    >
      <div className="featured-card-img relative overflow-hidden bg-gray-100">
        <Image
          src={photo}
          alt={property.publication_title || property.address}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 639px) 80vw, 320px"
        />
        {opType && (
          <span className={`absolute top-3 left-3 ${opType === 'Sale' ? 'tag-venta' : 'tag-alquiler'}`}>
            {opType === 'Sale' ? 'VENTA' : 'ALQUILER'}
          </span>
        )}
        {property.is_starred_on_web && (
          <span className="absolute top-3 right-3 bg-amber-500 text-white text-xs font-bold px-2 py-1 rounded">DESTACADA</span>
        )}
      </div>
      <div className="p-4">
        {price && (
          <div className="mb-1">
            {isTemp && <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide leading-none mb-0.5">Desde</p>}
            <p className="text-xl font-bold text-gray-900">
              {price.currency === 'USD' ? 'USD' : '$'} {formatAmount(displayAmount ?? price.amount)}
              {!isTemp && !!price.period && (
                <span className="text-sm font-normal text-gray-500 ml-1.5">({translateMonth(price.period)})</span>
              )}
            </p>
          </div>
        )}
        <p className="text-sm font-medium text-gray-700 truncate">{address}</p>
        {city && <p className="text-sm text-gray-500 truncate">{city}</p>}
      </div>
    </Link>
  )
}

export default function FeaturedCarousel({ properties }: { properties: TokkoProperty[] }) {
  if (!properties.length) return null

  const trackRef    = useRef<HTMLDivElement>(null)
  const xRef        = useRef(0)
  const isDragging  = useRef(false)
  const lastClientX = useRef(0)
  const velocityRef = useRef(0)
  const didDragRef  = useRef(false)   // distingue click real de drag
  const rafRef      = useRef<number>(0)

  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    const getTotal = () => {
      const firstCard = track.children[0] as HTMLElement | null
      const cardW = firstCard?.offsetWidth ?? 320
      return (cardW + GAP) * properties.length
    }

    const tick = () => {
      const total = getTotal()

      if (isDragging.current) {
        // position updated by pointer/touch handlers
      } else if (Math.abs(velocityRef.current) > 0.15) {
        xRef.current += velocityRef.current
        velocityRef.current *= 0.93
      } else {
        velocityRef.current = 0
        xRef.current -= 0.8
      }

      if (xRef.current < -total) xRef.current += total
      if (xRef.current > 0)      xRef.current -= total

      track.style.transform = `translateX(${xRef.current}px)`
      rafRef.current = requestAnimationFrame(tick)
    }

    // Mouse drag — listeners on window so fast moves don't escape the element
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return
      const dx = e.clientX - lastClientX.current
      if (Math.abs(dx) > 2) didDragRef.current = true
      lastClientX.current = e.clientX
      xRef.current += dx
      velocityRef.current = dx
    }

    const onMouseUp = () => {
      if (!isDragging.current) return
      isDragging.current = false
      track.style.cursor = 'grab'
    }

    // Trackpad two-finger horizontal scroll
    const onWheel = (e: WheelEvent) => {
      if (isMobile()) return
      if (Math.abs(e.deltaX) < Math.abs(e.deltaY)) return // ignore vertical scroll
      e.preventDefault()
      xRef.current -= e.deltaX
      velocityRef.current = -e.deltaX * 0.3
    }

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup',   onMouseUp)
    track.addEventListener('wheel', onWheel, { passive: false })

    // El movimiento automático solo corre fuera del celular (y se ajusta si cambia el ancho).
    const mq = window.matchMedia(MOBILE_QUERY)
    const applyMode = () => {
      cancelAnimationFrame(rafRef.current)
      if (mq.matches) {
        isDragging.current  = false
        didDragRef.current  = false
        velocityRef.current = 0
        xRef.current        = 0
        track.style.transform = ''
      } else {
        rafRef.current = requestAnimationFrame(tick)
      }
    }
    mq.addEventListener('change', applyMode)
    applyMode()
    return () => {
      cancelAnimationFrame(rafRef.current)
      mq.removeEventListener('change', applyMode)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup',   onMouseUp)
      track.removeEventListener('wheel', onWheel)
    }
  }, [properties.length])

  // ── Touch ──
  const onTouchStart = (e: React.TouchEvent) => {
    if (isMobile()) return
    isDragging.current = true
    lastClientX.current = e.touches[0].clientX
    velocityRef.current = 0
  }

  const onTouchMove = (e: React.TouchEvent) => {
    if (!isDragging.current) return
    const dx = e.touches[0].clientX - lastClientX.current
    lastClientX.current = e.touches[0].clientX
    xRef.current += dx
    velocityRef.current = dx
  }

  const onTouchEnd = () => { isDragging.current = false }

  // ── Mouse ──
  const onMouseDown = (e: React.MouseEvent) => {
    if (isMobile()) return
    e.preventDefault()
    isDragging.current  = true
    didDragRef.current  = false
    lastClientX.current = e.clientX
    velocityRef.current = 0
    if (trackRef.current) trackRef.current.style.cursor = 'grabbing'
  }

  // Block link navigation when the user actually dragged (not just clicked)
  const onClickCapture = (e: React.MouseEvent) => {
    if (didDragRef.current) {
      e.preventDefault()
      e.stopPropagation()
      didDragRef.current = false
    }
  }

  return (
    <div className="featured-viewport overflow-hidden px-3 -mx-3 py-6 -my-6">
      {/* El relleno (compensado con márgenes negativos) deja lugar a la sombra: sin él, overflow-hidden la corta. */}
      <style>{`
        .featured-card     { width: 320px; }
        .featured-card-img { height: 208px; }
        @media (max-width: 639px) {
          /* Deslizar a mano: una tarjeta por vez y el borde de la siguiente asomando */
          .featured-viewport {
            overflow-x: auto;
            overscroll-behavior-x: contain;
            scroll-snap-type: x mandatory;
            scroll-padding-inline: 24px;
            scrollbar-width: none;
            margin-inline: -24px;
            padding-inline: 0;
          }
          .featured-viewport::-webkit-scrollbar { display: none; }
          .featured-track    { padding-inline: 24px; cursor: auto !important; }
          .featured-card     { width: calc(100vw - 80px); scroll-snap-align: start; }
          .featured-card-dup { display: none; }
          .featured-card-img { height: auto; aspect-ratio: 3 / 2; }
        }
      `}</style>

      <div
        ref={trackRef}
        className="featured-track flex sm:will-change-transform select-none"
        style={{ gap: `${GAP}px`, width: 'max-content', cursor: 'grab' }}
        onMouseDown={onMouseDown}
        onClickCapture={onClickCapture}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {/* Original */}
        {properties.map(p => <CarouselCard key={p.id} property={p} />)}
        {/* Duplicate for seamless loop */}
        {properties.map(p => <CarouselCard key={`d-${p.id}`} property={p} duplicate />)}
      </div>
    </div>
  )
}
