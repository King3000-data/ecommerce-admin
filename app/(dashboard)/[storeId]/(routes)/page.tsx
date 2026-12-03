import { DashboardView } from '@/components/dashboard/dashboard-view';
import { getDashboardData } from '@/lib/analytics';

export const metadata = { title: 'Overview' };

const DashboardPage = async (props: { params: Promise<{ storeId: string }> }) => {
  const { storeId } = await props.params;
  const data = await getDashboardData(storeId);

  return <DashboardView data={data} storeId={storeId} />;
};

export default DashboardPage;
