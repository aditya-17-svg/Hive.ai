import { ArrowRight, ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import HexField from "@/components/hive/HexField";
import HoneycombPanel from "@/components/hive/HoneycombPanel";

const HEADLINE = [
  { text: "Find the signal.", className: "text-foreground" },
  { text: "Build from it.", className: "text-accent-strong" },
];

const WORKFLOW = ["Ask a question", "Develop an idea", "Keep the good stuff"];

const HeroSection = () => {
  let letter = 0;
  return (
    <section className="relative pb-12 md:pb-16 overflow-hidden bg-background">
      <HexField className="h-[460px] opacity-30 sm:opacity-100" />
      <div className="container relative z-10 mx-auto px-4">
        <div className="text-center max-w-4xl mx-auto mb-8">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-5 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground"
          >
            <span aria-hidden="true" className="h-2 w-2 rotate-45 bg-hive-amber" />
            The AI workspace for curious minds
          </motion.p>

          {/* Main Headline — letters rise in one after another */}
          <h1
            aria-label={HEADLINE.map((line) => line.text).join(" ")}
            className="text-[44px] sm:text-[60px] md:text-[76px] font-medium leading-none mb-6"
          >
            {HEADLINE.map((line) => (
              <span key={line.text} aria-hidden="true" className={`block ${line.className}`}>
                {line.text.split(" ").map((word, w) => (
                  <span key={w} className="inline-block whitespace-nowrap">
                    {word.split("").map((char) => {
                      const i = letter++;
                      return (
                        <motion.span
                          key={i}
                          className="inline-block"
                          initial={{ opacity: 0, y: 40, rotate: 8 }}
                          animate={{ opacity: 1, y: 0, rotate: 0 }}
                          transition={{ duration: 0.5, delay: 0.15 + i * 0.03, ease: "backOut" }}
                        >
                          {char}
                        </motion.span>
                      );
                    })}
                    {"\u00A0"}
                  </span>
                ))}
              </span>
            ))}
          </h1>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.9 }}>
            {/* Subheadline */}
            <p className="text-base text-muted-foreground leading-relaxed max-w-xl mx-auto mb-8">
              Ask better questions, turn scattered ideas into clear drafts, and keep the work that matters in one place.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/chat"
                className="group inline-flex items-center gap-2 bg-accent text-accent-foreground hover:bg-accent/90 rounded-full px-6 text-sm font-medium h-11 transition-colors"
              >
                Start a chat
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 border border-border bg-card text-foreground hover:bg-secondary rounded-full px-6 text-sm font-medium h-11 transition-colors"
              >
                See how it works
                <ChevronDown size={16} />
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Hero figure - container width */}
      <div className="container relative z-10 mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative mt-8 mb-6"
        >
          <HoneycombPanel />
        </motion.div>

        {/* The Hive workflow */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-col gap-4 rounded-[20px] bg-primary px-6 py-5 text-primary-foreground md:flex-row md:items-center md:justify-between md:px-8"
        >
          <p className="font-mono text-[11px] uppercase tracking-widest text-hive-pale">The Hive workflow</p>
          {WORKFLOW.map((step, i) => (
            <p key={step} className="flex items-baseline gap-3 text-[15px] font-medium">
              <span className="font-mono text-[11px] text-accent">0{i + 1}</span>
              {step}
            </p>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
