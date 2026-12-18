import { motion } from "framer-motion";
const benefits = [{
  title: "Ask anything",
  description: "Ask a question, work through an idea, or start making something.",
  filled: 1
}, {
  title: "Brainstorm an idea",
  description: "Start with a half-formed thought and explore where it could go.",
  filled: 2
}, {
  title: "Draft something",
  description: "Turn scattered notes into a clear first pass you can revise.",
  filled: 4
}, {
  title: "Summarize notes",
  description: "Paste in your notes and get the key points back.",
  filled: 4
}, {
  title: "Organize in projects",
  description: "Group related chats and notes, and pin the ones you return to.",
  filled: 5
}, {
  title: "Search everything",
  description: "Find any chat again and pick up where you left off.",
  filled: 6
}];
const ProgressIndicator = ({
  filled
}: {
  filled: number;
}) => {
  return <div className="mb-6 flex items-start justify-end gap-[8px]">
      {Array.from({
      length: 6
    }).map((_, i) => <div key={i} className={`w-[12px] h-[26px] rounded-full ${i < filled ? "bg-accent" : "border-2 border-accent/40 bg-transparent"}`} style={{
      transform: "rotate(30deg)"
    }} />)}
    </div>;
};
const BenefitsSection = () => {
  return <section className="py-12 md:py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="grid lg:grid-cols-2 gap-8 mb-16">
          <div>
            <motion.div initial={{
            opacity: 0,
            y: 20
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} className="inline-block px-6 py-2 bg-secondary border border-border rounded-[100px] mb-2">
              <p className="text-[12px] font-medium text-foreground">
                // What you can do //
              </p>
            </motion.div>
            <motion.h2 initial={{
            opacity: 0,
            y: 20
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: 0.1
          }} className="text-2xl md:text-3xl lg:text-[40px] font-medium text-foreground leading-tight">
              What’s on your mind?{" "}
              <br />
              Hive helps you work it out.
            </motion.h2>
          </div>
        <motion.div initial={{
          opacity: 0,
          y: 20
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} transition={{
          delay: 0.2
        }} className="flex items-end justify-start lg:justify-end">
            <p className="text-base font-light text-muted-foreground max-w-lg">
              Find the signal in your ideas, then build from it. Hive keeps your questions, drafts and notes in one place.
            </p>
          </motion.div>
        </div>

        {/* Benefits Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 bg-secondary/50 p-2 rounded-[24px]">
          {benefits.map((benefit, index) => <motion.div key={index} initial={{
          opacity: 0,
          y: 30
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} transition={{
          delay: index * 0.05
        }} className="bg-background rounded-[20px] pt-5 px-5 pb-10 hover:shadow-lg transition-all" style={{
          boxShadow: '0px 1px 4px rgba(12, 12, 13, 0.1), 0px 1px 4px rgba(12, 12, 13, 0.05)'
        }}>
              <ProgressIndicator filled={benefit.filled} />
              <h3 className="text-[18px] font-semibold text-foreground mb-2 leading-tight">
                {benefit.title}
              </h3>
              <p className="text-[15px] text-muted-foreground leading-relaxed">
                {benefit.description}
              </p>
            </motion.div>)}
        </div>
      </div>
    </section>;
};
export default BenefitsSection;