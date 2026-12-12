import { motion } from 'framer-motion';

// Halka sa fade-in jab section screen par aata hai. Har jagah nahi, sirf zaroori jagah use karna.
export default function Reveal({ children, delay = 0, as = 'div', className }) {
  const Tag = motion[as] || motion.div;
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </Tag>
  );
}
