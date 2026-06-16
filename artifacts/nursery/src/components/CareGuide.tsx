import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

interface CareGuideProps {
  open: boolean;
  onClose: () => void;
}

const CARE_TIPS = [
  {
    emoji: "🌹",
    name: "الورود",
    color: "border-rose-500/30 bg-rose-500/5",
    headerColor: "text-rose-400",
    tips: [
      { icon: "💧", label: "الري", value: "مرتين أسبوعياً في الصيف، مرة في الشتاء" },
      { icon: "☀️", label: "الإضاءة", value: "ضوء شمس مباشر ٦ ساعات يومياً" },
      { icon: "✂️", label: "التقليم", value: "قلّم بعد انتهاء الإزهار مباشرة" },
      { icon: "🌡️", label: "الحرارة", value: "١٥°م - ٢٨°م مثالية" },
    ],
  },
  {
    emoji: "🌳",
    name: "الأشجار",
    color: "border-emerald-500/30 bg-emerald-500/5",
    headerColor: "text-emerald-400",
    tips: [
      { icon: "💧", label: "الري", value: "مرة أسبوعياً للأشجار الصغيرة، أقل للكبيرة" },
      { icon: "☀️", label: "الإضاءة", value: "ضوء شمس كامل ومفتوح" },
      { icon: "🌱", label: "التسميد", value: "سماد عضوي مرتين بالسنة (ربيع وخريف)" },
      { icon: "🪣", label: "التصريف", value: "تأكد من تصريف جيد للتربة" },
    ],
  },
  {
    emoji: "🪴",
    name: "نباتات داخلية",
    color: "border-amber-500/30 bg-amber-500/5",
    headerColor: "text-amber-400",
    tips: [
      { icon: "💧", label: "الري", value: "اسقِ عند جفاف السطح العلوي للتربة" },
      { icon: "💡", label: "الإضاءة", value: "ضوء غير مباشر — بعيداً عن الشمس المباشرة" },
      { icon: "🌫️", label: "الرطوبة", value: "رشّ الأوراق بالماء أسبوعياً" },
      { icon: "🪟", label: "التهوية", value: "هواء جيد لكن تجنب التيارات الباردة" },
    ],
  },
  {
    emoji: "🌿",
    name: "نباتات خارجية",
    color: "border-lime-500/30 bg-lime-500/5",
    headerColor: "text-lime-400",
    tips: [
      { icon: "💧", label: "الري", value: "بحسب الموسم — أكثر صيفاً وأقل شتاءً" },
      { icon: "☀️", label: "الإضاءة", value: "تتحمل الشمس المباشرة والجزئية" },
      { icon: "🪱", label: "التربة", value: "تربة خصبة جيدة التصريف" },
      { icon: "🛡️", label: "الحماية", value: "احمها من الصقيع في الشتاء القاسي" },
    ],
  },
  {
    emoji: "🌱",
    name: "البذور والشتلات",
    color: "border-green-500/30 bg-green-500/5",
    headerColor: "text-green-400",
    tips: [
      { icon: "💧", label: "الري", value: "رطوبة مستمرة — لا تترك التربة تجف تماماً" },
      { icon: "🌡️", label: "الحرارة", value: "درجة حرارة دافئة ٢٠°م - ٢٥°م للإنبات" },
      { icon: "☀️", label: "الإضاءة", value: "ضوء خفيف في البداية ثم انقل للشمس تدريجياً" },
      { icon: "⏰", label: "الصبر", value: "الإنبات يأخذ ٧-٢١ يوم حسب النوع" },
    ],
  },
];

const GENERAL_TIPS = [
  { icon: "🚿", tip: "اسقِ النباتات في الصباح الباكر أو المساء — تجنب وقت الظهيرة" },
  { icon: "🍂", tip: "أزل الأوراق الصفراء والميتة باستمرار لتشجيع النمو" },
  { icon: "🪣", tip: "تأكد دائماً من وجود ثقب تصريف في قاع الأصيص" },
  { icon: "🐛", tip: "فحص الأوراق أسفلها أسبوعياً للكشف المبكر عن الحشرات" },
  { icon: "💚", tip: "ابدأ بنبتة سهلة مثل الصبار أو الروزماري إذا كنت مبتدئاً" },
];

export default function CareGuide({ open, onClose }: CareGuideProps) {
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side="bottom"
        className="h-[90vh] rounded-t-[2rem] glass-card border-t border-primary/30 overflow-y-auto"
        dir="rtl"
      >
        <SheetHeader className="text-center pt-6 pb-2">
          <SheetTitle className="text-2xl font-bold text-primary">
            🌿 دليل العناية بالنباتات
          </SheetTitle>
          <p className="text-muted-foreground text-sm">نصائح عملية تساعدك على تربية نباتاتك بنجاح</p>
        </SheetHeader>

        <div className="space-y-5 px-2 pb-10 pt-4">
          {CARE_TIPS.map((section) => (
            <div key={section.name} className={`rounded-2xl border p-4 ${section.color}`}>
              <h3 className={`font-bold text-base mb-3 flex items-center gap-2 ${section.headerColor}`}>
                <span className="text-xl">{section.emoji}</span>
                {section.name}
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {section.tips.map((tip) => (
                  <div key={tip.label} className="bg-background/40 rounded-xl p-3">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-base">{tip.icon}</span>
                      <span className="text-xs font-bold text-foreground">{tip.label}</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{tip.value}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* General tips */}
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
            <h3 className="font-bold text-base mb-3 flex items-center gap-2 text-primary">
              <span className="text-xl">💡</span>
              نصائح عامة للمبتدئين
            </h3>
            <div className="space-y-2">
              {GENERAL_TIPS.map((item) => (
                <div key={item.tip} className="flex items-start gap-3 bg-background/40 rounded-xl p-3">
                  <span className="text-xl shrink-0">{item.icon}</span>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.tip}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground/60 pb-2">
            للمزيد من النصائح تواصل معنا مباشرة — يسعدنا مساعدتك 🌱
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
