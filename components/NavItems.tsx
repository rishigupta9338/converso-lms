'use client'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navItems = [
    { label: 'Home', href: '/' },
    { label: 'Companions', href: '/companions' },
    { label: 'My Journey', href: '/my-journey' },
    { label: 'Subscription', href: '/subscription' },
]

const NavItems = () => {
    const pathname = usePathname();
    return (
        <nav className="flex items-center gap-6 max-sm:hidden">
            {navItems.map(({ label, href }) => (
                <Link
                    href={href}
                    key={label}
                    className={cn(
                        'nav-link',
                        pathname === href && 'nav-link--active'
                    )}
                >
                    {label}
                </Link>
            ))}
        </nav>
    )
}

export default NavItems