import prismadb from '@/lib/prismadb';

import { ColorForm } from './components/color-form';

const ColorPage = async (props: { params: Promise<{ colorId: string; storeId: string }> }) => {
  const params = await props.params;
  const color = await prismadb.color.findFirst({
    // Only items from the store in the URL.
    where: {
      id: params.colorId,
      storeId: params.storeId,
    },
  });

  return (
    <div className="flex-col">
      <div className="flex-1 space-y-4">
        <ColorForm initialData={color} />
      </div>
    </div>
  );
};

export default ColorPage;
