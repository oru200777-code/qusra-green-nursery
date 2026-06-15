import { useState, useEffect } from "react";
import { useGetSettings, useUpdateSettings } from "@workspace/api-client-react";
import { getGetSettingsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Download, Upload, Save, Loader2, Server } from "lucide-react";
import type { SettingsUpdate } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export default function SettingsTab() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: settings, isLoading } = useGetSettings();
  const updateSettings = useUpdateSettings();
  const [isDownloadingDeploy, setIsDownloadingDeploy] = useState(false);
  
  const [formValues, setFormValues] = useState<SettingsUpdate>({});

  useEffect(() => {
    if (settings) {
      setFormValues({
        nurseryName: settings.nurseryName,
        showPrices: settings.showPrices,
        phone: settings.phone,
        whatsapp: settings.whatsapp,
        email: settings.email,
        workingHours: settings.workingHours,
        address: settings.address,
        googleMapsUrl: settings.googleMapsUrl || "",
        instagram: settings.instagram || "",
        facebook: settings.facebook || "",
        adminPassword: "",
      });
    }
  }, [settings]);

  const handleSave = () => {
    const payload = { ...formValues };
    if (!payload.adminPassword) delete payload.adminPassword;

    updateSettings.mutate(
      { data: payload },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
          toast({ title: "نجاح", description: "تم حفظ الإعدادات بنجاح" });
        }
      }
    );
  };

  const handleExportCatalog = async () => {
    try {
      const res = await fetch("/api/catalog/export");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nursery-catalog-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      toast({ title: "خطأ", description: "فشل تصدير الكتالوج", variant: "destructive" });
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const res = await fetch("/api/catalog/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error();
      toast({ title: "نجاح", description: "تم استيراد الكتالوج بنجاح" });
      setTimeout(() => window.location.reload(), 1000);
    } catch {
      toast({ title: "خطأ", description: "تأكد من صحة ملف الكتالوج", variant: "destructive" });
    }
  };

  const handleDownloadDeployPackage = async () => {
    setIsDownloadingDeploy(true);
    try {
      const res = await fetch("/api/admin/deploy");
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nursery-deploy-${new Date().toISOString().slice(0, 10)}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast({ title: "✅ تم التحميل", description: "ملف النشر جاهز — افتح README.md للتعليمات" });
    } catch {
      toast({ title: "خطأ", description: "فشل تحميل ملف النشر", variant: "destructive" });
    } finally {
      setIsDownloadingDeploy(false);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="glass-card rounded-2xl p-6 border border-primary/20 space-y-6">
        <h2 className="text-xl font-bold text-primary border-b border-primary/10 pb-2">المعلومات الأساسية</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold">اسم المشتل</label>
            <Input value={formValues.nurseryName || ""} onChange={e => setFormValues({...formValues, nurseryName: e.target.value})} className="bg-background/50 border-primary/20" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold">رقم الهاتف</label>
            <Input value={formValues.phone || ""} onChange={e => setFormValues({...formValues, phone: e.target.value})} className="bg-background/50 border-primary/20" dir="ltr" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold">رقم الواتساب</label>
            <Input value={formValues.whatsapp || ""} onChange={e => setFormValues({...formValues, whatsapp: e.target.value})} className="bg-background/50 border-primary/20" dir="ltr" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold">البريد الإلكتروني</label>
            <Input value={formValues.email || ""} onChange={e => setFormValues({...formValues, email: e.target.value})} className="bg-background/50 border-primary/20" dir="ltr" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold">ساعات العمل</label>
            <Input value={formValues.workingHours || ""} onChange={e => setFormValues({...formValues, workingHours: e.target.value})} className="bg-background/50 border-primary/20" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold">العنوان</label>
            <Input value={formValues.address || ""} onChange={e => setFormValues({...formValues, address: e.target.value})} className="bg-background/50 border-primary/20" />
          </div>
          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-bold">رابط خرائط جوجل</label>
            <Input value={formValues.googleMapsUrl || ""} onChange={e => setFormValues({...formValues, googleMapsUrl: e.target.value})} className="bg-background/50 border-primary/20" dir="ltr" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold">📸 رابط انستغرام</label>
            <Input value={formValues.instagram || ""} onChange={e => setFormValues({...formValues, instagram: e.target.value})} className="bg-background/50 border-primary/20" dir="ltr" placeholder="https://instagram.com/yourpage" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold">👤 رابط فيسبوك</label>
            <Input value={formValues.facebook || ""} onChange={e => setFormValues({...formValues, facebook: e.target.value})} className="bg-background/50 border-primary/20" dir="ltr" placeholder="https://facebook.com/yourpage" />
          </div>
        </div>

        <div className="pt-4 border-t border-primary/10">
          <div className="flex items-center gap-3 p-4 bg-background/30 rounded-xl">
            <Checkbox id="showPrices" checked={formValues.showPrices} onCheckedChange={(c) => setFormValues({...formValues, showPrices: !!c})} />
            <label htmlFor="showPrices" className="font-bold cursor-pointer">إظهار الأسعار للعملاء</label>
          </div>
        </div>

        <div className="pt-4 border-t border-primary/10">
          <h3 className="text-lg font-bold text-destructive mb-4">الأمان</h3>
          <div className="space-y-2 max-w-md">
            <label className="text-sm font-bold">تغيير كلمة مرور الإدارة (اتركه فارغاً للإبقاء على الحالية)</label>
            <Input type="password" value={formValues.adminPassword || ""} onChange={e => setFormValues({...formValues, adminPassword: e.target.value})} className="bg-background/50 border-primary/20" dir="ltr" placeholder="••••••••" />
          </div>
        </div>

        <Button className="w-full h-12 text-lg mt-6 bg-primary" onClick={handleSave} disabled={updateSettings.isPending}>
          {updateSettings.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5 ml-2" /> حفظ الإعدادات</>}
        </Button>
      </div>

      {/* Catalog Backup */}
      <div className="glass-card rounded-2xl p-6 border border-primary/20 space-y-4">
        <h2 className="text-xl font-bold text-primary border-b border-primary/10 pb-2">النسخ الاحتياطي للكتالوج</h2>
        <div className="flex flex-col sm:flex-row gap-4">
          <Button onClick={handleExportCatalog} variant="outline" className="flex-1 h-12 border-primary/20 hover:bg-primary/10">
            <Download className="w-5 h-5 ml-2" /> تصدير الكتالوج (.json)
          </Button>
          <div className="flex-1 relative">
            <Button variant="outline" className="w-full h-12 border-primary/20 hover:bg-primary/10">
              <Upload className="w-5 h-5 ml-2" /> استيراد كتالوج
            </Button>
            <input type="file" accept=".json" onChange={handleImport} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
          </div>
        </div>
        <p className="text-xs text-muted-foreground text-center">الاستيراد سيؤدي إلى إضافة البيانات الجديدة، يرجى أخذ نسخة احتياطية أولاً</p>
      </div>

      {/* Deploy Package */}
      <div className="glass-card rounded-2xl p-6 border border-emerald-500/30 space-y-4">
        <h2 className="text-xl font-bold text-emerald-400 border-b border-emerald-500/10 pb-2 flex items-center gap-2">
          <Server className="w-6 h-6" /> نشر الموقع على سيرفر خاص
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          قم بتحميل ملف النشر، ثم ارفعه على سيرفرك وشغّل سكريبت الإعداد.
          يحتوي الملف على: <strong>docker-compose.yml</strong> و <strong>nginx.conf</strong> وسكريبت الإعداد وتعليمات بالعربي.
        </p>
        <Button
          onClick={handleDownloadDeployPackage}
          disabled={isDownloadingDeploy}
          className="w-full h-12 text-lg bg-emerald-600 hover:bg-emerald-700 text-white"
        >
          {isDownloadingDeploy
            ? <><Loader2 className="w-5 h-5 animate-spin ml-2" /> جاري التحضير...</>
            : <><Download className="w-5 h-5 ml-2" /> تحميل ملف النشر (.zip)</>
          }
        </Button>
        <p className="text-xs text-muted-foreground text-center">يتطلب Docker على السيرفر — يعمل على أي VPS (Ubuntu / Debian)</p>
      </div>
    </div>
  );
}
