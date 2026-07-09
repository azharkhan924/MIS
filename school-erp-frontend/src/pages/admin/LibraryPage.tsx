import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, BookOpen } from 'lucide-react'
import { Button, Badge, EmptyState } from '@/components/ui/Primitives'
import { Modal } from '@/components/ui/Modal'
import * as libraryService from '@/services/libraryService'
import { ROLE_ACCENT } from '@/utils/roleConfig'

export function LibraryPage() {
  const accent = ROLE_ACCENT.ADMIN.accent
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    title: '',
    author: '',
    isbn: '',
    status: 'AVAILABLE',
  })

  const { data: books, isLoading } = useQuery({
    queryKey: ['books'],
    queryFn: libraryService.listBooks,
  })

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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Library Catalog</h2>
          <p className="text-sm text-[var(--color-ink-muted)]">Track book inventories, codes, and borrow statuses.</p>
        </div>
        <Button accent={accent} onClick={() => setModalOpen(true)}>
          <Plus size={16} /> Add Book
        </Button>
      </div>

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
    </div>
  )
}
