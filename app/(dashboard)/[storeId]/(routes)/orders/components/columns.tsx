'use client';

import { ColumnDef } from '@tanstack/react-table';

import { Badge } from '@/components/ui/badge';

import { OrderDetails } from './order-details';

export type OrderLine = {
  name: string;
  quantity: number;
  unitPrice: string;
  total: string;
};

export type OrderColumn = {
  id: string;
  number: string;
  phone: string;
  address: string;
  isPaid: boolean;
  totalPrice: string;
  products: string;
  itemCount: number;
  lines: OrderLine[];
  createdAt: string;
};

export const columns: ColumnDef<OrderColumn>[] = [
  {
    accessorKey: 'number',
    header: 'Order',
    cell: ({ row }) => <span className="font-mono text-xs">#{row.original.number}</span>,
  },
  {
    accessorKey: 'createdAt',
    header: 'Date',
    cell: ({ row }) => <span className="whitespace-nowrap">{row.original.createdAt}</span>,
  },
  {
    accessorKey: 'products',
    header: 'Products',
    cell: ({ row }) => <span className="line-clamp-1 max-w-xs">{row.original.products}</span>,
  },
  {
    accessorKey: 'itemCount',
    header: 'Items',
  },
  {
    accessorKey: 'totalPrice',
    header: 'Total',
    cell: ({ row }) => <span className="font-medium tabular-nums">{row.original.totalPrice}</span>,
  },
  {
    accessorKey: 'isPaid',
    header: 'Status',
    cell: ({ row }) => (
      <Badge variant={row.original.isPaid ? 'default' : 'outline'}>{row.original.isPaid ? 'Paid' : 'Unpaid'}</Badge>
    ),
  },
  {
    id: 'actions',
    cell: ({ row }) => <OrderDetails order={row.original} />,
  },
];
