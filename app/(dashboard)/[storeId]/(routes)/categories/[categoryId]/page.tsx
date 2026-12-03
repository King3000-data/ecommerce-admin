import prismadb from '@/lib/prismadb';

import { CategoryForm } from './components/category-form';

const CategoryPage = async (
  props: { 
    params: Promise<{ categoryId: string, storeId: string }> 
  }
) => {
  const params = await props.params;
  const category = await prismadb.category.findFirst({
    // Only items from the store in the URL.
    where: {
      id: params.categoryId,
      storeId: params.storeId,
    },
  });

  const billboards = await prismadb.billboard.findMany({
    where: {
      storeId: params.storeId
    }
  });

  return (
    <div className="flex-col">
      <div className="flex-1 space-y-4">
        <CategoryForm 
          billboards={billboards} 
          initialData={category} 
        />
      </div>
    </div>
  );
};

export default CategoryPage;
