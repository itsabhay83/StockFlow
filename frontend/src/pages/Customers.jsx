import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { customersApi, getError } from "../api";
import Modal from "../components/common/Modal";
import { Cell, Row, Table } from "../components/common/Table";
import { Button, Empty, IconButton, Spinner } from "../components/common/Ui";

const empty = { full_name: "", email: "", phone: "" };
export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const load = () => customersApi.list().then(({ data }) => setCustomers(data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    if (!form.full_name.trim()) next.full_name = "Name is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Enter a valid email";
    if (!form.phone.trim()) next.phone = "Phone is required";
    if (Object.keys(next).length) return setErrors(next);
    setSaving(true);
    try { await customersApi.create(form); toast.success("Customer added"); setShow(false); setForm(empty); await load(); } catch (error) { toast.error(getError(error)); } finally { setSaving(false); }
  };
  const remove = async (customer) => {
    if (!confirm(`Delete ${customer.full_name}?`)) return;
    try { await customersApi.remove(customer.id); toast.success("Customer deleted"); await load(); } catch (error) { toast.error(getError(error)); }
  };
  if (loading) return <Spinner />;
  return <div className="space-y-4">
    <div className="flex justify-end"><Button onClick={() => { setErrors({}); setShow(true); }}><span className="flex items-center gap-2"><Plus size={16} /> Add Customer</span></Button></div>
    {customers.length ? <Table headers={["Name", "Email", "Phone", "Joined", "Actions"]}>{customers.map((c) => <Row key={c.id}><Cell className="font-medium">{c.full_name}</Cell><Cell>{c.email}</Cell><Cell>{c.phone}</Cell><Cell>{new Date(c.created_at).toLocaleDateString()}</Cell><Cell><IconButton aria-label="Delete customer" danger onClick={() => remove(c)}><Trash2 size={16} /></IconButton></Cell></Row>)}</Table> : <Empty text="No customers yet. Add your first customer to begin." />}
    {show && <Modal title="Add customer" close={() => setShow(false)}><form className="space-y-4" onSubmit={submit}>{[["full_name", "Full name"], ["email", "Email"], ["phone", "Phone"]].map(([key, label]) => <div key={key}><label>{label}</label><input type={key === "email" ? "email" : "text"} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />{errors[key] && <p className="mt-1 text-xs text-red-600">{errors[key]}</p>}</div>)}<div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => setShow(false)}>Cancel</Button><Button disabled={saving}>{saving ? "Saving..." : "Save customer"}</Button></div></form></Modal>}
  </div>;
}
