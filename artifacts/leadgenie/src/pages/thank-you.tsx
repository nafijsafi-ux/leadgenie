import { motion } from "framer-motion";
import { CheckCircle } from "lucide-react";
import { Logo } from "@/components/logo";

export default function ThankYou() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-lg">
        <div className="flex justify-center mb-8">
          <Logo size="lg" />
        </div>
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", duration: 0.6 }}
          className="flex justify-center mb-6"
        >
          <div className="w-24 h-24 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center">
            <CheckCircle size={48} className="text-primary" />
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <h1 className="text-4xl font-black mb-4">Thank You!</h1>
          <p className="text-xl font-semibold text-foreground mb-3">We'll be in touch soon.</p>
          <p className="text-muted-foreground text-lg">
            Your project brief has been received. We typically respond within 24 hours.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
