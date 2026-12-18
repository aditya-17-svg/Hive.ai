import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import HexField from "@/components/hive/HexField";

const CTASection = () => {
  return (
    <section className="py-12 md:py-20 container mx-auto px-4">
      <div className="bg-secondary rounded-[24px] h-[400px] sm:h-[480px] flex items-center justify-center relative overflow-hidden px-4">
        <HexField />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center relative z-10 w-full max-w-2xl"
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-[48px] lg:leading-none font-medium text-foreground mb-4 px-2">
            What are you curious about?
          </h2>
          <p className="text-base text-muted-foreground mb-8">Bring a question. Leave with a next step.</p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full px-2 sm:px-0">
            <Link
              to="/chat"
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-7 text-base font-medium h-12 transition-colors"
            >
              Start a chat
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CTASection;
