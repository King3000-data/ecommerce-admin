'use client';

import { Eye, MapPin, Phone } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

import type { OrderColumn } from './columns';

export function OrderDetails({ order }: { order: OrderColumn }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" aria-label={`View order ${order.number}`}>
          <Eye className="mr-1.5 h-4 w-4" /> View
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Order #{order.number}
            <Badge variant={order.isPaid ? 'default' : 'outline'}>{order.isPaid ? 'Paid' : 'Unpaid'}</Badge>
          </DialogTitle>
          <DialogDescription>Placed {order.createdAt}</DialogDescription>
        </DialogHeader>
        <ul className="divide-y rounded-lg border">
          {order.lines.map((line) => (
            <li key={line.name} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
              <span>
                {line.name}
                <span className="text-muted-foreground">
                  {' '}
                  × {line.quantity} @ {line.unitPrice}
                </span>
              </span>
              <span className="font-medium tabular-nums">{line.total}</span>
            </li>
          ))}
          <li className="flex justify-between px-3 py-2.5 text-sm font-semibold">
            <span>Total</span>
            <span className="tabular-nums">{order.totalPrice}</span>
          </li>
        </ul>
        <div className="space-y-2 text-sm">
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            {order.address || <span className="text-muted-foreground">No address (checkout not completed)</span>}
          </p>
          <p className="flex items-center gap-2">
            <Phone className="h-4 w-4 shrink-0 text-muted-foreground" />
            {order.phone || <span className="text-muted-foreground">No phone</span>}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
