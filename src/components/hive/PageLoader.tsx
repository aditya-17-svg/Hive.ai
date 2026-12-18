import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import HexLoader from "./HexLoader";

const MIN_MS = 1500; // long enough to read the animation once
const MAX_MS = 4000; // never hold the page longer than this

/** Full-screen honeycomb loader shown once, while the site first loads. */
const PageLoader = () => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const start = performance.now();
    let minTimer: number | undefined;
    const finish = () => {
      const wait = Math.max(0, MIN_MS - (performance.now() - start));
      minTimer = window.setTimeout(() => setVisible(false), wait);
    };
    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });
    const cap = window.setTimeout(() => setVisible(false), MAX_MS);
    return () => {
      window.removeEventListener("load", finish);
      window.clearTimeout(minTimer);
      window.clearTimeout(cap);
    };
  }, []);

  // Keep the page still behind the loader
  useEffect(() => {
    if (!visible) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          data-testid="page-loader"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-background"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          <motion.div exit={{ scale: 1.6, opacity: 0 }} transition={{ duration: 0.5, ease: "easeIn" }}>
            <HexLoader className="h-32 w-32" />
          </motion.div>
          <p aria-hidden="true" className="text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground">
            Loading
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PageLoader;
