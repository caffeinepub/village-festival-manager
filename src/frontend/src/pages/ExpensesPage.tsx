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
import { IndianRupee, Loader2, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Expense, Festival } from "../backend.d";
import {
  useCreateExpense,
  useDeleteExpense,
  useGetExpensesByFestival,
  useGetFestivals,
} from "../hooks/useQueries";

const EXPENSE_CATEGORIES = [
  {
    label: "Food",
    value: "Food",
    color: "bg-orange-100 text-orange-800 border-orange-200",
    icon: "🍛",
  },
  {
    label: "Flower",
    value: "Flower",
    color: "bg-pink-100 text-pink-800 border-pink-200",
    icon: "🌸",
  },
  {
    label: "Festival Items",
    value: "Festival Items",
    color: "bg-yellow-100 text-yellow-800 border-yellow-200",
    icon: "🪔",
  },
  {
    label: "Petrol",
    value: "Petrol",
    color: "bg-slate-100 text-slate-700 border-slate-200",
    icon: "⛽",
  },
  {
    label: "Dress",
    value: "Dress",
    color: "bg-purple-100 text-purple-800 border-purple-200",
    icon: "👘",
  },
  {
    label: "Decoration",
    value: "Decoration",
    color: "bg-red-100 text-red-800 border-red-200",
    icon: "🎊",
  },
  {
    label: "Retail Shop",
    value: "Retail Shop",
    color: "bg-green-100 text-green-800 border-green-200",
    icon: "🏪",
  },
  {
    label: "Others",
    value: "Others",
    color: "bg-gray-100 text-gray-700 border-gray-200",
    icon: "📦",
  },
];

const getCategoryStyle = (category: string) => {
  return (
    EXPENSE_CATEGORIES.find((c) => c.value === category) ||
    EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1]
  );
};

const initialForm = {
  category: "Food",
  description: "",
  amount: "",
};

export default function ExpensesPage() {
  const [selectedFestivalId, setSelectedFestivalId] = useState<string>("");
  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);

  const { data: festivals = [], isLoading: festivalsLoading } =
    useGetFestivals();
  const selectedId = selectedFestivalId ? BigInt(selectedFestivalId) : null;
  const { data: expenses = [], isLoading: expensesLoading } =
    useGetExpensesByFestival(selectedId);

  const selectedFestival = festivals.find(
    (f) => f.id.toString() === selectedFestivalId,
  );

  const createExpense = useCreateExpense();
  const deleteExpense = useDeleteExpense();

  const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  // Category totals
  const categoryTotals = EXPENSE_CATEGORIES.map((cat) => ({
    ...cat,
    total: expenses
      .filter((e) => e.category === cat.value)
      .reduce((sum, e) => sum + Number(e.amount), 0),
  })).filter((c) => c.total > 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) {
      toast.error("Please select a festival first");
      return;
    }
    if (!form.description || !form.amount) {
      toast.error("Please fill in all required fields");
      return;
    }
    try {
      await createExpense.mutateAsync({
        festivalId: selectedId,
        category: form.category,
        description: form.description,
        amount: Number(form.amount),
      });
      toast.success("Expense recorded");
      setForm(initialForm);
      setShowForm(false);
    } catch {
      toast.error("Failed to record expense");
    }
  };

  const handleDelete = async (expense: Expense) => {
    if (!confirm(`Delete expense "${expense.description}"?`)) return;
    try {
      await deleteExpense.mutateAsync(expense.id);
      toast.success("Expense deleted");
    } catch {
      toast.error("Failed to delete expense");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-display flex items-center gap-2">
            <ShoppingBag className="h-6 w-6 text-saffron" />
            Expenses
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Record and track festival expenses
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
                Add Expense
              </Button>
            )}
          </div>

          {/* Total Banner */}
          {selectedFestival && expenses.length > 0 && (
            <div className="mt-4 flex items-center justify-between rounded-lg bg-crimson/10 px-4 py-3">
              <span className="text-sm font-medium text-foreground">
                Total Expenses — {selectedFestival.name}
              </span>
              <span className="text-xl font-bold balance-negative">
                ₹{totalExpenses.toLocaleString("en-IN")}
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Expense Form */}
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
                  <span>🧾</span>
                  Record Expense
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">Category *</Label>
                      <Select
                        value={form.category}
                        onValueChange={(v) => setForm({ ...form, category: v })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {EXPENSE_CATEGORIES.map((cat) => (
                            <SelectItem key={cat.value} value={cat.value}>
                              <span className="flex items-center gap-2">
                                <span>{cat.icon}</span>
                                {cat.label}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">
                        Amount (₹) *
                      </Label>
                      <Input
                        type="number"
                        placeholder="e.g., 1500"
                        min="1"
                        value={form.amount}
                        onChange={(e) =>
                          setForm({ ...form, amount: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-1.5 md:col-span-2">
                      <Label className="text-sm font-medium">
                        Description *
                      </Label>
                      <Input
                        placeholder="e.g., Prasadam food for 200 people"
                        value={form.description}
                        onChange={(e) =>
                          setForm({ ...form, description: e.target.value })
                        }
                        required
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
                      disabled={createExpense.isPending}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground"
                    >
                      {createExpense.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Recording...
                        </>
                      ) : (
                        "Record Expense"
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Category Summary */}
      {categoryTotals.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {categoryTotals.map((cat) => (
            <Card key={cat.value} className="festive-card text-center py-1">
              <CardContent className="pt-3 pb-3">
                <div className="text-2xl mb-1">{cat.icon}</div>
                <div className="text-xs text-muted-foreground mb-1">
                  {cat.label}
                </div>
                <div className="text-sm font-bold text-foreground">
                  ₹{cat.total.toLocaleString("en-IN")}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Expenses List */}
      {!selectedFestivalId ? (
        <div className="text-center py-12 text-muted-foreground">
          <ShoppingBag className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>Select a festival to view expenses</p>
        </div>
      ) : expensesLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-saffron" />
        </div>
      ) : expenses.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-4xl mb-3">🧾</div>
          <h3 className="text-base font-semibold text-foreground mb-1">
            No expenses recorded
          </h3>
          <p className="text-muted-foreground text-sm">
            Start recording expenses for this festival
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {expenses.map((expense, i) => (
              <motion.div
                key={expense.id.toString()}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: i * 0.04 }}
              >
                <ExpenseCard
                  expense={expense}
                  onDelete={handleDelete}
                  isDeleting={deleteExpense.isPending}
                />
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Total */}
          <div className="flex items-center justify-between rounded-lg border-2 border-dashed border-crimson/30 px-4 py-3 mt-4">
            <span className="font-semibold text-foreground flex items-center gap-2">
              <IndianRupee className="h-4 w-4 text-saffron" />
              Total Expenses
            </span>
            <span className="text-xl font-bold balance-negative">
              ₹{totalExpenses.toLocaleString("en-IN")}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function ExpenseCard({
  expense,
  onDelete,
  isDeleting,
}: {
  expense: Expense;
  onDelete: (e: Expense) => void;
  isDeleting: boolean;
}) {
  const cat = getCategoryStyle(expense.category);
  return (
    <Card className="festive-card hover:shadow-card transition-shadow">
      <CardContent className="pt-3 pb-3">
        <div className="flex items-center gap-3">
          <span className="text-2xl shrink-0">{cat.icon}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <Badge
                variant="outline"
                className={`text-xs shrink-0 ${cat.color}`}
              >
                {expense.category}
              </Badge>
            </div>
            <p className="text-sm text-foreground truncate">
              {expense.description}
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className="text-base font-bold balance-negative">
              ₹{Number(expense.amount).toLocaleString("en-IN")}
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(expense)}
            disabled={isDeleting}
            className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
