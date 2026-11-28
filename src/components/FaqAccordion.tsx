"use client";

import { useId } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown, HelpCircle } from "lucide-react";
import { generateFaqSchema } from "@/lib/schemas";

interface FaqItem {
  question: string;
  answer: string;
}

interface FaqAccordionProps {
  faqs?: FaqItem[];
  items?: FaqItem[];
  title?: string;
  subtitle?: string;
}

export default function FaqAccordion({
  faqs,
  items,
  title,
  subtitle,
}: FaqAccordionProps) {
  const pathname = usePathname() || "/";
  const isEn = pathname === "/en" || pathname.startsWith("/en/");
  const list = faqs || items || [];
  const groupName = useId();

  const schemaJson = JSON.stringify(generateFaqSchema(list));

  return (
    <section className="my-12">
      {/* Inject FAQPage Schema for Google Rich Snippets */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: schemaJson }}
      />

      <div className="text-center max-w-2xl mx-auto mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900 mb-3">
          <HelpCircle className="w-3.5 h-3.5" />
          {isEn ? "FAQ" : "SSS"}
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
          {title ?? (isEn ? "Frequently Asked Questions" : "Sıkça Sorulan Sorular")}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
          {subtitle ?? (isEn ? "Questions about network tools and interpreting results." : "Ağ araçları ve sonuçların yorumlanması hakkında sorular.")}
        </p>
      </div>

      <div className="max-w-3xl mx-auto space-y-3">
        {list.map((faq, index) => (
          <details
            key={faq.question}
            name={groupName}
            open={index === 0}
            className="group rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between px-6 py-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600 [&::-webkit-details-marker]:hidden">
              <span className="pr-4 text-sm font-semibold text-gray-900 dark:text-white sm:text-base">
                {faq.question}
              </span>
              <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 text-gray-400 group-open:rotate-180 group-open:text-blue-600" />
            </summary>
            <p className="border-t border-gray-100 px-6 pb-4 pt-1 text-sm leading-relaxed text-gray-600 dark:border-gray-800/60 dark:text-gray-300">
              {faq.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
