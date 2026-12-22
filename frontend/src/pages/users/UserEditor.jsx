import { useLocation, useParams } from 'react-router-dom'
import { useUser } from '@/hooks/useUsers'
import { PageHeader } from '@/components/common/Feedback'
import { UserState } from '@/components/users/UserAvatar'
import { UserForm } from '@/components/users/UserForm'

export default function UserEditor() {
  const { id } = useParams()
  const { search } = useLocation()
  const query = useUser(id)
  const title = id ? 'Edit user' : 'Add user'
  return <div className="learners">
    <title>{title + ' · EduManage'}</title>
    <PageHeader title={title} description={id ? 'Edit name and email here. Account status is managed in the directory.' : 'Name, email and password are required. Role and active status are optional.'} />
    {id ? (
      <UserState query={query}>
        {query.data && <UserForm key={id} user={query.data} search={search} />}
      </UserState>
    ) : (
      <UserForm search={search} />
    )}
  </div>
}
