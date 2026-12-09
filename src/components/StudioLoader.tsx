import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export function StudioLoader() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => setVisible(false), 780);
    return () => window.clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[100] bg-[#04060C] flex flex-col items-center justify-center px-6 text-white"
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="text-center space-y-3"
          >
            <div className="font-display text-3xl sm:text-4xl font-extrabold tracking-[0.18em]">
              PREMORA DIGITAL
            </div>
            <div className="text-xs font-mono tracking-[0.22em] text-blue-400">
              YOUR VISION. OUR DIGITAL INNOVATION.
            </div>
            <div className="w-40 h-px bg-slate-800 mx-auto overflow-hidden mt-4">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ duration: 0.7, ease: 'easeInOut' }}
                className="w-full h-full bg-gradient-to-r from-blue-600 via-cyan-400 to-violet-500"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
