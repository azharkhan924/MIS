import { apiClient } from '@/services/apiClient'

export interface BookItem {
  id: string
  title: string
  author: string
  isbn: string
  status: string
}

export async function listBooks(): Promise<BookItem[]> {
  const { data } = await apiClient.get<BookItem[]>('/books')
  return data
}

export async function createBook(input: { title: string; author: string; isbn: string; status: string }): Promise<BookItem> {
  const { data } = await apiClient.post<BookItem>('/books', input)
  return data
}

export async function deleteBook(id: string): Promise<void> {
  await apiClient.delete(`/books/${id}`)
}
