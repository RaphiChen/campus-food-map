import Link from "next/link";

const links = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" }
];

export default function NavBar() {
  return (
    <nav className="sticky top-0 z-40 border-y border-black/10 bg-canvas/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="font-serif text-xl tracking-[0.15em] transition-opacity hover:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40"
        >
          ZHI
        </Link>
        <ul className="flex items-center gap-5 text-sm tracking-[0.1em] text-muted">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="rounded-sm px-2 py-1 transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
