import { SEO } from "@/components/seo";
import { useData } from "@/hooks/use-data";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

const EXTENDED_DESCRIPTIONS: Record<string, string> = {
  "relaxation-massage": "Full-body relaxation massage — also referred to as Swedish massage — uses long, flowing strokes, gentle kneading, and rhythmic compressions to activate the parasympathetic nervous system. It is specifically designed to reduce cortisol, slow the heart rate, and create a state of genuine physical and mental rest. This modality does not aim to fix structural problems; it aims to give your nervous system a sustained period of deep calm. It suits those who are mentally exhausted, experiencing high stress, or simply seeking a quality hour of complete disconnection. First-time clients who are uncertain which treatment to book should start here.",
  "deep-tissue": "Deep tissue massage applies sustained, targeted pressure to the inner layers of muscle and connective tissue. Therapists use slower strokes and firmer contact — often with thumbs, forearms, or elbows — to reach muscle groups that surface-level techniques don't access. Mild discomfort during the session is normal and expected; the treatment should never be agonising. This is the correct choice when you have identifiable areas of chronic tightness, poor desk posture, repetitive strain, or are recovering from intense physical activity. Some mild soreness in the 24–48 hours following deep tissue work is common and not a cause for concern.",
  "remedial-massage": "Remedial massage is a clinically oriented modality addressing specific muscular conditions, injury, chronic pain, and postural dysfunction. In Australia, a properly qualified Remedial Massage Therapist holds a Diploma of Remedial Massage and is registered with an industry body such as Massage and Myotherapy Australia (MMA) or AMTA. This qualification allows them to claim private health fund rebates through HICAPS — making remedial massage a more accessible option for people with appropriate extras cover. If you're managing a specific ongoing complaint, remedial is almost always the appropriate starting point. Ask explicitly about qualifications and HICAPS availability before booking.",
  "couples-massage": "Couples massage provides simultaneous full-body treatments for two people in a shared room, with separate practitioners for each person. This is a popular choice for anniversaries, birthdays, or any occasion where a shared wellness experience adds meaning. The key distinction to verify before booking is whether the venue operates a genuine couples room — two tables, two practitioners, coordinated timing — rather than simply scheduling two adjacent appointments that happen to run concurrently. The best couples treatment venues in Melbourne and Sydney invest in the entire shared experience: arrival ritual, simultaneous start, optional champagne or tea, and a quiet recovery space afterward.",
  "foot-massage": "Foot massage treatments focus on the feet, ankles, and lower legs using direct pressure, stretching, and in some traditions, reflexology-influenced point work. Particularly valuable for people who stand for extended hours — hospitality workers, retail staff, healthcare professionals — or who travel frequently and experience pronounced lower-leg tightness. A quality foot massage from an experienced practitioner delivers surprisingly systemic relaxation, given the density of nerve endings in the feet. Traditional Thai foot massage, widely available in Melbourne and Sydney, includes a comprehensive lower-leg treatment that extends well beyond the feet themselves.",
  "pregnancy-massage": "Pregnancy massage is specifically adapted for expectant mothers, using positioning, cushioning, and pressure modifications that accommodate the physical changes of pregnancy. It relieves lower back and hip pain, reduces swelling in the lower extremities, and supports nervous system rest during a period of significant physical demand. It should only be performed by practitioners with specific prenatal massage training — this is a non-negotiable requirement. Most clinics offering pregnancy massage will confirm their practitioners' prenatal certifications directly. Some apply a general guideline of avoiding massage in the first trimester unless cleared by a healthcare provider — discuss this with both the clinic and your treating physician.",
  "luxury-spa": "Luxury spa experiences combine multiple treatments — relaxation massage, facials, body scrubs, aromatherapy, float therapy, hot stone work — within elevated, purpose-built environments. These are best suited to special occasions, gift experiences, or genuine full-day wellness investments rather than routine maintenance visits. The defining characteristic of a premium spa experience is the integration of elements: the environment, the products, the unhurried pacing, and the quality of practitioner consultation all contribute to an outcome greater than any single treatment. Melbourne's South Yarra and Sydney's Bondi Junction have the strongest concentrations of properly set-up luxury spa experiences in their respective cities."
};

export default function Services() {
  const { categories, isLoading } = useData();

  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Massage & Therapy Service Guide",
    "description": "A guide to massage and therapy modalities available in Melbourne and Sydney — how to understand the differences and choose the right treatment.",
    "publisher": {
      "@type": "Organization",
      "name": "Massage Services For You"
    }
  };

  return (
    <>
      <SEO 
        title="Massage & Therapy Service Guide | Massage Services For You"
        description="Understand the real differences between relaxation, deep tissue, remedial, couples, and other massage therapies — so you book the right treatment."
        schema={schema}
      />
      
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-6">
          Understanding Treatment Types
        </h1>
        <p className="text-xl text-muted-foreground mb-6 leading-relaxed">
          The right massage depends entirely on what your body needs today. Booking the wrong modality — deep tissue when you need rest, relaxation when you have a structural problem — produces a frustrating result from an otherwise capable practitioner.
        </p>
        <p className="text-lg text-muted-foreground mb-12 leading-relaxed">
          Here is a straightforward guide to the main treatment types available across Melbourne and Sydney clinics. Read the descriptions carefully before booking, particularly if you're new to professional massage or exploring a modality you haven't tried before.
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
                    {EXTENDED_DESCRIPTIONS[category.id] || category.description}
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

        {/* Further reading */}
        <div className="mt-20 pt-12 border-t border-border">
          <h2 className="text-2xl font-serif font-bold mb-8">Further Reading</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link href="/articles/deep-tissue-vs-relaxation" className="group block bg-muted/40 border border-border rounded-xl p-6 hover:shadow-md hover:border-primary/30 transition-all">
              <h3 className="font-serif font-bold text-lg mb-2 group-hover:text-primary transition-colors">Deep Tissue vs Relaxation: Which Suits Your Week</h3>
              <p className="text-muted-foreground text-sm">A practical breakdown of when each modality applies and how to make the right choice.</p>
            </Link>
            <Link href="/articles/first-massage-appointment-guide" className="group block bg-muted/40 border border-border rounded-xl p-6 hover:shadow-md hover:border-primary/30 transition-all">
              <h3 className="font-serif font-bold text-lg mb-2 group-hover:text-primary transition-colors">What to Expect From a First Appointment</h3>
              <p className="text-muted-foreground text-sm">Arrival, undressing protocols, communication during treatment, and what to do afterward.</p>
            </Link>
            <Link href="/articles/how-often-massage" className="group block bg-muted/40 border border-border rounded-xl p-6 hover:shadow-md hover:border-primary/30 transition-all">
              <h3 className="font-serif font-bold text-lg mb-2 group-hover:text-primary transition-colors">How Often Should You Book a Massage</h3>
              <p className="text-muted-foreground text-sm">Frequency guidelines by lifestyle, physical demand, and treatment objective.</p>
            </Link>
            <Link href="/articles/choosing-a-provider" className="group block bg-muted/40 border border-border rounded-xl p-6 hover:shadow-md hover:border-primary/30 transition-all">
              <h3 className="font-serif font-bold text-lg mb-2 group-hover:text-primary transition-colors">How to Choose a Professional Provider</h3>
              <p className="text-muted-foreground text-sm">Credentials to verify, signs of genuine quality, and what to do if a first session disappoints.</p>
            </Link>
          </div>
          <div className="text-center mt-10">
            <Button asChild>
              <Link href="/directory">Browse the Full Directory</Link>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
