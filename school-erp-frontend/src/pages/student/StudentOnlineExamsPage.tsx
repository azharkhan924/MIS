import { useState, useEffect } from 'react'
import { BookOpen, Clock, AlertTriangle, CheckCircle, Award } from 'lucide-react'
import { Button, Badge } from '@/components/ui/Primitives'

interface Question {
  q: string
  options: string[]
  answer: number
}

export function StudentOnlineExamsPage() {
  const [activeExam, setActiveExam] = useState<any>(null)
  const [currentQIndex, setCurrentQIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [timeLeft, setTimeLeft] = useState(1800) // 30 minutes
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(0)

  const activeExams = [
    { id: 'ex1', title: 'English Grammar Midterm', questionsCount: 5, duration: '30 mins', status: 'AVAILABLE' },
    { id: 'ex2', title: 'Mathematics Algebra Quiz', questionsCount: 5, duration: '20 mins', status: 'COMPLETED', score: '80%' },
  ]

  const examQuestions: Question[] = [
    {
      q: 'Which of the following is a noun in the sentence: "The happy boy ran quickly to school"?',
      options: ['happy', 'boy', 'ran', 'quickly'],
      answer: 1,
    },
    {
      q: 'Identify the correct spelling of the following word:',
      options: ['Receive', 'Recieve', 'Receve', 'Recive'],
      answer: 0,
    },
    {
      q: 'Select the synonym for "Excellence":',
      options: ['Mediocrity', 'Integrity', 'Superiority', 'Discipline'],
      answer: 2,
    },
    {
      q: 'Choose the antonym for "Integrity":',
      options: ['Dishonesty', 'Morality', 'Wisdom', 'Character'],
      answer: 0,
    },
    {
      q: 'What type of conjunction is "because" in the sentence: "I stayed home because it was raining"?',
      options: ['Coordinating', 'Subordinating', 'Correlative', 'None'],
      answer: 1,
    },
  ]

  useEffect(() => {
    if (!activeExam || submitted) return
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          handleSubmit()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [activeExam, submitted])

  function formatTime(sec: number) {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${m}:${s < 10 ? '0' : ''}${s}`
  }

  function handleStart(exam: any) {
    setActiveExam(exam)
    setCurrentQIndex(0)
    setAnswers({})
    setTimeLeft(1800)
    setSubmitted(false)
  }

  function handleSubmit() {
    let correct = 0
    examQuestions.forEach((q, idx) => {
      if (answers[idx] === q.answer) {
        correct++
      }
    })
    setScore(correct)
    setSubmitted(true)
  }

  if (activeExam) {
    return (
      <div className="space-y-5 font-sans text-[var(--color-ink)] min-h-[500px]">
        {/* Exam Console Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
          <div>
            <h2 className="font-[var(--font-display)] text-lg font-bold text-[#071D3A]">{activeExam.title}</h2>
            <p className="text-xs text-[var(--color-ink-muted)]">Read each question carefully and select your answer.</p>
          </div>
          <div className="flex items-center gap-3 bg-rose-50 border border-rose-200 px-4 py-2 rounded-xl text-rose-700 font-mono font-bold text-sm">
            <Clock size={16} className="animate-spin" /> {formatTime(timeLeft)}
          </div>
        </div>

        {submitted ? (
          /* Results Dashboard */
          <div className="max-w-md mx-auto bg-white border border-[var(--color-border)] rounded-2xl p-8 text-center shadow-md space-y-4">
            <Award size={48} className="text-[#C89A2B] mx-auto" />
            <h3 className="font-[var(--font-display)] text-xl font-bold text-[#071D3A]">Exam Submitted Successfully</h3>
            <p className="text-sm text-[var(--color-ink-muted)]">Your responses have been graded automatically.</p>
            <div className="bg-slate-50 border border-[var(--color-border)] p-4 rounded-xl">
              <div className="text-xs text-[var(--color-ink-muted)] uppercase tracking-wider font-bold">Your Score</div>
              <div className="text-3xl font-extrabold text-[#071D3A] mt-1">{score} / {examQuestions.length}</div>
              <div className="text-xs text-emerald-600 font-semibold mt-1">({(score / examQuestions.length) * 100}% Marks) — PASSED</div>
            </div>
            <div className="pt-2">
              <Button accent="#071D3A" onClick={() => setActiveExam(null)}>
                Back to Exams List
              </Button>
            </div>
          </div>
        ) : (
          /* Exam Body Console */
          <div className="grid lg:grid-cols-4 gap-5">
            {/* Question card */}
            <div className="lg:col-span-3 bg-white border border-[var(--color-border)] rounded-2xl p-6 shadow-sm flex flex-col justify-between min-h-[300px]">
              <div>
                <span className="bg-[#FFF9EF] border border-[#C89A2B]/40 text-[#9A7620] font-bold text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider">
                  Question {currentQIndex + 1} of {examQuestions.length}
                </span>
                <h4 className="font-semibold text-sm mt-4 text-[var(--color-ink)] leading-relaxed">
                  {examQuestions[currentQIndex].q}
                </h4>

                <div className="mt-6 space-y-3">
                  {examQuestions[currentQIndex].options.map((opt, idx) => {
                    const isSelected = answers[currentQIndex] === idx
                    return (
                      <button
                        key={idx}
                        onClick={() => setAnswers({ ...answers, [currentQIndex]: idx })}
                        className={`w-full text-left rounded-xl border p-4 text-xs font-semibold transition ${
                          isSelected
                            ? 'border-[#071D3A] bg-[#FFF9EF]/20 text-[#071D3A]'
                            : 'border-[var(--color-border)] hover:bg-slate-50'
                        }`}
                      >
                        <span className="inline-block w-6 h-6 rounded-full border border-slate-300 text-center leading-5 mr-3">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        {opt}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Console navigation */}
              <div className="flex justify-between items-center border-t pt-4 mt-6">
                <Button
                  variant="secondary"
                  disabled={currentQIndex === 0}
                  onClick={() => setCurrentQIndex(currentQIndex - 1)}
                >
                  Previous
                </Button>
                {currentQIndex === examQuestions.length - 1 ? (
                  <Button accent="var(--color-student)" onClick={handleSubmit}>
                    Submit Assessment
                  </Button>
                ) : (
                  <Button accent="var(--color-student)" onClick={() => setCurrentQIndex(currentQIndex + 1)}>
                    Next Question
                  </Button>
                )}
              </div>
            </div>

            {/* Question palette grid */}
            <div className="border border-[var(--color-border)] bg-slate-50 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
              <div>
                <h5 className="font-bold text-[10px] uppercase tracking-wider text-[var(--color-ink-muted)] mb-3">
                  Question Palette
                </h5>
                <div className="grid grid-cols-5 gap-2">
                  {examQuestions.map((_, idx) => {
                    const answered = answers[idx] !== undefined
                    const active = currentQIndex === idx
                    return (
                      <button
                        key={idx}
                        onClick={() => setCurrentQIndex(idx)}
                        className={`w-8 h-8 rounded-lg text-xs font-bold border transition ${
                          active
                            ? 'bg-[#C89A2B] border-[#C89A2B] text-[#071D3A]'
                            : answered
                            ? 'bg-[#071D3A] border-[#071D3A] text-white'
                            : 'bg-white border-[var(--color-border)] text-[var(--color-ink-muted)] hover:bg-slate-100'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="border-t pt-3 mt-4 text-[9px] text-[var(--color-ink-muted)] space-y-1.5 font-medium">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded bg-[#071D3A]"></span> Answered
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded bg-[#C89A2B]"></span> Active
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded bg-white border"></span> Unanswered
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Online Examinations</h2>
        <p className="text-sm text-[var(--color-ink-muted)]">Attempt live MCQ school assessments and quizzes online.</p>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
              <th className="px-4 py-3 font-medium">Assessment Title</th>
              <th className="px-4 py-3 font-medium">Questions</th>
              <th className="px-4 py-3 font-medium">Exam Duration</th>
              <th className="px-4 py-3 font-medium">Status / Score</th>
              <th className="px-4 py-3 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {activeExams.map((exam) => (
              <tr key={exam.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 font-semibold text-[var(--color-ink)]">
                    <BookOpen size={15} className="text-slate-400" />
                    {exam.title}
                  </div>
                </td>
                <td className="px-4 py-3 text-[var(--color-ink-muted)] font-mono text-xs">{exam.questionsCount} MCQs</td>
                <td className="px-4 py-3 text-[var(--color-ink-muted)] font-mono text-xs">{exam.duration}</td>
                <td className="px-4 py-3">
                  {exam.status === 'COMPLETED' ? (
                    <Badge tone="success">Graded: {exam.score}</Badge>
                  ) : (
                    <Badge tone="warning">Available</Badge>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  {exam.status === 'AVAILABLE' ? (
                    <Button accent="var(--color-student)" onClick={() => handleStart(exam)}>
                      Start Exam
                    </Button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                      <CheckCircle size={14} /> Completed
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
