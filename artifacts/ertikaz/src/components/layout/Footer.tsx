import { Link } from "wouter";
import { Shield, Phone, Mail, MapPin, Twitter, Linkedin, Facebook } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground pt-16 pb-8 border-t border-primary-foreground/10">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4 group">
              <Shield className="h-8 w-8 text-accent" />
              <span className="font-bold text-xl">ارتكاز للمخاطر والأزمات</span>
            </Link>
            <p className="text-primary-foreground/70 max-w-md leading-relaxed mb-6">
              جمعية سعودية غير ربحية رائدة في مجال إدارة المخاطر والأزمات، تهدف إلى تعزيز المرونة المجتمعية والمؤسسية من خلال برامج نوعية واستشارات تخصصية.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="w-10 h-10 rounded-full bg-primary-foreground/10 flex items-center justify-center hover:bg-accent hover:text-white transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-primary-foreground/10 flex items-center justify-center hover:bg-accent hover:text-white transition-colors">
                <Linkedin className="h-5 w-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-primary-foreground/10 flex items-center justify-center hover:bg-accent hover:text-white transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
            </div>
          </div>
          
          <div>
            <h3 className="font-bold text-lg mb-4 text-white">روابط سريعة</h3>
            <ul className="space-y-3">
              <li><Link href="/" className="text-primary-foreground/70 hover:text-accent transition-colors">الرئيسية</Link></li>
              <li><Link href="/projects" className="text-primary-foreground/70 hover:text-accent transition-colors">المشاريع والمبادرات</Link></li>
              <li><Link href="/news" className="text-primary-foreground/70 hover:text-accent transition-colors">المركز الإعلامي</Link></li>
              <li><Link href="/governance" className="text-primary-foreground/70 hover:text-accent transition-colors">الحوكمة والشفافية</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-bold text-lg mb-4 text-white">تواصل معنا</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-primary-foreground/70">
                <MapPin className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                <span>الرياض، المملكة العربية السعودية</span>
              </li>
              <li className="flex items-center gap-3 text-primary-foreground/70">
                <Phone className="h-5 w-5 text-accent shrink-0" />
                <span dir="ltr">+966 11 234 5678</span>
              </li>
              <li className="flex items-center gap-3 text-primary-foreground/70">
                <Mail className="h-5 w-5 text-accent shrink-0" />
                <span>info@ertikaz.org.sa</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-primary-foreground/10 text-center text-primary-foreground/50 text-sm flex flex-col md:flex-row justify-between items-center gap-4">
          <p>جميع الحقوق محفوظة © {new Date().getFullYear()} جمعية ارتكاز للمخاطر والأزمات</p>
          <div className="flex items-center gap-2 bg-primary-foreground/5 py-1 px-3 rounded-full">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            <span>مسجلة بالمركز الوطني لتنمية القطاع غير الربحي</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
