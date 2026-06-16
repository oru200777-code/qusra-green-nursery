import { useState } from "react";
import { useLocation } from "wouter";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useVerifyAdmin } from "@workspace/api-client-react";
import { Lock, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminLoginModal({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const [password, setPassword] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const verifyAdmin = useVerifyAdmin();

  const handleLogin = () => {
    verifyAdmin.mutate(
      { data: { password } },
      {
        onSuccess: (res) => {
          if (res.success) {
            onOpenChange(false);
            setLocation("/admin");
            setPassword("");
          } else {
            toast({
              title: "خطأ",
              description: "كلمة المرور غير صحيحة",
              variant: "destructive"
            });
          }
        },
        onError: () => {
          toast({
            title: "خطأ",
            description: "حدث خطأ أثناء تسجيل الدخول",
            variant: "destructive"
          });
        }
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm glass-card border-primary/20" dir="rtl">
        <DialogHeader>
          <div className="mx-auto w-16 h-16 bg-background rounded-full flex items-center justify-center border-2 border-primary mb-4 overflow-hidden">
             <img src="/logo.png" alt="Logo" className="w-12 h-12 object-contain" />
          </div>
          <DialogTitle className="text-center text-xl font-bold text-primary">لوحة الإدارة</DialogTitle>
          <DialogDescription className="sr-only">أدخل كلمة المرور للدخول إلى لوحة الإدارة</DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">كلمة المرور</label>
            <div className="relative">
              <Lock className="absolute right-3 top-2.5 h-5 w-5 text-muted-foreground" />
              <Input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-3 pr-10 h-12 bg-background/50 border-primary/20 focus-visible:ring-primary/50 text-left"
                dir="ltr"
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              />
            </div>
          </div>
          
          <Button 
            className="w-full h-12 text-lg font-bold" 
            onClick={handleLogin}
            disabled={verifyAdmin.isPending}
          >
            {verifyAdmin.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "دخول"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
