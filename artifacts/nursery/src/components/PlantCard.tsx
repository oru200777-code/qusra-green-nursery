import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus } from "lucide-react";
import type { Plant } from "@workspace/api-client-react";

interface PlantCardProps {
  plant: Plant;
  showPrices: boolean;
  onClick: () => void;
  onOrder: () => void;
  index?: number;
}

export default function PlantCard({ plant, showPrices, onClick, onOrder, index = 0 }: PlantCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        type: "spring",
        stiffness: 340,
        damping: 28,
        delay: index * 0.07,
      }}
      whileTap={{ scale: 0.97 }}
    >
      <Card
        className="glass-card overflow-hidden rounded-2xl cursor-pointer group hover:border-primary/50 transition-all duration-300 h-full"
        onClick={onClick}
      >
        <div className="relative aspect-square overflow-hidden bg-black/20">
          {plant.imageUrl ? (
            <img
              src={plant.imageUrl}
              alt={plant.nameAr}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground/50">
              <span className="text-4xl">🪴</span>
            </div>
          )}

          {!plant.inStock && (
            <div className="absolute inset-0 bg-background/80 flex items-center justify-center backdrop-blur-sm">
              <Badge variant="destructive" className="text-sm font-bold px-3 py-1">نفذت الكمية</Badge>
            </div>
          )}

          {plant.isFeatured && plant.inStock && (
            <Badge className="absolute top-2 right-2 bg-primary text-primary-foreground shadow-lg">
              مميز
            </Badge>
          )}
        </div>

        <CardContent className="p-3">
          <div className="flex justify-between items-start gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-foreground truncate">{plant.nameAr}</h3>
              {plant.categoryNameAr && (
                <p className="text-xs text-muted-foreground truncate">{plant.categoryNameAr}</p>
              )}
              {showPrices && (
                <p className="font-bold text-primary mt-1">₪ {plant.price}</p>
              )}
            </div>

            <motion.button
              whileTap={{ scale: 0.85 }}
              whileHover={{ scale: 1.1 }}
              className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0 hover:bg-primary hover:text-primary-foreground transition-colors disabled:opacity-50"
              disabled={!plant.inStock}
              onClick={(e) => {
                e.stopPropagation();
                if (plant.inStock) onOrder();
              }}
            >
              <Plus className="w-5 h-5" />
            </motion.button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
