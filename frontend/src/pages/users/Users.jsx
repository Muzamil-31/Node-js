import { useMemo, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { Users as UsersIcon, Plus, Shield, UserCheck } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useUsers, useUserCount, useUserStat } from "@/hooks/useUsers";
import { changeParams, parseFilters, toListParams } from "@/utils/userFilters";
import { EmptyState, PageHeader } from "@/components/common/Feedback";
import { Button } from "@/components/ui/shadcn/button";
import { UserFilters } from "@/components/users/UserFilters";
import { UserPagination } from "@/components/users/UserPagination";
import { UserTable } from "@/components/users/UserTable";
import { UserState } from "@/components/users/UserAvatar";
import {
  DeleteUserDialog,
  SetActiveDialog,
} from "@/components/users/UserActions";

export default function Users() {
  const { user } = useAuth();
  const admin = user?.role === "admin";
  const [params, setParams] = useSearchParams();
  const [target, setTarget] = useState(null);
  const [toggleTarget, setToggleTarget] = useState(null);
  const search = params.size ? "?" + params.toString() : "";
  const filters = useMemo(() => parseFilters(params), [params]);
  const listParams = useMemo(() => toListParams(filters), [filters]);
  const total = useUserCount();
  const active = useUserCount(true);
  const admins = useUserStat({ role: "admin" });
  const query = useUsers(listParams);
  const view = useMemo(
    () => ({
      rows: query.data?.data ?? [],
      total: query.data?.pagination?.total ?? 0,
      page: query.data?.pagination?.page ?? 1,
      pages: query.data?.pagination?.pages ?? 1,
      size: filters.size,
      start: ((query.data?.pagination?.page ?? 1) - 1) * filters.size,
      ...filters,
    }),
    [query.data, filters],
  );
  function change(patch) {
    setParams(
      (prev) =>
        changeParams(prev, patch),
      { replace: true, preventScrollReset: true },
    );
  }
  function clear() {
    change({ name: "", email: "", role: "", isActive: "" });
  }

  if (query.isSuccess && view.pages > 0 && view.page > view.pages) {
    return <Navigate replace to={'?' + changeParams(params, { page: view.pages })} />
  }
  return (
    <div className="learners">
      <title>Users · EduManage</title>
      <PageHeader
        title="Users"
        description="Manage user accounts and access permissions"
        actions={
          admin && (
            <Button asChild className="learner-primary">
              <Link to={"/users/new" + search}>
                <Plus />
                Add user
              </Link>
            </Button>
          )
        }
      />
      <UserState query={query}>
        <section className="panel learner-results" aria-label="Directory">
          <div className="learner-summary">
            <div className="panel">
              <span className="icon-tile">
                <UsersIcon size={19} />
              </span>
              <div>
                <p>Total users</p>
                <strong>{total.data ?? "—"}</strong>
              </div>
            </div>
            <div className="panel">
              <span className="icon-tile">
                <UserCheck size={19} />
              </span>
              <div>
                <p>Active users</p>
                <strong>{active.data ?? "—"}</strong>
              </div>
            </div>
            <div className="panel">
              <span className="icon-tile">
                <Shield size={19} />
              </span>
              <div>
                <p>Administrators</p>
                <strong>
                  {admins.data ?? "—"}
                </strong>
              </div>
            </div>
          </div>
          <UserFilters key={JSON.stringify([view.name, view.email])} view={view} change={change} clear={clear} />
          {total.data === 0 ? (
            <EmptyState
              title="No users yet"
              description="User accounts will appear here."
            />
          ) : !view.total ? (
            <EmptyState
              title="No matching users"
              description="Try a different name, email or filter."
              action={
                <Button variant="outline" onClick={clear}>
                  Show all users
                </Button>
              }
            />
          ) : (
            <>
              <UserTable
                view={view}
                admin={admin}
                search={search}
                change={change}
                onDelete={(user) => setTarget(user)}
                onToggle={(user) => setToggleTarget(user)}
              />
              <UserPagination view={view} change={change} />
            </>
          )}
        </section>
        {admin && target && (
          <DeleteUserDialog
            user={target}
            onClose={() => setTarget(null)}
            onDeleted={() => setTarget(null)}
          />
        )}
        {admin && toggleTarget && (
          <SetActiveDialog
            user={toggleTarget}
            isActive={!toggleTarget.isActive}
            onClose={() => setToggleTarget(null)}
            onChanged={() => setToggleTarget(null)}
          />
        )}
      </UserState>
    </div>
  );
}
