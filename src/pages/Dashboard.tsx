import { useLanguage } from '@/context/LanguageContext';
import KPICards from '@/components/dashboard/KPICards';
import RiskDistributionChart from '@/components/charts/RiskDistributionChart';
import RiskCategoryChart from '@/components/charts/RiskCategoryChart';
import AdmissionTrendsChart from '@/components/charts/AdmissionTrendsChart';
import DataSourceChart from '@/components/charts/DataSourceChart';
import PatientPriorityTable from '@/components/dashboard/PatientPriorityTable';

export default function Dashboard() {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">{t.welcomeBack}</h1>
        <p className="mt-1 text-sm text-slate-500">{t.appTagline}</p>
      </div>

      <KPICards />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <RiskDistributionChart />
        <RiskCategoryChart />
      </div>

      <AdmissionTrendsChart />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <DataSourceChart />
        <PatientPriorityTable />
      </div>
    </div>
  );
}
