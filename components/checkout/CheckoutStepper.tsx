import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CheckoutStep } from "@/features/checkout/useCheckout";

interface Step {
  label: string;
  description: string;
}

const STEPS: Step[] = [
  { label: "Address", description: "Delivery address" },
  { label: "Review", description: "Order summary" },
  { label: "Payment", description: "Pay securely" },
];

interface CheckoutStepperProps {
  currentStep: CheckoutStep;
}

export default function CheckoutStepper({ currentStep }: CheckoutStepperProps) {
  return (
    <div className="mb-8">
      <nav aria-label="Checkout steps">
        <ol className="flex items-center justify-center gap-0">
          {STEPS.map((step, idx) => {
            const stepNum = (idx + 1) as CheckoutStep;
            const isCompleted = currentStep > stepNum;
            const isActive = currentStep === stepNum;

            return (
              <li key={step.label} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors",
                      isCompleted && "border-primary bg-primary text-primary-foreground",
                      isActive && "border-primary bg-primary/10 text-primary",
                      !isCompleted && !isActive && "border-border bg-background text-muted-foreground"
                    )}
                  >
                    {isCompleted ? <Check className="h-4 w-4" /> : stepNum}
                  </div>
                  <div className="mt-1.5 text-center">
                    <p className={cn("text-xs font-semibold", isActive ? "text-primary" : isCompleted ? "text-foreground" : "text-muted-foreground")}>
                      {step.label}
                    </p>
                    <p className="hidden sm:block text-[10px] text-muted-foreground">{step.description}</p>
                  </div>
                </div>

                {idx < STEPS.length - 1 && (
                  <div className={cn("mx-3 mb-5 h-px w-16 sm:w-24 transition-colors", isCompleted ? "bg-primary" : "bg-border")} />
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
