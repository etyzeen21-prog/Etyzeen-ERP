import React, { useEffect, useMemo, useState } from 'react';
import dummyExpenses from '../data/dummyExpenses.json';
import { Plus, Edit, Trash2, Search, Download } from 'lucide-react';
import { CSVLink } from 'react-csv';

const PengeluaranContent = ({ theme }) => {
  const [expenses, setExpenses] = useState(dummyExpenses);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [dateRange, setDateRange] = useState({ start: null, end: null });
  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [formData, setFormData] = useState({
    date: '',
    description: '',
    amount: '',
    category: '',
    reference: '',
  });

  const categories = [...new Set(expenses.map(expense => expense.category))];

  const filteredExpenses = useMemo(() => {
    return expenses.filter(expense => {
      const matchesSearch =
        expense.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        expense.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        expense.reference.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || expense.category === selectedCategory;
      const expenseDate = new Date(expense.date);
      const matchesDate =
        (!dateRange.start || expenseDate >= dateRange.start) &&
        (!dateRange.end || expenseDate <= dateRange.end);
      return matchesSearch && matchesCategory && matchesDate;
    });
  }, [expenses, searchTerm, selectedCategory, dateRange]);

  const prepareCSVData = () => {
    const headers = ['Date', 'Description', 'Amount', 'Category', 'Reference'];
    const data = filteredExpenses.map(expense => [
      new Date(expense.date).toLocaleDateString(),
      expense.description,
      expense.amount,
      expense.category,
      expense.reference,
    ]);
    return [headers, ...data];
  };

  const totalAmount = filteredExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingExpense) {
      setExpenses(expenses.map(exp => exp.id === editingExpense.id ? { ...formData, id: editingExpense.id } : exp));
      setEditingExpense(null);
    } else {
      const newExpense = { ...formData, id: Date.now() };
      setExpenses([...expenses, newExpense]);
    }
    setFormData({ date: '', description: '', amount: '', category: '', reference: '' });
    setShowForm(false);
  };

  const handleEdit = (expense) => {
    setEditingExpense(expense);
    setFormData(expense);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    setExpenses(expenses.filter(exp => exp.id !== id));
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setDateRange({ start: null, end: null });
  };

  return (
    <div className="p-6" style={{ backgroundColor: theme?.background }}>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold" style={{ color: theme.text }}>Pengeluaran Management</h1>

          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors"
            style={{ backgroundColor: theme.accent, color: theme.background }}
          >
            <Plus size={16} />
            Add Expense
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="p-4 rounded-lg shadow" style={{ backgroundColor: theme.secondary }}>
            <h3 className="text-lg font-semibold mb-2" style={{ color: theme.text }}>Total Expenses</h3>
            <p className="text-2xl font-bold" style={{ color: theme.accent }}>
              Rp {totalAmount.toLocaleString()}
            </p>
          </div>

          <div className="p-4 rounded-lg shadow" style={{ backgroundColor: theme.secondary }}>
            <h3 className="text-lg font-semibold mb-2" style={{ color: theme.text }}>Number of Expenses</h3>
            <p className="text-2xl font-bold" style={{ color: theme.text }}>{filteredExpenses.length}</p>
          </div>

          <div className="p-4 rounded-lg shadow" style={{ backgroundColor: theme.secondary }}>
            <h3 className="text-lg font-semibold mb-2" style={{ color: theme.text }}>Average Expense</h3>
            <p className="text-2xl font-bold" style={{ color: theme.text }}>
              Rp {(totalAmount / filteredExpenses.length || 0).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2"
                size={16}
                style={{ color: theme.accent }}
              />
              <input
                type="text"
                placeholder="Search expenses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none"
                style={{
                  backgroundColor: theme.background,
                  color: theme.text,
                  borderColor: theme.special,
                }}
              />
            </div>
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:outline-none"
            style={{
              backgroundColor: theme.background,
              color: theme.text,
              borderColor: theme.special,
            }}
          >
            <option value="all">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>

          <div className="flex gap-2">
            <input
              type="date"
              value={dateRange.start ? dateRange.start.toISOString().slice(0, 10) : ''}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value ? new Date(e.target.value) : null })}
              className="px-4 py-2 border rounded-lg focus:outline-none"
              style={{
                backgroundColor: theme.background,
                color: theme.text,
                borderColor: theme.special,
              }}
            />
            <input
              type="date"
              value={dateRange.end ? dateRange.end.toISOString().slice(0, 10) : ''}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value ? new Date(e.target.value) : null })}
              className="px-4 py-2 border rounded-lg focus:outline-none"
              style={{
                backgroundColor: theme.background,
                color: theme.text,
                borderColor: theme.special,
              }}
            />
          </div>

          <button
            onClick={resetFilters}
            className="px-4 py-2 rounded-lg hover:opacity-90 transition-colors"
            style={{ backgroundColor: theme.secondary, color: theme.text }}
          >
            Reset Filters
          </button>

          <CSVLink data={prepareCSVData()} filename="pengeluaran.csv">
            <button
              className="flex items-center gap-2 px-4 py-2 rounded-lg hover:opacity-90 transition-colors"
              style={{ backgroundColor: theme.accent, color: theme.background }}
            >
              <Download size={16} />
              Export CSV
            </button>
          </CSVLink>
        </div>

        <div className="rounded-lg shadow mb-6" style={{ backgroundColor: theme.secondary }}>
          <div className="p-4 border-b" style={{ borderColor: theme.special }}>
            <h2 className="text-xl font-semibold" style={{ color: theme.text }}>Expense List</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead style={{ backgroundColor: theme.background }}>
                <tr>
                  <th className="px-4 py-3 text-left" style={{ color: theme.accent }}>Date</th>
                  <th className="px-4 py-3 text-left" style={{ color: theme.accent }}>Description</th>
                  <th className="px-4 py-3 text-left" style={{ color: theme.accent }}>Amount</th>
                  <th className="px-4 py-3 text-left" style={{ color: theme.accent }}>Category</th>
                  <th className="px-4 py-3 text-left" style={{ color: theme.accent }}>Reference</th>
                  <th className="px-4 py-3 text-left" style={{ color: theme.accent }}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredExpenses.map(expense => (
                  <tr
                    key={expense.id}
                    style={{ borderBottom: `1px solid ${theme.special}` }}
                  >
                    <td className="px-4 py-3" style={{ color: theme.text }}>{new Date(expense.date).toLocaleDateString()}</td>
                    <td className="px-4 py-3" style={{ color: theme.text }}>{expense.description}</td>
                    <td className="px-4 py-3" style={{ color: theme.text }}>Rp {parseFloat(expense.amount).toLocaleString()}</td>
                    <td className="px-4 py-3" style={{ color: theme.text }}>{expense.category}</td>
                    <td className="px-4 py-3" style={{ color: theme.text }}>{expense.reference}</td>

                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(expense)}
                          className="p-1"
                          style={{ color: theme.accent }}
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(expense.id)}
                          className="p-1"
                          style={{ color: theme.text }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="p-6 rounded-lg shadow-lg w-full max-w-md" style={{ backgroundColor: theme.background }}>
              <h2 className="text-xl font-semibold mb-4" style={{ color: theme.text }}>
                {editingExpense ? 'Edit Expense' : 'Add Expense'}
              </h2>

              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1" style={{ color: theme.text }}>Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none"
                    style={{
                      backgroundColor: theme.background,
                      color: theme.text,
                      borderColor: theme.special,
                    }}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1" style={{ color: theme.text }}>Description</label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none"
                    style={{
                      backgroundColor: theme.background,
                      color: theme.text,
                      borderColor: theme.special,
                    }}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1" style={{ color: theme.text }}>Amount</label>
                  <input
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none"
                    style={{
                      backgroundColor: theme.background,
                      color: theme.text,
                      borderColor: theme.special,
                    }}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1" style={{ color: theme.text }}>Category</label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none"
                    style={{
                      backgroundColor: theme.background,
                      color: theme.text,
                      borderColor: theme.special,
                    }}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1" style={{ color: theme.text }}>Reference</label>
                  <input
                    type="text"
                    value={formData.reference}
                    onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none"
                    style={{
                      backgroundColor: theme.background,
                      color: theme.text,
                      borderColor: theme.special,
                    }}
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 rounded-lg transition-colors"
                    style={{ backgroundColor: theme.accent, color: theme.background }}
                  >
                    {editingExpense ? 'Update' : 'Add'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEditingExpense(null);
                      setFormData({ date: '', description: '', amount: '', category: '', reference: '' });
                    }}
                    className="flex-1 px-4 py-2 rounded-lg transition-colors"
                    style={{ backgroundColor: theme.secondary, color: theme.text }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PengeluaranContent;
