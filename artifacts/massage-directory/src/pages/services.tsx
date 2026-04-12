import { SEO } from "@/components/seo";
import { useData } from "@/hooks/use-data";
import { Link } from "wouter";

export default function Services() {
  const { categories, isLoading } = useData();

  return (
    <>
      <SEO 
        title="Massage & Therapy Service Guide | Massage Services For You"
        description="Understand the differences between relaxation, deep tissue, remedial, and other massage therapies to choose the right treatment."
      />
      
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-6">
          Understanding Treatment Types
        </h1>
        <p className="text-xl text-muted-foreground mb-12 leading-relaxed">
          The right massage depends entirely on what your body needs today. Here is our straightforward guide to the main modalities available across Melbourne and Sydney clinics.
        </p>

        {isLoading ? (
          <div className="space-y-8">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-48 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="space-y-12">
            {categories.map((category) => (
              <div key={category.id} className="bg-card border border-border rounded-xl overflow-hidden shadow-sm flex flex-col md:flex-row">
                <div className="w-full md:w-1/3 bg-muted aspect-[4/3] md:aspect-auto">
                  <img 
                    src={`${import.meta.env.BASE_URL}images/category-${category.slug}.png`} 
                    alt={category.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `${import.meta.env.BASE_URL}images/placeholder-wellness.png`;
                    }}
                  />
                </div>
                <div className="p-8 md:w-2/3 flex flex-col justify-center">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-3xl">{category.icon}</span>
                    <h2 className="text-2xl font-serif font-bold">{category.name}</h2>
                  </div>
                  <p className="text-muted-foreground leading-relaxed mb-6">
                    {category.description}
                  </p>
                  <div>
                    <Link href={`/directory?category=${category.id}`} className="text-primary font-medium hover:underline inline-flex items-center gap-1">
                      Find {category.name} providers &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
