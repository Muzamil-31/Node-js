import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Check, Mail, UserRound, BookOpen } from 'lucide-react'
import { studentSchema } from '@/schemas/student'
import { useStudentMutation } from '@/hooks/useStudents'
import { errorMessage } from '@/services/api'
import { Field } from '@/components/common/Fields'
import { Button } from '@/components/ui/shadcn/button'

export function StudentForm({ student, search }) {
  const navigate = useNavigate()
  const { submit, busy } = useStudentMutation()
  const { register, handleSubmit, setError, formState: { errors } } = useForm({
    resolver: zodResolver(studentSchema), mode: 'onTouched',
    defaultValues: {
      name: student?.name ?? '', email: student?.email ?? '', course: student?.course ?? '',
      age: student?.age ?? '', gpa: student?.gpa ?? '',
    },
  })
  function save(values) {
    submit({ operation: student ? 'update' : 'create', id: student?._id, values }, {
      onSuccess: saved => {
        if (!saved) return
        toast.success(student ? 'Student updated' : 'Student created')
        navigate('/students/' + saved._id + search, { replace: true })
      },
      onError: error => {
        const status = error.response?.status
        if (status === 403) return navigate('/403', { replace: true })
        if (status === 409) return setError('email', { message: 'This email is already registered.' }, { shouldFocus: true })
        setError('root.server', { message: errorMessage(error) })
      },
    })
  }
  const field = name => ({ ...register(name), error: errors[name]?.message, readOnly: busy, required: name !== 'gpa' })
  return <form className="panel learner-form" noValidate onSubmit={handleSubmit(save)} aria-busy={busy}>
    <fieldset>
      <legend>Personal details</legend>
      <Field label="Full name" icon={UserRound} maxLength={50} {...field('name')} />
      <Field label="Email address" type="email" icon={Mail} {...field('email')} />
      <Field label="Age" inputMode="numeric" hint="16 to 100 years" {...field('age')} />
    </fieldset>
    <fieldset>
      <legend>Academic details</legend>
      <Field label="Course" icon={BookOpen} {...field('course')} />
      <Field label="GPA (optional)" inputMode="decimal" hint="0 to 4. Leave blank for no recorded GPA." {...field('gpa')} />
    </fieldset>
    {errors.root?.server && <p className="text-destructive" role="alert">{errors.root.server.message}</p>}
    <footer>
      {!busy && <Button asChild variant="outline"><Link to={'/students' + (student ? '/' + student._id : '') + search}>Cancel</Link></Button>}
      <Button type="submit" className="learner-primary" disabled={busy}><Check />
        {busy ? 'Saving…' : student ? 'Save changes' : 'Create student'}
      </Button>
    </footer>
  </form>
}
