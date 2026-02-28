import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertCircle,
  CheckCircle2,
  IndianRupee,
  Loader2,
  Phone,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Collection, Festival } from "../backend.d";
import {
  useCreateCollection,
  useDeleteCollection,
  useGetCollectionsByFestival,
  useGetFestivals,
} from "../hooks/useQueries";

const PAYMENT_TYPES = ["Cash", "Online", "Cheque"];

const initialForm = {
  familyName: "",
  mobileNumber: "",
  paidAmount: "",
  paymentType: "Cash",
  collectorName: "",
};

export default function CollectionsPage() {
  const [selectedFestivalId, setSelectedFestivalId] = useState<string>("");
  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);

  const { data: festivals = [], isLoading: festivalsLoading } =
    useGetFestivals();
  const selectedId = selectedFestivalId ? BigInt(selectedFestivalId) : null;
  const { data: collections = [], isLoading: collectionsLoading } =
    useGetCollectionsByFestival(selectedId);

  const selectedFestival = festivals.find(
    (f) => f.id.toString() === selectedFestivalId,
  );

  const createCollection = useCreateCollection();
  const deleteCollection = useDeleteCollection();

  const totalPaid = collections.reduce(
    (sum, c) => sum + Number(c.paidAmount),
    0,
  );
  const totalBalance = collections.reduce(
    (sum, c) => sum + Number(c.totalAmount) - Number(c.paidAmount),
    0,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) {
      toast.error("Please select a festival first");
      return;
    }
    if (!form.familyName || !form.mobileNumber || !form.paidAmount) {
      toast.error("Please fill in all required fields");
      return;
    }
    const perFamilyAmount = selectedFestival
      ? Number(selectedFestival.perFamilyAmount)
      : 0;
    try {
      await createCollection.mutateAsync({
        festivalId: selectedId,
        familyName: form.familyName,
        mobileNumber: form.mobileNumber,
        paidAmount: Number(form.paidAmount),
        paymentType: form.paymentType,
        collectorName: form.collectorName,
      });
      const paid = Number(form.paidAmount);
      const balance = perFamilyAmount - paid;
      const msg =
        balance > 0
          ? `Payment recorded. Balance: ₹${balance.toLocaleString("en-IN")}`
          : "Full payment recorded!";
      toast.success(msg);
      setForm(initialForm);
      setShowForm(false);
    } catch {
      toast.error("Failed to record payment");
    }
  };

  const handleDelete = async (c: Collection) => {
    if (!confirm(`Delete payment for "${c.familyName}"?`)) return;
    try {
      await deleteCollection.mutateAsync(c.id);
      toast.success("Record deleted");
    } catch {
      toast.error("Failed to delete record");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-display flex items-center gap-2">
            <IndianRupee className="h-6 w-6 text-saffron" />
            Collections
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Track family payments for each festival
          </p>
        </div>
      </div>

      {/* Festival Selector */}
      <Card className="festive-card">
        <CardContent className="pt-4 pb-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end">
            <div className="flex-1 space-y-1.5">
              <Label className="text-sm font-medium">Select Festival</Label>
              {festivalsLoading ? (
                <div className="flex items-center gap-2 text-muted-foreground text-sm">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading festivals...
                </div>
              ) : (
                <Select
                  value={selectedFestivalId}
                  onValueChange={setSelectedFestivalId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a festival..." />
                  </SelectTrigger>
                  <SelectContent>
                    {festivals.map((f: Festival) => (
                      <SelectItem key={f.id.toString()} value={f.id.toString()}>
                        {f.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            {selectedFestivalId && (
              <Button
                onClick={() => setShowForm(!showForm)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
              >
                <Plus className="h-4 w-4" />
                Add Payment
              </Button>
            )}
          </div>

          {/* Festival Stats */}
          {selectedFestival && collections.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-lg bg-muted/60 p-3 text-center">
                <div className="text-xs text-muted-foreground">Families</div>
                <div className="text-lg font-bold text-foreground">
                  {collections.length}
                </div>
              </div>
              <div className="rounded-lg bg-jade/10 p-3 text-center">
                <div className="text-xs text-muted-foreground">Collected</div>
                <div className="text-lg font-bold balance-positive">
                  ₹{totalPaid.toLocaleString("en-IN")}
                </div>
              </div>
              <div className="rounded-lg bg-crimson/10 p-3 text-center">
                <div className="text-xs text-muted-foreground">Balance</div>
                <div className="text-lg font-bold balance-negative">
                  ₹{totalBalance.toLocaleString("en-IN")}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Payment Form */}
      <AnimatePresence>
        {showForm && selectedFestival && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.2 }}
          >
            <Card className="festive-card shadow-festival">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-display flex items-center gap-2">
                  <span>💰</span>
                  Record Family Payment
                  <Badge variant="outline" className="ml-auto text-xs">
                    Per Family: ₹
                    {Number(selectedFestival.perFamilyAmount).toLocaleString(
                      "en-IN",
                    )}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">
                        Family Name *
                      </Label>
                      <Input
                        placeholder="e.g., Rajan Family"
                        value={form.familyName}
                        onChange={(e) =>
                          setForm({ ...form, familyName: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">
                        Mobile Number *
                      </Label>
                      <Input
                        placeholder="e.g., 9876543210"
                        type="tel"
                        maxLength={10}
                        value={form.mobileNumber}
                        onChange={(e) =>
                          setForm({ ...form, mobileNumber: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">
                        Paid Amount (₹) *
                      </Label>
                      <Input
                        type="number"
                        placeholder="e.g., 500"
                        min="1"
                        max={Number(selectedFestival.perFamilyAmount)}
                        value={form.paidAmount}
                        onChange={(e) =>
                          setForm({ ...form, paidAmount: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">
                        Payment Type
                      </Label>
                      <Select
                        value={form.paymentType}
                        onValueChange={(v) =>
                          setForm({ ...form, paymentType: v })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {PAYMENT_TYPES.map((pt) => (
                            <SelectItem key={pt} value={pt}>
                              {pt}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5 md:col-span-2">
                      <Label className="text-sm font-medium">
                        Collected By
                      </Label>
                      <Input
                        placeholder="e.g., Kumar"
                        value={form.collectorName}
                        onChange={(e) =>
                          setForm({ ...form, collectorName: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <Separator />
                  <div className="flex gap-3 justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowForm(false);
                        setForm(initialForm);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={createCollection.isPending}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground"
                    >
                      {createCollection.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Recording...
                        </>
                      ) : (
                        "Record Payment"
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collections Table */}
      {!selectedFestivalId ? (
        <div className="text-center py-12 text-muted-foreground">
          <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>Select a festival to view collection records</p>
        </div>
      ) : collectionsLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-saffron" />
        </div>
      ) : collections.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-4xl mb-3">💳</div>
          <h3 className="text-base font-semibold text-foreground mb-1">
            No payments recorded
          </h3>
          <p className="text-muted-foreground text-sm">
            Start recording family payments for this festival
          </p>
        </div>
      ) : (
        <Card className="festive-card shadow-card overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-display">
              Payment Records — {selectedFestival?.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="font-semibold">Family</TableHead>
                    <TableHead className="font-semibold">Mobile</TableHead>
                    <TableHead className="font-semibold text-right">
                      Paid (₹)
                    </TableHead>
                    <TableHead className="font-semibold text-right">
                      Balance (₹)
                    </TableHead>
                    <TableHead className="font-semibold">Type</TableHead>
                    <TableHead className="font-semibold">Collector</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <AnimatePresence>
                    {collections.map((c, i) => {
                      const paid = Number(c.paidAmount);
                      const total = Number(c.totalAmount);
                      const balance = total - paid;
                      const isPaid = balance <= 0;
                      return (
                        <motion.tr
                          key={c.id.toString()}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 10 }}
                          transition={{ delay: i * 0.04 }}
                          className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                        >
                          <TableCell className="font-medium">
                            {c.familyName}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {c.mobileNumber}
                            </span>
                          </TableCell>
                          <TableCell className="text-right font-semibold balance-positive">
                            ₹{paid.toLocaleString("en-IN")}
                          </TableCell>
                          <TableCell className="text-right font-semibold">
                            <span
                              className={
                                isPaid ? "balance-positive" : "balance-negative"
                              }
                            >
                              ₹{Math.max(0, balance).toLocaleString("en-IN")}
                            </span>
                          </TableCell>
                          <TableCell>
                            <PaymentTypeBadge type={c.paymentType} />
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {c.collectorName || "—"}
                          </TableCell>
                          <TableCell>
                            {isPaid ? (
                              <span className="flex items-center gap-1 text-xs balance-positive font-medium">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Paid
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-xs balance-negative font-medium">
                                <AlertCircle className="h-3.5 w-3.5" />
                                Due
                              </span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(c)}
                              disabled={deleteCollection.isPending}
                              className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </TableCell>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function PaymentTypeBadge({ type }: { type: string }) {
  const styles: Record<string, string> = {
    Cash: "bg-jade/10 text-jade border-jade/20",
    Online: "bg-blue-500/10 text-blue-700 border-blue-200",
    Cheque: "bg-purple-500/10 text-purple-700 border-purple-200",
  };
  return (
    <Badge
      variant="outline"
      className={`text-xs ${styles[type] || "bg-muted text-muted-foreground"}`}
    >
      {type}
    </Badge>
  );
}
