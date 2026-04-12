import { SEO } from "@/components/seo";
import { useData } from "@/hooks/use-data";
import { ListingCard } from "@/components/listing-card";
import { Link, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { ChevronRight, ArrowLeft } from "lucide-react";
import NotFound from "./not-found";

type SuburbContent = {
  title: string;
  metaDescription: string;
  intro: string;
  sections: { heading: string; body: string }[];
  cta: string;
  image: string;
};

const SUBURB_CONTENT: Record<string, SuburbContent> = {
  "melbourne-cbd": {
    title: "Melbourne CBD Massage & Wellness",
    metaDescription: "Find the best massage and therapy services in Melbourne CBD — from clinical remedial specialists to premium hotel spas catering to office workers and hotel guests.",
    image: "suburb-melbourne-cbd.png",
    intro: "In the Melbourne CBD, convenience and efficiency drive every wellness decision. This is a market built for the working professional — people who need fast, precise tension relief between meetings, who value outcome over atmosphere, and who expect the booking process to be as frictionless as the treatment itself.",
    sections: [
      {
        heading: "Who Comes Here",
        body: "The CBD wellness market serves two core demographics: office workers managing the physical consequences of desk-bound routines, and hotel guests recovering from long-haul travel or a demanding itinerary. Both groups prioritise results over experience. If you're in the CBD for a treatment, you generally know what you need and want it done well and on time.\n\nThis shapes the clinic landscape considerably. The strongest CBD operations are organised, credentialed, and efficient without being impersonal. Many are co-located within commercial buildings and operate appointment-only systems with tight scheduling — they have regulars whose time they respect."
      },
      {
        heading: "What to Expect From CBD Clinics",
        body: "Remedial massage is the dominant modality in Melbourne CBD. The concentration of sedentary professional workers creates high demand for treatment of neck and shoulder tension, thoracic postural issues, and stress-related muscular tightening. If you're seeking a practitioner for an ongoing physical complaint, the CBD has a deeper pool of formally qualified remedial therapists than most Melbourne suburbs.\n\nHICAPS private health claiming is widely available in CBD clinics — if you hold extras cover, look specifically for providers with this capability. The rebate reduces your out-of-pocket significantly for regular remedial sessions, and HICAPS-enabled clinics are required to employ registered therapists, giving you a reliable credential baseline.\n\nThe hotel spa market also operates strongly in the CBD, particularly in the boutique hotels concentrated around Flinders Lane and Collins Street. These spaces are exceptional for relaxation-focused treatments or premium couples experiences in architecturally beautiful rooms. Expect to pay a premium."
      },
      {
        heading: "Finding Good Value",
        body: "The CBD's competitive density works in your favour as a consumer. Numerous clinics compete for a large professional population, which keeps standards high and prices competitive for the quality on offer. A quality 60-minute remedial session in Melbourne CBD typically runs $90–$130, with boutique hotel spas at the higher end of that range or beyond.\n\nFor people based in the CBD who are booking regularly, establishing a relationship with a single practitioner at a well-regarded remedial clinic is the most efficient approach. Continuity of care matters in remedial massage — a therapist who knows your history, your recurring problem areas, and how you respond to treatment delivers meaningfully better sessions over time than a new practitioner each visit."
      },
      {
        heading: "How It Compares to Nearby Areas",
        body: "The CBD is the logical choice when convenience, efficiency, and clinical rigour are your primary concerns. If you're seeking a more immersive, atmospheric experience — a true sensory retreat — South Yarra or St Kilda provide that in a way the CBD largely doesn't. Richmond offers similar clinical quality to the CBD at often more accessible pricing, with the added strength of genuine traditional Thai massage options.\n\nFor visitors and hotel guests spending a limited time in the city, the CBD is the pragmatic choice. For Melbourne residents with flexibility, the inner suburbs often provide comparable quality in more compelling environments."
      }
    ],
    cta: "Browse Melbourne CBD providers in our directory, or explore the full Melbourne guide."
  },
  "south-yarra": {
    title: "South Yarra Massage & Wellness",
    metaDescription: "South Yarra's wellness spaces combine serious technique with premium presentation. Discover the best massage, spa, and beauty services in one of Melbourne's most refined suburbs.",
    image: "suburb-south-yarra.png",
    intro: "South Yarra operates at a particular standard. This is Melbourne's most style-conscious neighbourhood, and its wellness market reflects that with precision — boutique studios invested in interior design, premium product ranges, and an unhurried pace that the CBD simply doesn't have time for.",
    sections: [
      {
        heading: "The South Yarra Standard",
        body: "What distinguishes South Yarra's best wellness spaces is not the price or the location but the completeness of the offering. The strongest studios here understand that their clients are paying for an entire experience, not just a treatment — the welcome, the room quality, the linens, the scent, the post-treatment care. This integration of elements is what premium wellness looks like when it's done well.\n\nThe suburb attracts a highly experienced wellness consumer. People here have had many good massages. They know the difference between a technically strong treatment and an average one, and they return based on consistent quality, not novelty. This creates a market dynamic that rewards genuine excellence and filters out mediocrity fairly quickly."
      },
      {
        heading: "Treatment Strengths",
        body: "Relaxation and luxury treatments are South Yarra's natural strength — hot stone massages, aromatherapy-based full-body sessions, advanced facials combined with relaxation massage, and couples packages where the environment is as deliberate as the technique. The spas here invest heavily in creating the right conditions for a genuine nervous system reset.\n\nWhat's sometimes underestimated about South Yarra is its clinical depth. Several of the better studios have remedial practitioners alongside their relaxation staff. These aren't spa-grade remedial treatments — they're proper deep tissue and myotherapy sessions delivered in a premium environment. If you want the quality of a Richmond-style remedial session but prefer the South Yarra environment, these practitioners exist."
      },
      {
        heading: "Booking and Pricing",
        body: "Expect to pay $110–$160 for quality 60-minute treatments in South Yarra, with premium day spa packages running higher. Weekend booking windows fill quickly — the suburb attracts significant weekend trade from across Melbourne. Book at least a week ahead for Saturday and Sunday slots at well-reviewed venues.\n\nSeveral South Yarra studios offer package deals for regular clients — series bookings at discounted rates. If you find a practitioner you connect with, ask about ongoing arrangements. Most independent studios are accommodating on this."
      },
      {
        heading: "The Right Context",
        body: "South Yarra works best when it's the right tool for the right job. For a birthday celebration, anniversary gift, or special occasion that deserves a genuinely beautiful environment — this is unambiguously the right area. For a couples treatment where the shared experience is as important as the physical therapy — South Yarra is Melbourne's clearest choice.\n\nFor regular ongoing remedial maintenance on a budget, or if you want maximum technical rigour without the premium environment, Richmond or the CBD may serve you better. But when the occasion justifies the investment, South Yarra consistently delivers."
      }
    ],
    cta: "View South Yarra providers in the directory, or read the full comparison of South Yarra and Richmond."
  },
  "richmond": {
    title: "Richmond Massage & Wellness",
    metaDescription: "Richmond's wellness market is built around performance, recovery, and technique. Find deep tissue specialists, traditional Thai massage studios, and remedial clinics in Melbourne's most active suburb.",
    image: "suburb-richmond.png",
    intro: "Richmond doesn't perform wellness — it delivers it. This is Melbourne's most physically active inner suburb, and its massage and therapy market reflects that honestly: strong technique, outcomes-focused practitioners, and less investment in theatre than in actual muscular results.",
    sections: [
      {
        heading: "The Richmond Demographic",
        body: "Richmond has an unusually concentrated population of people who use their bodies seriously. Professional athletes, recreational cyclists, gym regulars, personal trainers, and physically demanding tradespeople make up a disproportionate share of the suburb's residents and workers. The wellness market that has grown around this base is highly practical by design.\n\nThe result is a cluster of clinics that are unusually skilled at treating people who know when they're receiving good bodywork. Substandard technique doesn't survive long in a market where clients are experienced enough to identify it immediately. The standard in Richmond, particularly for deep tissue and sports massage, is genuinely high."
      },
      {
        heading: "Traditional Bodywork Studios",
        body: "The traditional Thai studios on Church Street and Swan Street are among the best in Melbourne. Several have been operating for over a decade, building loyal client bases almost entirely through word of mouth and consistent quality. The bodywork here is structured, firm, and follows authentic stretching-and-compression sequences that address physical tightness at a depth that Western relaxation massage simply doesn't reach.\n\nExpect to pay $65–$90 for a 60–90 minute traditional treatment from an experienced practitioner at a well-regarded Richmond studio. This represents exceptional value for the quality of bodywork — comparable sessions in South Yarra or the CBD would cost $30–$50 more. For people using massage as regular physical maintenance, Richmond's traditional studios are one of Melbourne's strongest value propositions."
      },
      {
        heading: "Remedial and Sports Massage",
        body: "Richmond's remedial clinic landscape is concentrated around practitioners with serious training and allied health associations. Several clinics operate formal partnerships with physiotherapy practices — a signal of clinical credibility that matters if you're managing an injury or complex muscular issue. The ability to have your remedial therapist and physiotherapist communicate about your treatment plan is a genuine clinical advantage.\n\nIf you're recovering from a sporting injury, managing chronic postural problems, or working through rehabilitation after surgery, Richmond has a concentration of allied health-affiliated practitioners specifically suited to this kind of structured, ongoing care. HICAPS claiming is widely available."
      },
      {
        heading: "Value and Accessibility",
        body: "Richmond consistently offers better value than comparable quality in the CBD or South Yarra. Prices are typically $10–$25 lower per session for equivalent clinical quality, which is meaningful for people booking regularly. Parking is more accessible than the CBD, and several major tram routes run directly through the suburb.\n\nFor people who view massage as functional body maintenance rather than an occasion or reward — people who book regularly and want consistent, strong results — Richmond is Melbourne's most logical home base for wellness services."
      }
    ],
    cta: "Explore Richmond providers in our directory, or read the full South Yarra vs Richmond comparison."
  },
  "st-kilda": {
    title: "St Kilda Massage & Wellness",
    metaDescription: "St Kilda's wellness scene balances local character with genuine quality — from bayside relaxation studios to float therapy and recovery treatments. Find the best providers in the area.",
    image: "suburb-st-kilda.png",
    intro: "St Kilda has an energy that's difficult to manufacture. The suburb is simultaneously a local neighbourhood and a visitor destination, and its wellness spaces reflect that dual identity — approachable, atmospheric, and genuinely embedded in the local community in a way that more corporate suburb offerings simply aren't.",
    sections: [
      {
        heading: "Character Over Corporate",
        body: "What distinguishes St Kilda's wellness market is its authenticity. The studios here haven't been designed to a corporate brand brief — they've grown from practitioners who chose this suburb because it suits their ethos. The result is spaces that feel personal, often a little theatrical, and deeply local.\n\nLong-standing studios in St Kilda have built their reputations over years through genuine client relationships. The reviews for many of these spaces have a warmth and specificity that polished corporate wellness operations rarely attract. People describe their regular practitioners by name, reference specific treatments that resolved specific complaints, and the tenor is of genuine affection rather than satisfied consumer review."
      },
      {
        heading: "What Works Well Here",
        body: "Relaxation massage in a genuinely atmospheric setting is St Kilda's strong suit. The suburb's character lends itself to wellness experiences that feel like a real departure from daily routine — the bayside setting, the neighbourhood energy, the less corporate feel of the spaces all contribute to genuine mental unwinding that the CBD's efficient clinical spaces rarely achieve.\n\nSt Kilda is also one of Melbourne's stronger areas for float therapy, infrared sauna, and recovery-focused wellness facilities. Several venues offer combination experiences — float plus massage, sauna plus bodywork — that cater specifically to the suburb's active outdoor-lifestyle demographic. For post-surf, post-cycling, or winter recovery treatments, this combination is genuinely effective."
      },
      {
        heading: "Who St Kilda Suits",
        body: "St Kilda works for visitors who want to combine wellness with a genuinely interesting Melbourne day — the beach strip, Acland Street, the surrounding neighbourhood. It's an excellent area for a full afternoon that includes a quality treatment and a good meal nearby.\n\nFor residents, the long-standing local studios provide exactly the kind of ongoing community-based wellness relationship that suits people who don't want to commute for a massage. The familiarity of a local practitioner who knows you is a real advantage over rotating through CBD chain operations.\n\nFor people seeking cutting-edge clinical precision — the most technically rigorous remedial work or highly specific sports rehabilitation — Richmond or the CBD may be stronger choices. But for atmosphere, character, and genuine relaxation in a beautiful setting, St Kilda is hard to beat."
      },
      {
        heading: "Pricing and Booking",
        body: "St Kilda's pricing sits between Richmond's practical value and South Yarra's premium positioning — typically $95–$140 for quality 60-minute treatments, depending on the venue and modality. Float therapy tends to be separately priced at $60–$90 per 60-minute session, with combination packages available at most facilities.\n\nWeekend slots are competitive, particularly at well-reviewed studios near the beach and on Fitzroy Street. Booking a few days in advance for popular time slots is advisable."
      }
    ],
    cta: "Find St Kilda providers in our directory, or explore the full Melbourne guide."
  },
  "sydney-cbd": {
    title: "Sydney CBD Massage & Wellness",
    metaDescription: "Sydney CBD wellness services are built for efficiency and clinical precision. Find the best remedial, deep tissue, and premium spa providers in the heart of the city.",
    image: "suburb-sydney-cbd.png",
    intro: "The Sydney CBD wellness market is built around a single premise: professional people with limited time who need effective results. What the city lacks in atmospheric retreat environments, it more than compensates for with a concentration of highly qualified practitioners delivering precise, outcome-focused treatment.",
    sections: [
      {
        heading: "The CBD Professional Standard",
        body: "Sydney CBD clinics operate to a consistently professional standard because their clientele demands it. Corporate workers, hotel guests, conference attendees, and CBD residents who book wellness services have high expectations and significant experience — they know when they're receiving good treatment.\n\nThis creates an environment where clinics must perform consistently or lose clients to the numerous alternatives within easy walking distance. The competitive density of the CBD is a quality driver. The majority of well-established CBD clinics have been operating for many years, with practitioner relationships and loyal client bases that anchor their quality over time."
      },
      {
        heading: "Dominant Modalities",
        body: "Remedial massage is the primary service of Sydney CBD clinics, reflecting the high proportion of desk-bound workers managing postural complaints and accumulated stress. HICAPS claiming is standard at most CBD clinics — private health extras cover is widely held by the CBD professional population, and clinics that don't offer it are at a structural disadvantage.\n\nFloat therapy has established a particularly strong presence in Sydney CBD, often combined with other recovery services. Several facilities in the city centre operate float tanks alongside massage and infrared sauna services, creating comprehensive recovery propositions for professionals who value total nervous system reset alongside muscular relief.\n\nSports massage for the city's significant lunchtime running and cycling community is also well-served, with practitioners accustomed to treating the specific demands of pavement running in business shoes and cycling on urban roads."
      },
      {
        heading: "Navigating the CBD Market",
        body: "The key distinction in the Sydney CBD market is between genuine clinical operations and wellness services operating behind a clinical veneer. The credentials to look for: HICAPS capability, visible practitioner qualifications, specific modality descriptions on websites, and structured intake processes. These markers reliably distinguish properly qualified remedial therapists from generalist providers using clinical language loosely.\n\nFor luxury hotel spa experiences — the Sofitel, Park Hyatt, and Fullerton all operate notable spa facilities — the standard is consistently high, though pricing is premium. For regular ongoing treatment, the independent clinics in the CBD generally offer better value at comparable quality."
      },
      {
        heading: "Location and Accessibility",
        body: "Sydney CBD's wellness market is highly walkable from most parts of the city centre. Clusters of clinics can be found around Martin Place, Pitt Street, and the western edge of the CBD near Wynyard. Many are accessible on foot from major commercial buildings, making lunchtime bookings genuinely practical.\n\nFor visitors, the CBD is the most convenient starting point — centrally accessible, with easy connections to all suburbs. For Sydney residents in the inner ring, the question is whether the CBD's convenience justifies the slightly higher pricing compared to alternatives in Surry Hills or your local area."
      }
    ],
    cta: "Browse Sydney CBD providers in the directory, or explore the full Sydney guide."
  },
  "surry-hills": {
    title: "Surry Hills Massage & Wellness",
    metaDescription: "Surry Hills is one of Sydney's most diverse and genuine wellness precincts — home to traditional Thai studios, modern remedial clinics, and boutique treatment spaces in atmospheric heritage settings.",
    image: "suburb-surry-hills.png",
    intro: "Surry Hills doesn't fit a single wellness category — which is precisely what makes it interesting. The suburb's eclectic, independent character has produced a wellness landscape that ranges from traditional Thai studios of serious quality to boutique modern clinics housed in beautifully converted terraces.",
    sections: [
      {
        heading: "Why Surry Hills Stands Out",
        body: "Most Sydney wellness precincts have a dominant aesthetic — the CBD is clinical, Bondi Junction is polished and bright, the lower north shore is quietly affluent. Surry Hills is genuinely varied. Within a short walk you can find a heritage-terrace traditional Thai studio, a modern remedial clinic with HICAPS integration, an infrared sauna facility with cold plunge, and a boutique day spa with a strong focus on relaxation and beauty treatments.\n\nThis density and variety gives Surry Hills an unusual advantage: it caters to almost every wellness preference at a price point that doesn't demand the Bondi Junction premium. The local creative and professional population is experienced, discerning, and price-conscious — which keeps quality high and pricing honest."
      },
      {
        heading: "Technique-First Traditional Studios",
        body: "Traditional bodywork is one of Surry Hills' clearest strengths. Several studios in the area have been operating for many years, maintaining their quality and client bases through genuine word-of-mouth. These aren't spas with wellness aesthetics — they're studios run by practitioners who trained extensively before arriving in Australia, delivering structured, firm bodywork that follows traditional sequences of stretching and compression.\n\nFor people seeking rigorous traditional bodywork without the inflated pricing of more prominent Sydney neighbourhoods, Surry Hills is arguably the best option in the city. Quality 60–90 minute sessions at established studios typically cost $70–$95 — accessible for regular ongoing booking."
      },
      {
        heading: "Remedial and Contemporary Wellness",
        body: "Surry Hills has a strong remedial massage and myotherapy sector alongside its traditional studios. Several clinics operate from converted terrace buildings that feel nothing like the clinical spaces of the CBD, but are staffed by properly qualified practitioners delivering rigorous treatment.\n\nThe suburb is also home to several boutique wellness facilities that have invested in infrared sauna and contrast therapy infrastructure. The combination of serious traditional bodywork alongside modern recovery tools in one accessible neighbourhood is fairly unique in Sydney."
      },
      {
        heading: "The Environment",
        body: "Surry Hills is one of Sydney's most liveable and walkable neighbourhoods — dense, interesting, and full of excellent dining and hospitality. Combining a wellness booking with a lunch or dinner in the area makes a treatment feel like a complete afternoon rather than an isolated errand.\n\nFor people based in the CBD, Surry Hills is a short walk or brief Uber, making it easily accessible for non-office-hour bookings. For inner-west and inner-south residents, it's typically the most convenient high-quality wellness destination before the premium of the eastern suburbs kicks in."
      }
    ],
    cta: "Explore Surry Hills providers in our directory, or read the Bondi Junction vs Surry Hills comparison."
  },
  "bondi-junction": {
    title: "Bondi Junction Massage & Wellness",
    metaDescription: "Bondi Junction is Sydney's premium eastern-suburbs wellness hub — offering consistently high-quality massage, spa, and beauty services for a discerning and experienced local clientele.",
    image: "suburb-bondi-junction.png",
    intro: "Bondi Junction functions as the commercial and wellness anchor for Sydney's affluent eastern suburbs. The clinics and studios here have been shaped by a demanding, experienced local clientele who treat wellness as an integrated part of their lifestyle — and the quality floor reflects that expectation precisely.",
    sections: [
      {
        heading: "The Eastern Standard",
        body: "Bondi Junction's wellness market operates at a consistently premium level because the local demographic demands it. Eastern suburbs residents and workers are among Sydney's most experienced wellness consumers — they book regularly, they've tried many providers, and they know the difference between an average treatment and an excellent one. Clinics that don't maintain a high standard lose these clients to the numerous alternatives in the immediate area.\n\nThe result is a market where even mid-range Bondi Junction options outperform comparable price points in most other Sydney areas. The competitive pressure has driven quality upward across the precinct."
      },
      {
        heading: "What's Available",
        body: "Bondi Junction offers a comprehensive treatment menu across all major modalities. Relaxation, deep tissue, remedial, and couples massage are all well-represented. Beauty treatments — advanced facials, body wraps, aesthetic treatments — are frequently integrated into the same spaces, allowing for comprehensive wellness visits combining body and skin treatments.\n\nThe infrastructure investment at Bondi Junction wellness venues tends to be higher than most Sydney suburbs. Treatment rooms are properly fitted out, heated, and maintained. Linen quality, scent management, and presentation reflect the premium pricing. When you're paying Bondi Junction rates, the environment should justify it — and at the best venues, it does."
      },
      {
        heading: "Couples and Gift Bookings",
        body: "Bondi Junction is Sydney's strongest area for couples wellness experiences. Several studios have invested specifically in couples rooms — properly fitted dual-treatment spaces rather than improvised adjacent bookings. The combination of premium environment, comprehensive couples packages (often including foot soaks, sparkling wine, and post-treatment recovery space), and a surrounding neighbourhood full of excellent dining makes Bondi Junction the default recommendation for a special wellness occasion.\n\nFor gifts specifically, Bondi Junction venues tend to have better-presented physical vouchers and more thoughtful gift packaging than venues in other Sydney areas — details that matter when you're presenting something to a recipient."
      },
      {
        heading: "Value and Context",
        body: "Pricing at Bondi Junction reflects the premium market — quality 60-minute treatments typically run $120–$160, with couples packages and comprehensive spa days at higher price points. For regular ongoing treatment, the cost is genuinely premium. Many clients maintain a Bondi Junction venue for occasions and special bookings while using more affordable options for routine maintenance.\n\nFor people based in the eastern suburbs, Bondi Junction is an obvious local choice that eliminates the need to travel. For Sydney residents in other areas, the question is whether the premium environment justifies the higher cost and the additional travel — often yes for occasions, sometimes not for routine maintenance."
      }
    ],
    cta: "View Bondi Junction providers in our directory, or read our Bondi Junction vs Surry Hills comparison."
  },
  "parramatta": {
    title: "Parramatta Massage & Wellness",
    metaDescription: "Parramatta has grown into a serious western Sydney wellness destination — offering clinical quality comparable to the city centre at more accessible pricing.",
    image: "suburb-parramatta.png",
    intro: "Parramatta has changed significantly as a commercial and residential destination over the past decade, and its wellness market has matured alongside it. What was once a peripheral consideration in Sydney's wellness geography is now a substantive market in its own right — one that serves a large and growing professional population without requiring a cross-city commute.",
    sections: [
      {
        heading: "Western Sydney's Wellness Anchor",
        body: "Parramatta serves as the de facto wellness hub for a large catchment of western Sydney — drawing clients from Westmead, Merrylands, Rydalmere, North Parramatta, and further out. The breadth of this catchment has supported the development of wellness services of genuine quality, with practitioners who maintain their standards against a reliable, professional local demand.\n\nThe clinics here are established, not transitional. The better operations have been serving the Parramatta market for years and have built substantial local reputations. This is not a market of pop-up studios and short-term operators — it's a stable, integrated wellness sector that takes its role in the community seriously."
      },
      {
        heading: "Clinical Strength",
        body: "Allied health integration is one of Parramatta's strongest characteristics. Many clinics operate with HICAPS claiming, formal physiotherapy partnerships, and practitioners who manage clients with complex ongoing health situations. The suburb's large migrant and culturally diverse professional population has also supported strong traditional massage offerings — traditional Chinese massage (Tui Na), traditional Thai, and Japanese-influenced treatments all have quality representation here.\n\nFor clients managing workplace injuries, chronic conditions, or seeking treatment as part of a broader allied health management plan, Parramatta's clinical ecosystem is well-suited to this level of integrated care."
      },
      {
        heading: "Value Proposition",
        body: "Parramatta consistently offers better value per session than the eastern suburbs or Sydney CBD for comparable clinical quality. A quality 60-minute remedial session at an established Parramatta clinic typically runs $80–$120 — meaningfully below what the same quality costs in Bondi Junction or the CBD, and directly relevant for clients who book regularly.\n\nParking accessibility also works strongly in Parramatta's favour compared to the CBD. The Westfield Parramatta precinct and surrounding commercial buildings offer parking at rates that don't add meaningfully to the cost of a treatment — unlike the CBD, where parking can add $20–$30 to the effective cost of a visit."
      },
      {
        heading: "Who Parramatta Suits Best",
        body: "Parramatta is the natural choice for people who live or work in western Sydney and don't want to make a cross-city trip for a quality treatment. The market has sufficient depth to support ongoing client relationships at high quality — you don't need to compromise on standard simply because you're not booking in the CBD or eastern suburbs.\n\nFor visitors to Sydney whose accommodation is in the Parramatta or Hills area, or for those attending events or conferences at venues in the precinct, Parramatta's wellness facilities provide an accessible high-quality option without requiring a city transit."
      }
    ],
    cta: "Browse Parramatta providers in our directory, or explore the full Sydney guide."
  }
};

export default function SuburbPage() {
  const { city, suburb: suburbSlug } = useParams();
  const { listings, suburbs, isLoading } = useData();

  if (!city || !suburbSlug) return <NotFound />;
  
  const content = SUBURB_CONTENT[suburbSlug];
  const suburbData = suburbs.find(s => s.slug === suburbSlug);
  
  if (!isLoading && (!content || !suburbData)) return <NotFound />;

  const suburbListings = listings.filter(l => l.suburb === suburbData?.name);
  const cityCapitalized = city.charAt(0).toUpperCase() + city.slice(1);

  const baseUrl = import.meta.env.BASE_URL;
  const imagePath = content ? `${baseUrl}images/${content.image}` : `${baseUrl}images/placeholder-wellness.png`;

  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://thaimassageforu.com/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": cityCapitalized,
        "item": `https://thaimassageforu.com/${city}`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": suburbData?.name || "Suburb"
      }
    ]
  };

  return (
    <>
      <SEO 
        title={`${content?.title || "Massage Services"} | Massage Services For You`}
        description={content?.metaDescription || content?.intro.substring(0, 155) + "..."}
        schema={schema}
      />
      
      <div className="bg-muted/30 border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center text-sm text-muted-foreground">
          <Link href="/" className="hover:text-primary transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 opacity-50" />
          <Link href={`/${city}`} className="hover:text-primary transition-colors">{cityCapitalized}</Link>
          <ChevronRight className="w-4 h-4 mx-2 opacity-50" />
          <span className="text-foreground font-medium">{suburbData?.name}</span>
        </div>
      </div>

      <div className="w-full">
        {/* Suburb Hero with gradient overlay and title */}
        {content && (
          <div className="w-full h-[40vh] md:h-[50vh] relative bg-muted overflow-hidden">
            <img
              src={imagePath}
              alt={content.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `${baseUrl}images/placeholder-wellness.png`;
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-end pb-10 px-4">
              <div className="container mx-auto max-w-4xl">
                <Button variant="ghost" size="sm" asChild className="mb-4 text-white/70 hover:text-white hover:bg-white/10 -ml-3">
                  <Link href={`/${city}`}>
                    <ArrowLeft className="w-4 h-4 mr-2" /> {cityCapitalized} guide
                  </Link>
                </Button>
                <h1 className="text-3xl md:text-5xl font-serif font-bold text-white leading-tight">
                  {content.title}
                </h1>
              </div>
            </div>
          </div>
        )}

        {/* Suburb Intro */}
        <section className="py-12 px-4 bg-background border-b border-border">
          <div className="container mx-auto max-w-4xl">
            {isLoading ? (
              <div className="space-y-4">
                <div className="h-12 bg-muted rounded animate-pulse w-3/4" />
                <div className="h-20 bg-muted rounded animate-pulse w-full" />
              </div>
            ) : (
              <p className="text-lg md:text-xl text-muted-foreground leading-[1.8] max-w-3xl">
                {content?.intro}
              </p>
            )}
          </div>
        </section>

        {/* Suburb Content Sections */}
        {!isLoading && content && (
          <section className="py-8 px-4 bg-background">
            <div className="container mx-auto max-w-4xl space-y-12">
              {content.sections.map((section, idx) => (
                <div key={idx}>
                  <h2 className="text-2xl font-serif font-bold mb-4 text-foreground">{section.heading}</h2>
                  <div className="prose prose-lg dark:prose-invert max-w-none">
                    {section.body.split('\n\n').map((paragraph, pIdx) => (
                      <p key={pIdx} className="text-muted-foreground leading-relaxed mb-4">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Suburb Listings */}
        <section className="py-14 px-4 bg-muted/30 border-t border-border">
          <div className="container mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-serif font-bold">
                  Providers in {suburbData?.name}
                </h2>
                {!isLoading && suburbListings.length > 0 && (
                  <p className="text-muted-foreground text-sm mt-1">
                    {suburbListings.length} verified {suburbListings.length === 1 ? "practice" : "practices"} in this area
                  </p>
                )}
              </div>
              <Link href={`/directory?city=${cityCapitalized}`} className="text-primary text-sm font-medium hover:underline underline-offset-4 flex items-center gap-1 shrink-0">
                View all {cityCapitalized} providers <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
              </Link>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => <div key={i} className="h-80 bg-muted rounded-xl animate-pulse" />)}
              </div>
            ) : suburbListings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {suburbListings.map(listing => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-background rounded-2xl border border-dashed border-border">
                <div className="text-4xl mb-3">📍</div>
                <h3 className="text-xl font-serif font-semibold mb-2">No listings in {suburbData?.name} yet</h3>
                <p className="text-muted-foreground mb-5 text-sm">We're reviewing providers in this area. Check the full {cityCapitalized} directory in the meantime.</p>
                <Button asChild className="rounded-full">
                  <Link href={`/directory?city=${cityCapitalized}`}>View all in {cityCapitalized}</Link>
                </Button>
              </div>
            )}
          </div>
        </section>

        {/* CTA */}
        {!isLoading && content && (
          <section className="py-12 px-4 bg-primary text-primary-foreground">
            <div className="container mx-auto max-w-3xl text-center">
              <p className="text-primary-foreground/80 mb-6 text-lg leading-relaxed">{content.cta}</p>
              <div className="flex flex-wrap gap-3 justify-center">
                <Button variant="secondary" asChild className="text-primary font-bold rounded-full px-6">
                  <Link href={`/directory?city=${cityCapitalized}`}>Browse {cityCapitalized} Directory</Link>
                </Button>
                <Button variant="outline" asChild className="bg-transparent border-white/30 text-white hover:bg-white/10 rounded-full px-6">
                  <Link href={`/${city}`}>{cityCapitalized} City Guide</Link>
                </Button>
              </div>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
