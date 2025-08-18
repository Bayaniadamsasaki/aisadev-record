"use client"

import type React from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Toaster } from "@/components/ui/toaster"
import { useToast } from "@/hooks/use-toast"
import { Activity, BarChart3, Calendar, CreditCard, DollarSign, Download, Filter, Home, LogOut, PieChart, Plus, Settings, Trash2, TrendingDown, TrendingUp, User } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"

interface Transaction {
  id: string
  type: "income" | "expense"
  amount: number
  description: string
  category: string
  date: string
}

const categories = {
  income: ["Salary", "Freelance", "Investment", "Business", "Other Income"],
  expense: ["Food", "Transportation", "Utilities", "Entertainment", "Healthcare", "Shopping", "Other Expense"],
}

export default function AisaDevRecord() {
  const router = useRouter();
  const { toast } = useToast();
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  useEffect(() => {
    if (typeof window !== "undefined") {
      const loggedIn = localStorage.getItem("isLoggedIn") === "true";
      setIsLoggedIn(loggedIn);
      
      if (!loggedIn) {
        router.push("/login");
      } else {
        // Load transactions from localStorage
        const savedTransactions = localStorage.getItem("aisadev-transactions");
        if (savedTransactions) {
          try {
            const parsedTransactions = JSON.parse(savedTransactions);
            setTransactions(parsedTransactions);
          } catch (error) {
            console.error("Error loading transactions:", error);
          }
        }
        
        // Show welcome toast when logged in
        toast({
          title: "Welcome back! 👋",
          description: "You have successfully logged in to AisaDev Record",
          duration: 3000,
        });
      }
    }
  }, [router, toast]);

  // Save transactions to localStorage whenever transactions change
  useEffect(() => {
    if (typeof window !== "undefined" && transactions.length > 0) {
      localStorage.setItem("aisadev-transactions", JSON.stringify(transactions));
    }
  }, [transactions]);

  const [formData, setFormData] = useState({
    type: "expense" as "income" | "expense",
    amount: "",
    description: "",
    category: "",
    date: new Date().toISOString().split("T")[0],
  })
  
  const [filter, setFilter] = useState({
    type: "all" as "all" | "income" | "expense",
    category: "all",
    dateRange: "30", // days
  })

  // Mobile navigation state
  const [activeTab, setActiveTab] = useState("dashboard")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.amount || !formData.description || !formData.category) return

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      type: formData.type,
      amount: Number.parseFloat(formData.amount),
      description: formData.description,
      category: formData.category,
      date: formData.date,
    }

    setTransactions([newTransaction, ...transactions])
    
    // Show success toast
    toast({
      title: `${formData.type === 'income' ? '💰' : '💸'} Transaction Added!`,
      description: `${formData.type === 'income' ? 'Income' : 'Expense'} of ${formatCurrency(Number.parseFloat(formData.amount))} has been recorded successfully.`,
      duration: 3000,
    });

    setFormData({
      type: "expense",
      amount: "",
      description: "",
      category: "",
      date: new Date().toISOString().split("T")[0],
    })

    // Auto navigate to dashboard on mobile after adding
    if (window.innerWidth < 1024) {
      setActiveTab("dashboard");
    }
  }

  const deleteTransaction = (id: string) => {
    const transactionToDelete = transactions.find(t => t.id === id);
    const updatedTransactions = transactions.filter((t) => t.id !== id);
    setTransactions(updatedTransactions);
    
    // Update localStorage immediately
    if (typeof window !== "undefined") {
      if (updatedTransactions.length > 0) {
        localStorage.setItem("aisadev-transactions", JSON.stringify(updatedTransactions));
      } else {
        localStorage.removeItem("aisadev-transactions");
      }
    }
    
    // Show delete toast
    if (transactionToDelete) {
      toast({
        title: "🗑️ Transaction Deleted",
        description: `${transactionToDelete.description} has been removed from your records.`,
        duration: 3000,
      });
    }
  }

  const clearAllData = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("aisadev-transactions");
      setTransactions([]);
      toast({
        title: "🧹 Data Cleared",
        description: "All transaction data has been cleared successfully.",
        duration: 3000,
      });
    }
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const typeMatch = filter.type === "all" || transaction.type === filter.type
      const categoryMatch = filter.category === "all" || transaction.category === filter.category
      const dateMatch = true // Simplified for now
      return typeMatch && categoryMatch && dateMatch
    })
  }, [transactions, filter])

  const summary = useMemo(() => {
    const income = filteredTransactions.filter((t) => t.type === "income").reduce((sum, t) => sum + t.amount, 0)
    const expense = filteredTransactions.filter((t) => t.type === "expense").reduce((sum, t) => sum + t.amount, 0)
    return { income, expense, balance: income - expense }
  }, [filteredTransactions])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const handleLogout = () => {
    // Show logout toast
    toast({
      title: "👋 Logged Out",
      description: "You have been logged out successfully. See you soon!",
      duration: 2000,
    });
    
    // Delay navigation to show toast
    setTimeout(() => {
      localStorage.removeItem("isLoggedIn");
      // Keep transactions data even after logout so user doesn't lose their data
      // localStorage.removeItem("aisadev-transactions"); // Uncomment this if you want to clear data on logout
      setIsLoggedIn(false);
      router.push("/login");
    }, 500);
  };

  if (!isLoggedIn) return null;

  // Render different content based on active tab
  const renderDashboard = () => (
    <>
      {/* Enhanced Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="bg-gradient-to-br from-emerald-500 via-emerald-600 to-emerald-700 text-white border-0 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium opacity-90">Total Income</CardTitle>
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-3xl font-bold">{formatCurrency(summary.income)}</span>
            </div>
            <div className="flex items-center gap-1 mt-2 opacity-80">
              <Activity className="w-3 h-3" />
              <span className="text-xs">+12% from last month</span>
            </div>
          </CardHeader>
        </Card>

        <Card className="bg-gradient-to-br from-red-500 via-red-600 to-red-700 text-white border-0 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium opacity-90">Total Expense</CardTitle>
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                <TrendingDown className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-3xl font-bold">{formatCurrency(summary.expense)}</span>
            </div>
            <div className="flex items-center gap-1 mt-2 opacity-80">
              <Activity className="w-3 h-3" />
              <span className="text-xs">-8% from last month</span>
            </div>
          </CardHeader>
        </Card>

        <Card
          className={`bg-gradient-to-br ${summary.balance >= 0 ? "from-blue-500 via-blue-600 to-blue-700" : "from-orange-500 via-orange-600 to-orange-700"} text-white border-0 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1`}
        >
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium opacity-90">Net Balance</CardTitle>
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-3xl font-bold">{formatCurrency(summary.balance)}</span>
            </div>
            <div className="flex items-center gap-1 mt-2 opacity-80">
              <PieChart className="w-3 h-3" />
              <span className="text-xs">{summary.balance >= 0 ? "Healthy" : "Attention needed"}</span>
            </div>
          </CardHeader>
        </Card>
      </div>

      {/* Quick Actions for Mobile */}
      <div className="grid grid-cols-2 gap-4 mb-6 lg:hidden">
        <Button 
          onClick={() => {
            setActiveTab("add");
            setFormData(prev => ({ ...prev, type: "income" }));
          }}
          className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 h-16"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Income
        </Button>
        <Button 
          onClick={() => {
            setActiveTab("add");
            setFormData(prev => ({ ...prev, type: "expense" }));
          }}
          className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 h-16"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Expense
        </Button>
      </div>

      {/* Recent Transactions for Dashboard */}
      <Card className="shadow-lg border-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Recent Transactions
            </span>
            <Button variant="outline" size="sm" onClick={() => setActiveTab("transactions")}>
              View All
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-3 max-h-60 overflow-y-auto">
            {transactions.slice(0, 5).length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                <p className="text-slate-500">No transactions yet</p>
                <p className="text-sm text-slate-400 mt-1">Start by adding your first transaction</p>
              </div>
            ) : (
              transactions.slice(0, 5).map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      transaction.type === "income" 
                        ? "bg-emerald-100 dark:bg-emerald-900" 
                        : "bg-red-100 dark:bg-red-900"
                    }`}>
                      {transaction.type === "income" ? (
                        <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-600 dark:text-red-400" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{transaction.description}</p>
                      <p className="text-xs text-slate-500">{transaction.category}</p>
                    </div>
                  </div>
                  <span className={`font-bold text-sm ${
                    transaction.type === "income" 
                      ? "text-emerald-600" 
                      : "text-red-600"
                  }`}>
                    {transaction.type === "income" ? "+" : "-"}{formatCurrency(transaction.amount)}
                  </span>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </>
  );

  const renderAddTransaction = () => (
    <Card className="shadow-lg border-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700 rounded-t-lg">
        <CardTitle className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
            <Plus className="w-4 h-4 text-white" />
          </div>
          Add New Transaction
        </CardTitle>
        <CardDescription className="text-blue-600 dark:text-blue-400">
          Record your income or expense
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="type" className="text-sm font-medium">Transaction Type</Label>
            <Select
              value={formData.type}
              onValueChange={(value: "income" | "expense") =>
                setFormData({ ...formData, type: value, category: "" })
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="income">💰 Income</SelectItem>
                <SelectItem value="expense">💸 Expense</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount" className="text-sm font-medium">Amount (IDR)</Label>
            <Input
              id="amount"
              type="number"
              placeholder="Enter amount"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              className="text-lg font-medium"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-medium">Description</Label>
            <Input
              id="description"
              placeholder="What is this transaction for?"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category" className="text-sm font-medium">Category</Label>
            <Select
              value={formData.category}
              onValueChange={(value) => setFormData({ ...formData, category: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories[formData.type].map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date" className="text-sm font-medium">Date</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>

          <Button 
            type="submit" 
            className={`w-full ${formData.type === 'income' ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700' : 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700'}`}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add {formData.type === 'income' ? 'Income' : 'Expense'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );

  const renderTransactions = () => (
    <Card className="shadow-lg border-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
      <CardHeader className="bg-gradient-to-r from-slate-50 to-gray-50 dark:from-slate-800 dark:to-slate-700 rounded-t-lg">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
              <div className="w-8 h-8 bg-slate-500 rounded-lg flex items-center justify-center">
                <Calendar className="w-4 h-4 text-white" />
              </div>
              Transaction History
            </CardTitle>
            <CardDescription className="text-slate-600 dark:text-slate-400">
              {filteredTransactions.length} transactions found
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" className="bg-white/50 dark:bg-slate-800/50">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-4 sm:mb-6 h-10 sm:h-11">
            <TabsTrigger 
              value="all" 
              onClick={() => setFilter({ ...filter, type: "all" })}
              className="text-xs sm:text-sm py-2 px-2 sm:px-4"
            >
              All
            </TabsTrigger>
            <TabsTrigger 
              value="income" 
              onClick={() => setFilter({ ...filter, type: "income" })}
              className="text-xs sm:text-sm py-2 px-1 sm:px-4"
            >
              <span className="hidden sm:inline">💰 Income</span>
              <span className="sm:hidden">💰</span>
            </TabsTrigger>
            <TabsTrigger 
              value="expense" 
              onClick={() => setFilter({ ...filter, type: "expense" })}
              className="text-xs sm:text-sm py-2 px-1 sm:px-4"
            >
              <span className="hidden sm:inline">💸 Expense</span>
              <span className="sm:hidden">💸</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-4">
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {filteredTransactions.length === 0 ? (
                <div className="text-center py-8 sm:py-12">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Calendar className="w-6 h-6 sm:w-8 sm:h-8 text-slate-400" />
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-base sm:text-lg font-medium">No transactions yet</p>
                  <p className="text-slate-400 dark:text-slate-500 text-xs sm:text-sm mt-2">Add your first transaction to get started</p>
                  <Button 
                    className="mt-4" 
                    onClick={() => setActiveTab("add")}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Transaction
                  </Button>
                </div>
              ) : (
                filteredTransactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-4 bg-gradient-to-r from-white to-slate-50 dark:from-slate-800 dark:to-slate-700 rounded-lg border border-slate-200 dark:border-slate-600 hover:shadow-md transition-all duration-200 gap-3 sm:gap-0"
                  >
                    <div className="flex items-center gap-3 sm:gap-4 flex-1">
                      <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        transaction.type === "income" 
                          ? "bg-emerald-100 dark:bg-emerald-900" 
                          : "bg-red-100 dark:bg-red-900"
                      }`}>
                        {transaction.type === "income" ? (
                          <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <TrendingDown className="w-4 h-4 sm:w-5 sm:h-5 text-red-600 dark:text-red-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-900 dark:text-white text-sm sm:text-base truncate">
                          {transaction.description}
                        </p>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <Badge variant="outline" className="text-xs">
                            {transaction.category}
                          </Badge>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {new Date(transaction.date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3">
                      <span className={`text-base sm:text-lg font-bold ${
                        transaction.type === "income" 
                          ? "text-emerald-600 dark:text-emerald-400" 
                          : "text-red-600 dark:text-red-400"
                      }`}>
                        {transaction.type === "income" ? "+" : "-"}{formatCurrency(transaction.amount)}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteTransaction(transaction.id)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 flex-shrink-0 w-8 h-8 sm:w-auto sm:h-auto p-1 sm:p-2"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 pb-20 lg:pb-0">
      {/* Enhanced Header */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                    AisaDev Record
                  </h1>
                  <p className="text-sm text-slate-600 dark:text-slate-400 hidden sm:block">Professional Financial Management</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700 px-3 py-2 rounded-lg">
                <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span className="text-sm font-medium text-blue-700 dark:text-blue-300">aisadev@example.com</span>
              </div>
              <Button variant="outline" size="sm" className="hidden lg:flex">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <Button variant="outline" size="sm" className="hidden lg:flex">
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
              <Badge variant="secondary" className="bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 border-0 hidden lg:flex">
                Pro Edition
              </Badge>
              <Button variant="destructive" size="sm" onClick={handleLogout} className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700">
                <LogOut className="w-4 h-4 mr-2 hidden sm:inline" />
                <span className="hidden sm:inline">Logout</span>
                <LogOut className="w-4 h-4 sm:hidden" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 lg:py-8">
        {/* Desktop Layout */}
        <div className="hidden lg:block">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              {renderDashboard()}
            </div>
            <div className="lg:col-span-1">
              {renderAddTransaction()}
            </div>
          </div>
        </div>

        {/* Mobile Layout */}
        <div className="lg:hidden">
          {activeTab === "dashboard" && renderDashboard()}
          {activeTab === "add" && renderAddTransaction()}
          {activeTab === "transactions" && renderTransactions()}
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-t border-slate-200 dark:border-slate-700 shadow-lg lg:hidden z-50">
        <div className="grid grid-cols-3 gap-1 p-2">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`flex flex-col items-center justify-center py-3 px-2 rounded-lg transition-all duration-200 ${
              activeTab === "dashboard"
                ? "bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Home className="w-5 h-5 mb-1" />
            <span className="text-xs font-medium">Dashboard</span>
          </button>
          
          <button
            onClick={() => setActiveTab("add")}
            className={`flex flex-col items-center justify-center py-3 px-2 rounded-lg transition-all duration-200 ${
              activeTab === "add"
                ? "bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Plus className="w-5 h-5 mb-1" />
            <span className="text-xs font-medium">Add</span>
          </button>
          
          <button
            onClick={() => setActiveTab("transactions")}
            className={`flex flex-col items-center justify-center py-3 px-2 rounded-lg transition-all duration-200 ${
              activeTab === "transactions"
                ? "bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <CreditCard className="w-5 h-5 mb-1" />
            <span className="text-xs font-medium">History</span>
          </button>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
