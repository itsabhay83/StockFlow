import { AlertTriangle, Boxes, ShoppingCart, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { dashboardApi } from "../api";
import Badge from "../components/common/Badge";
import StatsCard from "../components/common/StatsCard";
import { Cell, Row, Table } from "../components/common/Table";
import { Empty, Spinner } from "../components/common/Ui";

const money = (value) => `$${Number(value).toFixed(2)}`;
export default function Dashboard() {
  const [data, setData] = useState(null);
  useEffect(() => { dashboardApi.summary().then(({ data }) => setData(data)); }, []);
  if (!data) return <Spinner />;
  const cards = [
    ["Total Products", data.total_products, Boxes, "from-blue-500 to-blue-700"],
    ["Total Customers", data.total_customers, Users, "from-emerald-500 to-emerald-700"],
    ["Total Orders", data.total_orders, ShoppingCart, "from-violet-500 to-violet-700"],
    ["Low Stock Alert", data.low_stock_products.length, AlertTriangle, "from-orange-500 to-red-600"],
  ];
  return <div className="space-y-8">
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([label, value, icon, gradient]) => <StatsCard key={label} label={label} value={value} icon={icon} gradient={gradient} />)}</div>
    <section><h2 className="mb-3 text-lg font-bold">Low stock products</h2>{data.low_stock_products.length ? <Table headers={["Product", "SKU", "Price", "Remaining"]}>{data.low_stock_products.map((p) => <Row key={p.id}><Cell>{p.name}</Cell><Cell>{p.sku}</Cell><Cell>{money(p.price)}</Cell><Cell><Badge color={p.quantity < 5 ? "red" : "yellow"}>{p.quantity} units</Badge></Cell></Row>)}</Table> : <Empty text="All products are comfortably stocked." />}</section>
    <section><h2 className="mb-3 text-lg font-bold">Recent orders</h2>{data.recent_orders.length ? <Table headers={["Order", "Customer", "Items", "Total", "Status"]}>{data.recent_orders.map((o) => <Row key={o.id}><Cell>#{o.id}</Cell><Cell>{o.customer.full_name}</Cell><Cell>{o.items.length}</Cell><Cell>{money(o.total_amount)}</Cell><Cell><Badge color={o.status === "cancelled" ? "red" : "yellow"}>{o.status}</Badge></Cell></Row>)}</Table> : <Empty text="No orders yet. Create one from the Orders page." />}</section>
  </div>;
}
