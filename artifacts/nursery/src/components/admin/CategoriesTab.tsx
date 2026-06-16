import { useState } from "react";
import { useListCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from "@workspace/api-client-react";
import { getListCategoriesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Plus, Edit, Trash2, Loader2, FolderTree } from "lucide-react";
import type { Category, CategoryInput } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export default function CategoriesTab() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: categories, isLoading } = useListCategories();
  
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formValues, setFormValues] = useState<CategoryInput>({ nameAr: "", slug: "", order: 0 });

  const openEdit = (category: Category) => {
    setEditingCategory(category);
    setFormValues({ nameAr: category.nameAr, slug: category.slug, order: category.order || 0 });
  };

  const openCreate = () => {
    setIsCreating(true);
    setFormValues({ nameAr: "", slug: "", order: 0 });
  };

  const handleSave = () => {
    if (!formValues.nameAr || !formValues.slug) {
      toast({ title: "خطأ", description: "يرجى تعبئة الحقول المطلوبة", variant: "destructive" });
      return;
    }

    if (editingCategory) {
      updateCategory.mutate(
        { id: editingCategory.id, data: formValues },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListCategoriesQueryKey() });
            setEditingCategory(null);
            toast({ title: "نجاح", description: "تم تحديث التصنيف بنجاح" });
          }
        }
      );
    } else {
      createCategory.mutate(
        { data: formValues },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListCategoriesQueryKey() });
            setIsCreating(false);
            toast({ title: "نجاح", description: "تمت إضافة التصنيف بنجاح" });
          }
        }
      );
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("هل أنت متأكد من حذف هذا التصنيف؟")) {
      deleteCategory.mutate(
        { id },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListCategoriesQueryKey() });
            toast({ title: "نجاح", description: "تم حذف التصنيف" });
          }
        }
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-primary">إدارة التصنيفات</h2>
        <Button onClick={openCreate} className="bg-primary text-primary-foreground">
          <Plus className="w-5 h-5 ml-2" /> إضافة تصنيف
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories?.map(category => (
            <div key={category.id} className="glass-card rounded-2xl p-4 flex items-center justify-between border border-border">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/20 text-primary flex items-center justify-center">
                  <FolderTree className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold">{category.nameAr}</h3>
                  <p className="text-sm text-muted-foreground">{category.plantCount} نبتة</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="icon" onClick={() => openEdit(category)} className="h-8 w-8 text-blue-500 border-blue-500/20 hover:bg-blue-500/10">
                  <Edit className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={() => handleDelete(category.id)} className="h-8 w-8 text-destructive border-destructive/20 hover:bg-destructive/10" disabled={category.plantCount > 0}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!editingCategory || isCreating} onOpenChange={(open) => !open && (setEditingCategory(null), setIsCreating(false))}>
        <DialogContent className="sm:max-w-md glass-card border-primary/20" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-primary text-center">
              {editingCategory ? "تعديل تصنيف" : "تصنيف جديد"}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {editingCategory ? "تعديل بيانات التصنيف" : "إضافة تصنيف جديد"}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-bold">اسم التصنيف (عربي) *</label>
              <Input value={formValues.nameAr} onChange={e => setFormValues({...formValues, nameAr: e.target.value})} className="bg-background/50 border-primary/20" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold">الاسم البرمجي (slug) *</label>
              <Input value={formValues.slug} onChange={e => setFormValues({...formValues, slug: e.target.value})} className="bg-background/50 border-primary/20 text-left" dir="ltr" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold">الترتيب</label>
              <Input type="number" value={formValues.order} onChange={e => setFormValues({...formValues, order: parseInt(e.target.value)})} className="bg-background/50 border-primary/20" />
            </div>

            <Button 
              className="w-full h-12 text-lg mt-6 bg-primary" 
              onClick={handleSave}
              disabled={createCategory.isPending || updateCategory.isPending}
            >
              {(createCategory.isPending || updateCategory.isPending) ? <Loader2 className="w-5 h-5 animate-spin" /> : "حفظ التغييرات"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
