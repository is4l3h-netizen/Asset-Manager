import { useState } from "react";
import { Link } from "wouter";
import { useListNews, useGetNewsCategories } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Calendar as CalendarIcon, Shield } from "lucide-react";
import { format } from "date-fns";
import { arSA } from "date-fns/locale";

const years = ["الكل", "2024", "2023", "2022"];

export default function News() {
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

  return (
    <div>
      {/* Page Header */}
      <div className="bg-[hsl(228_57%_18%)] gov-pattern">
        <div className="container mx-auto px-6 py-14">
          <p className="text-[hsl(37_66%_60%)] text-sm font-bold tracking-widest uppercase mb-3">الأخبار</p>
          <h1 className="text-3xl md:text-4xl font-black text-white mb-3">المركز الإعلامي</h1>
          <p className="text-white/60 max-w-xl">
            تابع أحدث الأخبار، الفعاليات، والأنشطة الخاصة بجمعية ارتكاز للمخاطر والأزمات.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-6 py-12">
        {/* Search + Filters */}
        <div className="bg-white border border-[hsl(220_18%_91%)] rounded-xl p-4 mb-8 shadow-sm flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(220_10%_60%)]" />
            <Input
              placeholder="ابحث في الأخبار..."
              className="pr-9 bg-[hsl(220_20%_98%)] border-[hsl(220_18%_88%)] text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all border ${
                  selectedCategory === cat
                    ? "bg-[hsl(228_57%_22%)] text-white border-transparent"
                    : "bg-white text-[hsl(228_40%_30%)] border-[hsl(220_18%_88%)] hover:border-[hsl(228_57%_22%)]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0 border-t md:border-t-0 md:border-r border-[hsl(220_18%_91%)] pt-3 md:pt-0 md:pr-3">
            {years.map(year => (
              <button
                key={year}
                onClick={() => setSelectedYear(year)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all border ${
                  selectedYear === year
                    ? "bg-[hsl(37_66%_47%)] text-white border-transparent"
                    : "bg-white text-[hsl(228_40%_30%)] border-[hsl(220_18%_88%)] hover:border-[hsl(37_66%_47%)]"
                }`}
              >
                {year}
              </button>
            ))}
          </div>
        </div>

        {/* Featured Article */}
        {!isLoading && newsPage?.items.length && newsPage.items[0].featured && !searchTerm && selectedCategory === "الكل" && (
          <div className="mb-10">
            <h2 className="text-sm font-bold text-[hsl(37_66%_47%)] tracking-widest uppercase mb-4 flex items-center gap-2">
              <span className="w-1 h-4 bg-[hsl(37_66%_47%)] rounded-full" />
              خبر مميز
            </h2>
            <Link href={`/news/${newsPage.items[0].id}`} className="group gov-card bg-white rounded-xl overflow-hidden border border-[hsl(220_18%_91%)] flex flex-col md:flex-row">
              <div className="md:w-96 h-56 md:h-auto bg-[hsl(228_57%_22%/0.04)] relative overflow-hidden shrink-0">
                {newsPage.items[0].imageUrl ? (
                  <img src={newsPage.items[0].imageUrl} alt={newsPage.items[0].title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Shield className="w-20 h-20 text-[hsl(228_57%_22%/0.12)]" />
                  </div>
                )}
                <div className="absolute top-3 right-3 bg-[hsl(37_66%_47%)] text-white text-[11px] font-bold px-3 py-1 rounded-full">
                  مميز
                </div>
              </div>
              <div className="p-7 flex flex-col justify-center flex-1">
                <div className="flex items-center gap-2 text-xs text-[hsl(220_10%_55%)] mb-4">
                  <span className="bg-[hsl(228_57%_22%/0.07)] text-[hsl(228_57%_22%)] font-semibold px-2.5 py-0.5 rounded-full">
                    {newsPage.items[0].category}
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <CalendarIcon className="w-3 h-3" />
                    {format(new Date(newsPage.items[0].publishedAt), 'd MMMM yyyy', { locale: arSA })}
                  </span>
                </div>
                <h3 className="text-xl md:text-2xl font-black text-[hsl(228_57%_18%)] mb-3 group-hover:text-[hsl(37_66%_45%)] transition-colors line-clamp-2">
                  {newsPage.items[0].title}
                </h3>
                <p className="text-[hsl(220_10%_50%)] line-clamp-2 mb-5">{newsPage.items[0].summary}</p>
                <span className="inline-flex items-center gap-1.5 text-[hsl(228_57%_22%)] text-sm font-bold group-hover:text-[hsl(37_66%_45%)] transition-colors">
                  اقرأ المزيد <span className="group-hover:-translate-x-1 transition-transform inline-block">←</span>
                </span>
              </div>
            </Link>
          </div>
        )}

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {isLoading ? (
            Array(6).fill(0).map((_, i) => (
              <div key={i} className="flex flex-col gap-3">
                <Skeleton className="h-48 w-full rounded-xl" />
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </div>
            ))
          ) : newsPage?.items.length === 0 ? (
            <div className="col-span-full text-center py-16 bg-[hsl(220_20%_97%)] rounded-xl border border-[hsl(220_18%_88%)]">
              <p className="text-[hsl(220_10%_55%)]">لا توجد أخبار تطابق بحثك</p>
            </div>
          ) : (
            newsPage?.items.map(article => (
              <Link
                key={article.id}
                href={`/news/${article.id}`}
                className="group gov-card bg-white rounded-xl overflow-hidden flex flex-col"
              >
                <div className="h-48 bg-[hsl(228_57%_22%/0.04)] overflow-hidden relative">
                  {article.imageUrl ? (
                    <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Shield className="w-10 h-10 text-[hsl(228_57%_22%/0.12)]" />
                    </div>
                  )}
                  {article.featured && (
                    <div className="absolute top-3 right-3 bg-[hsl(37_66%_47%)] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                      مميز
                    </div>
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-[hsl(220_10%_55%)] mb-3">
                    <span className="bg-[hsl(228_57%_22%/0.07)] text-[hsl(228_57%_22%)] font-semibold px-2.5 py-0.5 rounded-full">
                      {article.category}
                    </span>
                    <span>·</span>
                    <span>{format(new Date(article.publishedAt), 'd MMM yyyy', { locale: arSA })}</span>
                  </div>
                  <h3 className="text-[15px] font-bold text-[hsl(228_57%_18%)] line-clamp-2 mb-2 group-hover:text-[hsl(37_66%_45%)] transition-colors flex-1">
                    {article.title}
                  </h3>
                  <p className="text-sm text-[hsl(220_10%_55%)] line-clamp-2">{article.summary}</p>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
