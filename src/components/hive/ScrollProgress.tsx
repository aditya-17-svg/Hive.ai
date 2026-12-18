import { motion, useScroll, useSpring } from "framer-motion";

/** Thin honey bar along the top that fills as the page is scrolled. */
const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.3 });
  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-accent"
      style={{ scaleX }}
    />
  );
};

export default ScrollProgress;
