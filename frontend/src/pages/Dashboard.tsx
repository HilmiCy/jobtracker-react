import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Briefcase, 
  Calendar, 
  CheckCircle, 
  XCircle, 
  Clock,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../services/api';
import type { DashboardStats } from '../types';
import { format } from 'date-fns';

const Dashboard = () => {
  const { t } = useTranslation();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.getStats()
      .then(res => {
        setStats(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>{t('loading')}</div>;
  if (!stats) return <div>Error loading stats</div>;

  const statCards = [
    { label: t('total_applications'), value: stats.total, icon: Briefcase, color: 'text-blue-600' },
    { label: t('active'), value: stats.active, icon: Clock, color: 'text-orange-600' },
    { label: t('interviews'), value: stats.interviews, icon: Calendar, color: 'text-purple-600' },
    { label: t('accepted'), value: stats.accepted, icon: CheckCircle, color: 'text-green-600' },
    { label: t('rejected'), value: stats.rejected, icon: XCircle, color: 'text-red-600' },
    { label: t('no_response'), value: stats.no_response, icon: Clock, color: 'text-gray-600' },
  ];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 relative z-10">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-gray-200/60 shadow-elegant hover:shadow-elegant-hover transition-all duration-300">
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2.5 rounded-xl bg-gray-50/80 ring-1 ring-inset ring-gray-100`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
            </div>
            <p className="text-3xl font-bold tracking-tight text-slate-900">{stat.value}</p>
            <p className="text-[11px] text-gray-500 font-semibold uppercase tracking-widest mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
        {/* Upcoming Interviews */}
        <div className="bg-white rounded-2xl border border-gray-200/60 shadow-elegant flex flex-col overflow-hidden">
          <div className="p-6 border-b border-gray-100 bg-white/50 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">{t('upcoming_interviews')}</h3>
            <Link to="/interviews" className="text-sm text-gray-500 hover:text-gray-900 flex items-center">
              {t('back')} <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
          <div className="flex-1 p-6">
            {stats.upcoming_interviews.length > 0 ? (
              <div className="space-y-4">
                {stats.upcoming_interviews.map((interview) => (
                  <div key={interview.id} className="flex items-start p-4 rounded-lg bg-gray-50 border">
                    <div className="bg-white p-2 rounded-md border shadow-sm mr-4 text-center min-w-[60px]">
                      <p className="text-xs font-bold text-gray-500 uppercase">{format(new Date(interview.interview_date), 'MMM')}</p>
                      <p className="text-lg font-bold">{format(new Date(interview.interview_date), 'dd')}</p>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{interview.company_name}</p>
                      <p className="text-sm text-gray-600">{interview.interview_type} • {interview.interview_time}</p>
                      {interview.meeting_link && (
                        <a href={interview.meeting_link} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline mt-1 inline-block">
                          Join Meeting
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 text-center py-8">{t('no_data')}</p>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl border border-gray-200/60 shadow-elegant flex flex-col overflow-hidden">
          <div className="p-6 border-b border-gray-100 bg-white/50">
            <h3 className="font-semibold text-gray-900">{t('recent_activity')}</h3>
          </div>
          <div className="flex-1 p-6">
            {stats.recent_activity.length > 0 ? (
              <div className="flow-root">
                <ul className="-mb-8">
                  {stats.recent_activity.map((activity, idx) => (
                    <li key={activity.id}>
                      <div className="relative pb-8">
                        {idx !== stats.recent_activity.length - 1 && (
                          <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true"></span>
                        )}
                        <div className="relative flex space-x-3">
                          <div>
                            <span className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center ring-8 ring-white">
                              <Clock className="h-4 w-4 text-gray-500" />
                            </span>
                          </div>
                          <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                            <div>
                              <p className="text-sm text-gray-500">
                                {activity.activity}{' '}
                                <span className="font-medium text-gray-900">{activity.company_name}</span>
                              </p>
                            </div>
                            <div className="whitespace-nowrap text-right text-xs text-gray-500">
                              {format(new Date(activity.created_at), 'MMM dd, HH:mm')}
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-sm text-gray-500 text-center py-8">{t('no_data')}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
