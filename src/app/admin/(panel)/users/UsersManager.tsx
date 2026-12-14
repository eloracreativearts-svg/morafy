'use client'

import { useActionState } from 'react'
import { ROLE_KEYS, ROLES, type Role } from '@/lib/roles'
import { addUserAction, deleteUserAction, resetPasswordAction, updateUserAction, type ActionResult } from '../../actions'
import styles from '../../admin.module.css'

type UserRow = { id: string; email: string; name: string; roles: Role[]; active: boolean; createdAt: string | null; lastLoginAt: string | null }

const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) : 'Never')

function Msg({ state }: { state: ActionResult | null }) {
  if (!state?.message) return null
  return (
    <p className={state.ok ? styles.msgOk : styles.msgErr} role="status">
      {state.message}
    </p>
  )
}

function RolePicker({ selected, idPrefix }: { selected: Role[]; idPrefix: string }) {
  return (
    <fieldset className={styles.roleList}>
      <legend>Roles</legend>
      {ROLE_KEYS.map((r) => (
        <label key={r} className={styles.roleOption} htmlFor={`${idPrefix}-${r}`}>
          <input id={`${idPrefix}-${r}`} type="checkbox" name="roles" value={r} defaultChecked={selected.includes(r)} />
          <span>
            <strong>{ROLES[r].label}</strong>
            <small>{ROLES[r].description}</small>
          </span>
        </label>
      ))}
    </fieldset>
  )
}

function UserCard({ user, isMe }: { user: UserRow; isMe: boolean }) {
  const [saved, saveAction, saving] = useActionState(updateUserAction, null)
  const [reset, resetAction, resetting] = useActionState(resetPasswordAction, null)
  const [removed, deleteAction, deleting] = useActionState(deleteUserAction, null)
  return (
    <section className={styles.card} aria-labelledby={`u-${user.id}`}>
      <form action={saveAction}>
        <input type="hidden" name="id" value={user.id} />
        <div className={styles.cardHead}>
          <div>
            <h2 id={`u-${user.id}`} className={styles.cardTitle}>
              {user.name} {isMe && <span className={styles.ok}>You</span>} {!user.active && <span className={styles.bad}>Disabled</span>}
            </h2>
            <div className={styles.userMeta}>
              <span>{user.email}</span>
              <span>Last sign-in: {fmt(user.lastLoginAt)}</span>
            </div>
          </div>
          <label className={styles.toggle}>
            <input type="checkbox" name="active" defaultChecked={user.active} disabled={isMe} />
            Active
            {isMe && <input type="hidden" name="active" value="on" />}
          </label>
        </div>
        <div className={styles.fields} style={{ marginBottom: '1rem' }}>
          <label className={styles.field}>
            <span className={styles.label}>Name</span>
            <input className={styles.input} name="name" defaultValue={user.name} maxLength={80} />
          </label>
        </div>
        <RolePicker selected={user.roles} idPrefix={`r-${user.id}`} />
        <div className={styles.actions} style={{ marginTop: '1rem' }}>
          <button className={styles.btn} disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
          <Msg state={saved} />
        </div>
      </form>
      <div className={styles.userTools}>
        <form action={resetAction}>
          <input type="hidden" name="id" value={user.id} />
          <label className={styles.field}>
            <span className={styles.label}>New password (10+ characters)</span>
            <input className={styles.input} type="password" name="password" autoComplete="new-password" minLength={10} required />
          </label>
          <button className={styles.btnSmall} disabled={resetting}>
            {resetting ? 'Resetting…' : 'Reset password'}
          </button>
        </form>
        {!isMe && (
          <form
            action={deleteAction}
            onSubmit={(e) => {
              if (!confirm(`Delete ${user.email}? This cannot be undone.`)) e.preventDefault()
            }}
          >
            <input type="hidden" name="id" value={user.id} />
            <button className={styles.btnDanger} disabled={deleting}>
              {deleting ? 'Deleting…' : 'Delete user'}
            </button>
          </form>
        )}
        <Msg state={reset} />
        <Msg state={removed} />
      </div>
    </section>
  )
}

export function UsersManager({ users, meId }: { users: UserRow[]; meId: string }) {
  const [added, addAction, adding] = useActionState(addUserAction, null)
  return (
    <>
      <form action={addAction} className={styles.card}>
        <h2 className={styles.cardTitle} style={{ marginBottom: '1rem' }}>
          Add a user
        </h2>
        <div className={styles.fields} style={{ marginBottom: '1rem' }}>
          <label className={styles.field}>
            <span className={styles.label}>Name</span>
            <input className={styles.input} name="name" maxLength={80} />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Email</span>
            <input className={styles.input} type="email" name="email" required />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Temporary password (10+ characters)</span>
            <input className={styles.input} type="password" name="password" autoComplete="new-password" minLength={10} required />
          </label>
        </div>
        <RolePicker selected={[]} idPrefix="new" />
        <p className={styles.hint} style={{ marginTop: '0.75rem' }}>
          Share the temporary password privately. The user can change it under My account.
        </p>
        <div className={styles.actions} style={{ marginTop: '1rem' }}>
          <button className={styles.btn} disabled={adding}>
            {adding ? 'Adding…' : 'Add user'}
          </button>
          <Msg state={added} />
        </div>
      </form>
      {users.map((u) => (
        <UserCard key={u.id} user={u} isMe={u.id === meId} />
      ))}
    </>
  )
}
