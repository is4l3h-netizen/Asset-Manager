import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { Heart, Shield, Loader2, EyeOff } from "lucide-react";

const API_BASE = import.meta.env.BASE_URL + "api";

interface DonationModalProps {
  open: boolean;
  onClose: () => void;
  project: {
    id: number;
    title: string;
    description?: string;
    donationAmount?: number | null;
  };
}

const PRESET_AMOUNTS = [50, 100, 200, 500, 1000];

function isValidSaudiPhone(phone: string) {
  return /^05\d{8}$/.test(phone.replace(/\s|-/g, ""));
}

export default function DonationModal({ open, onClose, project }: DonationModalProps) {
  const { settings } = useSiteSettings();
  const { toast } = useToast();

  const defaultAmount = project.donationAmount || parseInt(settings["moyasar_default_amount"] || "100");
  const currency = settings["moyasar_currency"] || "SAR";

  const [amount, setAmount] = useState(defaultAmount);
  const [customAmount, setCustomAmount] = useState("");
  const [donorName, setDonorName] = useState("");
  const [donorPhone, setDonorPhone] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"amount" | "info">("amount");

  const effectiveAmount = customAmount ? parseInt(customAmount) : amount;

  const handleAmountSelect = (val: number) => {
    setAmount(val);
    setCustomAmount("");
  };

  const handleCustomAmountChange = (v: string) => {
    setCustomAmount(v);
    setAmount(0);
  };

  const handleNext = () => {
    if (!effectiveAmount || effectiveAmount < 1) {
      toast({ title: "يرجى إدخال مبلغ صحيح", variant: "destructive" });
      return;
    }
    setStep("info");
  };

  const handlePay = async () => {
    if (!donorPhone.trim()) {
      toast({ title: "يرجى إدخال رقم الجوال", variant: "destructive" });
      return;
    }
    if (!isValidSaudiPhone(donorPhone)) {
      toast({ title: "رقم الجوال غير صحيح — يجب أن يبدأ بـ 05 ويتكون من 10 أرقام", variant: "destructive" });
      return;
    }
    if (!isAnonymous && !donorName.trim()) {
      toast({ title: "يرجى إدخال الاسم الكامل أو اختيار التبرع كفاعل خير", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const callbackUrl = `${window.location.origin}${import.meta.env.BASE_URL}donation-success`;
      const res = await fetch(`${API_BASE}/donations/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: project.id,
          amount: effectiveAmount,
          currency,
          donorName: isAnonymous ? "فاعل خير" : donorName.trim(),
          donorPhone: donorPhone.trim(),
          isAnonymous,
          callbackUrl,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast({ title: data.error || "حدث خطأ", variant: "destructive" });
        return;
      }

      if (data.paymentUrl) {
        window.location.href = data.paymentUrl;
      } else {
        toast({ title: "تعذّر الحصول على رابط الدفع", variant: "destructive" });
      }
    } catch {
      toast({ title: "تعذّر الاتصال بخادم الدفع", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep("amount");
    setCustomAmount("");
    setAmount(defaultAmount);
    setDonorName("");
    setDonorPhone("");
    setIsAnonymous(false);
    onClose();
  };

  const showApplePay = settings["moyasar_apple_pay"] !== "false";
  const showStcPay   = settings["moyasar_stc_pay"] === "true";

  const canPay = donorPhone.trim().length > 0 && (isAnonymous || donorName.trim().length > 0) && !loading;

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) handleClose(); }}>
      <DialogContent dir="rtl" className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[hsl(228_57%_22%)]">
            <Heart className="w-5 h-5 text-[hsl(37_66%_47%)]" />
            {project.title || "ادعم مشاريعنا"}
          </DialogTitle>
        </DialogHeader>

        {/* Project Info */}
        <div className="bg-[hsl(228_57%_22%/0.05)] border border-[hsl(228_57%_22%/0.1)] rounded-xl p-4 mb-2">
          <p className="font-bold text-[hsl(228_57%_22%)] text-sm mb-1">{project.title}</p>
          {project.description && (
            <p className="text-xs text-muted-foreground line-clamp-2">{project.description}</p>
          )}
        </div>

        {step === "amount" ? (
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-semibold mb-3 block">اختر مبلغ التبرع ({currency})</Label>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {PRESET_AMOUNTS.map(val => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleAmountSelect(val)}
                    className={`py-2.5 rounded-xl text-sm font-bold border-2 transition-all ${
                      amount === val && !customAmount
                        ? "bg-[hsl(37_66%_47%)] border-[hsl(37_66%_47%)] text-white shadow-md"
                        : "border-gray-200 hover:border-[hsl(37_66%_47%)] hover:text-[hsl(37_66%_47%)]"
                    }`}
                  >
                    {val.toLocaleString("ar-SA")}
                  </button>
                ))}
              </div>
              <div className="relative">
                <Input
                  type="number"
                  min={1}
                  placeholder="أو أدخل مبلغاً آخر..."
                  value={customAmount}
                  onChange={e => handleCustomAmountChange(e.target.value)}
                  className={`text-center ${customAmount ? "border-[hsl(37_66%_47%)] ring-1 ring-[hsl(37_66%_47%/0.3)]" : ""}`}
                  dir="ltr"
                />
                {customAmount && (
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">{currency}</span>
                )}
              </div>
            </div>

            {effectiveAmount > 0 && (
              <div className="bg-[hsl(37_66%_47%/0.08)] rounded-xl p-3 text-center">
                <span className="text-[hsl(37_66%_47%)] font-black text-2xl">
                  {effectiveAmount.toLocaleString("ar-SA")}
                </span>
                <span className="text-[hsl(37_66%_40%)] font-bold mr-1">{currency}</span>
              </div>
            )}

            {/* Payment methods preview */}
            <div className="border border-dashed rounded-xl p-3">
              <p className="text-xs text-muted-foreground text-center mb-2">طرق الدفع المتاحة عبر ميسر</p>
              <div className="flex items-center justify-center gap-2 flex-wrap">
                <span className="text-xs bg-blue-50 text-blue-700 border border-blue-100 px-2 py-1 rounded font-medium">Visa</span>
                <span className="text-xs bg-blue-50 text-blue-700 border border-blue-100 px-2 py-1 rounded font-medium">Mastercard</span>
                <span className="text-xs bg-green-50 text-green-700 border border-green-100 px-2 py-1 rounded font-medium">مدى</span>
                {showApplePay && (
                  <span className="text-xs bg-gray-900 text-white px-2 py-1 rounded font-medium flex items-center gap-1">
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-white" xmlns="http://www.w3.org/2000/svg">
                      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98l-.09.06c-.22.15-2.2 1.28-2.17 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.36 2.77M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                    </svg>
                    Apple Pay
                  </span>
                )}
                {showStcPay && (
                  <span className="text-xs bg-purple-50 text-purple-700 border border-purple-100 px-2 py-1 rounded font-medium">STC Pay</span>
                )}
              </div>
            </div>

            <Button
              onClick={handleNext}
              disabled={!effectiveAmount || effectiveAmount < 1}
              className="w-full bg-[hsl(37_66%_47%)] hover:bg-[hsl(37_55%_38%)] text-white font-bold py-3"
            >
              التالي — بيانات المتبرع
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-[hsl(37_66%_47%/0.08)] rounded-xl p-3 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">مبلغ التبرع</span>
              <div className="flex items-center gap-1">
                <span className="font-black text-[hsl(37_66%_47%)] text-xl">{effectiveAmount.toLocaleString("ar-SA")}</span>
                <span className="text-[hsl(37_66%_40%)] font-bold text-sm">{currency}</span>
                <button
                  type="button"
                  onClick={() => setStep("amount")}
                  className="text-xs text-[hsl(228_57%_40%)] underline mr-2 hover:no-underline"
                >
                  تغيير
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {/* Anonymous toggle */}
              <button
                type="button"
                onClick={() => setIsAnonymous(v => !v)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all text-sm font-medium ${
                  isAnonymous
                    ? "border-[hsl(228_57%_22%)] bg-[hsl(228_57%_22%/0.06)] text-[hsl(228_57%_22%)]"
                    : "border-gray-200 hover:border-gray-300 text-muted-foreground"
                }`}
              >
                <EyeOff className={`w-4 h-4 flex-shrink-0 ${isAnonymous ? "text-[hsl(228_57%_22%)]" : "text-gray-400"}`} />
                <span>التبرع كـ "فاعل خير" — بدون ذكر الاسم</span>
                <span className={`mr-auto w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                  isAnonymous ? "border-[hsl(228_57%_22%)] bg-[hsl(228_57%_22%)]" : "border-gray-300"
                }`}>
                  {isAnonymous && (
                    <svg viewBox="0 0 12 12" className="w-3 h-3 fill-white">
                      <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </span>
              </button>

              {/* Name field — hidden when anonymous */}
              {!isAnonymous && (
                <div className="space-y-1">
                  <Label>الاسم الكامل *</Label>
                  <Input
                    value={donorName}
                    onChange={e => setDonorName(e.target.value)}
                    placeholder="الاسم الكامل"
                    dir="rtl"
                  />
                </div>
              )}

              {/* Phone — always required */}
              <div className="space-y-1">
                <Label>رقم الجوال *</Label>
                <Input
                  type="tel"
                  value={donorPhone}
                  onChange={e => setDonorPhone(e.target.value)}
                  placeholder="05xxxxxxxx"
                  dir="ltr"
                  maxLength={10}
                />
                <p className="text-[11px] text-muted-foreground">رقم سعودي يبدأ بـ 05</p>
              </div>
            </div>

            <Button
              onClick={handlePay}
              disabled={!canPay}
              className="w-full bg-[hsl(37_66%_47%)] hover:bg-[hsl(37_55%_38%)] text-white font-bold py-3 gap-2"
            >
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> جاري التوجيه لبوابة الدفع...</>
              ) : (
                <><Shield className="w-4 h-4" /> ادفع الآن بأمان عبر ميسر</>
              )}
            </Button>
            <p className="text-[10px] text-center text-muted-foreground">
              مدفوعاتك آمنة ومشفرة بالكامل عبر منصة ميسر للدفع الإلكتروني
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
