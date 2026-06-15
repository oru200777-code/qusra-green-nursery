import { Home, Grid, Phone } from "lucide-react";
import type { Settings } from "@workspace/api-client-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { MapPin, Mail, Instagram, Facebook } from "lucide-react";

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  settings?: Settings;
}

export default function BottomNav({ activeTab, setActiveTab, settings }: BottomNavProps) {
  return (
    <>
      <div className="fixed bottom-0 inset-x-0 z-50 glass-card border-t border-primary/20 pb-safe pt-2 px-6 rounded-t-3xl shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.5)]">
        <div className="flex justify-between items-center max-w-md mx-auto relative pb-2">
          <button 
            className={`flex flex-col items-center justify-center w-16 h-12 relative transition-colors ${activeTab === 'home' ? 'text-primary' : 'text-muted-foreground'}`}
            onClick={() => setActiveTab('home')}
          >
            <Home className={`w-6 h-6 mb-1 ${activeTab === 'home' ? 'fill-primary/20' : ''}`} />
            <span className="text-[10px] font-bold">الرئيسية</span>
            {activeTab === 'home' && (
              <span className="absolute -bottom-2 w-8 h-1 bg-primary rounded-t-full" />
            )}
          </button>

          <button 
            className={`flex flex-col items-center justify-center w-16 h-12 relative transition-colors ${activeTab === 'categories' ? 'text-primary' : 'text-muted-foreground'}`}
            onClick={() => setActiveTab('categories')}
          >
            <Grid className={`w-6 h-6 mb-1 ${activeTab === 'categories' ? 'fill-primary/20' : ''}`} />
            <span className="text-[10px] font-bold">التصنيفات</span>
            {activeTab === 'categories' && (
              <span className="absolute -bottom-2 w-8 h-1 bg-primary rounded-t-full" />
            )}
          </button>

          <button 
            className={`flex flex-col items-center justify-center w-16 h-12 relative transition-colors ${activeTab === 'contact' ? 'text-primary' : 'text-muted-foreground'}`}
            onClick={() => setActiveTab('contact')}
          >
            <Phone className={`w-6 h-6 mb-1 ${activeTab === 'contact' ? 'fill-primary/20' : ''}`} />
            <span className="text-[10px] font-bold">تواصل معنا</span>
            {activeTab === 'contact' && (
              <span className="absolute -bottom-2 w-8 h-1 bg-primary rounded-t-full" />
            )}
          </button>
        </div>
      </div>

      <Sheet open={activeTab === 'contact'} onOpenChange={(open) => !open && setActiveTab('home')}>
        <SheetContent side="bottom" className="h-[80vh] rounded-t-[2rem] glass-card border-t border-primary/30 p-6 pt-10" dir="rtl">
          <SheetHeader className="text-center mb-8">
            <SheetTitle className="text-2xl font-bold text-primary">تواصل معنا</SheetTitle>
          </SheetHeader>
          
          {settings && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <a 
                  href={`tel:${settings.phone}`}
                  className="flex flex-col items-center gap-3 p-4 bg-background/50 rounded-2xl border border-primary/20 hover:bg-primary/10 transition-colors"
                >
                  <div className="w-12 h-12 rounded-full bg-primary/20 text-primary flex items-center justify-center">
                    <Phone className="w-6 h-6" />
                  </div>
                  <span className="font-bold text-sm">اتصال</span>
                  <span className="text-xs text-muted-foreground" dir="ltr">{settings.phone}</span>
                </a>
                
                <a 
                  href={`https://wa.me/${settings.whatsapp.replace(/[^\d+]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-3 p-4 bg-background/50 rounded-2xl border border-green-500/20 hover:bg-green-500/10 transition-colors"
                >
                  <div className="w-12 h-12 rounded-full bg-green-500/20 text-green-500 flex items-center justify-center">
                    <Phone className="w-6 h-6" />
                  </div>
                  <span className="font-bold text-sm text-green-500">واتساب</span>
                  <span className="text-xs text-muted-foreground" dir="ltr">{settings.whatsapp}</span>
                </a>
              </div>

              <div className="space-y-4">
                {settings.address && (
                  <div className="flex items-start gap-4 p-4 bg-background/50 rounded-2xl border border-primary/10">
                    <MapPin className="w-6 h-6 text-primary shrink-0" />
                    <div>
                      <h4 className="font-bold text-sm mb-1">العنوان</h4>
                      <p className="text-sm text-muted-foreground">{settings.address}</p>
                      {settings.googleMapsUrl && (
                        <a href={settings.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="text-primary text-xs font-bold mt-2 inline-block hover:underline">
                          عرض على الخريطة
                        </a>
                      )}
                    </div>
                  </div>
                )}
                
                {settings.email && (
                  <div className="flex items-center gap-4 p-4 bg-background/50 rounded-2xl border border-primary/10">
                    <Mail className="w-6 h-6 text-primary shrink-0" />
                    <div>
                      <h4 className="font-bold text-sm mb-1">البريد الإلكتروني</h4>
                      <p className="text-sm text-muted-foreground">{settings.email}</p>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex justify-center gap-6 pt-4">
                {settings.instagram && (
                  <a href={settings.instagram} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-background border border-primary/20 flex items-center justify-center text-foreground hover:text-primary transition-colors shadow-lg">
                    <Instagram className="w-5 h-5" />
                  </a>
                )}
                {settings.facebook && (
                  <a href={settings.facebook} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-background border border-primary/20 flex items-center justify-center text-foreground hover:text-blue-500 transition-colors shadow-lg">
                    <Facebook className="w-5 h-5" />
                  </a>
                )}
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
