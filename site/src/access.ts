import type { Access, FieldAccess, Where } from 'payload'

type AnyUser = { role?: string | null; departments?: unknown[] | null } | null | undefined

export const isAdmin = (user: AnyUser) => user?.role === 'admin'

/** Department IDs an editor is allowed to manage. */
export const userDepartmentIds = (user: AnyUser): (string | number)[] =>
  (user?.departments ?? []).map((d) =>
    typeof d === 'object' && d !== null ? (d as { id: string | number }).id : (d as string | number),
  )

export const adminsOnly: Access = ({ req: { user } }) => isAdmin(user)
export const adminsOnlyField: FieldAccess = ({ req: { user } }) => isAdmin(user)
export const loggedIn: Access = ({ req: { user } }) => Boolean(user)
export const anyone: Access = () => true

/** Public sees published items only; logged-in staff see drafts too. */
export const publishedOrStaff: Access = ({ req: { user } }) => {
  if (user) return true
  return { _status: { equals: 'published' } } as Where
}

/** Admins: everything. Editors: only documents in their departments. */
export const departmentScoped: Access = ({ req: { user } }) => {
  if (!user) return false
  if (isAdmin(user)) return true
  return { department: { in: userDepartmentIds(user) } } as Where
}

export const departmentScopedCreate: Access = ({ req: { user }, data }) => {
  if (!user) return false
  if (isAdmin(user)) return true
  const ids = userDepartmentIds(user)
  if (!data?.department) return ids.length > 0
  const dept = typeof data.department === 'object' ? data.department.id : data.department
  return ids.map(String).includes(String(dept))
}
