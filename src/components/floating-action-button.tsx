"use client";

import { Plus } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export function FloatingActionButton({ onClick }: { onClick: () => void }) {
  return (
    <motion.div
      className="fixed bottom-[5.25rem] left-1/2 z-50 ml-[150px] -translate-x-1/2"
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      whileTap={{ scale: 0.94 }}
    >
      <Button size="icon" className="h-12 w-12 rounded-lg shadow-soft" aria-label="Tambah data cepat" onClick={onClick}>
        <Plus className="h-5 w-5" />
      </Button>
    </motion.div>
  );
}
