import { useState } from "react";
import { useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useGetPlantStats } from "@workspace/api-client-react";
import { LogOut, Leaf, FolderTree, Settings as SettingsIcon } from "lucide-react";

import PlantsTab from "@/components/admin/PlantsTab";
import CategoriesTab from "@/components/admin/CategoriesTab";
import SettingsTab from "@/components/admin/SettingsTab";

export default function Admin() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("plants");
  const { data: stats } = useGetPlantStats();

  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col" dir="rtl">
      <header className="sticky top-0 z-40 bg-card border-b border-border px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden border border-primary/20 bg-primary/10 flex items-center justify-center">
            <img src="/logo.png" alt="Logo" className="w-10 h-10 object-contain" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-primary">لوحة الإدارة</h1>
            <p className="text-xs text-muted-foreground">
              {stats?.total || 0} نبتة &bull; {stats?.inStock || 0} متوفر
            </p>
          </div>
        </div>

        <Button variant="ghost" size="icon" onClick={() => setLocation("/")} className="text-muted-foreground hover:text-destructive">
          <LogOut className="w-5 h-5" />
        </Button>
      </header>

      <main className="flex-1 p-4 md:p-6 max-w-5xl mx-auto w-full">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-card h-12 rounded-xl border border-border">
            <TabsTrigger value="plants" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Leaf className="w-4 h-4 ml-2" />
              النباتات
            </TabsTrigger>
            <TabsTrigger value="categories" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <FolderTree className="w-4 h-4 ml-2" />
              الفئات
            </TabsTrigger>
            <TabsTrigger value="settings" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <SettingsIcon className="w-4 h-4 ml-2" />
              الإعدادات
            </TabsTrigger>
          </TabsList>

          <TabsContent value="plants" className="m-0 border-0 p-0 focus-visible:ring-0">
            <PlantsTab />
          </TabsContent>
          <TabsContent value="categories" className="m-0 border-0 p-0 focus-visible:ring-0">
            <CategoriesTab />
          </TabsContent>
          <TabsContent value="settings" className="m-0 border-0 p-0 focus-visible:ring-0">
            <SettingsTab />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
