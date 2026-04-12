import { SEO } from "@/components/seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Submit() {
  return (
    <>
      <SEO 
        title="Submit a Listing | Massage Services For You"
        description="Add your massage, beauty, or therapy business to our Melbourne and Sydney directory."
      />
      
      <div className="bg-muted/30 py-16 px-4 border-b border-border">
        <div className="container mx-auto max-w-3xl text-center">
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-6">
            Submit your practice.
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            Basic listings are free. We manually review all submissions to ensure they meet our quality guidelines before publishing.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16 max-w-2xl">
        <form className="space-y-8" onSubmit={(e) => e.preventDefault()}>
          
          <div className="space-y-6">
            <h2 className="text-2xl font-serif font-bold border-b border-border pb-2">Business Details</h2>
            
            <div className="space-y-2">
              <Label htmlFor="business-name">Business Name *</Label>
              <Input id="business-name" required />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Select required>
                  <SelectTrigger id="city">
                    <SelectValue placeholder="Select City" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="melbourne">Melbourne</SelectItem>
                    <SelectItem value="sydney">Sydney</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="suburb">Suburb *</Label>
                <Input id="suburb" required />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="address">Full Address</Label>
              <Input id="address" placeholder="Unit, Street, Suburb, State, Postcode" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Primary Category *</Label>
              <Select required>
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select Primary Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="relaxation">Relaxation Massage</SelectItem>
                  <SelectItem value="deep-tissue">Deep Tissue</SelectItem>
                  <SelectItem value="remedial">Remedial Massage</SelectItem>
                  <SelectItem value="luxury-spa">Luxury Spa</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Short Description (max 150 chars) *</Label>
              <Textarea id="description" required maxLength={150} rows={3} />
            </div>
          </div>
          
          <div className="space-y-6">
            <h2 className="text-2xl font-serif font-bold border-b border-border pb-2">Contact & Booking</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" type="tel" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="website">Website URL</Label>
                <Input id="website" type="url" placeholder="https://" />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="booking">Booking URL</Label>
              <Input id="booking" type="url" placeholder="https:// (e.g., Fresha, Mindbody link)" />
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-2xl font-serif font-bold border-b border-border pb-2">Your Information</h2>
            <p className="text-sm text-muted-foreground">This is for us to contact you if needed. It won't be published.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="contact-name">Your Name *</Label>
                <Input id="contact-name" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-email">Your Email *</Label>
                <Input id="contact-email" type="email" required />
              </div>
            </div>
          </div>
          
          <Button type="submit" size="lg" className="w-full md:w-auto">Submit for Review</Button>
        </form>
      </div>
    </>
  );
}
