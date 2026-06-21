import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Save } from 'lucide-react';
import { applicationService } from '../services/api';
import type { ApplicationStatus } from '../types';
import { showSuccess } from '../lib/swal';

const ApplicationEdit = () => {
  const { t, i18n } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    company_name: '',
    position: '',
    job_category: '',
    location: '',
    application_date: '',
    source: '',
    status: '' as ApplicationStatus,
    announcement_link: '',
    notes: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      applicationService.getById(parseInt(id))
        .then(res => {
          setFormData({
            company_name: res.data.company_name,
            position: res.data.position,
            job_category: res.data.job_category || '',
            location: res.data.location || '',
            application_date: res.data.application_date,
            source: res.data.source || '',
            status: res.data.status,
            announcement_link: res.data.announcement_link || '',
            notes: res.data.notes || ''
          });
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [id]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    applicationService.update(parseInt(id), formData)
      .then(() => {
        showSuccess(t('success_update'));
        navigate(`/applications/${id}`);
      })
      .catch(err => {
        console.error(err);
        setSaving(false);
      });
  };

  if (loading) return <div>{t('loading')}</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center text-sm text-gray-500 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        {t('back')}
      </button>

      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b bg-gray-50">
          <h2 className="text-lg font-semibold text-gray-900">{t('edit')} {t('applications')}</h2>
          <p className="text-sm text-gray-500">{i18n.language.startsWith('id') ? 'Perbarui detail lamaran kerja Anda.' : 'Update the details of your job application.'}</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">{t('company_name')} *</label>
              <input
                required
                name="company_name"
                className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-black outline-none"
                value={formData.company_name}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">{t('position')} *</label>
              <input
                required
                name="position"
                className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-black outline-none"
                value={formData.position}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">{t('job_category')}</label>
              <input
                name="job_category"
                className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-black outline-none"
                value={formData.job_category}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">{t('location')}</label>
              <input
                name="location"
                className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-black outline-none"
                value={formData.location}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">{t('application_date')}</label>
              <input
                type="date"
                name="application_date"
                className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-black outline-none"
                value={formData.application_date}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">{t('source')}</label>
              <select
                name="source"
                className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-black outline-none bg-white"
                value={formData.source}
                onChange={handleChange}
              >
                <option value="">{t('select_source')}</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="Jobstreet">Jobstreet</option>
                <option value="Glints">Glints</option>
                <option value="Kalibrr">Kalibrr</option>
                <option value="Company Website">Company Website</option>
                <option value="Referral">Referral</option>
                <option value="Other">{i18n.language.startsWith('id') ? 'Lainnya' : 'Other'}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">{t('status')}</label>
              <select
                name="status"
                className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-black outline-none bg-white"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Applied">Applied</option>
                <option value="Screening">Screening</option>
                <option value="Interview">Interview</option>
                <option value="Test">Test</option>
                <option value="Offering">Offering</option>
                <option value="Accepted">Accepted</option>
                <option value="Rejected">Rejected</option>
                <option value="No Response">No Response</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">{t('announcement_link')}</label>
              <input
                name="announcement_link"
                placeholder={t('placeholder_announcement_link')}
                className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-black outline-none"
                value={formData.announcement_link}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">{t('notes')}</label>
            <textarea
              name="notes"
              rows={4}
              className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-black outline-none"
              value={formData.notes}
              onChange={handleChange}
            ></textarea>
          </div>

          <div className="pt-4">
            <button
              disabled={saving}
              className="w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:opacity-50"
            >
              <Save className="mr-2 h-4 w-4" />
              {saving ? t('loading') : t('save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApplicationEdit;
