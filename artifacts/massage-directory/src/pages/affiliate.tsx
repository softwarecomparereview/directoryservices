import { SEO } from "@/components/seo";
import { Link } from "wouter";

export default function Affiliate() {
  return (
    <>
      <SEO
        title="Affiliate & Advertising Disclosure | Massage Services For You"
        description="How Massage Services For You is funded — including advertising partnerships, featured placements, and affiliate links. Full transparency on how we make money."
      />

      <div className="bg-muted/30 border-b border-border py-10 px-4">
        <div className="container mx-auto max-w-3xl">
          <h1 className="text-3xl md:text-4xl font-serif font-bold mb-2">Affiliate & Advertising Disclosure</h1>
          <p className="text-muted-foreground">Last updated: April 2026</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-14 max-w-3xl">
        <div className="space-y-10 text-muted-foreground leading-[1.85]">

          <div>
            <h2 className="text-2xl font-serif font-bold text-foreground mb-4">How this site is funded</h2>
            <p>
              Massage Services For You is a free resource. We do not charge users to access the directory, suburb guides, or editorial articles. To operate the site, we rely on three revenue streams: Google AdSense display advertising, featured placement fees from select clinics, and affiliate commissions from booking platforms.
            </p>
            <p className="mt-4">
              None of these revenue sources affect our editorial positions. The suburb guides, service comparisons, and practitioner-selection advice are written independently. We do not take payment for positive editorial coverage.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-serif font-bold text-foreground mb-4">Display advertising (Google AdSense)</h2>
            <p>
              This site participates in Google AdSense. Google may serve advertisements based on your browsing history, location, or other data according to Google's own privacy and targeting policies. These ads are served automatically — we do not choose individual advertisers, and the presence of an ad is not an endorsement of that advertiser's products or services.
            </p>
            <p className="mt-4">
              You can opt out of interest-based advertising through Google's{" "}
              <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline underline-offset-4">
                Ad Settings page
              </a>
              {" "}or through the{" "}
              <a href="https://www.youronlinechoices.com/au/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline underline-offset-4">
                Your Online Choices
              </a>
              {" "}tool.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-serif font-bold text-foreground mb-4">Featured listings</h2>
            <p>
              Clinics and studios can pay to appear as "Featured" listings in the directory, suburb guides, and city pages. Featured listings are marked with a visible "Featured" badge. The fee covers placement, not editorial opinion — we do not write positive content about clinics as a condition of featured placement.
            </p>
            <p className="mt-4">
              Before accepting a featured placement request, we conduct a basic editorial review. We decline placement requests from clinics with serious unresolved complaints, no verifiable physical address, or service descriptions that are misleading. This is not an exhaustive audit — we are a directory, not a regulatory body — but it means we are exercising basic editorial judgement, not simply selling space to anyone who pays.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-serif font-bold text-foreground mb-4">Affiliate commissions</h2>
            <p>
              Some links on this site — particularly "Book Now" or "Book Online" buttons on listing cards — may be affiliate links. If you complete a booking through one of these links, we may receive a small commission from the booking platform (not from the clinic itself). This does not affect the price you pay.
            </p>
            <p className="mt-4">
              We only use affiliate links with established booking platforms that we would recommend regardless of commission. Commission availability does not influence which clinics appear in our guides or directory.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-serif font-bold text-foreground mb-4">Our editorial standards</h2>
            <p>
              Our suburb guides, city overviews, and articles are written based on our genuine assessment of the local wellness market — informed by publicly available information, platform reviews, clinic websites, and market observation. We do not accept payment to alter these assessments.
            </p>
            <p className="mt-4">
              Where we mention a specific clinic or service in editorial content, it is because we believe it is relevant and useful to the reader. If that clinic is also a featured partner, we will not represent that relationship as an independent editorial recommendation.
            </p>
          </div>

          <div className="bg-muted/50 rounded-xl p-6 border border-border">
            <h2 className="text-xl font-serif font-bold text-foreground mb-3">Questions about this disclosure?</h2>
            <p>
              If you have questions about how we fund this site, or if you believe something on this page is inaccurate, please{" "}
              <Link href="/contact" className="text-primary hover:underline underline-offset-4">contact us</Link>.
              We'll respond within two business days.
            </p>
          </div>

        </div>
      </div>
    </>
  );
}
