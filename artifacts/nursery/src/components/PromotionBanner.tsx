import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { Badge } from "@/components/ui/badge";
import type { Plant } from "@workspace/api-client-react";

interface PromotionBannerProps {
  plants: Plant[];
  onPlantClick: (plant: Plant) => void;
}

export default function PromotionBanner({ plants, onPlantClick }: PromotionBannerProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, direction: "rtl" });
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;
    
    emblaApi.on("select", () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
    });
    
    // Auto scroll
    const interval = setInterval(() => {
      emblaApi.scrollNext();
    }, 4000);
    
    return () => clearInterval(interval);
  }, [emblaApi]);

  if (!plants || plants.length === 0) return null;

  return (
    <div className="relative rounded-3xl overflow-hidden glass-card border-primary/30 shadow-xl mb-8">
      <div className="absolute top-0 inset-x-0 bg-primary/90 text-primary-foreground text-center py-1 font-bold text-sm z-10">
        العروض والترويج
      </div>
      
      <div className="overflow-hidden pt-6" ref={emblaRef} dir="rtl">
        <div className="flex">
          {plants.map((plant) => (
            <div 
              key={plant.id} 
              className="flex-[0_0_100%] min-w-0 cursor-pointer"
              onClick={() => onPlantClick(plant)}
            >
              <div className="relative h-48 sm:h-64 w-full">
                {plant.imageUrl ? (
                  <img 
                    src={plant.imageUrl} 
                    alt={plant.nameAr} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-black/20 flex items-center justify-center text-4xl">🪴</div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-4 pb-6">
                  <Badge className="mb-2 bg-primary text-primary-foreground">مميز</Badge>
                  <h3 className="text-xl font-bold text-white drop-shadow-md">{plant.nameAr}</h3>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <div className="absolute bottom-3 inset-x-0 flex justify-center gap-2 z-10">
        {plants.map((_, index) => (
          <button
            key={index}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              index === selectedIndex ? "w-6 bg-primary" : "bg-white/50"
            }`}
            onClick={() => emblaApi?.scrollTo(index)}
          />
        ))}
      </div>
    </div>
  );
}
