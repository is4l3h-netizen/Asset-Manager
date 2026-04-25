import { useParams, Link } from "wouter";
import { useGetNewsArticle, getGetNewsArticleQueryKey, useListNews } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, Calendar, Tag, Shield, Share2 } from "lucide-react";
import { format } from "date-fns";
import { arSA } from "date-fns/locale";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { useJsonLd } from "@/hooks/useJsonLd";
import { useBreadcrumbs } from "@/hooks/useBreadcrumbs";

const SITE_URL = (import.meta.env.VITE_SITE_URL as string | undefined) ?? "";

function absolutize(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  if (!SITE_URL) return pathOrUrl;
  const path = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${path}`;
}

export default function NewsDetail() {
  const { settings } = useSiteSettings();
  const orgName = settings["org_name"] || "جمعية ارتكاز لإدارة المخاطر والأزمات";

  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  
  const { data: article, isLoading } = useGetNewsArticle(id, { 
    query: { enabled: !!id, queryKey: getGetNewsArticleQueryKey(id) } 
  });

  const { data: relatedNews } = useListNews({ limit: 3 });

  useDocumentMeta({
    title: article?.title || "خبر",
    description:
      article?.summary ||
      "آخر الأخبار والإصدارات من جمعية ارتكاز حول إدارة المخاطر والأزمات.",
    image: article?.imageUrl || "/images/news-conference.jpg",
    path: id ? `/news/${id}` : "/news",
    type: "article",
  });

  const articleJsonLd = article
    ? (() => {
        const articleUrl = absolutize(`/news/${article.id}`);
        const imageUrl = absolutize(article.imageUrl || "/images/news-conference.jpg");
        const logoUrl = absolutize("/logo.png");
        const publishedAt = new Date(article.publishedAt).toISOString();
        const updatedAt = article.updatedAt
          ? new Date(article.updatedAt).toISOString()
          : publishedAt;
        const orgRef = SITE_URL ? `${SITE_URL}/#organization` : undefined;
        const author: Record<string, unknown> = {
          "@type": "Organization",
          name: orgName,
        };
        if (orgRef) author["@id"] = orgRef;
        const publisher: Record<string, unknown> = orgRef
          ? { "@id": orgRef }
          : {
              "@type": "Organization",
              name: orgName,
              logo: {
                "@type": "ImageObject",
                url: logoUrl,
              },
            };
        return {
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          mainEntityOfPage: {
            "@type": "WebPage",
            "@id": articleUrl,
          },
          headline: article.title,
          description: article.summary,
          image: [imageUrl],
          datePublished: publishedAt,
          dateModified: updatedAt,
          articleSection: article.category,
          inLanguage: "ar",
          author,
          publisher,
        };
      })()
    : null;

  useJsonLd("news-article", articleJsonLd);

  useBreadcrumbs(
    article
      ? [
          { name: "الرئيسية", path: "/" },
          { name: "المركز الإعلامي", path: "/news" },
          { name: article.title, path: `/news/${article.id}` },
        ]
      : null,
  );

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <Skeleton className="h-8 w-32 mb-8" />
        <Skeleton className="h-12 w-3/4 mb-6" />
        <Skeleton className="h-6 w-1/3 mb-10" />
        <Skeleton className="h-96 w-full rounded-xl mb-12" />
        <div className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h2 className="text-2xl font-bold mb-4">الخبر غير موجود</h2>
        <Button asChild>
          <Link href="/news">العودة للمركز الإعلامي</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="pb-24 bg-background">
      <div className="container mx-auto px-4 pt-12 pb-8 max-w-4xl">
        <Link href="/news" className="inline-flex items-center text-muted-foreground hover:text-primary transition-colors mb-8">
          <ArrowRight className="w-4 h-4 ml-2" /> العودة للمركز الإعلامي
        </Link>
        
        <div className="flex items-center gap-4 text-sm font-medium mb-6">
          <span className="bg-primary/10 text-primary px-3 py-1 rounded-full flex items-center gap-1">
            <Tag className="w-4 h-4" /> {article.category}
          </span>
          <span className="text-muted-foreground flex items-center gap-1">
            <Calendar className="w-4 h-4" /> {format(new Date(article.publishedAt), 'd MMMM yyyy', { locale: arSA })}
          </span>
        </div>
        
        <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-8 text-foreground">
          {article.title}
        </h1>
      </div>

      {article.imageUrl && (
        <div className="w-full max-w-5xl mx-auto px-4 mb-12">
          <div className="aspect-[21/9] rounded-2xl overflow-hidden shadow-lg bg-muted">
            <img 
              src={article.imageUrl} 
              alt={article.title} 
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 max-w-3xl">
        <div className="prose prose-lg dark:prose-invert max-w-none prose-headings:text-primary prose-a:text-accent whitespace-pre-wrap">
          <p className="text-xl leading-relaxed text-muted-foreground font-medium mb-8 pb-8 border-b border-border">
            {article.summary}
          </p>
          
          {article.content}
        </div>
        
        <div className="mt-12 pt-8 border-t border-border flex items-center justify-between">
          <div className="font-bold text-primary flex items-center gap-2">
            <Shield className="w-5 h-5 text-accent" /> {orgName}
          </div>
          <Button variant="outline" size="sm" className="gap-2">
            <Share2 className="w-4 h-4" /> مشاركة الخبر
          </Button>
        </div>
      </div>

      {/* Related News */}
      {relatedNews && relatedNews.items.length > 1 && (
        <div className="bg-muted/30 py-16 mt-20 border-t border-border">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 className="text-2xl font-bold mb-8">أخبار ذات صلة</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedNews.items.filter(item => item.id !== article.id).slice(0, 3).map(item => (
                <Link key={item.id} href={`/news/${item.id}`} className="group bg-card rounded-xl border border-border p-3 hover-elevate transition-all">
                  <div className="h-40 bg-muted rounded-lg overflow-hidden relative mb-4">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full bg-primary/5 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                        <Shield className="w-8 h-8 text-primary/20" />
                      </div>
                    )}
                  </div>
                  <div className="text-xs text-accent font-medium mb-2">{item.category}</div>
                  <h3 className="font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2">{item.title}</h3>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
