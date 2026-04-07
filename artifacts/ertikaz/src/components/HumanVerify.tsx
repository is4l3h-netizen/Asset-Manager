import { useState, useEffect, useCallback } from "react";
import { RefreshCw, ShieldCheck, ShieldX } from "lucide-react";

interface HumanVerifyProps {
  onVerify: (verified: boolean) => void;
}

type Op = { sym: string; label: string; fn: (a: number, b: number) => number };

const OPS: Op[] = [
  { sym: "+", label: "زائد",  fn: (a, b) => a + b },
  { sym: "-", label: "ناقص",  fn: (a, b) => a - b },
  { sym: "×", label: "ضرب",   fn: (a, b) => a * b },
];

function generate() {
  const op = OPS[Math.floor(Math.random() * OPS.length)];
  let a = Math.floor(Math.random() * 9) + 1;
  let b = Math.floor(Math.random() * (op.sym === "×" ? 5 : 9)) + 1;
  if (op.sym === "-" && a < b) [a, b] = [b, a];
  return { a, b, op, answer: op.fn(a, b) };
}

export default function HumanVerify({ onVerify }: HumanVerifyProps) {
  const [q, setQ] = useState(generate);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<"idle" | "ok" | "error">("idle");

  const refresh = useCallback(() => {
    setQ(generate());
    setInput("");
    setStatus("idle");
    onVerify(false);
  }, [onVerify]);

  useEffect(() => {
    const trimmed = input.trim();
    if (!trimmed) {
      setStatus("idle");
      onVerify(false);
      return;
    }
    const val = parseInt(trimmed, 10);
    if (!isNaN(val)) {
      if (val === q.answer) {
        setStatus("ok");
        onVerify(true);
      } else {
        setStatus("error");
        onVerify(false);
      }
    }
  }, [input, q.answer, onVerify]);

  const borderColor =
    status === "ok"    ? "border-green-400 ring-1 ring-green-300" :
    status === "error" ? "border-red-400 ring-1 ring-red-300"     :
                         "border-gray-200 focus-within:border-[hsl(228_57%_40%)]";

  return (
    <div
      className={`rounded-xl border-2 transition-all duration-200 ${borderColor} bg-white overflow-hidden`}
      dir="rtl"
    >
      <div className="flex items-center gap-2 px-3 py-2 bg-[hsl(228_57%_22%/0.04)] border-b border-gray-100">
        {status === "ok" ? (
          <ShieldCheck className="w-4 h-4 text-green-500 shrink-0" />
        ) : (
          <ShieldX className="w-4 h-4 text-[hsl(228_57%_40%)] shrink-0" />
        )}
        <span className="text-xs font-bold text-[hsl(228_57%_28%)]">التحقق البشري</span>
        <span className="text-xs text-gray-400 mr-auto">للحماية من الرسائل الآلية</span>
      </div>

      <div className="flex items-center gap-3 px-4 py-3">
        <div className="flex-1">
          <p className="text-sm text-gray-500 mb-2">
            ما هو ناتج:{" "}
            <span className="font-black text-[hsl(228_57%_22%)] text-base mx-1">{q.a}</span>
            <span className="font-black text-[hsl(37_66%_47%)] text-base mx-1">{q.op.sym}</span>
            <span className="font-black text-[hsl(228_57%_22%)] text-base mx-1">{q.b}</span>
            <span className="text-gray-500 mx-1">=</span>
            <span className="font-black text-gray-300 text-base">؟</span>
          </p>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="أدخل الإجابة"
              className="w-32 border border-gray-200 rounded-lg px-3 py-2 text-sm text-center focus:outline-none focus:border-[hsl(228_57%_40%)] bg-[hsl(220_18%_98%)]"
              dir="ltr"
              autoComplete="off"
            />
            {status === "ok" && (
              <span className="text-xs text-green-600 font-bold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> صحيح!
              </span>
            )}
            {status === "error" && (
              <span className="text-xs text-red-500 font-bold">إجابة خاطئة، حاول مجدداً</span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={refresh}
          title="تغيير السؤال"
          className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-[hsl(228_57%_40%)] hover:bg-[hsl(228_57%_22%/0.06)] transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
