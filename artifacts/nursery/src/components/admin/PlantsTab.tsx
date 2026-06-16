import { useState } from "react";
import { useListPlants, useCreatePlant, useUpdatePlant, useDeletePlant, useListCategories } from "@workspace/api-client-react";
import { getListPlantsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Plus, Edit, Trash2, Upload, Loader2, Image as ImageIcon } from "lucide-react";
import type { Plant, PlantInput } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

const CATEGORY_EMOJI: Record<string, string> = {
  roses: "🌹", trees: "🌳", indoor: "🪴", outdoor: "🌿", seeds: "🌱", offers: "🏷️",
};

export default function PlantsTab() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: plants, isLoading } = useListPlants();
  const { data: categories } = useListCategories();

  const createPlant = useCreatePlant();
  const updatePlant = useUpdatePlant();
  const deletePlant = useDeletePlant();

  const [editingPlant, setEditingPlant] = useState<Plant | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formValues, setFormValues] = useState<Partial<PlantInput>>({
    nameAr: "", nameEn: "", price: 0, sunLight: "", waterNeeds: "", size: "", notes: "",
    inStock: true, isFeatured: false, categoryIds: [],
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const openEdit = (plant: Plant) => {
    setEditingPlant(plant);
    setFormValues({
      nameAr: plant.nameAr,
      nameEn: plant.nameEn || "",
      price: plant.price,
      sunLight: plant.sunLight || "",
      waterNeeds: plant.waterNeeds || "",
      size: plant.size || "",
      notes: plant.notes || "",
      inStock: !!plant.inStock,
      isFeatured: !!plant.isFeatured,
      categoryIds: plant.categoryIds ?? [plant.categoryId],
    });
    setImageFile(null);
  };

  const openCreate = () => {
    setIsCreating(true);
    setFormValues({
      nameAr: "", nameEn: "", price: 0, sunLight: "", waterNeeds: "", size: "", notes: "",
      inStock: true, isFeatured: false, categoryIds: [],
    });
    setImageFile(null);
  };

  const toggleCategory = (catId: number) => {
    const ids = formValues.categoryIds ?? [];
    setFormValues({
      ...formValues,
      categoryIds: ids.includes(catId) ? ids.filter((id) => id !== catId) : [...ids, catId],
    });
  };

  const handleUploadImage = async (plantId: number, file: File) => {
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch(`/api/plants/${plantId}/image`, { method: "POST", body: formData });
      if (!res.ok) throw new Error("Upload failed");
      queryClient.invalidateQueries({ queryKey: getListPlantsQueryKey() });
    } catch {
      toast({ title: "خطأ", description: "فشل رفع الصورة", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = () => {
    const ids = formValues.categoryIds ?? [];
    if (!formValues.nameAr || ids.length === 0) {
      toast({ title: "خطأ", description: "يرجى تعبئة الاسم واختيار تصنيف واحد على الأقل", variant: "destructive" });
      return;
    }

    if (editingPlant) {
      updatePlant.mutate(
        { id: editingPlant.id, data: formValues },
        {
          onSuccess: async (updatedPlant) => {
            if (imageFile) await handleUploadImage(updatedPlant.id, imageFile);
            queryClient.invalidateQueries({ queryKey: getListPlantsQueryKey() });
            setEditingPlant(null);
            toast({ title: "نجاح", description: "تم تحديث النبتة بنجاح" });
          },
        }
      );
    } else {
      createPlant.mutate(
        { data: formValues as PlantInput },
        {
          onSuccess: async (newPlant) => {
            if (imageFile) await handleUploadImage(newPlant.id, imageFile);
            queryClient.invalidateQueries({ queryKey: getListPlantsQueryKey() });
            setIsCreating(false);
            toast({ title: "نجاح", description: "تمت إضافة النبتة بنجاح" });
          },
        }
      );
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("هل أنت متأكد من حذف هذه النبتة؟")) {
      deletePlant.mutate(
        { id },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListPlantsQueryKey() });
            toast({ title: "نجاح", description: "تم حذف النبتة" });
          },
        }
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-primary">إدارة النباتات</h2>
        <Button onClick={openCreate} className="bg-primary text-primary-foreground">
          <Plus className="w-5 h-5 ml-2" /> إضافة نبتة
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {plants?.map((plant) => (
            <div key={plant.id} className="glass-card rounded-2xl p-4 flex gap-4 border border-border items-center">
              <div className="w-20 h-20 rounded-xl bg-background overflow-hidden shrink-0 border border-primary/20">
                {plant.imageUrl ? (
                  <img src={plant.imageUrl} alt={plant.nameAr} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground"><ImageIcon className="w-8 h-8" /></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold truncate">{plant.nameAr}</h3>
                <p className="text-xs text-muted-foreground truncate">{plant.categoryNameAr}</p>
                {plant.categoryIds && plant.categoryIds.length > 1 && (
                  <p className="text-xs text-primary/70 mt-0.5">{plant.categoryIds.length} تصنيفات</p>
                )}
                <div className="font-bold text-primary mt-1">₪ {plant.price}</div>
              </div>
              <div className="flex flex-col gap-2 shrink-0">
                <Button variant="outline" size="icon" onClick={() => openEdit(plant)} className="h-8 w-8 text-blue-500 border-blue-500/20 hover:bg-blue-500/10">
                  <Edit className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={() => handleDelete(plant.id)} className="h-8 w-8 text-destructive border-destructive/20 hover:bg-destructive/10">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!editingPlant || isCreating} onOpenChange={(open) => !open && (setEditingPlant(null), setIsCreating(false))}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto glass-card border-primary/20" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-primary text-center">
              {editingPlant ? "تعديل نبتة" : "نبتة جديدة"}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {editingPlant ? "تعديل بيانات النبتة" : "إضافة نبتة جديدة إلى الكتالوج"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold">الاسم (عربي) *</label>
                <Input value={formValues.nameAr} onChange={(e) => setFormValues({ ...formValues, nameAr: e.target.value })} className="bg-background/50 border-primary/20" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold">الاسم (انجليزي)</label>
                <Input value={formValues.nameEn} onChange={(e) => setFormValues({ ...formValues, nameEn: e.target.value })} className="bg-background/50 border-primary/20" dir="ltr" />
              </div>
            </div>

            {/* Multi-category checkboxes */}
            <div className="space-y-2">
              <label className="text-sm font-bold">
                التصنيفات * <span className="text-muted-foreground font-normal text-xs">(يمكن اختيار أكثر من تصنيف — الأول هو الرئيسي)</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 bg-background/30 rounded-xl border border-primary/10">
                {categories?.map((cat) => {
                  const selected = (formValues.categoryIds ?? []).includes(cat.id);
                  const isPrimary = (formValues.categoryIds ?? [])[0] === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCategory(cat.id)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all border ${
                        selected
                          ? "bg-primary/20 border-primary/50 text-primary"
                          : "bg-background/30 border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
                      }`}
                    >
                      <span>{CATEGORY_EMOJI[cat.slug] ?? "🌿"}</span>
                      <span className="truncate">{cat.nameAr}</span>
                      {isPrimary && selected && (
                        <span className="text-[9px] bg-primary text-primary-foreground rounded px-1 shrink-0">رئيسي</span>
                      )}
                    </button>
                  );
                })}
              </div>
              {(formValues.categoryIds ?? []).length === 0 && (
                <p className="text-xs text-destructive">اختر تصنيفاً واحداً على الأقل</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold">السعر (₪ شيكل) *</label>
                <Input type="number" value={formValues.price} onChange={(e) => setFormValues({ ...formValues, price: parseFloat(e.target.value) })} className="bg-background/50 border-primary/20" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold">الإضاءة</label>
                <Input value={formValues.sunLight} onChange={(e) => setFormValues({ ...formValues, sunLight: e.target.value })} className="bg-background/50 border-primary/20" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold">الري</label>
                <Input value={formValues.waterNeeds} onChange={(e) => setFormValues({ ...formValues, waterNeeds: e.target.value })} className="bg-background/50 border-primary/20" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold">الحجم</label>
                <Input value={formValues.size} onChange={(e) => setFormValues({ ...formValues, size: e.target.value })} className="bg-background/50 border-primary/20" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold">ملاحظات</label>
              <Textarea value={formValues.notes} onChange={(e) => setFormValues({ ...formValues, notes: e.target.value })} className="bg-background/50 border-primary/20" rows={3} />
            </div>

            <div className="flex gap-6 items-center p-4 bg-background/30 rounded-xl border border-primary/10">
              <div className="flex items-center gap-2">
                <Checkbox id="inStock" checked={formValues.inStock} onCheckedChange={(c) => setFormValues({ ...formValues, inStock: !!c })} />
                <label htmlFor="inStock" className="text-sm font-bold cursor-pointer">متوفر بالمخزون</label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="isFeatured" checked={formValues.isFeatured} onCheckedChange={(c) => setFormValues({ ...formValues, isFeatured: !!c })} />
                <label htmlFor="isFeatured" className="text-sm font-bold cursor-pointer">منتج مميز</label>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold flex items-center gap-2">
                <Upload className="w-4 h-4" /> صورة النبتة (حتى 50 ميجا)
              </label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="bg-background/50 border-primary/20 text-muted-foreground file:text-primary file:bg-primary/10 file:border-0 file:rounded-md file:px-4 file:py-1 cursor-pointer"
              />
            </div>

            <Button
              className="w-full h-12 text-lg mt-6 bg-primary"
              onClick={handleSave}
              disabled={createPlant.isPending || updatePlant.isPending || isUploading}
            >
              {createPlant.isPending || updatePlant.isPending || isUploading
                ? <Loader2 className="w-5 h-5 animate-spin" />
                : "حفظ التغييرات"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
