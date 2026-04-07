import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { Heart, Shield, Loader2 } from "lucide-react";
import HumanVerify from "@/components/HumanVerify";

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

export default function DonationModal({ open, onClose, project }: DonationModalProps) {
  const { settings } = useSiteSettings();
  const { toast } = useToast();

  const defaultAmount = project.donationAmount || parseInt(settings["moyasar_default_amount"] || "100");
  const currency = settings["moyasar_currency"] || "SAR";

  const [amount, setAmount] = useState(defaultAmount);
  const [customAmount, setCustomAmount] = useState("");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"amount" | "info">("amount");
  const [humanVerified, setHumanVerified] = useState(false);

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
    if (!donorName.trim() || !donorEmail.trim()) {
      toast({ title: "يرجى تعبئة جميع الحقول", variant: "destructive" });
      return;
    }
    if (!humanVerified) {
      toast({ title: "يرجى إتمام التحقق البشري", variant: "destructive" });
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(donorEmail)) {
      toast({ title: "البريد الإلكتروني غير صحيح", variant: "destructive" });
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
          donorName: donorName.trim(),
          donorEmail: donorEmail.trim(),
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
    setDonorEmail("");
    setHumanVerified(false);
    onClose();
  };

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
              <div className="space-y-1">
                <Label>الاسم الكامل *</Label>
                <Input
                  value={donorName}
                  onChange={e => setDonorName(e.target.value)}
                  placeholder="الاسم الكامل"
                  dir="rtl"
                />
              </div>
              <div className="space-y-1">
                <Label>البريد الإلكتروني *</Label>
                <Input
                  type="email"
                  value={donorEmail}
                  onChange={e => setDonorEmail(e.target.value)}
                  placeholder="example@email.com"
                  dir="ltr"
                />
              </div>
            </div>

            <HumanVerify onVerify={setHumanVerified} />

            {/* Payment methods */}
            <div className="border border-dashed rounded-xl p-3">
              <p className="text-xs text-muted-foreground text-center mb-2">طرق الدفع المتاحة عبر ميسر</p>
              <div className="flex items-center justify-center gap-3 flex-wrap">
                <span className="text-xs bg-blue-50 text-blue-700 border border-blue-100 px-2 py-1 rounded font-medium">Visa</span>
                <span className="text-xs bg-blue-50 text-blue-700 border border-blue-100 px-2 py-1 rounded font-medium">Mastercard</span>
                {settings["moyasar_apple_pay"] === "true" && (
                  <span className="text-xs bg-gray-900 text-white px-2 py-1 rounded font-medium"> Apple Pay</span>
                )}
                {settings["moyasar_stc_pay"] === "true" && (
                  <span className="text-xs bg-purple-50 text-purple-700 border border-purple-100 px-2 py-1 rounded font-medium">STC Pay</span>
                )}
                <span className="text-xs bg-green-50 text-green-700 border border-green-100 px-2 py-1 rounded font-medium">مدى</span>
              </div>
            </div>

            <Button
              onClick={handlePay}
              disabled={loading || !donorName.trim() || !donorEmail.trim()}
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
