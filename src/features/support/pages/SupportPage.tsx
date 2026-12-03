"use client";

import { motion } from "framer-motion";
import { faqSections } from "@/config/faq.config";
import { SupportPageLayout } from "../components/SupportPageLayout";
import {
  SupportFaqAccordion,
  SupportFaqCardHeader,
} from "../components/SupportFaqAccordion";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

const allFaqs = faqSections.flatMap((section) => section.items);

export default function SupportPage() {
  return (
    <SupportPageLayout>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="flex flex-col gap-5"
      >
        <motion.div variants={itemVariants} className="grid grid-cols-1 gap-6">
          <div id="faq" className="card-base overflow-hidden p-0">
            <SupportFaqCardHeader />
            <div className="px-4 pb-3 sm:px-5">
              <SupportFaqAccordion items={allFaqs} />
            </div>
          </div>
        </motion.div>
      </motion.div>
    </SupportPageLayout>
  );
}
