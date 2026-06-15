import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Sun, Droplets, Maximize, FileText, ShoppingBag, X } from "lucide-react";
import type { Plant } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";

interface PlantDetailModalProps {
  plant: Plant;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOrder: () => void;
  showPrices: boolean;
}

export default function PlantDetailModal({ plant, open, onOpenChange, onOrder, showPrices }: PlantDetailModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden glass-card border-primary/20 gap-0">
        <DialogTitle className="sr-only">{plant.nameAr}</DialogTitle>
        <DialogDescription className="sr-only">تفاصيل النبتة</DialogDescription>
        
        <div className="relative aspect-[4/3] bg-black/20">
          {plant.imageUrl ? (
            <img 
              src={plant.imageUrl} 
              alt={plant.nameAr} 
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground/50">
              <span className="text-6xl">🪴</span>
            </div>
          )}
          
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
          
          <DialogClose className="absolute top-4 left-4 w-8 h-8 rounded-full bg-background/50 backdrop-blur-md flex items-center justify-center text-foreground hover:bg-background/80 transition-colors z-10">
            <X className="w-5 h-5" />
          </DialogClose>
          
          <div className="absolute bottom-0 inset-x-0 p-6 flex justify-between items-end">
            <div>
              <h2 className="text-3xl font-bold text-foreground drop-shadow-md mb-1">{plant.nameAr}</h2>
              {plant.nameEn && <p className="text-muted-foreground text-sm italic">{plant.nameEn}</p>}
            </div>
            {showPrices && (
              <div className="text-2xl font-bold text-primary drop-shadow-md bg-background/50 px-3 py-1 rounded-xl backdrop-blur-md">
                {plant.price} ر.س
              </div>
            )}
          </div>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="flex flex-col items-center justify-center p-3 rounded-2xl bg-primary/10 border border-primary/20 text-center gap-2">
              <Sun className="w-6 h-6 text-primary" />
              <div className="text-xs font-semibold text-muted-foreground">الإضاءة</div>
              <div className="text-sm font-medium">{plant.sunLight || "غير محدد"}</div>
            </div>
            <div className="flex flex-col items-center justify-center p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-center gap-2">
              <Droplets className="w-6 h-6 text-blue-400" />
              <div className="text-xs font-semibold text-muted-foreground">الري</div>
              <div className="text-sm font-medium">{plant.waterNeeds || "غير محدد"}</div>
            </div>
            <div className="flex flex-col items-center justify-center p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center gap-2">
              <Maximize className="w-6 h-6 text-emerald-400" />
              <div className="text-xs font-semibold text-muted-foreground">الحجم</div>
              <div className="text-sm font-medium">{plant.size || "غير محدد"}</div>
            </div>
          </div>

          {plant.notes && (
            <div className="p-4 rounded-2xl bg-secondary/50 border border-border">
              <div className="flex items-center gap-2 mb-2 text-primary">
                <FileText className="w-5 h-5" />
                <h3 className="font-bold">ملاحظات العناية</h3>
              </div>
              <p className="text-sm text-foreground/90 leading-relaxed">{plant.notes}</p>
            </div>
          )}

          <div className="pt-2">
            <Button 
              className="w-full h-14 text-lg font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform"
              size="lg"
              disabled={!plant.inStock}
              onClick={() => {
                onOpenChange(false);
                setTimeout(onOrder, 150);
              }}
            >
              {plant.inStock ? (
                <>
                  <ShoppingBag className="w-5 h-5 ml-2" />
                  اطلب الآن
                </>
              ) : "نفذت الكمية"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
