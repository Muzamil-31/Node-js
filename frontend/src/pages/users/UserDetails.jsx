import { useLocation, useParams } from 'react-router-dom'
import { useUser } from '@/hooks/useUsers'
import { useAuth } from '@/hooks/useAuth'
import { UserAvatar, Back, UserState } from '@/components/users/UserAvatar'
import { RoleBadge, StatusBadge } from '@/components/users/UserStatus'
import { DetailActions } from '@/components/users/UserActions'

export default function UserDetails() {
  const { id } = useParams()
  const { search } = useLocation()
  const { user } = useAuth()
  const query = useUser(id)
  const userData = query.data
  return <div className="learners">
    <title>User details · EduManage</title>
    <Back search={search} />
    <UserState query={query}>
      {userData && <section className="panel learner-profile" aria-label="User profile">
        <header>
          <UserAvatar name={userData.name} avatar={userData.avatar} size="xl" />
          <div>
            <h1>{userData.name}</h1>
            <p>{userData.email}</p>
          </div>
          {user.role === 'admin' && <DetailActions user={userData} search={search} />}
        </header>
        <dl className="learner-fields">
          <div><dt>Role</dt><dd><RoleBadge user={userData} /></dd></div>
          <div><dt>Status</dt><dd><StatusBadge user={userData} /></dd></div>
          <div><dt>User ID</dt><dd>{userData._id}</dd></div>
          {userData.avatar && <div><dt>Avatar</dt><dd><UserAvatar name={userData.name} avatar={userData.avatar} /></dd></div>}
        </dl>
      </section>}
    </UserState>
  </div>
}