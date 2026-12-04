import prismadb from "@/lib/prismadb";

import { ProductForm } from "./components/product-form";

const ProductPage = async (
  props: {
    params: Promise<{ productId: string, storeId: string }>
  }
) => {
  const params = await props.params;
  const product = await prismadb.product.findFirst({
    // Only items from the store in the URL.
    where: {
      id: params.productId,
      storeId: params.storeId,
    },
    include: {
      images: { orderBy: { createdAt: 'asc' } },
    }
  });

  const categories = await prismadb.category.findMany({
    where: {
      storeId: params.storeId,
    },
  });

  const sizes = await prismadb.size.findMany({
    where: {
      storeId: params.storeId,
    },
  });

  const colors = await prismadb.color.findMany({
    where: {
      storeId: params.storeId,
    },
  });

  return ( 
    <div className="flex-col">
      <div className="flex-1 space-y-4">
        <ProductForm 
          categories={categories} 
          colors={colors}
          sizes={sizes}
          initialData={product}
        />
      </div>
    </div>
  );
}

export default ProductPage;

