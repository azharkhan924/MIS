import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, BookOpen, Package, Layers } from 'lucide-react'
import { Button, Badge, EmptyState } from '@/components/ui/Primitives'
import { Modal } from '@/components/ui/Modal'
import * as libraryService from '@/services/libraryService'
import { ROLE_ACCENT } from '@/utils/roleConfig'

export function LibraryPage() {
  const accent = ROLE_ACCENT.ADMIN.accent
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<'books' | 'inventory'>('books')

  // Library Book state
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    title: '',
    author: '',
    isbn: '',
    status: 'AVAILABLE',
  })

  // Inventory Asset state
  const [assetModalOpen, setAssetModalOpen] = useState(false)
  const [assetForm, setAssetForm] = useState({
    name: '',
    category: 'IT Equipment',
    quantity: 1,
    condition: 'GOOD', // GOOD, DAMAGED, OUT_OF_STOCK
  })

  // Mock Inventory Assets data in local state
  const [inventoryAssets, setInventoryAssets] = useState<any[]>([
    { id: 'i1', name: 'Interactive Projector Kit', category: 'IT Equipment', quantity: 15, condition: 'GOOD' },
    { id: 'i2', name: 'Student Desk Bench Sets', category: 'Furniture', quantity: 120, condition: 'GOOD' },
    { id: 'i3', name: 'Physics Lab Test Tube Kits', category: 'Laboratory', quantity: 30, condition: 'GOOD' },
    { id: 'i4', name: 'Football & Goal Nets', category: 'Sports', quantity: 8, condition: 'DAMAGED' },
  ])

  // Queries
  const { data: books, isLoading } = useQuery({
    queryKey: ['books'],
    queryFn: libraryService.listBooks,
  })

  // Book Mutations
  const createMutation = useMutation({
    mutationFn: () => libraryService.createBook(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] })
      setModalOpen(false)
      setForm({
        title: '',
        author: '',
        isbn: '',
        status: 'AVAILABLE',
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => libraryService.deleteBook(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] })
    },
  })

  // Asset Actions
  function handleAddAsset(e: React.FormEvent) {
    e.preventDefault()
    const newAsset = {
      id: 'a_' + Date.now(),
      name: assetForm.name,
      category: assetForm.category,
      quantity: Number(assetForm.quantity),
      condition: assetForm.condition,
    }
    setInventoryAssets([...inventoryAssets, newAsset])
    setAssetModalOpen(false)
    setAssetForm({
      name: '',
      category: 'IT Equipment',
      quantity: 1,
      condition: 'GOOD',
    })
  }

  function handleDeleteAsset(id: string) {
    if (confirm('Delete this asset from inventory catalog?')) {
      setInventoryAssets(inventoryAssets.filter(item => item.id !== id))
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Library Catalog &amp; Inventory</h2>
          <p className="text-sm text-[var(--color-ink-muted)]">Manage registered books, author lists, school assets, and physical inventory items.</p>
        </div>
        {activeTab === 'books' ? (
          <Button accent={accent} onClick={() => setModalOpen(true)}>
            <Plus size={16} /> Add Book
          </Button>
        ) : (
          <Button accent={accent} onClick={() => setAssetModalOpen(true)}>
            <Plus size={16} /> Add Inventory Asset
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[var(--color-border)] gap-1">
        <button
          onClick={() => setActiveTab('books')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'books'
              ? 'border-[var(--color-admin)] text-[var(--color-admin)]'
              : 'border-transparent text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
          }`}
        >
          Library Book Catalog
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'inventory'
              ? 'border-[var(--color-admin)] text-[var(--color-admin)]'
              : 'border-transparent text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
          }`}
        >
          School Inventory &amp; Assets
        </button>
      </div>

      {/* BOOKS CATALOG TAB */}
      {activeTab === 'books' && (
        <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
          {isLoading ? (
            <div className="flex justify-center py-16">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-admin)] border-t-transparent" />
            </div>
          ) : !books || books.length === 0 ? (
            <div className="p-6">
              <EmptyState title="No books in library" body="Add your first book to build the school catalog." />
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                  <th className="px-4 py-3 font-medium">Book Details</th>
                  <th className="px-4 py-3 font-medium">Author</th>
                  <th className="px-4 py-3 font-medium">ISBN / ID</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr key={book.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 font-semibold text-[var(--color-ink)]">
                        <BookOpen size={15} className="text-slate-400" />
                        {book.title}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[var(--color-ink-muted)]">{book.author}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--color-ink-muted)]">{book.isbn}</td>
                    <td className="px-4 py-3">
                      <Badge tone={book.status === 'AVAILABLE' ? 'success' : 'neutral'}>
                        {book.status === 'AVAILABLE' ? 'Available' : 'Borrowed'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="secondary"
                        onClick={() => {
                          if (confirm(`Remove "${book.title}" from catalog?`)) {
                            deleteMutation.mutate(book.id)
                          }
                        }}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 size={13} className="text-rose-600" /> Remove
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* INVENTORY ASSETS TAB */}
      {activeTab === 'inventory' && (
        <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                <th className="px-4 py-3 font-medium">Asset / Item Name</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">In-Stock Quantity</th>
                <th className="px-4 py-3 font-medium">Condition Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {inventoryAssets.map((asset) => (
                <tr key={asset.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-[var(--color-ink)] flex items-center gap-2">
                    <Package size={15} className="text-slate-400" />
                    {asset.name}
                  </td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)] flex items-center gap-1.5 mt-0.5">
                    <Layers size={13} className="text-slate-400" />
                    {asset.category}
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-[var(--color-ink)]">{asset.quantity} units</td>
                  <td className="px-4 py-3">
                    <Badge
                      tone={
                        asset.condition === 'GOOD'
                          ? 'success'
                          : asset.condition === 'DAMAGED'
                          ? 'danger'
                          : 'neutral'
                      }
                    >
                      {asset.condition === 'GOOD' ? 'Good' : asset.condition === 'DAMAGED' ? 'Damaged' : 'Out of Stock'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button variant="secondary" onClick={() => handleDeleteAsset(asset.id)}>
                      <Trash2 size={13} className="text-rose-600" /> Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CREATE BOOK MODAL */}
      {modalOpen && (
        <Modal title="Add Book to Catalog" onClose={() => setModalOpen(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              createMutation.mutate()
            }}
            className="space-y-4"
          >
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Book Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="E.g., Introduction to Algorithms"
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Author Name</label>
              <input
                required
                value={form.author}
                onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))}
                placeholder="e.g. Thomas H. Cormen"
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">ISBN Number</label>
                <input
                  required
                  value={form.isbn}
                  onChange={(e) => setForm((f) => ({ ...f, isbn: e.target.value }))}
                  placeholder="e.g. 9780262033848"
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Initial Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none"
                >
                  <option value="AVAILABLE">Available</option>
                  <option value="BORROWED">Borrowed</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" accent={accent} disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Adding…' : 'Add Book'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* CREATE ASSET INVENTORY MODAL */}
      {assetModalOpen && (
        <Modal title="Add Inventory Asset Item" onClose={() => setAssetModalOpen(false)}>
          <form onSubmit={handleAddAsset} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Asset / Item Name</label>
              <input
                required
                value={assetForm.name}
                onChange={(e) => setAssetForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="E.g., Smart Classroom Interactive Boards"
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Category Type</label>
                <select
                  value={assetForm.category}
                  onChange={(e) => setAssetForm((f) => ({ ...f, category: e.target.value }))}
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none"
                >
                  <option value="IT Equipment">IT Equipment</option>
                  <option value="Furniture">Furniture</option>
                  <option value="Laboratory">Laboratory</option>
                  <option value="Sports">Sports</option>
                  <option value="Stationery">Stationery</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">In-Stock Quantity</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={assetForm.quantity}
                  onChange={(e) => setAssetForm((f) => ({ ...f, quantity: Number(e.target.value) }))}
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Item Condition Status</label>
              <select
                value={assetForm.condition}
                onChange={(e) => setAssetForm((f) => ({ ...f, condition: e.target.value }))}
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none"
              >
                <option value="GOOD">Good / Active</option>
                <option value="DAMAGED">Damaged / Needs repair</option>
                <option value="OUT_OF_STOCK">Out of Stock</option>
              </select>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" accent={accent}>
                Register Asset
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
