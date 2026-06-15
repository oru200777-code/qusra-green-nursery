import { Home, Grid, Phone, Instagram, Facebook, MapPin, Mail, Clock, ExternalLink } from "lucide-react";
import type { Settings } from "@workspace/api-client-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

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
          <NavBtn label="الرئيسية" icon={<Home className="w-6 h-6 mb-1" />} active={activeTab === 'home'} onClick={() => setActiveTab('home')} />
          <NavBtn label="التصنيفات" icon={<Grid className="w-6 h-6 mb-1" />} active={activeTab === 'categories'} onClick={() => setActiveTab('categories')} />
          <NavBtn label="تواصل معنا" icon={<Phone className="w-6 h-6 mb-1" />} active={activeTab === 'contact'} onClick={() => setActiveTab('contact')} />
        </div>
      </div>

      {/* Contact Sheet */}
      <Sheet open={activeTab === 'contact'} onOpenChange={(open) => !open && setActiveTab('home')}>
        <SheetContent side="bottom" className="h-[85vh] rounded-t-[2rem] glass-card border-t border-primary/30 overflow-y-auto" dir="rtl">
          <SheetHeader className="text-center pt-6 pb-4">
            <SheetTitle className="text-2xl font-bold text-primary">تواصل معنا</SheetTitle>
          </SheetHeader>

          {settings && (
            <div className="space-y-5 px-2 pb-8">

              {/* Call & WhatsApp */}
              <div className="grid grid-cols-2 gap-3">
                <a
                  href={`tel:${settings.phone}`}
                  className="flex flex-col items-center gap-2 p-4 bg-background/50 rounded-2xl border border-primary/20 hover:bg-primary/10 transition-colors"
                >
                  <div className="w-12 h-12 rounded-full bg-primary/20 text-primary flex items-center justify-center">
                    <Phone className="w-6 h-6" />
                  </div>
                  <span className="font-bold text-sm">اتصال</span>
                  <span className="text-xs text-muted-foreground" dir="ltr">{settings.phone}</span>
                </a>

                <a
                  href={`https://wa.me/${settings.whatsapp.replace(/[^\d]/g, '')}?text=${encodeURIComponent('مرحباً، أود الاستفسار عن نباتاتكم')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-2 p-4 bg-background/50 rounded-2xl border border-green-500/30 hover:bg-green-500/10 transition-colors"
                >
                  <div className="w-12 h-12 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center">
                    <Phone className="w-6 h-6" />
                  </div>
                  <span className="font-bold text-sm text-green-400">واتساب</span>
                  <span className="text-xs text-muted-foreground" dir="ltr">{settings.whatsapp}</span>
                </a>
              </div>

              {/* Social Media */}
              {(settings.instagram || settings.facebook) && (
                <div className="space-y-2">
                  <h3 className="font-bold text-primary text-sm px-1">صفحاتنا على السوشيال ميديا</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {settings.instagram && (
                      <a
                        href={settings.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex flex-col items-center gap-2 p-4 bg-background/50 rounded-2xl border border-pink-500/30 hover:bg-pink-500/10 transition-colors"
                      >
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                          <Instagram className="w-6 h-6 text-pink-400" />
                        </div>
                        <span className="font-bold text-sm text-pink-400">انستغرام</span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          زيارة الصفحة <ExternalLink className="w-3 h-3" />
                        </span>
                      </a>
                    )}
                    {settings.facebook && (
                      <a
                        href={settings.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex flex-col items-center gap-2 p-4 bg-background/50 rounded-2xl border border-blue-500/30 hover:bg-blue-500/10 transition-colors"
                      >
                        <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                          <Facebook className="w-6 h-6 text-blue-400" />
                        </div>
                        <span className="font-bold text-sm text-blue-400">فيسبوك</span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          زيارة الصفحة <ExternalLink className="w-3 h-3" />
                        </span>
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Address */}
              {settings.address && (
                <div className="flex items-start gap-4 p-4 bg-background/50 rounded-2xl border border-primary/10">
                  <MapPin className="w-6 h-6 text-primary shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-bold text-sm mb-1">العنوان</h4>
                    <p className="text-sm text-muted-foreground">{settings.address}</p>
                    {settings.googleMapsUrl && (
                      <a
                        href={settings.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary text-xs font-bold mt-2 inline-flex items-center gap-1 hover:underline"
                      >
                        <MapPin className="w-3 h-3" /> عرض على خرائط جوجل
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Working Hours */}
              {settings.workingHours && (
                <div className="flex items-center gap-4 p-4 bg-background/50 rounded-2xl border border-primary/10">
                  <Clock className="w-6 h-6 text-primary shrink-0" />
                  <div>
                    <h4 className="font-bold text-sm mb-1">ساعات العمل</h4>
                    <p className="text-sm text-muted-foreground">{settings.workingHours}</p>
                  </div>
                </div>
              )}

              {/* Email */}
              {settings.email && (
                <div className="flex items-center gap-4 p-4 bg-background/50 rounded-2xl border border-primary/10">
                  <Mail className="w-6 h-6 text-primary shrink-0" />
                  <div>
                    <h4 className="font-bold text-sm mb-1">البريد الإلكتروني</h4>
                    <a href={`mailto:${settings.email}`} className="text-sm text-primary hover:underline" dir="ltr">{settings.email}</a>
                  </div>
                </div>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}

function NavBtn({ label, icon, active, onClick }: { label: string; icon: React.ReactNode; active: boolean; onClick: () => void }) {
  return (
    <button
      className={`flex flex-col items-center justify-center w-16 h-12 relative transition-colors ${active ? 'text-primary' : 'text-muted-foreground'}`}
      onClick={onClick}
    >
      {icon}
      <span className="text-[10px] font-bold">{label}</span>
      {active && <span className="absolute -bottom-2 w-8 h-1 bg-primary rounded-t-full" />}
    </button>
  );
}
