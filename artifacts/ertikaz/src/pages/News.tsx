import { useState } from "react";
import { Link } from "wouter";
import { useListNews, useGetNewsCategories } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, CalendarDays, BookOpen, Shield, Star, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { arSA } from "date-fns/locale";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { useBreadcrumbs } from "@/hooks/useBreadcrumbs";

const years = ["الكل", "2025", "2024", "2023", "2022"];

export default function News() {
  const { settings } = useSiteSettings();
  const orgName = settings["org_name"] || "جمعية ارتكاز لإدارة المخاطر والأزمات";

  useDocumentMeta({
    title: "المركز الإعلامي",
    description:
      "آخر الأخبار والإصدارات والمقالات من جمعية ارتكاز حول إدارة المخاطر والأزمات، الفعاليات الوطنية، والشراكات الاستراتيجية.",
    image: "/images/og-news.jpg",
    path: "/news",
  });

  useBreadcrumbs([
    { name: "الرئيسية", path: "/" },
    { name: "المركز الإعلامي", path: "/news" },
  ]);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("الكل");
  const [selectedYear, setSelectedYear] = useState("الكل");

  const { data: categoriesData } = useGetNewsCategories();
  const categories = ["الكل", ...(categoriesData || [])];

  const { data: newsPage, isLoading } = useListNews({
    category: selectedCategory === "الكل" ? undefined : selectedCategory,
    year: selectedYear === "الكل" ? undefined : parseInt(selectedYear, 10),
    search: searchTerm || undefined,
    limit: 50,
  });

  const featuredItem = (!searchTerm && selectedCategory === "الكل")
    ? newsPage?.items.find(n => n.featured) ?? newsPage?.items[0]
    : undefined;

  const listItems = newsPage?.items.filter(n => n.id !== featuredItem?.id) ?? [];

  return (
    <div className="min-h-screen bg-white">

      {/* Page Header */}
      <div className="bg-[hsl(228_57%_18%)] relative overflow-hidden">
        <div className="absolute inset-0 gov-pattern opacity-20 pointer-events-none" />
        <div className="container mx-auto px-6 py-16 relative z-10">
          <p className="text-[hsl(37_66%_60%)] text-xs font-bold tracking-widest uppercase mb-3">الأخبار</p>
          <h1 className="text-3xl md:text-4xl font-black text-white mb-3">المركز الإعلامي</h1>
          <p className="text-white/55 max-w-xl text-sm leading-relaxed">
            تابع أحدث الأخبار، الفعاليات، والأنشطة الخاصة بـ{orgName}.
          </p>
        </div>
      </div>

      {/* Search & Filters — sticky business.sa style */}
      <div className="border-b border-[hsl(220_18%_91%)] bg-[hsl(220_20%_98%)] sticky top-[72px] z-30">
        <div className="container mx-auto px-6 py-3 flex flex-wrap gap-2 items-center">
          {/* Search */}
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(220_10%_55%)]" />
            <input
              type="text"
              placeholder="ابحث في الأخبار..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-[hsl(220_18%_88%)] rounded-lg pr-9 pl-4 py-2 text-sm outline-none focus:border-[hsl(228_57%_22%)] transition-colors"
              dir="rtl"
            />
          </div>

          {/* Category filters */}
          <div className="flex items-center gap-1 overflow-x-auto">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all border shrink-0 ${
                  selectedCategory === cat
                    ? "bg-[hsl(228_57%_22%)] text-white border-transparent"
                    : "bg-white text-[hsl(228_40%_30%)] border-[hsl(220_18%_88%)] hover:border-[hsl(228_57%_22%/0.5)]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Year filters */}
          <div className="flex items-center gap-1 border-r border-[hsl(220_18%_88%)] pr-2">
            {years.map(year => (
              <button
                key={year}
                onClick={() => setSelectedYear(year)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all border shrink-0 ${
                  selectedYear === year
                    ? "bg-[hsl(37_66%_47%)] text-white border-transparent"
                    : "bg-white text-[hsl(228_40%_30%)] border-[hsl(220_18%_88%)] hover:border-[hsl(37_66%_47%/0.5)]"
                }`}
              >
                {year}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-10">

        {isLoading ? (
          <div className="space-y-8">
            <Skeleton className="h-72 w-full rounded-xl" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array(6).fill(0).map((_, i) => (
                <div key={i} className="rounded-xl border border-[hsl(220_18%_92%)] p-5">
                  <Skeleton className="h-5 w-24 mb-3 rounded-full" />
                  <Skeleton className="h-6 w-full mb-2" />
                  <Skeleton className="h-4 w-5/6 mb-1" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ))}
            </div>
          </div>
        ) : newsPage?.items.length === 0 ? (
          <div className="text-center py-20 bg-[hsl(220_20%_97%)] rounded-xl border border-[hsl(220_18%_91%)]">
            <BookOpen className="w-12 h-12 text-[hsl(220_10%_75%)] mx-auto mb-3" />
            <p className="text-[hsl(220_10%_55%)] font-medium">لا توجد أخبار تطابق بحثك</p>
          </div>
        ) : (
          <>
            {/* Featured article — business.sa horizontal card */}
            {featuredItem && (
              <div className="mb-10">
                <p className="text-xs font-bold text-[hsl(37_66%_47%)] tracking-widest uppercase mb-4 flex items-center gap-2">
                  <span className="w-1 h-4 bg-[hsl(37_66%_47%)] rounded-full" />
                  {featuredItem.featured ? "خبر مميز" : "آخر الأخبار"}
                </p>
                <Link
                  href={`/news/${featuredItem.id}`}
                  className="group flex flex-col md:flex-row border border-[hsl(220_18%_92%)] rounded-xl overflow-hidden hover:shadow-lg hover:border-[hsl(228_57%_22%/0.2)] transition-all bg-white"
                >
                  <div className="md:w-[380px] h-56 md:h-auto relative overflow-hidden shrink-0 bg-[hsl(228_57%_22%/0.04)]">
                    {featuredItem.imageUrl ? (
                      <img
                        src={featuredItem.imageUrl}
                        alt={featuredItem.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[hsl(228_57%_18%)] to-[hsl(228_57%_30%)]">
                        <Shield className="w-20 h-20 text-white/20" />
                      </div>
                    )}
                    {featuredItem.featured && (
                      <div className="absolute top-3 right-3 bg-[hsl(37_66%_47%)] text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                        <Star className="w-3 h-3" /> مميز
                      </div>
                    )}
                  </div>
                  <div className="p-7 flex flex-col justify-center flex-1">
                    <div className="flex items-center gap-2 text-xs text-[hsl(220_10%_55%)] mb-4">
                      <span className="bg-[hsl(228_57%_22%/0.07)] text-[hsl(228_57%_22%)] font-semibold px-2.5 py-0.5 rounded-full">
                        {featuredItem.category}
                      </span>
                      <CalendarDays className="w-3.5 h-3.5" />
                      <span>{format(new Date(featuredItem.publishedAt), "d MMMM yyyy", { locale: arSA })}</span>
                    </div>
                    <h3 className="text-xl md:text-2xl font-black text-[hsl(228_57%_18%)] mb-3 group-hover:text-[hsl(37_66%_45%)] transition-colors line-clamp-2">
                      {featuredItem.title}
                    </h3>
                    <p className="text-sm text-[hsl(220_10%_52%)] line-clamp-3 mb-5 leading-relaxed">
                      {featuredItem.summary}
                    </p>
                    <div className="flex items-center gap-1.5 text-[hsl(228_57%_22%)] text-sm font-bold group-hover:text-[hsl(37_66%_45%)] transition-colors">
                      اقرأ المزيد <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              </div>
            )}

            {/* News grid — clean cards business.sa style */}
            {listItems.length > 0 && (
              <>
                <p className="text-xs font-bold text-[hsl(220_10%_50%)] tracking-widest uppercase mb-5 flex items-center gap-2">
                  <span className="w-1 h-4 bg-[hsl(220_10%_80%)] rounded-full" />
                  أخبار ومقالات
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {listItems.map(article => (
                    <Link
                      key={article.id}
                      href={`/news/${article.id}`}
                      className="group flex flex-col border border-[hsl(220_18%_92%)] rounded-xl hover:shadow-md hover:border-[hsl(228_57%_22%/0.2)] transition-all bg-white overflow-hidden"
                    >
                      {article.imageUrl && (
                        <div className="h-44 overflow-hidden">
                          <img
                            src={article.imageUrl}
                            alt={article.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      )}
                      <div className="p-5 flex-1 flex flex-col">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="bg-[hsl(228_57%_22%/0.07)] text-[hsl(228_57%_22%)] font-semibold text-[11px] px-2.5 py-0.5 rounded-full">
                            {article.category}
                          </span>
                          {article.featured && (
                            <span className="bg-[hsl(37_66%_47%/0.1)] text-[hsl(37_66%_40%)] font-semibold text-[11px] px-2.5 py-0.5 rounded-full flex items-center gap-1">
                              <Star className="w-3 h-3" /> مميز
                            </span>
                          )}
                        </div>
                        <h3 className="text-[15px] font-bold text-[hsl(228_57%_18%)] line-clamp-2 mb-2 group-hover:text-[hsl(37_66%_45%)] transition-colors flex-1">
                          {article.title}
                        </h3>
                        <p className="text-sm text-[hsl(220_10%_55%)] line-clamp-2 mb-3 leading-relaxed">
                          {article.summary}
                        </p>
                        <div className="flex items-center justify-between border-t border-[hsl(220_18%_93%)] pt-3">
                          <div className="flex items-center gap-1 text-xs text-[hsl(220_10%_58%)]">
                            <CalendarDays className="w-3.5 h-3.5" />
                            {format(new Date(article.publishedAt), "d MMM yyyy", { locale: arSA })}
                          </div>
                          <div className="flex items-center gap-1 text-[hsl(228_57%_22%)] font-bold text-xs group-hover:text-[hsl(37_66%_45%)] transition-colors">
                            اقرأ المزيد <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
