import { redirect } from 'next/navigation';

import { getStoreAccess } from '@/lib/access';

import { SettingsForm } from './components/settings-form';

export const metadata = { title: 'Settings' };

const SettingsPage = async (props: { params: Promise<{ storeId: string }> }) => {
  const { storeId } = await props.params;
  const access = await getStoreAccess(storeId);

  if (!access) {
    redirect('/');
  }

  return (
    <div className="flex-col">
      <div className="flex-1 space-y-4">
        <SettingsForm initialData={access.store} />
      </div>
    </div>
  );
};

export default SettingsPage;
