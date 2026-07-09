import { useQuery } from '@tanstack/react-query'
import { Award, Calendar, Download } from 'lucide-react'
import { Button, EmptyState } from '@/components/ui/Primitives'
import * as studentService from '@/services/studentService'
import * as certificateService from '@/services/certificateService'

export function StudentCertificatesPage() {
  const { data: profile } = useQuery({
    queryKey: ['student-profile-certificates'],
    queryFn: studentService.getMyProfile,
  })

  const { data: certs, isLoading } = useQuery({
    queryKey: ['certificates-student', profile?.id],
    queryFn: () => certificateService.listCertificatesForStudent(profile!.id),
    enabled: !!profile?.id,
  })

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">My Certificates</h2>
        <p className="text-sm text-[var(--color-ink-muted)]">View and download your academic, sports, and co-curricular certificates.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {isLoading ? (
          <div className="flex justify-center py-16 col-span-2">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" />
          </div>
        ) : !certs || certs.length === 0 ? (
          <div className="p-6 col-span-2">
            <EmptyState title="No certificates issued yet" body="Your achievements and awards certificates will show up here once issued by the school admin." />
          </div>
        ) : (
          certs.map((cert) => (
            <div
              key={cert.id}
              className="flex flex-col justify-between rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)] hover:border-slate-300 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="flex items-center gap-1.5 font-semibold text-[var(--color-ink)]">
                    <Award size={18} className="text-amber-500" />
                    {cert.title}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-[var(--color-ink-muted)]">
                    <Calendar size={12} /> {cert.issueDate}
                  </span>
                </div>
                <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed whitespace-pre-line">
                  {cert.description || 'Certificate of Merit & Excellence'}
                </p>
              </div>

              <div className="flex justify-end border-t border-[var(--color-border)] mt-4 pt-3">
                <Button
                  accent="var(--color-student)"
                  onClick={() => {
                    alert(`Downloading certificate: ${cert.title}`)
                  }}
                >
                  <Download size={14} /> Download Certificate
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
