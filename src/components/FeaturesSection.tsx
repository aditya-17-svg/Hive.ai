import { motion } from "framer-motion";
import { Search01Icon, PencilEdit02Icon, Folder01Icon } from "hugeicons-react";
import looper1 from "@/assets/looper-1.svg";
import looper2 from "@/assets/looper-2.png";
import looper3 from "@/assets/looper-3.png";
const features = [{
  icon: Search01Icon,
  title: "Explore a question",
  description: "Break down a tricky topic, compare options, or find the right place to start.",
  meshType: "spiral"
}, {
  icon: PencilEdit02Icon,
  title: "Make a first draft",
  description: "Turn notes into a clear first pass. Revise the tone and structure as you go.",
  meshType: "wave"
}, {
  icon: Folder01Icon,
  title: "Keep work together",
  description: "Group related chats and notes in projects so you can pick up where you left off.",
  meshType: "flow"
}];

// Decorative mesh SVG components
const SpiralMesh = () => <img src={looper1} alt="" className="w-full h-full object-cover hive-tint" />;
const WaveMesh = () => <img src={looper2} alt="" className="w-full h-full object-cover hive-tint" />;
const FlowMesh = () => <img src={looper3} alt="" className="w-full h-full object-cover hive-tint" />;
const meshComponents = {
  spiral: SpiralMesh,
  wave: WaveMesh,
  flow: FlowMesh
};
const FeaturesSection = () => {
  return <section id="about" className="py-12 md:py-20 bg-background">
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
                // Use cases //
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
              From first thought{" "}
              <br />
              to next step.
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
            <p className="text-muted-foreground max-w-lg">
              Start with a question, a rough draft, or a half-formed idea.
            </p>
          </motion.div>
        </div>

        {/* Features Grid */}
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
          {features.map((feature, index) => {
          const MeshComponent = meshComponents[feature.meshType as keyof typeof meshComponents];
          return <motion.div key={index} initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: index * 0.1
          }} className="bg-secondary border-border rounded-2xl overflow-hidden flex flex-col border-0">
                <div className="m-2 p-5 bg-card rounded-xl shadow-[0_1px_4px_rgba(12,12,13,0.1),0_1px_4px_rgba(12,12,13,0.05)] flex flex-col gap-2 relative z-10">
                  <div className="w-12 h-12 bg-border rounded-xl flex items-center justify-center">
                    <feature.icon className="w-6 h-6 text-muted-foreground" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </div>
                <div className="h-40 -mt-2 overflow-hidden">
                  <MeshComponent />
                </div>
              </motion.div>;
        })}
        </div>
      </div>
    </section>;
};
export default FeaturesSection;