import { Link } from "wouter";
import { Shield } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <Shield className="h-8 w-8 text-primary group-hover:text-accent transition-colors" />
          <span className="font-bold text-lg text-primary">ارتكاز للمخاطر والأزمات</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6">
          <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">الرئيسية</Link>
          <Link href="/projects" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">المشاريع والمبادرات</Link>
          <Link href="/news" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">المركز الإعلامي</Link>
          <Link href="/governance" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">الحوكمة والشفافية</Link>
        </nav>
      </div>
    </header>
  );
}
