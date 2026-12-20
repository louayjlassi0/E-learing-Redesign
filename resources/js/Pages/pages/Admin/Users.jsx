import { router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Avatar, Badge, Field } from '@/Components/UI';

export default function Users({ users }) {
    const { data, setData, post, processing, errors, reset } = useForm({ name: '', email: '', role: 'student' });

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.users.store'), { preserveScroll: true, onSuccess: () => reset() });
    };

    const toggle = (u) => router.patch(route('admin.users.toggle', u.id), {}, { preserveScroll: true });
    const remove = (u) => {
        if (confirm(`Delete ${u.name}?`)) router.delete(route('admin.users.destroy', u.id), { preserveScroll: true });
    };

    return (
        <AppLayout title="Users" subtitle="Create accounts and suspend access when needed.">
            <details className="panel mb-6" open={Object.keys(errors).length > 0}>
                <summary className="cursor-pointer px-5 py-4 font-semibold">Add user</summary>
                <form onSubmit={submit} className="grid gap-x-4 border-t border-graphite-200 p-5 sm:grid-cols-3">
                    <Field id="name" label="Full name" error={errors.name}>
                        <input id="name" className="input" value={data.name} required onChange={(e) => setData('name', e.target.value)} />
                    </Field>
                    <Field id="email" label="Email" error={errors.email}>
                        <input id="email" type="email" className="input" value={data.email} required onChange={(e) => setData('email', e.target.value)} />
                    </Field>
                    <Field id="role" label="Role" error={errors.role}>
                        <select id="role" className="input" value={data.role} onChange={(e) => setData('role', e.target.value)}>
                            {['student', 'teacher', 'admin'].map((r) => <option key={r}>{r}</option>)}
                        </select>
                    </Field>
                    <div className="sm:col-span-3"><button className="btn btn-primary" disabled={processing}>Add user</button></div>
                </form>
            </details>

            <div className="panel overflow-x-auto">
                <table className="w-full min-w-[560px] text-left">
                    <thead>
                        <tr className="border-b border-graphite-200 text-sm text-graphite-500">
                            <th className="px-5 py-3 font-semibold">Name</th>
                            <th className="px-5 py-3 font-semibold">Role</th>
                            <th className="px-5 py-3 font-semibold">Status</th>
                            <th />
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((u) => (
                            <tr key={u.id} className="border-b border-graphite-200 last:border-0">
                                <td className="px-5 py-3"><div className="flex items-center gap-3"><Avatar name={u.name} src={u.avatar} size="h-10 w-10" /><div><b className="block">{u.name}</b><small className="text-graphite-500">{u.email}</small></div></div></td>
                                <td className="px-5 py-3"><Badge value={u.role} /></td>
                                <td className="px-5 py-3"><Badge value={u.status} /></td>
                                <td className="px-5 py-3 text-right">
                                    {u.isMe ? <span className="text-sm text-graphite-500">You</span> : (
                                        <div className="flex justify-end gap-2">
                                            <button className="btn btn-sm" onClick={() => toggle(u)}>{u.status === 'active' ? 'Suspend' : 'Reactivate'}</button>
                                            <button className="btn btn-sm btn-danger" onClick={() => remove(u)}>Delete</button>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}
