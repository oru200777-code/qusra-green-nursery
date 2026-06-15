import { useState } from "react";
import { useListPlants, useListCategories, useGetSettings, useGetFeaturedPlants } from "@workspace/api-client-react";
import PlantCard from "@/components/PlantCard";
import PlantDetailModal from "@/components/PlantDetailModal";
import OrderModal from "@/components/OrderModal";
import PromotionBanner from "@/components/PromotionBanner";
import BottomNav from "@/components/BottomNav";
import { Input } from "@/components/ui/input";
import { Search, Key } from "lucide-react";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import AdminLoginModal from "@/components/admin/AdminLoginModal";
import type { Plant } from "@workspace/api-client-react";

export default function Home() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedPlant, setSelectedPlant] = useState<Plant | null>(null);
  const [orderPlant, setOrderPlant] = useState<Plant | null>(null);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("home"); // home, categories, contact

  const { data: settings, isLoading: isSettingsLoading } = useGetSettings();
  const { data: categories, isLoading: isCategoriesLoading } = useListCategories();
  const { data: featuredPlants, isLoading: isFeaturedLoading } = useGetFeaturedPlants();
  
  const { data: plants, isLoading: isPlantsLoading } = useListPlants(
    { 
      search: search || undefined, 
      category: selectedCategory || undefined 
    },
    { query: { enabled: true } }
  );

  return (
    <div className="min-h-[100dvh] pb-20 bg-background text-foreground flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 glass-card border-b-0 px-4 py-4 rounded-b-3xl shadow-lg mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-primary/30 bg-primary/10 flex items-center justify-center shadow-lg">
              <img src="/logo.png" alt="Logo" className="w-14 h-14 object-contain" />
            </div>
            <h1 className="text-xl font-bold text-primary tracking-wide leading-tight">
              {isSettingsLoading ? <Skeleton className="h-8 w-32" /> : settings?.nurseryName || "مشتل قصرة الخضراء"}
            </h1>
          </div>
        </div>
        
        <div className="relative">
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-muted-foreground" />
          </div>
          <Input
            type="search"
            placeholder="ابحث عن نباتاتك..."
            className="pl-4 pr-10 bg-background/50 border-primary/20 text-foreground placeholder:text-muted-foreground rounded-2xl h-12 text-lg focus-visible:ring-primary/50"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </header>

      <main className="flex-1 px-4 space-y-8">
        {/* Promotion Banner */}
        {!search && !selectedCategory && featuredPlants && featuredPlants.length > 0 && (
          <section>
            <PromotionBanner plants={featuredPlants} onPlantClick={setSelectedPlant} />
          </section>
        )}

        {/* Categories */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-primary">التصنيفات</h2>
          </div>
          <ScrollArea className="w-full whitespace-nowrap pb-4" dir="rtl">
            <div className="flex w-max space-x-3 space-x-reverse">
              <button
                onClick={() => setSelectedCategory("")}
                className={`px-5 py-2.5 rounded-xl font-semibold transition-all duration-300 ${
                  selectedCategory === "" 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-105" 
                    : "glass-card text-foreground hover:bg-primary/10"
                }`}
              >
                الكل
              </button>
              {isCategoriesLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-11 w-24 rounded-xl" />
                ))
              ) : (
                categories?.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.slug)}
                    className={`px-5 py-2.5 rounded-xl font-semibold transition-all duration-300 ${
                      selectedCategory === category.slug 
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-105" 
                        : "glass-card text-foreground hover:bg-primary/10"
                    }`}
                  >
                    {category.nameAr}
                  </button>
                ))
              )}
            </div>
            <ScrollBar orientation="horizontal" className="hidden" />
          </ScrollArea>
        </section>

        {/* Plant Grid */}
        <section>
          <h2 className="text-xl font-bold text-primary mb-4">
            {search ? "نتائج البحث" : (selectedCategory ? categories?.find(c => c.slug === selectedCategory)?.nameAr : "المتوفر لدينا")}
          </h2>
          
          {isPlantsLoading ? (
            <div className="grid grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-64 rounded-2xl" />
              ))}
            </div>
          ) : plants && plants.length > 0 ? (
            <div className="grid grid-cols-2 gap-4">
              {plants.map((plant) => (
                <PlantCard 
                  key={plant.id} 
                  plant={plant} 
                  showPrices={settings?.showPrices ?? false}
                  onClick={() => setSelectedPlant(plant)}
                  onOrder={() => setOrderPlant(plant)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 glass-card rounded-2xl">
              <p className="text-muted-foreground text-lg">لم يتم العثور على نباتات</p>
            </div>
          )}
        </section>
      </main>

      {/* Footer Secret Admin Login */}
      <footer className="mt-12 mb-8 text-center opacity-20 hover:opacity-100 transition-opacity">
        <button onClick={() => setAdminModalOpen(true)} className="p-2">
          <Key className="w-4 h-4 text-foreground" />
        </button>
      </footer>

      <BottomNav 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        settings={settings}
      />

      {selectedPlant && (
        <PlantDetailModal 
          plant={selectedPlant} 
          open={!!selectedPlant} 
          onOpenChange={(open) => !open && setSelectedPlant(null)}
          onOrder={() => {
            setOrderPlant(selectedPlant);
          }}
          showPrices={settings?.showPrices ?? false}
        />
      )}

      {orderPlant && settings && (
        <OrderModal 
          plant={orderPlant} 
          settings={settings}
          open={!!orderPlant} 
          onOpenChange={(open) => !open && setOrderPlant(null)}
        />
      )}

      <AdminLoginModal 
        open={adminModalOpen} 
        onOpenChange={setAdminModalOpen} 
      />
    </div>
  );
}
