import Stripe from "stripe";
import { NextResponse } from "next/server";

import { stripe } from "@/lib/stripe";
import prismadb from "@/lib/prismadb";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function POST(req: Request, props: { params: Promise<{ storeId: string }> }) {
  const params = await props.params;
  const { productIds } = await req.json();

  if (!Array.isArray(productIds) || productIds.length === 0) {
    return new NextResponse("Product ids are required", { status: 400, headers: corsHeaders });
  }

  // Only products that belong to this store and are still for sale can be bought here.
  const products = await prismadb.product.findMany({
    where: {
      id: { in: productIds.map(String) },
      storeId: params.storeId,
      isArchived: false,
    },
  });

  if (products.length === 0) {
    return new NextResponse("None of these products are available", { status: 400, headers: corsHeaders });
  }

  const line_items: Stripe.Checkout.SessionCreateParams.LineItem[] = products.map((product) => ({
    quantity: 1,
    price_data: {
      currency: "USD",
      product_data: { name: product.name },
      // Stripe needs whole cents; multiplying a decimal price by 100 can leave a fraction (19.99 * 100 = 1998.9999...)
      unit_amount: Math.round(product.price.toNumber() * 100),
    },
  }));

  const order = await prismadb.order.create({
    data: {
      storeId: params.storeId,
      isPaid: false,
      orderItems: {
        create: products.map((product) => ({
          product: { connect: { id: product.id } },
        })),
      },
    },
  });

  const session = await stripe.checkout.sessions.create({
    line_items,
    mode: "payment",
    billing_address_collection: "required",
    phone_number_collection: {
      enabled: true,
    },
    success_url: `${process.env.FRONTEND_STORE_URL}/cart?success=1`,
    cancel_url: `${process.env.FRONTEND_STORE_URL}/cart?canceled=1`,
    metadata: {
      orderId: order.id,
    },
  });

  return NextResponse.json({ url: session.url }, { headers: corsHeaders });
}
