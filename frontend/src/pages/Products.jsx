import { Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getError, productsApi } from "../api";
import Badge from "../components/common/Badge";
import Modal from "../components/common/Modal";
import { Cell, Row, Table } from "../components/common/Table";
import { Button, Empty, IconButton, Spinner } from "../components/common/Ui";

const empty = { name: "", sku: "", price: "", quantity: "0" };
const money = (value) => `$${Number(value).toFixed(2)}`;
const stockColor = (quantity) => quantity < 5 ? "red" : quantity <= 10 ? "yellow" : "green";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(undefined);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const load = () => productsApi.list().then(({ data }) => setProducts(data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  const open = (product = null) => { setEditing(product); setErrors({}); setForm(product ? { name: product.name, sku: product.sku, price: product.price, quantity: product.quantity } : empty); };
  const close = () => setEditing(undefined);
  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = "Name is required";
    if (!form.sku.trim()) next.sku = "SKU is required";
    if (!(Number(form.price) > 0)) next.price = "Price must be greater than zero";
    if (!(Number(form.quantity) >= 0)) next.quantity = "Stock cannot be negative";
    if (Object.keys(next).length) return setErrors(next);
    setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price), quantity: Number(form.quantity) };
      editing ? await productsApi.update(editing.id, payload) : await productsApi.create(payload);
      toast.success(editing ? "Product updated" : "Product added"); close(); await load();
    } catch (error) { toast.error(getError(error)); } finally { setSaving(false); }
  };
  const remove = async (product) => {
    if (!confirm(`Delete ${product.name}?`)) return;
    try { await productsApi.remove(product.id); toast.success("Product deleted"); await load(); } catch (error) { toast.error(getError(error)); }
  };
  if (loading) return <Spinner />;
  return <div className="space-y-4">
    <div className="flex justify-end"><Button onClick={() => open()}><span className="flex items-center gap-2"><Plus size={16} /> Add Product</span></Button></div>
    {products.length ? <Table headers={["Name", "SKU", "Price", "Stock", "Actions"]}>{products.map((p) => <Row key={p.id}><Cell className="font-medium">{p.name}</Cell><Cell>{p.sku}</Cell><Cell>{money(p.price)}</Cell><Cell><Badge color={stockColor(p.quantity)}>{p.quantity} units</Badge></Cell><Cell><IconButton aria-label="Edit product" onClick={() => open(p)}><Pencil size={16} /></IconButton><IconButton aria-label="Delete product" danger onClick={() => remove(p)}><Trash2 size={16} /></IconButton></Cell></Row>)}</Table> : <Empty text="No products yet. Add your first product to begin." />}
    {editing !== undefined && <Modal title={editing ? "Edit product" : "Add product"} close={close}><form className="space-y-4" onSubmit={submit}>{[["name", "Name"], ["sku", "SKU"], ["price", "Price"], ["quantity", "Stock quantity"]].map(([key, label]) => <div key={key}><label>{label}</label><input type={key === "price" || key === "quantity" ? "number" : "text"} step={key === "price" ? "0.01" : undefined} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />{errors[key] && <p className="mt-1 text-xs text-red-600">{errors[key]}</p>}</div>)}<div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={close}>Cancel</Button><Button disabled={saving}>{saving ? "Saving..." : "Save product"}</Button></div></form></Modal>}
  </div>;
}
