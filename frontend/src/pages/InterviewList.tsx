import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { interviewService, applicationService } from '../services/api';
import type { Interview } from '../types';
import { format, isAfter, isBefore, startOfDay } from 'date-fns';
import { Calendar, Clock, ExternalLink, Briefcase } from 'lucide-react';

const InterviewList = () => {
  const { t, i18n } = useTranslation();
  const [interviews, setInterviews] = useState<(Interview & { company_name: string })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In index.php, dashboard returns interviews with company_name. 
    // handleInterviews doesn't join by default. 
    // I'll fetch applications first or join in backend.
    // Let's assume I fetch all interviews and then applications to map names.
    Promise.all([
      interviewService.getAll(),
      applicationService.getAll()
    ]).then(([intRes, appRes]) => {
      const appMap = new Map(appRes.data.map(app => [app.id, app.company_name]));
      const joined = intRes.data.map(int => ({
        ...int,
        company_name: appMap.get(int.application_id) || 'Unknown'
      }));
      setInterviews(joined);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  if (loading) return <div>{t('loading')}</div>;

  const upcoming = interviews.filter(i => isAfter(new Date(i.interview_date), startOfDay(new Date())));
  const past = interviews.filter(i => isBefore(new Date(i.interview_date), startOfDay(new Date())));

  const renderInterviewCard = (interview: Interview & { company_name: string }) => (
    <div key={interview.id} className="bg-white border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="space-y-3">
          <div>
            <h3 className="text-lg font-bold text-gray-900">{interview.company_name}</h3>
            <p className="text-sm font-medium text-blue-600">{interview.interview_type}</p>
          </div>
          
          <div className="space-y-1">
            <div className="flex items-center text-sm text-gray-600">
              <Calendar className="mr-2 h-4 w-4" />
              {format(new Date(interview.interview_date), 'EEEE, MMM dd, yyyy')}
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <Clock className="mr-2 h-4 w-4" />
              {interview.interview_time}
            </div>
            {interview.interviewer && (
              <div className="flex items-center text-sm text-gray-600">
                <Briefcase className="mr-2 h-4 w-4" />
                {i18n.language.startsWith('id') ? 'Pewawancara' : 'Interviewer'}: {interview.interviewer}
              </div>
            )}
          </div>
        </div>
        
        {interview.meeting_link && (
          <a 
            href={interview.meeting_link} 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center px-4 py-2 text-sm font-medium bg-black text-white rounded-md hover:bg-gray-800 transition-colors"
          >
            {i18n.language.startsWith('id') ? 'Gabung' : 'Join'} <ExternalLink className="ml-2 h-4 w-4" />
          </a>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-12">
      <section className="space-y-6">
        <h2 className="text-xl font-bold text-gray-900">{t('upcoming_interviews')}</h2>
        {upcoming.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcoming.map(renderInterviewCard)}
          </div>
        ) : (
          <div className="bg-gray-50 border border-dashed rounded-xl p-12 text-center">
            <p className="text-gray-500">{i18n.language.startsWith('id') ? 'Belum ada wawancara mendatang.' : 'No upcoming interviews.'}</p>
          </div>
        )}
      </section>

      <section className="space-y-6">
        <h2 className="text-xl font-bold text-gray-900">{i18n.language.startsWith('id') ? 'Wawancara Lampau' : 'Past Interviews'}</h2>
        {past.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-75">
            {past.map(renderInterviewCard)}
          </div>
        ) : (
          <p className="text-sm text-gray-500 italic">{i18n.language.startsWith('id') ? 'Belum ada catatan wawancara lampau.' : 'No past interviews recorded.'}</p>
        )}
      </section>
    </div>
  );
};

export default InterviewList;
