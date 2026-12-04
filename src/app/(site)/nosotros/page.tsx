import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import Reveal from '@/components/ui/Reveal'

export const metadata: Metadata = {
  title: 'Nosotros',
  description: 'Más de 45 años construyendo confianza en el mercado inmobiliario. Funes Inmobiliaria, referente en Funes, Roldán y Rosario.',
}

export default async function NosotrosPage() {
  return (
    <>
      {/* Hero: foto a pantalla completa SIN texto, con degradado hacia abajo */}
      <div className="relative w-full" style={{ height: '100vh' }}>
        {/* Desktop */}
        <Image
          src="/nosotros-hero.jpg"
          alt="Funes Inmobiliaria"
          fill
          priority
          className="object-cover hidden md:block"
          style={{ objectPosition: 'center 40%' }}
          sizes="100vw"
        />
        {/* Mobile */}
        <Image
          src="/nosotros-hero-mobile.jpg"
          alt="Funes Inmobiliaria"
          fill
          priority
          className="object-cover md:hidden"
          style={{ objectPosition: 'center 30%' }}
          sizes="100vw"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'linear-gradient(to bottom, transparent 45%, rgba(255,255,255,0.6) 75%, #ffffff 100%)',
          }}
        />
      </div>

      {/* Contenido: empieza pegado al hero */}
      <div className="relative -mt-32 bg-white">

        {/* Título de sección */}
        <div className="max-w-7xl mx-auto px-6 pt-8 text-center">
          <span className="eyebrow mb-[6px]">Quiénes somos</span>
          <h1 className="page-title font-extrabold text-gray-900">Nosotros</h1>
          <p className="text-gray-500 text-lg">Construyendo confianza en el mercado inmobiliario.</p>
        </div>

        {/* Nuestra historia */}
        <Reveal as="section" className="max-w-7xl mx-auto px-6 pt-[30px] pb-16 grid md:grid-cols-2 gap-16 items-center">
          <div>
            <span className="eyebrow">Nuestra historia</span>
            <h2 className="text-3xl font-bold mb-5">Más de 45 años acompañando a familias, inversores y empresas</h2>
            <p className="text-gray-600 mb-4">
              En Funes Inmobiliaria trabajamos desde hace más de 45 años acompañando a familias, inversores y empresas en cada etapa de sus decisiones inmobiliarias. A lo largo de nuestra trayectoria nos hemos consolidado como una de las inmobiliarias referentes de la ciudad de Funes, combinando experiencia, conocimiento del mercado y una atención profesional orientada a resultados.
            </p>
            <p className="text-gray-600 mb-4">
              Contamos con una amplia cartera de más de 200 propiedades distribuidas entre Funes, Roldán y Rosario, ofreciendo oportunidades para quienes buscan comprar, vender, alquilar o invertir con el respaldo de un equipo comprometido y capacitado.
            </p>
            <p className="text-gray-600">
              Creemos que cada propiedad tiene una historia y cada cliente un objetivo diferente. Por eso brindamos un asesoramiento personalizado, transparente y enfocado en generar operaciones seguras y exitosas.
            </p>
          </div>

          {/* Dos fotos en grilla compacta */}
          <div className="grid grid-cols-2 gap-3 self-start">
            <div className="relative w-full rounded-xl overflow-hidden shadow-sm" style={{ aspectRatio: '3/4' }}>
              <Image
                src="/nosotros-noche.jpg"
                alt="Funes Inmobiliaria — fachada nocturna"
                fill
                className="object-cover"
                style={{ objectPosition: 'center 30%' }}
                sizes="(max-width: 768px) 50vw, 25vw"
              />
            </div>
            <div className="relative w-full rounded-xl overflow-hidden shadow-sm mt-8" style={{ aspectRatio: '3/4' }}>
              <Image
                src="/nosotros-interior.jpg"
                alt="Funes Inmobiliaria — interior"
                fill
                className="object-cover"
                style={{ objectPosition: 'center center' }}
                sizes="(max-width: 768px) 50vw, 25vw"
              />
            </div>
          </div>
        </Reveal>

        {/* Misión, Visión y Compromiso */}
        <Reveal as="section" className="max-w-7xl mx-auto px-6 py-20">
          <div className="text-center mb-14">
            <span className="eyebrow">Nuestra identidad</span>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-wide uppercase mt-2">Lo que nos define</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">

            {/* Misión */}
            <div className="flex flex-col items-center text-center p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-14 h-14 rounded-full bg-brand-green/10 flex items-center justify-center mb-5">
                <svg className="w-7 h-7 text-brand-green" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9 9 0 100-18 9 9 0 000 18z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Nuestra Misión</h3>
              <p className="text-gray-600 leading-relaxed">
                Brindar soluciones inmobiliarias integrales que permitan a nuestros clientes concretar sus objetivos con seguridad, transparencia y respaldo profesional, ofreciendo un servicio de excelencia basado en la confianza, la experiencia y el conocimiento profundo del mercado local.
              </p>
            </div>

            {/* Visión */}
            <div className="flex flex-col items-center text-center p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow bg-brand-green text-white">
              <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center mb-5">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-4">Nuestra Visión</h3>
              <p className="text-white/85 leading-relaxed">
                Ser la inmobiliaria de referencia en Funes y la región, reconocida por su profesionalismo, innovación y capacidad de generar valor para clientes, propietarios e inversores, liderando el mercado a través de relaciones duraderas y resultados sostenibles.
              </p>
            </div>

            {/* Compromiso */}
            <div className="flex flex-col items-center text-center p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-14 h-14 rounded-full bg-brand-green/10 flex items-center justify-center mb-5">
                <svg className="w-7 h-7 text-brand-green" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Nuestro Compromiso</h3>
              <p className="text-gray-600 leading-relaxed">
                Nos comprometemos a actuar con honestidad, responsabilidad y dedicación en cada operación. Trabajamos para proteger los intereses de nuestros clientes, brindando información clara, asesoramiento profesional y un acompañamiento permanente durante todo el proceso.
              </p>
            </div>

          </div>

          {/* Párrafo adicional de compromiso */}
          <div className="mt-10 max-w-3xl mx-auto text-center">
            <p className="text-gray-500 leading-relaxed">
              Nuestro compromiso es ofrecer una experiencia inmobiliaria confiable, eficiente y cercana, respaldada por más de cuatro décadas de trayectoria y por un equipo que entiende que detrás de cada propiedad existe un proyecto de vida.
            </p>
          </div>
        </Reveal>

        {/* ¿Por qué elegirnos? */}
        <Reveal as="section" className="py-20 px-6">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-14">
              <span className="eyebrow">Nuestras ventajas</span>
              <h2 className="section-title">¿Por qué elegirnos?</h2>
            </div>

            {/* Cifras destacadas */}
            <div className="grid grid-cols-1 sm:grid-cols-3 border-y border-gray-200 divide-y sm:divide-y-0 sm:divide-x divide-gray-200 sm:py-10 text-center">
              {[
                { destacado: ['+45'], texto: 'Años de experiencia en el mercado inmobiliario.' },
                { destacado: ['+200'], texto: 'Propiedades en cartera.' },
                { destacado: ['Funes', 'Roldán', 'Rosario'], texto: 'Cobertura en la zona y alrededores.' },
              ].map(({ destacado, texto }) => (
                <div key={texto} className="px-6 py-8 sm:py-0">
                  {/* Alto fijo en columnas: los textos de abajo quedan alineados. Las ciudades, apiladas, entran en ese alto */}
                  <p className={`font-eurostile font-bold text-brand-green mb-3 flex flex-col items-center justify-center sm:h-16 ${destacado.length > 1 ? 'text-lg leading-none gap-1' : 'text-5xl md:text-6xl'}`}>
                    {destacado.map(linea => <span key={linea}>{linea}</span>)}
                  </p>
                  <p className="text-gray-500 text-sm leading-relaxed max-w-[15rem] mx-auto">{texto}</p>
                </div>
              ))}
            </div>

            {/* Cualidades */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10 mt-12">
              {[
                'Referentes de la zona.',
                'Asesoramiento profesional y personalizado.',
                'Operaciones seguras, transparentes y eficientes.',
                'Equipo en constante capacitación y crecimiento.',
              ].map(texto => (
                <div key={texto}>
                  <span className="block w-8 h-0.5 bg-brand-green mb-4" />
                  <p className="text-gray-600 text-sm leading-relaxed">{texto}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* CTA doble */}
        <section className="bg-brand-green py-20 px-6">
          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-2 gap-8">

              {/* Vendé con nosotros */}
              <div className="flex flex-col items-center text-center bg-white/10 rounded-2xl p-10">
                <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center mb-5">
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Vendé con nosotros</h3>
                <p className="text-white/75 mb-8 leading-relaxed">Tasamos tu propiedad y te acompañamos en todo el proceso de venta con respaldo profesional.</p>
                <Link href="/tasar-mi-propiedad" className="bg-white text-brand-green font-bold px-8 py-4 rounded-xl hover:bg-gray-50 transition-colors">
                  Tasar mi propiedad
                </Link>
              </div>

              {/* Sumate al equipo */}
              <div className="flex flex-col items-center text-center bg-white/10 rounded-2xl p-10">
                <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center mb-5">
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Sumate a nuestro equipo</h3>
                <p className="text-white/75 mb-8 leading-relaxed">¿Te apasiona el mercado inmobiliario? Queremos conocerte. Completá el formulario y nos ponemos en contacto.</p>
                <Link
                  href="/sumate"
                  className="bg-white text-brand-green font-bold px-8 py-4 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Completar formulario
                </Link>
              </div>

            </div>
          </div>
        </section>

      </div>
    </>
  )
}
