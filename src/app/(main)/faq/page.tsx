import React from "react";
import Link from "next/link";
import { HelpCircle, ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Frequently Asked Questions (FAQ) | Empire Plaza",
  description:
    "Everything you need to know about ordering, preparation, delivery, food safety and refunds at Empire Plaza.",
};

interface FaqItem {
  number: number;
  question: string;
  answer: string;
}

interface FaqCategory {
  title: string;
  items: FaqItem[];
}

const FAQ_CATEGORIES: FaqCategory[] = [
  {
    title: "1. Ordering & Preparation",
    items: [
      {
        number: 1,
        question: "How long does it take to prepare my order?",
        answer:
          "Our standard food preparation time is approximately 45 minutes from order confirmation. This is the cooking and preparation time alone and does not include delivery time.",
      },
      {
        number: 2,
        question: "Can I modify my order after placing it?",
        answer:
          "Please contact our customer support team immediately if you wish to modify an order. Changes will depend on the preparation stage, ingredient availability and operational feasibility.",
      },
      {
        number: 3,
        question: "What happens if an item I ordered is unavailable?",
        answer:
          "If an item becomes unavailable, we will contact you and, with your approval, offer a suitable alternative. If no alternative is accepted, the amount paid for the unavailable item will be refunded in accordance with our Refund Policy.",
      },
    ],
  },
  {
    title: "2. Delivery & Tracking",
    items: [
      {
        number: 4,
        question: "How long will delivery take?",
        answer:
          "Delivery time is additional to the 45-minute preparation period. It may vary depending on your location, distance, traffic, weather conditions and order volume.",
      },
      {
        number: 5,
        question: "Do you provide doorstep delivery?",
        answer:
          "Yes. We aim to provide door-to-door delivery within our designated service areas, subject to accessibility and operational feasibility.",
      },
      {
        number: 6,
        question: "What if my delivery is delayed?",
        answer:
          "We make reasonable efforts to deliver orders within the estimated time. However, unexpected traffic, weather conditions and other circumstances may cause delays. We will endeavour to keep you informed of significant delays.",
      },
      {
        number: 7,
        question: "What happens if I am unavailable to receive my order?",
        answer:
          "Please ensure that you or an authorised recipient is available at the delivery address. If you are unavailable, our delivery personnel may attempt to contact you. Incorrect address details or failure to receive the order may affect delivery and any applicable refund.",
      },
    ],
  },
  {
    title: "3. Food Quality & Safety",
    items: [
      {
        number: 8,
        question: "Do you follow food safety and hygiene standards?",
        answer:
          "Yes. We endeavour to maintain appropriate hygiene, food preparation, handling, storage and packaging standards in accordance with applicable food safety laws and FSSAI requirements.",
      },
      {
        number: 9,
        question: "What should I do if the parcel is damaged or the seal is broken?",
        answer:
          "Please inspect the parcel upon delivery. If you notice a broken seal, damaged packaging, leakage or spillage, inform our customer support team immediately and share clear photographs. Please do not consume food if the packaging appears tampered with or the food appears unsafe.",
      },
      {
        number: 10,
        question: "What if I receive an incorrect or incomplete order?",
        answer:
          "Please contact us promptly, preferably within two hours of delivery, with your order reference and photographs, wherever applicable. We will verify the complaint and arrange an appropriate replacement, redelivery or refund.",
      },
      {
        number: 11,
        question: "What if I have a food allergy?",
        answer:
          "Please inform us of any known food allergies or dietary restrictions before placing your order. Although we take reasonable precautions, cross-contact with allergens cannot always be ruled out.",
      },
    ],
  },
  {
    title: "4. Storage & Consumption",
    items: [
      {
        number: 12,
        question: "When should I consume the food after delivery?",
        answer:
          "For the best taste, texture and intended freshness, we recommend consuming your order within one hour of delivery. Avoid leaving perishable food at room temperature for prolonged periods.",
      },
      {
        number: 13,
        question: "Can I refrigerate or freeze the food?",
        answer:
          "If you are not consuming the food immediately, store it appropriately and refrigerate perishable items promptly. Do not freeze or refreeze food unless specific storage instructions permit it. Always follow the storage instructions provided with the order.",
      },
      {
        number: 14,
        question: "How should I handle mayonnaise and egg-based items?",
        answer:
          "Mayonnaise, egg-based preparations and other perishable accompaniments should preferably be consumed promptly. Avoid leaving them at room temperature for prolonged periods and follow any specific storage instructions provided.",
      },
    ],
  },
  {
    title: "5. Cancellation & Refunds",
    items: [
      {
        number: 15,
        question: "Can I cancel my order after placing it?",
        answer:
          "Cancellation is subject to our Cancellation Policy. Since our food is freshly prepared, the preparation process may begin shortly after order confirmation. Applicable cancellation charges, if any, will be determined in accordance with the disclosed policy and applicable law.",
      },
      {
        number: 16,
        question: "Can I cancel an order once preparation has started?",
        answer:
          "Cancellation may be restricted once preparation or dispatch has commenced. Please refer to our Cancellation and Refund Policy for the applicable conditions.",
      },
      {
        number: 17,
        question: "Will I receive a refund if my order cannot be delivered?",
        answer:
          "Where an order cannot be fulfilled due to circumstances attributable to us, an appropriate refund or other suitable resolution will be provided in accordance with our Refund Policy and applicable law.",
      },
      {
        number: 18,
        question: "How will my refund be processed?",
        answer:
          "Approved refunds will ordinarily be processed through the original payment method, subject to the payment provider's processing timelines and applicable requirements.",
      },
    ],
  },
  {
    title: "6. Complaints & Customer Support",
    items: [
      {
        number: 19,
        question: "How can I raise a complaint regarding my order?",
        answer:
          "You may contact our customer support team with your order reference, a brief description of the issue and supporting photographs, wherever applicable. We will review the complaint and take appropriate action.",
      },
      {
        number: 20,
        question: "Where can I find the complete terms and conditions?",
        answer:
          "Our detailed Terms and Conditions, Cancellation Policy, Refund Policy and Privacy Policy are available on the website. We recommend reviewing them before placing an order.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <div className="min-h-screen bg-[#FCF8F0] py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-[var(--brand-gold)]/20 space-y-8">
        {/* Header */}
        <div className="border-b border-gray-100 pb-6 space-y-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--brand-green-dark)] hover:text-[var(--brand-gold)] transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to Home</span>
          </Link>
          <div className="flex items-center gap-3 pt-2">
            <div className="w-10 h-10 rounded-2xl bg-[var(--brand-green-dark)]/5 border border-[var(--brand-gold)]/30 flex items-center justify-center text-[var(--brand-gold)] shrink-0">
              <HelpCircle size={20} />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-800 uppercase tracking-tight">
                Frequently Asked <span className="text-[var(--brand-gold)]">Questions</span>
              </h1>
              <p className="text-xs text-gray-500 font-medium">
                Everything you need to know about ordering, preparation, delivery, food safety and refunds.
              </p>
            </div>
          </div>
        </div>

        {/* Categorized FAQ List */}
        <div className="space-y-8">
          {FAQ_CATEGORIES.map((category) => (
            <section key={category.title} className="space-y-4">
              <h2 className="text-base sm:text-lg font-black text-[#0F3D2E] border-b border-[var(--brand-gold)]/20 pb-2">
                {category.title}
              </h2>

              <div className="space-y-3">
                {category.items.map((item) => (
                  <div
                    key={item.number}
                    className="rounded-2xl bg-[#FCF8F0]/70 border border-[var(--brand-gold)]/15 p-4 sm:p-5 space-y-1.5"
                  >
                    <h3 className="text-sm font-bold text-slate-800">
                      {item.number}. {item.question}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                      {item.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Policy Links Footer */}
        <div className="pt-6 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold text-gray-500">
          <span>Need more details? Review our policies:</span>
          <div className="flex items-center gap-4">
            <Link href="/terms" className="text-[#0F3D2E] hover:text-[var(--brand-gold)] underline">
              Terms &amp; Conditions
            </Link>
            <Link href="/privacy-policy" className="text-[#0F3D2E] hover:text-[var(--brand-gold)] underline">
              Privacy Policy
            </Link>
            <Link href="/contact" className="text-[#0F3D2E] hover:text-[var(--brand-gold)] underline">
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
