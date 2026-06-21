import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Edit2, 
  Calendar, 
  Clock, 
  MapPin, 
  Briefcase,
  History,
  MessageSquare,
  Plus
} from 'lucide-react';
import { applicationService, activityService, interviewService } from '../services/api';
import type { Application, Activity, Interview } from '../types';
import { format } from 'date-fns';
import { cn } from '../lib/utils';
import { showSuccess } from '../lib/swal';
import Swal from 'sweetalert2';

const ApplicationDetail = () => {
  const { t, i18n } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [application, setApplication] = useState<Application | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = () => {
    if (id) {
      const appId = parseInt(id);
      Promise.all([
        applicationService.getById(appId),
        activityService.getAll(appId),
        interviewService.getAll(appId)
      ]).then(([appRes, actRes, intRes]) => {
        setApplication(appRes.data);
        setActivities(actRes.data);
        setInterviews(intRes.data);
        setLoading(false);
      }).catch(err => {
        console.error(err);
        setLoading(false);
      });
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleScheduleInterview = async () => {
    if (!application) return;

    const { value: formValues } = await Swal.fire({
      title: t('schedule_interview'),
      html:
        `<div class="space-y-4 text-left">
          <div>
            <label class="block text-xs font-medium text-gray-500 uppercase mb-1">${t('interview_date')}</label>
            <input id="swal-date" type="date" class="w-full px-3 py-2 border rounded-md" value="${new Date().toISOString().split('T')[0]}">
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-500 uppercase mb-1">${t('interview_time')}</label>
            <input id="swal-time" type="time" class="w-full px-3 py-2 border rounded-md" value="10:00">
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-500 uppercase mb-1">${t('interview_type')}</label>
            <select id="swal-type" class="w-full px-3 py-2 border rounded-md">
              <option value="HR Interview">HR Interview</option>
              <option value="User Interview">User Interview</option>
              <option value="Technical Interview">Technical Interview</option>
              <option value="Final Interview">Final Interview</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-500 uppercase mb-1">${t('interviewer')}</label>
            <input id="swal-interviewer" type="text" class="w-full px-3 py-2 border rounded-md" placeholder="e.g. John Doe">
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-500 uppercase mb-1">${t('meeting_link')}</label>
            <input id="swal-link" type="url" class="w-full px-3 py-2 border rounded-md" placeholder="https://zoom.us/j/...">
          </div>
        </div>`,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: t('save'),
      cancelButtonText: t('back'),
      confirmButtonColor: '#000',
      preConfirm: () => {
        return {
          application_id: application.id,
          interview_date: (document.getElementById('swal-date') as HTMLInputElement).value,
          interview_time: (document.getElementById('swal-time') as HTMLInputElement).value,
          interview_type: (document.getElementById('swal-type') as HTMLSelectElement).value,
          interviewer: (document.getElementById('swal-interviewer') as HTMLInputElement).value,
          meeting_link: (document.getElementById('swal-link') as HTMLInputElement).value,
        }
      }
    });

    if (formValues) {
      interviewService.create(formValues)
        .then(() => {
          showSuccess(t('success_schedule'));
          fetchData();
        })
        .catch(err => console.error(err));
    }
  };

  if (loading) return <div>{t('loading')}</div>;
  if (!application) return <div>Application not found</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button 
          onClick={() => navigate('/applications')}
          className="flex items-center text-sm text-gray-500 hover:text-gray-900 w-fit"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t('back')}
        </button>
        <Link
          to={`/applications/edit/${application.id}`}
          className="flex items-center justify-center px-4 py-2 text-sm font-medium border rounded-md hover:bg-gray-50 w-full sm:w-auto bg-white"
        >
          <Edit2 className="mr-2 h-4 w-4" />
          {t('edit')}
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Header Info */}
          <div className="bg-white border rounded-xl p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-6 gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 break-words">{application.company_name}</h1>
                <p className="text-lg sm:text-xl text-gray-500">{application.position}</p>
              </div>
              <span className={cn(
                "px-3 py-1 rounded-full text-sm font-semibold w-fit",
                "bg-black text-white"
              )}>
                {application.status}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 py-6 border-t border-b">
              <div className="space-y-1">
                <p className="text-xs text-gray-500 uppercase font-medium">{t('job_category')}</p>
                <div className="flex items-center text-sm font-medium">
                  <Briefcase className="mr-2 h-4 w-4 shrink-0 text-gray-400" />
                  <span className="truncate">{application.job_category || 'N/A'}</span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-gray-500 uppercase font-medium">{t('location')}</p>
                <div className="flex items-center text-sm font-medium">
                  <MapPin className="mr-2 h-4 w-4 shrink-0 text-gray-400" />
                  <span className="truncate">{application.location || 'N/A'}</span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-gray-500 uppercase font-medium">{t('date_applied')}</p>
                <div className="flex items-center text-sm font-medium">
                  <Calendar className="mr-2 h-4 w-4 shrink-0 text-gray-400" />
                  {format(new Date(application.application_date), 'MMM dd, yyyy')}
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-gray-500 uppercase font-medium">{t('source')}</p>
                <div className="flex items-center text-sm font-medium text-gray-900">
                  {application.source || 'N/A'}
                </div>
              </div>
              {application.announcement_link && (
                <div className="space-y-1 col-span-1 sm:col-span-2">
                  <p className="text-xs text-gray-500 uppercase font-medium">{t('announcement_link')}</p>
                  <div className="flex items-center text-sm font-medium">
                    <a 
                      href={application.announcement_link.startsWith('http') ? application.announcement_link : `https://${application.announcement_link}`} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-blue-600 hover:text-blue-800 hover:underline break-all"
                    >
                      {application.announcement_link}
                    </a>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-8 space-y-4">
              <h3 className="font-semibold text-gray-900 flex items-center">
                <MessageSquare className="mr-2 h-4 w-4 shrink-0" />
                {t('notes')}
              </h3>
              <p className="text-gray-600 whitespace-pre-wrap text-sm leading-relaxed">
                {application.notes || 'No notes.'}
              </p>
            </div>
          </div>

          {/* Interviews for this app */}
          <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 sm:p-6 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h3 className="font-semibold text-gray-900">{t('interviews')}</h3>
              <button 
                onClick={handleScheduleInterview}
                className="flex items-center justify-center text-sm font-medium text-blue-600 hover:text-blue-700 bg-blue-50 sm:bg-transparent px-4 py-2 sm:p-0 rounded-md sm:rounded-none"
              >
                <Plus className="mr-1 h-4 w-4 shrink-0" />
                {t('schedule_interview')}
              </button>
            </div>
            <div className="divide-y">
              {interviews.length > 0 ? interviews.map(interview => (
                <div key={interview.id} className="p-4 sm:p-6 hover:bg-gray-50">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-gray-900">{interview.interview_type}</p>
                      <p className="text-sm text-gray-500">
                        {format(new Date(interview.interview_date), 'EEEE, MMM dd')} at {interview.interview_time}
                      </p>
                      {interview.interviewer && <p className="text-sm text-gray-600 mt-1">{t('interviewer')}: {interview.interviewer}</p>}
                    </div>
                    {interview.meeting_link && (
                      <a href={interview.meeting_link} target="_blank" rel="noopener noreferrer" className="px-4 py-2 sm:px-3 sm:py-1 text-sm sm:text-xs border rounded-md hover:bg-white bg-gray-50 flex items-center justify-center w-full sm:w-auto">
                        {i18n.language.startsWith('id') ? 'Link Rapat' : 'Meeting Link'}
                      </a>
                    )}
                  </div>
                </div>
              )) : (
                <div className="p-8 sm:p-12 text-center text-sm text-gray-500">{t('no_data')}</div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar: Activity Timeline */}
        <div className="space-y-8">
          <div className="bg-white border rounded-xl p-4 sm:p-6 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-6 flex items-center">
              <History className="mr-2 h-4 w-4 shrink-0" />
              {t('recent_activity')}
            </h3>
            <div className="flow-root">
              <ul className="-mb-8">
                {activities.map((activity, idx) => (
                  <li key={activity.id}>
                    <div className="relative pb-8">
                      {idx !== activities.length - 1 && (
                        <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true"></span>
                      )}
                      <div className="relative flex space-x-3">
                        <div>
                          <span className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center ring-8 ring-white shrink-0">
                            <Clock className="h-4 w-4 text-gray-500" />
                          </span>
                        </div>
                        <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                          <div>
                            <p className="text-sm text-gray-600 break-words">{activity.activity}</p>
                            <p className="text-xs text-gray-400 mt-0.5">{format(new Date(activity.created_at), 'MMM dd, HH:mm')}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicationDetail;
