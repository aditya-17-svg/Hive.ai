import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AddCircleIcon, MinusSignCircleIcon } from "hugeicons-react";

const faqs = [
  {
    question: "What is Hive?",
    answer: "Hive is an AI workspace for curious minds. Ask better questions, turn scattered ideas into clear drafts, and keep the work that matters in one place.",
  },
  {
    question: "What can I ask Hive?",
    answer: "Anything. Ask a question, work through an idea, or start making something — brainstorm an idea, draft something, or summarize your notes.",
  },
  {
    question: "How do I keep my work organized?",
    answer: "Group related chats and notes in projects, pin the ones you return to, and use search to find the rest.",
  },
  {
    question: "Can Hive make mistakes?",
    answer: "Yes. Hive can make mistakes, so double-check important information.",
  },
];

const FAQSection = () => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  const handleClick = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  return (
    <section id="contact" className="py-12 md:py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          {/* Left Column - Header */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className=""
          >
            <div className="inline-block px-6 py-2 bg-secondary border border-border rounded-[100px] mb-6">
              <p className="text-[12px] font-medium text-foreground">
                // FAQ //
              </p>
            </div>
            <h2 className="text-2xl md:text-3xl lg:text-[40px] font-medium text-foreground leading-tight">
              We're here to answer your questions
            </h2>
          </motion.div>

          {/* Right Column - Accordion */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="bg-secondary/50 rounded-[24px] p-2 flex flex-col gap-2"
          >
            {faqs.map((faq, index) => (
              <div
                key={index}
                onClick={() => handleClick(index)}
                className={`relative bg-background rounded-[16px] p-5 cursor-pointer transition-all duration-300 ${
                  expandedIndex === index ? "shadow-sm" : "hover:shadow-sm"
                }`}
                style={{
                  boxShadow: expandedIndex === index 
                    ? '0px 1px 4px rgba(12, 12, 13, 0.1), 0px 1px 4px rgba(12, 12, 13, 0.05)' 
                    : undefined
                }}
              >
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-[18px] font-medium text-foreground">
                    {faq.question}
                  </h3>
                  <div className="flex-shrink-0">
                    {expandedIndex === index ? (
                      <MinusSignCircleIcon className="w-6 h-6 text-muted-foreground" />
                    ) : (
                      <AddCircleIcon className="w-6 h-6 text-muted-foreground" />
                    )}
                  </div>
                </div>
                <AnimatePresence>
                  {expandedIndex === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <p className="text-[15px] text-muted-foreground leading-relaxed mt-4">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
