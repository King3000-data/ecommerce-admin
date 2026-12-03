import prismadb from '@/lib/prismadb';

import { SizeForm } from './components/size-form';

const SizePage = async (
  props: {
    params: Promise<{ sizeId: string; storeId: string }>;
  }
) => {
  const params = await props.params;
  const size = await prismadb.size.findFirst({
    // Only items from the store in the URL.
    where: {
      id: params.sizeId,
      storeId: params.storeId,
    },
  });

  return (
    <div className="flex-col">
      <div className="flex-1 space-y-4">
        <SizeForm initialData={size} />
      </div>
    </div>
  );
};

export default SizePage;
