import { motion } from 'framer-motion';

interface PageWrapperProps {
  children: React.ReactNode;  // Type for children
}

const PageWrapper = ({ children }: PageWrapperProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      style={{
        position: 'relative',   // Prevent layout shift
        width: '100%',          // Maintain full width
        height: 'auto'          // Ensure height adapts to content
      }}
    >
      {children}
    </motion.div>
  );
};

export default PageWrapper;
