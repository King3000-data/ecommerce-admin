import prismadb from '@/lib/prismadb';

import { BillboardForm } from './components/billboard-form';

const BillboardPage = async (
  props: {
    params: Promise<{ billboardId: string; storeId: string }>;
  }
) => {
  const params = await props.params;
  const billboard = await prismadb.billboard.findFirst({
    // Only items from the store in the URL.
    where: {
      id: params.billboardId,
      storeId: params.storeId,
    },
  });

  return (
    <div className="flex-col">
      <div className="flex-1 space-y-4">
        <BillboardForm initialData={billboard} />
      </div>
    </div>
  );
};

export default BillboardPage;
