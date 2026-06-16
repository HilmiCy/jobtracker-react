import { useTranslation } from 'react-i18next';
import { Globe, Database, Info } from 'lucide-react';
import { databaseService } from '../services/api';
import { showSuccess } from '../lib/swal';
import Swal from 'sweetalert2';

const Settings = () => {
  const { t, i18n } = useTranslation();

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  const handleResetDatabase = async () => {
    const result = await Swal.fire({
      title: i18n.language.startsWith('id') ? 'Reset Database?' : 'Reset Database?',
      text: i18n.language.startsWith('id') ? 'Semua data lamaran, wawancara, dan aktivitas akan dihapus permanen!' : 'All applications, interviews, and activities will be permanently deleted!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#000',
      cancelButtonColor: '#d33',
      confirmButtonText: i18n.language.startsWith('id') ? 'Ya, Reset!' : 'Yes, Reset!',
      cancelButtonText: i18n.language.startsWith('id') ? 'Batal' : 'Cancel',
      reverseButtons: true,
      customClass: {
        popup: 'rounded-xl border shadow-sm',
        confirmButton: 'px-4 py-2 rounded-md font-medium',
        cancelButton: 'px-4 py-2 rounded-md font-medium'
      }
    });

    if (result.isConfirmed) {
      try {
        await databaseService.reset();
        showSuccess(i18n.language.startsWith('id') ? 'Database berhasil direset!' : 'Database reset successfully!');
      } catch (err) {
        console.error("Failed to reset database", err);
      }
    }
  };

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">{t('settings')}</h2>
        <p className="text-sm text-gray-500">Manage your application preferences.</p>
      </div>

      <div className="bg-white border rounded-xl shadow-sm divide-y">
        {/* Language Setting */}
        <div className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Globe className="h-5 w-5 text-gray-400" />
            <h3 className="font-semibold text-gray-900">{t('language')}</h3>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => changeLanguage('en')}
              className={`px-4 py-2 text-sm font-medium rounded-md border transition-colors ${
                i18n.language.startsWith('en') ? 'bg-black text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              English
            </button>
            <button
              onClick={() => changeLanguage('id')}
              className={`px-4 py-2 text-sm font-medium rounded-md border transition-colors ${
                i18n.language.startsWith('id') ? 'bg-black text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Bahasa Indonesia
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Database className="h-5 w-5 text-gray-400" />
            <h3 className="font-semibold text-gray-900">Database</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">Connection status: <span className="text-green-600 font-medium">Connected</span></p>
          <button onClick={handleResetDatabase} className="text-sm text-red-600 font-medium hover:underline">Reset Database</button>
        </div>

        <div className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Info className="h-5 w-5 text-gray-400" />
            <h3 className="font-semibold text-gray-900">About</h3>
          </div>
          <p className="text-sm text-gray-600">
            JobTracker v1.0.0 (Personal Edition). 
            Built with React, PHP, and MySQL.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Settings;
