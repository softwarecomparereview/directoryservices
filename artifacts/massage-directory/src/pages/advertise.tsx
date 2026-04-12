import { SEO } from "@/components/seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CheckCircle2 } from "lucide-react";

export default function Advertise() {
  return (
    <>
      <SEO 
        title="Advertise With Us | Massage Services For You"
        description="Reach thousands of locals actively looking for massage and wellness services in Melbourne and Sydney. Premium placement opportunities."
      />
      
      <div className="container mx-auto px-4 py-16 max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          
          <div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-6">
              Reach clients actively seeking care.
            </h1>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              Massage Services For You connects high-quality practitioners with locals and visitors in Melbourne and Sydney. We offer premium placement for clinics that meet our standards.
            </p>
            
            <div className="space-y-6 mb-12">
              <div className="flex gap-4">
                <div className="mt-1"><CheckCircle2 className="text-primary w-6 h-6" /></div>
                <div>
                  <h3 className="font-bold text-lg">High-intent audience</h3>
                  <p className="text-muted-foreground">Our visitors aren't just browsing; they are comparing options to book a service in their specific suburb.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="mt-1"><CheckCircle2 className="text-primary w-6 h-6" /></div>
                <div>
                  <h3 className="font-bold text-lg">Premium positioning</h3>
                  <p className="text-muted-foreground">Featured listings appear at the top of suburb guides, city pages, and directory search results.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="mt-1"><CheckCircle2 className="text-primary w-6 h-6" /></div>
                <div>
                  <h3 className="font-bold text-lg">Brand alignment</h3>
                  <p className="text-muted-foreground">Sit alongside other high-quality, professional clinics in a clean, editorial environment.</p>
                </div>
              </div>
            </div>
            
            <div className="bg-muted p-8 rounded-xl">
              <h3 className="font-serif font-bold text-2xl mb-4">Pricing</h3>
              <p className="mb-4">We offer simple, flat-rate monthly or annual sponsorships per suburb or city. No hidden fees or pay-per-click surprises.</p>
              <ul className="space-y-2 mb-6">
                <li className="flex justify-between border-b border-border/50 pb-2">
                  <span>Suburb Feature</span>
                  <span className="font-bold">From $99/mo</span>
                </li>
                <li className="flex justify-between border-b border-border/50 pb-2">
                  <span>City-wide Feature</span>
                  <span className="font-bold">From $299/mo</span>
                </li>
              </ul>
              <p className="text-sm text-muted-foreground">Pricing varies by search volume in specific areas. Enquire for a detailed quote.</p>
            </div>
          </div>
          
          <div>
            <div className="bg-card border border-border p-8 rounded-xl shadow-sm">
              <h2 className="text-2xl font-serif font-bold mb-6">Enquire about advertising</h2>
              <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="first-name">First Name</Label>
                    <Input id="first-name" placeholder="Jane" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="last-name">Last Name</Label>
                    <Input id="last-name" placeholder="Smith" />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input id="email" type="email" placeholder="jane@clinic.com.au" />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="business">Business Name</Label>
                  <Input id="business" placeholder="Your Clinic Name" />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="location">Primary Location</Label>
                  <Input id="location" placeholder="e.g. Richmond, VIC" />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="message">Message</Label>
                  <Textarea id="message" placeholder="Tell us what you're looking for..." rows={4} />
                </div>
                
                <Button type="submit" className="w-full" size="lg">Send Enquiry</Button>
                <p className="text-xs text-center text-muted-foreground">
                  We aim to respond to all advertising enquiries within 1 business day.
                </p>
              </form>
            </div>
          </div>
          
        </div>
      </div>
    </>
  );
}
