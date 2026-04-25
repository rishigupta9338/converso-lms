import Image from 'next/image'
import Link from 'next/link'

const CTA = () => {
  return (
    <section className="cta-section">
      <div className="cta-badge animate-float">✨ Start learning your way</div>
      <h2 className="text-3xl font-bold leading-tight">
        Build Your Personalized Learning Companion
      </h2>
      <p className="text-white/70 text-sm leading-relaxed max-w-sm">
        Pick a name, subject, voice, &amp; personality — and start learning through voice conversations that feel natural and fun.
      </p>
      <Image
        src="/images/cta.svg"
        alt="Build a companion illustration"
        width={362}
        height={232}
        className="animate-float animation-delay-200"
      />
      <Link href="/companions/new" className="w-full max-w-[240px]">
        <button className="btn-primary w-full justify-center gap-3 py-3">
          <Image src="/icons/plus.svg" alt="plus" width={12} height={12} />
          Build a Companion
        </button>
      </Link>
    </section>
  )
}

export default CTA