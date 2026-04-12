import { SEO } from "@/components/seo";

export default function Affiliate() {
  return (
    <>
      <SEO 
        title="Affiliate Disclosure | Massage Services For You"
        description="How we fund Massage Services For You through advertising and affiliate partnerships."
      />
      
      <div className="container mx-auto px-4 py-16 max-w-3xl">
        <h1 className="text-4xl md:text-5xl font-serif font-bold mb-8">Affiliate Disclosure</h1>
        
        <div className="prose prose-lg dark:prose-invert max-w-none text-muted-foreground">
          <p>
            Massage Services For You is a free resource for consumers looking to find high-quality massage, beauty, and therapy services in Melbourne and Sydney. To keep the site running, we rely on advertising and affiliate partnerships.
          </p>
          
          <h2 className="text-foreground font-serif font-bold mt-8 mb-4 text-2xl">How We Make Money</h2>
          <p>
            When you click on links to various merchants on this site and make a purchase or booking, this can result in this site earning a commission. This does not affect the price you pay.
          </p>
          <p>
            We also offer paid "Featured" placements for clinics. These listings are clearly marked with a "Featured" badge. While these clinics pay for premium visibility, we still vet them to ensure they meet our baseline quality standards. We do not feature clinics with overwhelmingly negative community feedback, regardless of their willingness to pay.
          </p>
          
          <h2 className="text-foreground font-serif font-bold mt-8 mb-4 text-2xl">Editorial Integrity</h2>
          <p>
            Our editorial content—including our suburb guides, city overviews, and educational articles—is written independently. While we may mention affiliate partners within these articles, the core advice and tonal guidance remain objective and based on our understanding of the local markets.
          </p>
          <p>
            If you have any questions about how we fund our operations, please feel free to reach out via our Contact page.
          </p>
        </div>
      </div>
    </>
  );
}
