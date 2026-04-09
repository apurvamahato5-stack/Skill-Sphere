import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useGetCourse, useInitiatePayment, useVerifyPayment } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Shield, CreditCard, Smartphone, Building2, Wallet, Clock, CheckCircle, Lock, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

const PAYMENT_METHODS = [
  { id: "upi", label: "UPI", icon: Smartphone, desc: "Pay using UPI ID or UPI apps" },
  { id: "credit_card", label: "Credit Card", icon: CreditCard, desc: "Visa, Mastercard, RuPay, Amex" },
  { id: "debit_card", label: "Debit Card", icon: CreditCard, desc: "All major bank debit cards" },
  { id: "net_banking", label: "Net Banking", icon: Building2, desc: "All major Indian banks" },
  { id: "wallet", label: "Wallets", icon: Wallet, desc: "Paytm, PhonePe, Amazon Pay" },
  { id: "emi", label: "EMI", icon: Clock, desc: "0% interest on select banks" },
];

const UPI_APPS = [
  { name: "PhonePe", color: "bg-purple-500", initial: "P" },
  { name: "Google Pay", color: "bg-white border-2 border-gray-200", initial: "G", textColor: "text-gray-800" },
  { name: "Paytm", color: "bg-blue-600", initial: "P" },
  { name: "BHIM", color: "bg-orange-600", initial: "B" },
];

const BANKS = [
  "State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra Bank",
  "Punjab National Bank", "Bank of Baroda", "Canara Bank", "Yes Bank", "IDFC First Bank",
  "IndusInd Bank", "Federal Bank", "Union Bank", "Bank of India", "Central Bank of India",
];

const WALLETS = [
  { name: "Paytm", color: "bg-blue-600", initial: "P" },
  { name: "PhonePe", color: "bg-purple-600", initial: "Ph" },
  { name: "Amazon Pay", color: "bg-amber-500", initial: "A" },
  { name: "Mobikwik", color: "bg-blue-400", initial: "M" },
  { name: "Freecharge", color: "bg-green-500", initial: "F" },
  { name: "Airtel Money", color: "bg-red-600", initial: "A" },
];

function formatCard(val: string) {
  return val.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
}

export default function PaymentPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const id = Number(courseId);
  const [, navigate] = useLocation();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const [method, setMethod] = useState("upi");
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [bank, setBank] = useState("");
  const [wallet, setWallet] = useState("");
  const [emiMonths, setEmiMonths] = useState(3);

  const { data: course, isLoading } = useGetCourse(id, { query: { enabled: !!id } });

  const initiateMutation = useInitiatePayment({
    mutation: {
      onSuccess: (data: any) => {
        verifyMutation.mutate({
          data: { paymentId: data.paymentId, orderId: data.orderId, transactionId: undefined },
        });
      },
      onError: () => toast({ title: "Payment failed", description: "Please try again", variant: "destructive" }),
    },
  });

  const verifyMutation = useVerifyPayment({
    mutation: {
      onSuccess: () => {
        toast({ title: "Payment successful!", description: "You are now enrolled in the course." });
        navigate("/payment/success");
      },
      onError: () => toast({ title: "Verification failed", variant: "destructive" }),
    },
  });

  const handlePay = () => {
    if (!isAuthenticated) { navigate("/login"); return; }
    initiateMutation.mutate({
      data: {
        courseId: id,
        paymentMethod: method as any,
        upiId: upiId || undefined,
        cardNumber: cardNumber.replace(/\s/g, "") || undefined,
        cardHolder: cardHolder || undefined,
        expiryMonth: expiry.split("/")[0] || undefined,
        expiryYear: expiry.split("/")[1] || undefined,
        cvv: cvv || undefined,
        bankName: bank || undefined,
        walletType: wallet || undefined,
      },
    });
  };

  const isPending = initiateMutation.isPending || verifyMutation.isPending;

  if (!isAuthenticated) {
    navigate("/login");
    return null;
  }

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10">
        <Skeleton className="h-8 w-48 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2"><Skeleton className="h-96 rounded-xl" /></div>
          <div><Skeleton className="h-64 rounded-xl" /></div>
        </div>
      </div>
    );
  }

  if (!course) return <div className="text-center py-20">Course not found</div>;

  const emiAmounts = [3, 6, 12].map((months) => ({
    months,
    amount: Math.ceil(course.price / months),
  }));

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate(`/courses/${id}`)}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Back to course
        </button>

        <h1 className="text-2xl font-bold mb-6">Complete Your Purchase</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Payment form */}
          <div className="md:col-span-2 space-y-6">
            {/* Method selector */}
            <div className="bg-card border border-card-border rounded-xl p-6">
              <h2 className="font-semibold mb-4">Select Payment Method</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {PAYMENT_METHODS.map(({ id: mId, label, icon: Icon, desc }) => (
                  <button
                    key={mId}
                    onClick={() => setMethod(mId)}
                    className={cn(
                      "p-3 rounded-xl border-2 text-left transition-all",
                      method === mId ? "border-primary bg-primary/5" : "border-border bg-background hover:border-primary/40"
                    )}
                  >
                    <Icon className={cn("w-5 h-5 mb-1", method === mId ? "text-primary" : "text-muted-foreground")} />
                    <p className="text-sm font-semibold">{label}</p>
                    <p className="text-xs text-muted-foreground hidden sm:block">{desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* UPI */}
            {method === "upi" && (
              <div className="bg-card border border-card-border rounded-xl p-6 space-y-4">
                <h2 className="font-semibold">Pay via UPI</h2>
                <div>
                  <Label>UPI ID</Label>
                  <Input
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@upi or yourname@paytm"
                    className="mt-1"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Enter your UPI ID linked with any bank</p>
                </div>
                <div>
                  <p className="text-sm font-medium mb-3">Or pay using UPI apps</p>
                  <div className="grid grid-cols-4 gap-3">
                    {UPI_APPS.map(({ name, color, initial, textColor }) => (
                      <button
                        key={name}
                        onClick={() => setUpiId(`example@${name.toLowerCase().replace(/\s/g, "")}`)}
                        className="flex flex-col items-center gap-1"
                      >
                        <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center font-bold text-white text-sm", color, textColor)}>
                          {initial}
                        </div>
                        <p className="text-xs text-center text-muted-foreground">{name}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Credit / Debit Card */}
            {(method === "credit_card" || method === "debit_card") && (
              <div className="bg-card border border-card-border rounded-xl p-6 space-y-4">
                <h2 className="font-semibold">{method === "credit_card" ? "Credit" : "Debit"} Card Details</h2>
                <div className="flex gap-3 flex-wrap">
                  {["VISA", "MASTERCARD", "RUPAY", "MAESTRO", "AMEX"].map((brand) => (
                    <Badge key={brand} variant="outline" className="text-xs font-mono">{brand}</Badge>
                  ))}
                </div>
                <div>
                  <Label>Card Number</Label>
                  <Input
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCard(e.target.value))}
                    placeholder="1234 5678 9012 3456"
                    className="mt-1 font-mono"
                    maxLength={19}
                  />
                </div>
                <div>
                  <Label>Cardholder Name</Label>
                  <Input
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    placeholder="Name as on card"
                    className="mt-1"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Expiry (MM/YY)</Label>
                    <Input
                      value={expiry}
                      onChange={(e) => {
                        let v = e.target.value.replace(/\D/g, "").slice(0, 4);
                        if (v.length >= 3) v = v.slice(0, 2) + "/" + v.slice(2);
                        setExpiry(v);
                      }}
                      placeholder="MM/YY"
                      className="mt-1 font-mono"
                      maxLength={5}
                    />
                  </div>
                  <div>
                    <Label>CVV</Label>
                    <Input
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                      placeholder="•••"
                      type="password"
                      className="mt-1 font-mono"
                      maxLength={4}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Net Banking */}
            {method === "net_banking" && (
              <div className="bg-card border border-card-border rounded-xl p-6 space-y-4">
                <h2 className="font-semibold">Net Banking</h2>
                <div>
                  <Label>Select Your Bank</Label>
                  <div className="mt-2 grid grid-cols-1 gap-2 max-h-64 overflow-y-auto">
                    {BANKS.map((b) => (
                      <button
                        key={b}
                        onClick={() => setBank(b)}
                        className={cn(
                          "text-left px-3 py-2 rounded-lg border text-sm transition-all",
                          bank === b ? "border-primary bg-primary/5 font-medium" : "border-border hover:border-primary/40"
                        )}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Wallets */}
            {method === "wallet" && (
              <div className="bg-card border border-card-border rounded-xl p-6 space-y-4">
                <h2 className="font-semibold">Mobile Wallets</h2>
                <div className="grid grid-cols-3 gap-4">
                  {WALLETS.map(({ name, color, initial }) => (
                    <button
                      key={name}
                      onClick={() => setWallet(name)}
                      className={cn(
                        "flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all",
                        wallet === name ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
                      )}
                    >
                      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center font-bold text-white", color)}>
                        {initial}
                      </div>
                      <p className="text-xs font-medium text-center">{name}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* EMI */}
            {method === "emi" && (
              <div className="bg-card border border-card-border rounded-xl p-6 space-y-4">
                <h2 className="font-semibold">EMI Plans</h2>
                <div className="space-y-3">
                  {emiAmounts.map(({ months, amount }) => (
                    <button
                      key={months}
                      onClick={() => setEmiMonths(months)}
                      className={cn(
                        "w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all",
                        emiMonths === months ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
                      )}
                    >
                      <div className="text-left">
                        <p className="font-semibold">{months} months EMI</p>
                        <p className="text-xs text-muted-foreground">0% interest on select cards</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">₹{amount.toLocaleString()}/mo</p>
                        <p className="text-xs text-muted-foreground">Total ₹{(amount * months).toLocaleString()}</p>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  <p className="text-xs text-muted-foreground">Available on:</p>
                  {["HDFC", "ICICI", "SBI", "Axis", "Kotak"].map((b) => (
                    <Badge key={b} variant="outline" className="text-xs">{b}</Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Trust badges */}
            <div className="flex flex-wrap gap-4 justify-center py-2">
              {[
                { icon: Shield, label: "SSL Secured" },
                { icon: Lock, label: "PCI-DSS Compliant" },
                { icon: CheckCircle, label: "RBI Approved" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Icon className="w-4 h-4 text-green-600" />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Order summary */}
          <div>
            <div className="bg-card border border-card-border rounded-xl p-6 sticky top-20">
              <h2 className="font-semibold mb-4">Order Summary</h2>

              <div className="bg-primary/5 rounded-lg p-3 mb-4">
                <p className="text-sm font-semibold leading-snug">{course.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">by {course.instructorName}</p>
                <Badge variant="secondary" className="mt-1 text-xs capitalize">{course.level}</Badge>
              </div>

              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Course price</span>
                  <span>
                    {course.originalPrice && course.originalPrice > course.price
                      ? <span className="line-through text-muted-foreground">₹{course.originalPrice.toLocaleString()}</span>
                      : `₹${course.price.toLocaleString()}`}
                  </span>
                </div>
                {course.originalPrice && course.originalPrice > course.price && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-₹{(course.originalPrice - course.price).toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">GST (18%)</span>
                  <span>Included</span>
                </div>
                <div className="border-t border-border pt-2 flex justify-between font-bold">
                  <span>Total</span>
                  <span>₹{course.price.toLocaleString()}</span>
                </div>
              </div>

              <Button
                onClick={handlePay}
                disabled={isPending}
                className="w-full h-11 font-semibold text-base"
              >
                {isPending ? "Processing..." : `Pay ₹${course.price.toLocaleString()}`}
              </Button>

              <p className="text-xs text-center text-muted-foreground mt-3">
                By clicking Pay, you agree to our Terms of Service. 30-day money-back guarantee.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
