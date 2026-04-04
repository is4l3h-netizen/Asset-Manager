import { useState } from "react";
import { Link } from "wouter";
import { useListNews, useGetNewsCategories } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
    <div className="container mx-auto px-4 py-12">
      <div className="mb-12 text-center max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold mb-4 text-foreground">المركز الإعلامي</h1>
        <p className="text-xl text-muted-foreground">
          تابع أحدث الأخبار، الفعاليات، والأنشطة الخاصة بجمعية ارتكاز للمخاطر والأزمات.
        </p>
      </div>

      <div className="bg-card border border-border rounded-xl p-4 mb-10 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input 
            placeholder="ابحث في الأخبار..." 
            className="pl-4 pr-10 bg-background"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
          {categories.map(cat => (
            <Button
              key={cat}
              variant={selectedCategory === cat ? "default" : "outline"}
              onClick={() => setSelectedCategory(cat)}
              className="whitespace-nowrap"
            >
              {cat}
            </Button>
          ))}
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide border-r border-border pr-4 ml-2">
          {years.map(year => (
            <Button
              key={year}
              variant={selectedYear === year ? "default" : "outline"}
              onClick={() => setSelectedYear(year)}
              className="whitespace-nowrap"
            >
              {year}
            </Button>
          ))}
        </div>
      </div>

      {/* Featured Article if any and no search */}
      {!isLoading && newsPage?.items.length && newsPage.items[0].featured && !searchTerm && selectedCategory === "الكل" && (
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <span className="w-2 h-8 bg-accent rounded-full"></span>
            خبر مميز
          </h2>
          <Card className="overflow-hidden border-border group">
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="h-64 md:h-auto bg-muted relative overflow-hidden">
                {newsPage.items[0].imageUrl ? (
                  <img src={newsPage.items[0].imageUrl} alt={newsPage.items[0].title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                ) : (
                  <div className="w-full h-full bg-primary/5 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                    <Shield className="w-24 h-24 text-primary/20" />
                  </div>
                )}
              </div>
              <CardContent className="p-8 flex flex-col justify-center">
                <div className="flex items-center gap-3 text-sm text-muted-foreground mb-4">
                  <span className="bg-primary/10 text-primary px-3 py-1 rounded-full font-medium">{newsPage.items[0].category}</span>
                  <span className="flex items-center gap-1"><CalendarIcon className="w-4 h-4" /> {format(new Date(newsPage.items[0].publishedAt), 'd MMMM yyyy', { locale: arSA })}</span>
                </div>
                <h3 className="text-2xl md:text-3xl font-bold mb-4 text-foreground line-clamp-2">
                  <Link href={`/news/${newsPage.items[0].id}`} className="hover:text-primary transition-colors before:absolute before:inset-0">
                    {newsPage.items[0].title}
                  </Link>
                </h3>
                <p className="text-muted-foreground text-lg line-clamp-3 mb-6">{newsPage.items[0].summary}</p>
                <Button asChild className="w-fit">
                  <Link href={`/news/${newsPage.items[0].id}`}>اقرأ المزيد</Link>
                </Button>
              </CardContent>
            </div>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {isLoading ? (
          Array(6).fill(0).map((_, i) => (
            <div key={i} className="flex flex-col gap-4">
              <Skeleton className="h-56 w-full rounded-xl" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
          ))
        ) : newsPage?.items.length === 0 ? (
          <div className="col-span-full text-center py-16 bg-muted/30 rounded-xl">
            <p className="text-xl text-muted-foreground">لا توجد أخبار تطابق بحثك</p>
          </div>
        ) : (
          newsPage?.items.map(article => (
            <Link key={article.id} href={`/news/${article.id}`} className="group flex flex-col gap-4 bg-card rounded-xl border border-border p-4 hover-elevate transition-all">
              <div className="h-56 bg-muted rounded-lg overflow-hidden relative">
                {article.imageUrl ? (
                  <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full bg-primary/5 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                    <Shield className="w-12 h-12 text-primary/20" />
                  </div>
                )}
              </div>
              <div className="flex-1 flex flex-col">
                <div className="flex items-center gap-3 text-sm text-muted-foreground mb-3">
                  <span className="text-accent font-medium">{article.category}</span>
                  <span>•</span>
                  <span>{format(new Date(article.publishedAt), 'd MMMM yyyy', { locale: arSA })}</span>
                </div>
                <h3 className="text-xl font-bold mb-3 text-foreground group-hover:text-primary transition-colors line-clamp-2">{article.title}</h3>
                <p className="text-muted-foreground line-clamp-2 mt-auto">{article.summary}</p>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
