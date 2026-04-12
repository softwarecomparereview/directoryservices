import { SEO } from "@/components/seo";

export default function About() {
  return (
    <>
      <SEO 
        title="About Us | Massage Services For You"
        description="Our editorial mission and the story behind Massage Services For You, Australia's trusted local wellness guide."
      />
      
      <div className="container mx-auto px-4 py-16 max-w-3xl">
        <h1 className="text-4xl md:text-5xl font-serif font-bold mb-8">About Us</h1>
        
        <div className="prose prose-lg dark:prose-invert max-w-none">
          <p className="lead text-xl text-muted-foreground font-medium mb-8">
            We built Massage Services For You because finding a good, professional massage shouldn't require reading through hundreds of fake reviews or navigating outdated spa websites.
          </p>
          
          <h2>Our Mission</h2>
          <p>
            Our goal is simple: to create the most trusted, aesthetically pleasing, and commercially intelligent local guide to wellness services in Melbourne and Sydney. We believe that whether you need intensive clinical remedial work after a sports injury, or a quiet luxury spa escape, the process of finding the right provider should feel as calming as the treatment itself.
          </p>
          
          <h2>How We Work</h2>
          <p>
            We don't list everyone. We curate. Our team evaluates clinics based on their professional credentials, clarity of offering, aesthetic environment, and consistent community feedback. A listing on our site is a signal of trust.
          </p>
          
          <p>
            We categorize strictly and honestly. If a clinic is deeply clinical, we say so. If a space is designed purely for aesthetic relaxation, we highlight that. We want our readers to know exactly what kind of room they are walking into before they book.
          </p>
          
          <h2>The Team</h2>
          <p>
            We are a small team of digital publishers and wellness enthusiasts based in Australia. We know these cities, we walk these suburbs, and we care about supporting independent local businesses that take their craft seriously.
          </p>
        </div>
      </div>
    </>
  );
}
