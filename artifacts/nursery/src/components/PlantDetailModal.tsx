import { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Sun, Droplets, Maximize, FileText, ShoppingBag, X } from "lucide-react";
import type { Plant } from "@workspace/api-client-react";

interface PlantDetailModalProps {
  plant: Plant;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOrder: () => void;
  showPrices: boolean;
}

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const sheetVariants = {
  hidden: { y: "100%", opacity: 0.5 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { type: "spring", stiffness: 320, damping: 36, mass: 1 },
  },
  exit: {
    y: "100%",
    opacity: 0,
    transition: { duration: 0.25, ease: [0.32, 0, 0.67, 0] },
  },
};

const contentVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.07, delayChildren: 0.15 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 400, damping: 32 } },
};

export default function PlantDetailModal({
  plant, open, onOpenChange, onOrder, showPrices,
}: PlantDetailModalProps) {
  // Lock scroll when open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  // Handle mobile back button: push history state so back closes modal, not the page
  useEffect(() => {
    if (!open) return;

    window.history.pushState({ plantModal: true }, "");

    const handlePop = () => {
      onOpenChange(false);
    };

    window.addEventListener("popstate", handlePop);

    return () => {
      window.removeEventListener("popstate", handlePop);
      // If modal was closed via X/backdrop (not back button), pop the state we pushed
      if (window.history.state?.plantModal) {
        window.history.back();
      }
    };
  }, [open, onOpenChange]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" dir="rtl">
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            transition={{ duration: 0.22 }}
            onClick={() => onOpenChange(false)}
          />

          {/* Bottom Sheet */}
          <motion.div
            className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-t-3xl glass-card border-t border-primary/20 shadow-2xl"
            variants={sheetVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-primary/20" />
            </div>

            {/* Close button */}
            <button
              className="absolute top-4 left-4 z-10 w-9 h-9 rounded-full bg-background/60 backdrop-blur-md flex items-center justify-center text-foreground hover:bg-background/90 transition-colors border border-white/10"
              onClick={() => onOpenChange(false)}
            >
              <X className="w-5 h-5" />
            </button>

            {/* Image */}
            <div className="relative w-full aspect-[4/3] overflow-hidden rounded-t-2xl">
              {plant.imageUrl ? (
                <motion.img
                  src={plant.imageUrl}
                  alt={plant.nameAr}
                  className="w-full h-full object-cover"
                  initial={{ scale: 1.08, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-primary/5">
                  <span className="text-7xl">🪴</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/10 to-transparent" />

              {/* Name overlay */}
              <div className="absolute bottom-0 inset-x-0 p-5 flex justify-between items-end">
                <div>
                  <motion.h2
                    className="text-3xl font-bold text-foreground drop-shadow-md"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.18, duration: 0.4, ease: "easeOut" }}
                  >
                    {plant.nameAr}
                  </motion.h2>
                  {plant.nameEn && (
                    <motion.p
                      className="text-muted-foreground text-sm italic mt-0.5"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.28 }}
                    >
                      {plant.nameEn}
                    </motion.p>
                  )}
                </div>
                {showPrices && (
                  <motion.div
                    className="text-2xl font-bold text-primary bg-background/60 px-3 py-1 rounded-xl backdrop-blur-md border border-primary/20"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.22, type: "spring", stiffness: 400 }}
                  >
                    ₪ {plant.price}
                  </motion.div>
                )}
              </div>
            </div>

            {/* Details */}
            <motion.div
              className="p-5 space-y-5"
              variants={contentVariants}
              initial="hidden"
              animate="visible"
            >
              {/* Care info grid */}
              <motion.div variants={itemVariants} className="grid grid-cols-3 gap-3">
                <div className="flex flex-col items-center justify-center p-3 rounded-2xl bg-primary/10 border border-primary/20 text-center gap-2">
                  <Sun className="w-5 h-5 text-primary" />
                  <div className="text-[10px] font-semibold text-muted-foreground">الإضاءة</div>
                  <div className="text-xs font-medium leading-tight">{plant.sunLight || "غير محدد"}</div>
                </div>
                <div className="flex flex-col items-center justify-center p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-center gap-2">
                  <Droplets className="w-5 h-5 text-blue-400" />
                  <div className="text-[10px] font-semibold text-muted-foreground">الري</div>
                  <div className="text-xs font-medium leading-tight">{plant.waterNeeds || "غير محدد"}</div>
                </div>
                <div className="flex flex-col items-center justify-center p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center gap-2">
                  <Maximize className="w-5 h-5 text-emerald-400" />
                  <div className="text-[10px] font-semibold text-muted-foreground">الحجم</div>
                  <div className="text-xs font-medium leading-tight">{plant.size || "غير محدد"}</div>
                </div>
              </motion.div>

              {/* Notes */}
              {plant.notes && (
                <motion.div
                  variants={itemVariants}
                  className="p-4 rounded-2xl bg-secondary/50 border border-border"
                >
                  <div className="flex items-center gap-2 mb-2 text-primary">
                    <FileText className="w-5 h-5" />
                    <h3 className="font-bold text-sm">ملاحظات العناية</h3>
                  </div>
                  <p className="text-sm text-foreground/90 leading-relaxed">{plant.notes}</p>
                </motion.div>
              )}

              {/* Order button */}
              <motion.div variants={itemVariants} className="pb-safe">
                <Button
                  className="w-full h-14 text-lg font-bold rounded-2xl shadow-lg shadow-primary/20 relative overflow-hidden"
                  size="lg"
                  disabled={!plant.inStock}
                  onClick={() => {
                    onOpenChange(false);
                    setTimeout(onOrder, 200);
                  }}
                >
                  {plant.inStock ? (
                    <>
                      <ShoppingBag className="w-5 h-5 ml-2" />
                      اطلب الآن عبر واتساب
                    </>
                  ) : "نفذت الكمية"}
                </Button>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
