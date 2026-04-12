import { SEO } from "@/components/seo";

export default function Privacy() {
  return (
    <>
      <SEO 
        title="Privacy Policy | Massage Services For You"
        description="Our privacy policy outlining how we collect, use, and protect your information."
      />
      
      <div className="container mx-auto px-4 py-16 max-w-3xl">
        <h1 className="text-4xl md:text-5xl font-serif font-bold mb-8">Privacy Policy</h1>
        
        <div className="prose prose-lg dark:prose-invert max-w-none text-muted-foreground">
          <p>Last updated: {new Date().toLocaleDateString('en-AU', { month: 'long', year: 'numeric' })}</p>
          
          <p>
            At Massage Services For You ("we", "our", or "us"), we are committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website (thaimassageforu.com).
          </p>
          
          <h2 className="text-foreground font-serif font-bold mt-8 mb-4 text-2xl">Information We Collect</h2>
          <p>
            We may collect information about you in a variety of ways. The information we may collect on the Site includes:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Personal Data:</strong> Personally identifiable information, such as your name and email address, that you voluntarily give to us when you submit an enquiry through our Contact, Advertise, or Submit a Listing forms.</li>
            <li><strong>Derivative Data:</strong> Information our servers automatically collect when you access the Site, such as your IP address, your browser type, your operating system, your access times, and the pages you have viewed directly before and after accessing the Site.</li>
          </ul>

          <h2 className="text-foreground font-serif font-bold mt-8 mb-4 text-2xl">Use of Your Information</h2>
          <p>
            Having accurate information about you permits us to provide you with a smooth, efficient, and customized experience. Specifically, we may use information collected about you via the Site to:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Respond to your customer service requests or business enquiries.</li>
            <li>Compile anonymous statistical data and analysis for use internally or with third parties to improve the Site.</li>
            <li>Monitor and analyze usage and trends to improve your experience with the Site.</li>
          </ul>

          <h2 className="text-foreground font-serif font-bold mt-8 mb-4 text-2xl">Third-Party Websites</h2>
          <p>
            Our directory contains links to third-party websites (e.g., clinic booking pages). If you click on a link to a third-party website, you will leave our Site and go to the site you selected. We cannot control the activities of third parties and are not responsible for their privacy practices.
          </p>

          <h2 className="text-foreground font-serif font-bold mt-8 mb-4 text-2xl">Contact Us</h2>
          <p>
            If you have questions or comments about this Privacy Policy, please contact us via our Contact page.
          </p>
        </div>
      </div>
    </>
  );
}
