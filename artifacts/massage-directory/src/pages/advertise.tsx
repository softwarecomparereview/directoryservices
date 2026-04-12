import { SEO } from "@/components/seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CheckCircle2, TrendingUp, MapPin, Users } from "lucide-react";

const BENEFITS = [
  {
    icon: <Users className="text-primary w-5 h-5" />,
    heading: "High-intent audience",
    body: "Visitors arrive via suburb-specific searches — 'massage Richmond', 'wellness South Yarra' — meaning they're comparing options and close to booking, not casually browsing.",
  },
  {
    icon: <MapPin className="text-primary w-5 h-5" />,
    heading: "Suburb-level placement",
    body: "Featured listings appear directly in the suburb guide for your area, at the top of directory filter results for your location, and in city overview pages.",
  },
  {
    icon: <TrendingUp className="text-primary w-5 h-5" />,
    heading: "Clean editorial environment",
    body: "We don't sell banner ads or pop-ups. Featured placement appears in the same card format as directory listings — premium positioning in a distraction-free context.",
  },
  {
    icon: <CheckCircle2 className="text-primary w-5 h-5" />,
    heading: "Transparent, flat-rate pricing",
    body: "No pay-per-click, no auction-based pricing. A single monthly or annual fee per suburb or city — predictable costs and no billing surprises.",
  },
];

const PACKAGES = [
  {
    name: "Suburb Feature",
    price: "From $99/mo",
    features: [
      "Top placement in your suburb guide",
      "Prominent directory listing",
      "Featured badge on your listing card",
      "Booking & website link buttons",
    ],
    note: "Best for clinics serving a single area"
  },
  {
    name: "City-wide Feature",
    price: "From $299/mo",
    features: [
      "Placement across all suburb guides in your city",
      "Featured in city overview page",
      "Priority directory placement",
      "All Suburb Feature inclusions",
    ],
    note: "Best for multi-location clinics"
  },
];

export default function Advertise() {
  return (
    <>
      <SEO
        title="Advertise With Us | Massage Services For You"
        description="Reach thousands of locals actively searching for massage and wellness services in Melbourne and Sydney. Flat-rate featured placements with no pay-per-click pricing."
      />

      <div className="bg-primary text-primary-foreground py-14 px-4">
        <div className="container mx-auto max-w-3xl">
          <p className="text-primary-foreground/60 text-sm font-medium uppercase tracking-widest mb-3">For practitioners</p>
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-5 leading-tight">
            Reach clients who are<br className="hidden md:block" /> actively looking.
          </h1>
          <p className="text-lg text-primary-foreground/75 leading-relaxed max-w-2xl">
            Our directory and suburb guides rank for local wellness searches in Melbourne and Sydney. Visitors arrive with specific intent — they know their suburb and they're comparing providers.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-14 max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-20">

          <div className="space-y-10">

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {BENEFITS.map(b => (
                <div key={b.heading} className="flex gap-3">
                  <div className="mt-0.5 shrink-0">{b.icon}</div>
                  <div>
                    <h3 className="font-semibold text-sm mb-1">{b.heading}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{b.body}</p>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <h2 className="text-2xl font-serif font-bold mb-6">Placement packages</h2>
              <div className="space-y-4">
                {PACKAGES.map(pkg => (
                  <div key={pkg.name} className="bg-card border border-border rounded-xl p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-serif font-bold text-lg">{pkg.name}</h3>
                        <p className="text-xs text-muted-foreground mt-0.5">{pkg.note}</p>
                      </div>
                      <span className="font-bold text-primary text-lg">{pkg.price}</span>
                    </div>
                    <ul className="space-y-2">
                      {pkg.features.map(f => (
                        <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-4">Pricing varies by search volume. Annual plans available at a discount. Enquire below for a custom quote.</p>
            </div>

            <div className="bg-muted/50 rounded-xl p-5 border border-border text-sm text-muted-foreground">
              <p className="font-semibold text-foreground mb-1">Editorial integrity note</p>
              <p>All featured clinics go through a brief editorial review before placement. We don't feature practitioners with unresolved complaints or misleading service descriptions, regardless of their willingness to pay.</p>
            </div>
          </div>

          <div>
            <div className="bg-card border border-border rounded-2xl p-7 shadow-sm sticky top-24">
              <h2 className="text-2xl font-serif font-bold mb-2">Request a placement</h2>
              <p className="text-sm text-muted-foreground mb-7">We respond to all advertising enquiries within 1 business day.</p>
              <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="first-name" className="text-xs font-medium text-muted-foreground uppercase tracking-wide">First Name</Label>
                    <Input id="first-name" placeholder="Jane" className="rounded-lg" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="last-name" className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Last Name</Label>
                    <Input id="last-name" placeholder="Smith" className="rounded-lg" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Email Address</Label>
                  <Input id="email" type="email" placeholder="jane@yourclinic.com.au" className="rounded-lg" />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="business" className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Business Name</Label>
                  <Input id="business" placeholder="Your Clinic or Studio Name" className="rounded-lg" />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="location" className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Location</Label>
                  <Input id="location" placeholder="e.g. Richmond, VIC" className="rounded-lg" />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="message" className="text-xs font-medium text-muted-foreground uppercase tracking-wide">What are you looking for?</Label>
                  <Textarea id="message" placeholder="Tell us about your practice and which placement you're interested in..." rows={4} className="rounded-lg resize-none" />
                </div>

                <Button type="submit" className="w-full rounded-full" size="lg">Send Enquiry</Button>
              </form>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
