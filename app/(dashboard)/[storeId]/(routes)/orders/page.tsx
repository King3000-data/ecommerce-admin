import { format } from "date-fns";

import { getStoreAccess } from "@/lib/access";
import prismadb from "@/lib/prismadb";
import { formatter } from "@/lib/utils";

import { OrderColumn } from "./components/columns"
import { OrderClient } from "./components/client";


const OrdersPage = async (
  props: {
    params: Promise<{ storeId: string }>
  }
) => {
  const params = await props.params;
  const orders = await prismadb.order.findMany({
    where: {
      storeId: params.storeId
    },
    include: {
      orderItems: {
        include: {
          product: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  // Visitors to the public demo don't see what real test shoppers typed at checkout.
  const readOnly = (await getStoreAccess(params.storeId))?.readOnly ?? true;
  const hidden = 'Hidden in the public demo';

  const formattedOrders: OrderColumn[] = orders.map((order) => {
    // One order item is stored per unit, so group them into lines with quantities.
    const lines = new Map<string, { name: string; quantity: number; price: number }>();
    for (const item of order.orderItems) {
      const line = lines.get(item.productId) ?? { name: item.product.name, quantity: 0, price: item.product.price.toNumber() };
      line.quantity += 1;
      lines.set(item.productId, line);
    }
    const total = order.orderItems.reduce((sum, item) => sum + item.product.price.toNumber(), 0);

    return {
      id: order.id,
      number: order.id.slice(0, 8),
      phone: readOnly && order.phone ? hidden : order.phone,
      address: readOnly && order.address ? hidden : order.address,
      products: [...lines.values()].map((l) => (l.quantity > 1 ? `${l.name} ×${l.quantity}` : l.name)).join(', '),
      itemCount: order.orderItems.length,
      lines: [...lines.values()].map((l) => ({
        name: l.name,
        quantity: l.quantity,
        unitPrice: formatter.format(l.price),
        total: formatter.format(l.price * l.quantity),
      })),
      totalPrice: formatter.format(total),
      isPaid: order.isPaid,
      createdAt: format(order.createdAt, 'MMM d, yyyy'),
    };
  });

  return (
    <div className="flex-col">
      <div className="flex-1 space-y-4">
        <OrderClient data={formattedOrders} />
      </div>
    </div>
  );
};

export default OrdersPage;
