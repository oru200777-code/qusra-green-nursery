import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Phone } from "lucide-react";
import type { Plant, Settings } from "@workspace/api-client-react";

interface OrderModalProps {
  plant: Plant;
  settings: Settings;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function OrderModal({ plant, settings, open, onOpenChange }: OrderModalProps) {
  const handleWhatsAppOrder = () => {
    // Format the number to ensure it works with wa.me
    const number = settings.whatsapp.replace(/[^\d+]/g, '');
    const message = encodeURIComponent(`مرحباً، أود الاستفسار عن النبتة: ${plant.nameAr}`);
    window.open(`https://wa.me/${number}?text=${message}`, '_blank');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md glass-card border-primary/20">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-center">تأكيد الطلب</DialogTitle>
          <DialogDescription className="text-center text-lg mt-2">
            {plant.nameAr}
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-6 flex flex-col items-center gap-4">
          <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-primary/20 mb-2">
            {plant.imageUrl ? (
              <img src={plant.imageUrl} alt={plant.nameAr} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-black/20 flex items-center justify-center text-2xl">🪴</div>
            )}
          </div>
          
          <p className="text-center text-muted-foreground">
            تتم طلباتنا عبر الواتساب لتأكيد التوافر وتفاصيل التوصيل.
          </p>

          <Button 
            className="w-full h-14 text-lg font-bold bg-[#25D366] hover:bg-[#128C7E] text-white rounded-xl shadow-lg mt-4"
            onClick={handleWhatsAppOrder}
          >
            <Phone className="w-5 h-5 ml-2" />
            اطلب عبر واتساب
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
