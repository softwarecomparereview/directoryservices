import { SEO } from "@/components/seo";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function FAQ() {
  const faqs = [
    {
      question: "How do you choose which clinics to feature?",
      answer: "We curate our directory based on practitioner qualifications, the clarity of their service offering, community feedback, and the quality of their environment. Featured clinics have either passed our rigorous internal review or are premium sponsors who meet our strict quality guidelines."
    },
    {
      question: "Are all practitioners fully qualified?",
      answer: "For clinical services like Remedial Massage, Myotherapy, and Physiotherapy, practitioners in Australia must hold specific formal qualifications (such as a Diploma of Remedial Massage). We try our best to verify this information, and highly recommend you confirm their provider number if you intend to claim private health insurance rebates."
    },
    {
      question: "Can I claim my massage on private health insurance?",
      answer: "This depends on two factors: your specific level of extras cover, and the clinic you visit. You can generally only claim Remedial Massage or Myotherapy (not Relaxation or Thai Massage). Always look for the 'Health Fund Rebates' badge on our listings and confirm directly with the clinic before booking."
    },
    {
      question: "What is the difference between Deep Tissue and Remedial Massage?",
      answer: "Deep tissue refers to the physical pressure and technique used to release tight muscles. Remedial massage is a targeted, clinical assessment and treatment plan for a specific injury or chronic pain issue. Remedial massage often uses deep tissue techniques, but deep tissue massage isn't always remedial."
    },
    {
      question: "Do you offer bookings directly through your site?",
      answer: "No. We connect you directly with the clinics. When you click 'Book Now', you are taken to the clinic's official booking system (like Fresha or Mindbody). This ensures your data is secure and your booking goes straight to the practitioner."
    },
    {
      question: "How much should I expect to pay?",
      answer: "In Melbourne and Sydney, a standard 60-minute relaxation or Thai massage usually ranges from $80 to $110. Clinical remedial massage is typically $100 to $140 per hour. Luxury day spa treatments can range from $150 to over $300, depending on the facility and inclusions."
    }
  ];

  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };

  return (
    <>
      <SEO 
        title="Frequently Asked Questions | Massage Services For You"
        description="Common questions about booking massage services in Melbourne and Sydney, health fund rebates, and how we review clinics."
        schema={schema}
      />
      
      <div className="container mx-auto px-4 py-16 max-w-3xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-6">Frequently Asked Questions</h1>
          <p className="text-lg text-muted-foreground">
            Everything you need to know about finding and booking the right wellness service.
          </p>
        </div>

        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, index) => (
            <AccordionItem key={index} value={`item-${index}`}>
              <AccordionTrigger className="text-left font-serif text-lg font-bold">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed text-base">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </>
  );
}
