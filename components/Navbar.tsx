import Link from "next/link";
import Image from "next/image";
import { SignInButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import NavItems from "@/components/NavItems";

const Navbar = () => {
    return (
        <nav className="navbar">
            <Link href="/">
                <div className="flex items-center gap-2.5 cursor-pointer group">
                    <Image
                        src="/images/logo.svg"
                        alt="Converso Logo"
                        width={46}
                        height={44}
                        className="transition-transform duration-300 group-hover:rotate-12"
                    />
                    <span className="text-xl font-bold tracking-tight max-sm:hidden">
                        Converso
                    </span>
                </div>
            </Link>
            <div className="flex items-center gap-6">
                <NavItems />
                <SignedOut>
                    <SignInButton>
                        <button className="btn-signin">
                            Sign In
                        </button>
                    </SignInButton>
                </SignedOut>
                <SignedIn>
                    <UserButton />
                </SignedIn>
            </div>
        </nav>
    )
}

export default Navbar