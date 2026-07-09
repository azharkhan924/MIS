import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/Primitives'
import type { Student } from '@/types'
import { ALL_GRADES } from '@/utils/roleConfig'

const studentSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  admissionNo: z.string().optional(),
  grade: z.string().min(1, 'Select a grade'),
  section: z.string().min(1, 'Select a section'),
  gender: z.enum(['Male', 'Female', 'Other']),
  dob: z.string().min(1, 'Date of birth is required'),
  guardianName: z.string().min(2, "Guardian name is required"),
  guardianPhone: z.string().min(10, 'Enter a valid phone number'),
  email: z.string().email('Enter a valid email'),
  address: z.string().min(5, 'Address is required'),
  status: z.enum(['ACTIVE', 'INACTIVE', 'ALUMNI']),
})

export type StudentFormValues = z.infer<typeof studentSchema>

export function StudentForm({
  defaultValues,
  onSubmit,
  submitting,
  accent,
}: {
  defaultValues?: Partial<Student>
  onSubmit: (values: StudentFormValues) => void
  submitting: boolean
  accent: string
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      name: defaultValues?.name ?? '',
      admissionNo: defaultValues?.admissionNo ?? '',
      grade: defaultValues?.grade ?? '',
      section: defaultValues?.section ?? '',
      gender: defaultValues?.gender ?? 'Male',
      dob: defaultValues?.dob ?? '',
      guardianName: defaultValues?.guardianName ?? '',
      guardianPhone: defaultValues?.guardianPhone ?? '',
      email: defaultValues?.email ?? '',
      address: defaultValues?.address ?? '',
      status: defaultValues?.status ?? 'ACTIVE',
    },
  })

  const inputClass = 'w-full rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--color-border-strong)] focus:ring-2 focus:ring-slate-100'
  const errClass = 'mt-1 text-xs text-rose-600'
  const labelClass = 'mb-1 block text-xs font-medium text-[var(--color-ink-muted)]'

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className={labelClass}>Full Name</label>
          <input {...register('name')} className={inputClass} placeholder="Ahmed Khan" />
          {errors.name && <p className={errClass}>{errors.name.message}</p>}
        </div>

        <div>
          <label className={labelClass}>Admission No.</label>
          {defaultValues?.id ? (
            <input {...register('admissionNo')} className="w-full rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 py-2 text-sm outline-none text-[var(--color-ink-muted)] cursor-not-allowed" disabled />
          ) : (
            <input className="w-full rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 py-2 text-sm outline-none text-[var(--color-ink-muted)] cursor-not-allowed" value="Auto-generated" disabled />
          )}
        </div>

        <div>
          <label className={labelClass}>Gender</label>
          <select {...register('gender')} className={inputClass}>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>Grade</label>
          <select {...register('grade')} className={inputClass}>
            <option value="">Select</option>
            {ALL_GRADES.map((g) => (
              <option key={g} value={g}>Grade {g}</option>
            ))}
          </select>
          {errors.grade && <p className={errClass}>{errors.grade.message}</p>}
        </div>

        <div>
          <label className={labelClass}>Section</label>
          <select {...register('section')} className={inputClass}>
            <option value="">Select</option>
            {['A', 'B', 'C'].map((s) => (
              <option key={s} value={s}>Section {s}</option>
            ))}
          </select>
          {errors.section && <p className={errClass}>{errors.section.message}</p>}
        </div>

        <div>
          <label className={labelClass}>Date of Birth</label>
          <input type="date" {...register('dob')} className={inputClass} />
          {errors.dob && <p className={errClass}>{errors.dob.message}</p>}
        </div>

        <div>
          <label className={labelClass}>Status</label>
          <select {...register('status')} className={inputClass}>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="ALUMNI">Alumni</option>
          </select>
        </div>

        <div className="col-span-2">
          <label className={labelClass}>Guardian Name</label>
          <input {...register('guardianName')} className={inputClass} placeholder="Imran Khan" />
          {errors.guardianName && <p className={errClass}>{errors.guardianName.message}</p>}
        </div>

        <div>
          <label className={labelClass}>Guardian Phone</label>
          <input {...register('guardianPhone')} className={inputClass} placeholder="+91 9876543210" />
          {errors.guardianPhone && <p className={errClass}>{errors.guardianPhone.message}</p>}
        </div>

        <div>
          <label className={labelClass}>Email</label>
          <input {...register('email')} className={inputClass} placeholder="student@minhaschool.edu" />
          {errors.email && <p className={errClass}>{errors.email.message}</p>}
        </div>

        <div className="col-span-2">
          <label className={labelClass}>Address</label>
          <textarea {...register('address')} rows={2} className={inputClass} placeholder="Street, Sector, City" />
          {errors.address && <p className={errClass}>{errors.address.message}</p>}
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="submit" accent={accent} disabled={submitting}>
          {submitting ? 'Saving…' : 'Save Student'}
        </Button>
      </div>
    </form>
  )
}
