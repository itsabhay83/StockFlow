import { Eye, Plus, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { customersApi, getError, ordersApi, productsApi } from "../api";
import Badge from "../components/common/Badge";
import Modal from "../components/common/Modal";
import { Cell, Row, Table } from "../components/common/Table";
import { Button, Empty, IconButton, Spinner } from "../components/common/Ui";

const money = (value) => `$${Number(value).toFixed(2)}`;
const fresh = () => ({ customer_id: "", items: [{ product_id: "", quantity: 1 }] });
const statusColor = (status) => status === "cancelled" ? "red" : status === "confirmed" ? "green" : "yellow";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(1);
  const [showCreate, setShowCreate] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(fresh());
  const load = async () => {
    const [orderData, customerData, productData] = await Promise.all([ordersApi.list(), customersApi.list(), productsApi.list()]);
    setOrders(orderData.data); setCustomers(customerData.data); setProducts(productData.data); setLoading(false);
  };
  useEffect(() => { load(); }, []);
  const total = useMemo(() => form.items.reduce((sum, item) => {
    const product = products.find((p) => p.id === Number(item.product_id));
    return sum + (product ? product.price * Number(item.quantity || 0) : 0);
  }, 0), [form.items, products]);
  const changeItem = (index, key, value) => setForm({ ...form, items: form.items.map((item, i) => i === index ? { ...item, [key]: value } : item) });
  const openCreate = () => { setForm(fresh()); setStep(1); setShowCreate(true); };
  const next = () => {
    if (step === 1 && !form.customer_id) return toast.error("Select a customer");
    if (step === 2 && form.items.some((item) => !item.product_id || Number(item.quantity) < 1)) return toast.error("Select each product and enter a valid quantity");
    setStep(step + 1);
  };
  const create = async () => {
    setSaving(true);
    try {
      await ordersApi.create({ customer_id: Number(form.customer_id), items: form.items.map((item) => ({ product_id: Number(item.product_id), quantity: Number(item.quantity) })) });
      toast.success("Order created"); setShowCreate(false); await load();
    } catch (error) { toast.error(getError(error)); } finally { setSaving(false); }
  };
  const cancel = async (order) => {
    if (!confirm(`Cancel order #${order.id} and restore its stock?`)) return;
    try { await ordersApi.remove(order.id); toast.success("Order cancelled"); await load(); } catch (error) { toast.error(getError(error)); }
  };
  if (loading) return <Spinner />;
  return <div className="space-y-4">
    <div className="flex justify-end"><Button onClick={openCreate}><span className="flex items-center gap-2"><Plus size={16} /> Create Order</span></Button></div>
    {orders.length ? <Table headers={["Order ID", "Customer", "Items", "Total", "Status", "Date", "Actions"]}>{orders.map((o) => <Row key={o.id}><Cell className="font-medium">#{o.id}</Cell><Cell>{o.customer.full_name}</Cell><Cell>{o.items.length}</Cell><Cell>{money(o.total_amount)}</Cell><Cell><Badge color={statusColor(o.status)}>{o.status}</Badge></Cell><Cell>{new Date(o.created_at).toLocaleDateString()}</Cell><Cell><IconButton aria-label="View order" onClick={() => setSelected(o)}><Eye size={16} /></IconButton>{o.status !== "cancelled" && <IconButton aria-label="Cancel order" danger onClick={() => cancel(o)}><Trash2 size={16} /></IconButton>}</Cell></Row>)}</Table> : <Empty text="No orders yet. Create your first order to begin." />}
    {showCreate && <Modal title={`Create order - Step ${step} of 3`} close={() => setShowCreate(false)} wide>
      {step === 1 && <div><label>Customer</label><select value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value })}><option value="">Select a customer</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.full_name}</option>)}</select></div>}
      {step === 2 && <div className="space-y-3">{form.items.map((item, index) => <div className="grid grid-cols-[1fr_100px_36px] gap-2" key={index}><select aria-label="Product" value={item.product_id} onChange={(e) => changeItem(index, "product_id", e.target.value)}><option value="">Select product</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.quantity} in stock)</option>)}</select><input aria-label="Quantity" min="1" type="number" value={item.quantity} onChange={(e) => changeItem(index, "quantity", e.target.value)} /><button aria-label="Remove item" className="text-red-600" disabled={form.items.length === 1} onClick={() => setForm({ ...form, items: form.items.filter((_, i) => i !== index) })}><X size={18} /></button></div>)}<Button type="button" variant="secondary" onClick={() => setForm({ ...form, items: [...form.items, { product_id: "", quantity: 1 }] })}>Add another product</Button></div>}
      {step === 3 && <div className="space-y-3"><p className="text-sm text-slate-500">Review the order before confirming.</p>{form.items.map((item, index) => { const product = products.find((p) => p.id === Number(item.product_id)); return <div className="flex justify-between border-b pb-2 text-sm" key={index}><span>{product?.name} x {item.quantity}</span><span>{money((product?.price || 0) * item.quantity)}</span></div>; })}<div className="flex justify-between pt-2 text-lg font-bold"><span>Total</span><span>{money(total)}</span></div></div>}
      <div className="mt-6 flex justify-end gap-2">{step > 1 && <Button variant="secondary" onClick={() => setStep(step - 1)}>Back</Button>}{step < 3 ? <Button onClick={next}>Continue</Button> : <Button disabled={saving} onClick={create}>{saving ? "Creating..." : "Confirm order"}</Button>}</div>
    </Modal>}
    {selected && <Modal title={`Order #${selected.id}`} close={() => setSelected(null)}>
      <div className="space-y-4 text-sm"><div className="flex justify-between"><span>Customer</span><strong>{selected.customer.full_name}</strong></div><div className="flex justify-between"><span>Status</span><Badge color={statusColor(selected.status)}>{selected.status}</Badge></div><div className="border-t pt-3">{selected.items.map((item) => <div className="mb-2 flex justify-between" key={item.id}><span>{item.product.name} x {item.quantity}</span><span>{money(item.unit_price * item.quantity)}</span></div>)}</div><div className="flex justify-between border-t pt-3 text-base font-bold"><span>Total</span><span>{money(selected.total_amount)}</span></div></div>
    </Modal>}
  </div>;
}
