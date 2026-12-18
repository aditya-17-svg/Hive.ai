import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckmarkCircle02Icon } from "hugeicons-react";
import scrollTunnelVideo from "@/assets/scroll-tunnel.mp4";

const steps = [{
  title: "Start with a sentence",
  description: "Tell Hive what is on your mind — for example, “Help me turn a rough idea into a project brief.” Hive helps you turn it into an outline you can refine, challenge, or build on."
}, {
  title: "Answer three questions",
  description: "What are you trying to make? Who is it for? What would a good first version include?"
}, {
  title: "Shape the draft",
  description: "Turn the outline into a clear first pass. Revise the tone and structure as you go."
}, {
  title: "Keep the good stuff",
  description: "Group related chats and notes in projects so you can pick up where you left off."
}];

const TIMER_DURATION = 10000; // 10 seconds

const HowItWorksSection = () => {
  const [expandedIndex, setExpandedIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  const goToNext = useCallback(() => {
    setExpandedIndex((prev) => (prev + 1) % steps.length);
    setProgress(0);
  }, []);

  const handleManualClick = (index: number) => {
    setExpandedIndex(index);
    setProgress(0);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          goToNext();
          return 0;
        }
        return prev + (100 / (TIMER_DURATION / 100));
      });
    }, 100);

    return () => clearInterval(interval);
  }, [goToNext]);
  return <section id="how-it-works" className="py-12 md:py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <motion.div initial={{
        opacity: 0,
        y: 20
      }} whileInView={{
        opacity: 1,
        y: 0
      }} viewport={{
        once: true
      }} className="mb-12">
          <div className="inline-block px-6 py-2 bg-secondary border border-border rounded-[100px] mb-2">
            <p className="text-[12px] font-medium text-foreground">
              // How it works //
            </p>
          </div>
          <h2 className="text-2xl md:text-3xl lg:text-[40px] font-medium text-foreground">
            A blank page, but less blank.
          </h2>
        </motion.div>

        {/* Content Grid */}
        <div className="grid lg:grid-cols-2 gap-[24px] items-stretch">
          {/* Left - Accordion Cards */}
          <motion.div initial={{
          opacity: 0,
          y: 20
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} className="bg-secondary/50 rounded-[24px] p-3 flex flex-col gap-2 py-[8px] px-[8px]">
            {steps.map((step, index) => <div key={index} role="button" tabIndex={0} aria-expanded={expandedIndex === index} onClick={() => handleManualClick(index)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleManualClick(index); } }} className={`relative bg-background rounded-[16px] p-5 cursor-pointer transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${expandedIndex === index ? "shadow-sm" : "hover:shadow-sm"}`} style={{
            boxShadow: expandedIndex === index ? '0px 1px 4px rgba(12, 12, 13, 0.1), 0px 1px 4px rgba(12, 12, 13, 0.05)' : undefined
          }}>
                {/* Timer progress bar - top right corner */}
                {expandedIndex === index && (
                  <div className="absolute top-5 right-5 w-16 h-[3px] bg-border rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-accent"
                      style={{ width: `${progress}%` }}
                      transition={{ duration: 0.1 }}
                    />
                  </div>
                )}
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0 w-11 h-11 bg-border rounded-[12px] flex items-center justify-center">
                    <CheckmarkCircle02Icon className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <h3 className="text-[18px] font-medium text-foreground">
                    {step.title}
                  </h3>
                </div>
                <AnimatePresence>
                  {expandedIndex === index && <motion.div initial={{
                height: 0,
                opacity: 0
              }} animate={{
                height: "auto",
                opacity: 1
              }} exit={{
                height: 0,
                opacity: 0
              }} transition={{
                duration: 0.3
              }} className="overflow-hidden">
                      <p className="text-[15px] text-muted-foreground leading-relaxed mt-4 pl-0 sm:pl-[60px]">
                        {step.description}
                      </p>
                    </motion.div>}
                </AnimatePresence>
              </div>)}
          </motion.div>

          {/* Right - Looper Image */}
          <motion.div initial={{
          opacity: 0,
          scale: 0.95
        }} whileInView={{
          opacity: 1,
          scale: 1
        }} viewport={{
          once: true
        }} transition={{
          duration: 0.6
        }} className="bg-secondary/50 rounded-[24px] flex items-center justify-center min-h-[400px] lg:min-h-0">
            <video src={scrollTunnelVideo} autoPlay loop muted playsInline className="w-full h-full object-cover rounded-[24px] hive-tint" />
          </motion.div>
        </div>
      </div>
    </section>;
};
export default HowItWorksSection;