"use client"

import Image from "next/image"
import { ColumnDef } from "@tanstack/react-table"
import { ImageOff } from "lucide-react"

import { Badge } from "@/components/ui/badge"

import { CellAction } from "./cell-action"

export type ProductColumn = {
  id: string
  name: string;
  imageUrl?: string;
  price: string;
  category: string;
  size: string;
  color: string;
  colorName: string;
  createdAt: string;
  isFeatured: boolean;
  isArchived: boolean;
}

export const columns: ColumnDef<ProductColumn>[] = [
  {
    accessorKey: "name",
    header: "Product",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md border bg-muted">
          {row.original.imageUrl ? (
            <Image src={row.original.imageUrl} alt="" fill sizes="40px" className="object-cover" />
          ) : (
            <ImageOff className="m-auto h-full w-4 text-muted-foreground" aria-hidden />
          )}
        </div>
        <span className="font-medium">{row.original.name}</span>
      </div>
    ),
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-1.5">
        {row.original.isArchived ? (
          <Badge variant="secondary">Archived</Badge>
        ) : (
          <Badge variant="outline">Active</Badge>
        )}
        {row.original.isFeatured && <Badge>Featured</Badge>}
      </div>
    ),
  },
  {
    accessorKey: "price",
    header: "Price",
  },
  {
    accessorKey: "category",
    header: "Category",
  },
  {
    accessorKey: "size",
    header: "Size",
  },
  {
    accessorKey: "colorName",
    header: "Color",
    cell: ({ row }) => (
      <div className="flex items-center gap-x-2">
        <span className="h-4 w-4 rounded-full border" style={{ backgroundColor: row.original.color }} aria-hidden />
        {row.original.colorName}
      </div>
    )
  },
  {
    accessorKey: "createdAt",
    header: "Added",
  },
  {
    id: "actions",
    cell: ({ row }) => <CellAction data={row.original} />
  },
];
