import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Search, 
  Filter, 
  Plus, 
  Edit2,
  Trash2,
  LayoutList,
  Kanban,
  Download
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable, type DropResult } from '@hello-pangea/dnd';
import { applicationService } from '../services/api';
import type { Application, ApplicationStatus } from '../types';
import { format, differenceInDays } from 'date-fns';
import { cn } from '../lib/utils';
import { showSuccess, confirmDelete } from '../lib/swal';

import * as XLSX from 'xlsx';

const STATUSES: ApplicationStatus[] = [
  'Applied', 'Screening', 'Interview', 'Test', 'Offering', 'Accepted', 'Rejected', 'No Response'
];

const ApplicationList = () => {
  const { t } = useTranslation();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'list' | 'board'>('list');

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = () => {
    setLoading(true);
    applicationService.getAll()
      .then(res => {
        setApplications(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  const getStatusColor = (status: ApplicationStatus) => {
    switch (status) {
      case 'Applied': return 'bg-blue-100 text-blue-700';
      case 'Screening': return 'bg-purple-100 text-purple-700';
      case 'Interview': return 'bg-orange-100 text-orange-700';
      case 'Test': return 'bg-yellow-100 text-yellow-700';
      case 'Offering': return 'bg-green-100 text-green-700';
      case 'Accepted': return 'bg-emerald-100 text-emerald-700';
      case 'Rejected': return 'bg-red-100 text-red-700';
      case 'No Response': return 'bg-gray-100 text-gray-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getNoResponseLabel = (updatedAt: string, status: ApplicationStatus) => {
    if (['Accepted', 'Rejected', 'No Response'].includes(status)) return null;
    
    const days = differenceInDays(new Date(), new Date(updatedAt));
    if (days >= 30) return { label: t('no_response'), color: 'text-red-600' };
    if (days >= 14) return { label: t('follow_up'), color: 'text-orange-600' };
    if (days >= 7) return { label: t('waiting'), color: 'text-blue-600' };
    return null;
  };

  const filteredApplications = applications.filter(app => {
    const matchesSearch = app.company_name.toLowerCase().includes(search.toLowerCase()) || 
                          app.position.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleDelete = async (id: number) => {
    const result = await confirmDelete(t('confirm_delete_title'), t('confirm_delete_text'));
    if (result.isConfirmed) {
      applicationService.delete(id).then(() => {
        showSuccess(t('success_delete'));
        fetchApplications();
      });
    }
  };

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const newStatus = destination.droppableId as ApplicationStatus;
    const appId = parseInt(draggableId);
    
    const appToUpdate = applications.find(a => a.id === appId);
    if (!appToUpdate || appToUpdate.status === newStatus) return;

    // Optimistic UI update
    setApplications(prev => 
      prev.map(app => 
        app.id === appId ? { ...app, status: newStatus, updated_at: new Date().toISOString() } : app
      )
    );

    // API update
    const updatedData = { ...appToUpdate, status: newStatus };
    applicationService.update(appId, updatedData)
      .then(() => {
        showSuccess(t('success_update'));
      })
      .catch(err => {
        console.error("Update failed", err);
        // Revert on failure
        fetchApplications();
      });
  };

  const handleExportExcel = () => {
    if (applications.length === 0) return;

    // Format data for Excel
    const excelData = applications.map(app => {
      const days = differenceInDays(new Date(), new Date(app.updated_at));
      let conditionText = '-';
      if (!['Accepted', 'Rejected', 'No Response'].includes(app.status)) {
        if (days >= 30) conditionText = 'No Response (>30 hari)';
        else if (days >= 14) conditionText = 'Follow Up (>14 hari)';
        else if (days >= 7) conditionText = 'Waiting (>7 hari)';
      }

      return {
        'ID': app.id,
        'Nama Perusahaan': app.company_name,
        'Posisi': app.position,
        'Kategori Pekerjaan': app.job_category || '-',
        'Lokasi': app.location || '-',
        'Tanggal Melamar': format(new Date(app.application_date), 'yyyy-MM-dd'),
        'Sumber': app.source || '-',
        'Status Terkini': app.status,
        'Kondisi (Hari Inaktif)': conditionText,
        'Catatan': app.notes || '-'
      };
    });

    // Create a new workbook and worksheet
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Job Applications");

    // Set column widths for better readability
    const colWidths = [
      { wch: 5 },  // ID
      { wch: 30 }, // Company Name
      { wch: 30 }, // Position
      { wch: 20 }, // Job Category
      { wch: 20 }, // Location
      { wch: 15 }, // Date
      { wch: 15 }, // Source
      { wch: 15 }, // Status
      { wch: 25 }, // Condition
      { wch: 50 }, // Notes
    ];
    worksheet['!cols'] = colWidths;

    // Generate Excel file and trigger download
    XLSX.writeFile(workbook, `JobTracker_Export_${format(new Date(), 'yyyy-MM-dd_HHmm')}.xlsx`);
  };

  return (
    <div className="space-y-6 flex flex-col h-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder={t('search_placeholder')}
            className="w-full pl-10 pr-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-black"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex flex-wrap items-center gap-2">
          {/* View Toggle */}
          <div className="flex p-1 bg-gray-100 rounded-md border items-center">
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                "p-1.5 rounded text-sm font-medium flex items-center transition-colors",
                viewMode === 'list' ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-900"
              )}
              title={t('list_view')}
            >
              <LayoutList className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('board')}
              className={cn(
                "p-1.5 rounded text-sm font-medium flex items-center transition-colors",
                viewMode === 'board' ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-900"
              )}
              title={t('board_view')}
            >
              <Kanban className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 px-3 py-2 border rounded-md bg-white">
            <Filter className="h-4 w-4 text-gray-400" />
            <select 
              className="bg-transparent text-sm focus:outline-none"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">{t('all_status')}</option>
              {STATUSES.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <button
            onClick={handleExportExcel}
            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-50 flex items-center justify-center transition-colors"
            title={t('export_excel')}
          >
            <Download className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">{t('export_excel')}</span>
          </button>

          <Link
            to="/applications/create"
            className="flex-1 sm:flex-none px-4 py-2 bg-black text-white text-sm font-medium rounded-md hover:bg-gray-800 flex items-center justify-center"
          >
            <Plus className="h-4 w-4 mr-2" />
            {t('add_application')}
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-gray-500">{t('loading')}</div>
      ) : viewMode === 'list' ? (
        <div className="bg-white border border-gray-200/60 rounded-2xl overflow-hidden shadow-elegant overflow-x-auto relative z-10">
          <table className="w-full text-left min-w-[600px]">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('company_position')}</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('status')}</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('date_applied')}</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('condition')}</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredApplications.length > 0 ? (
                filteredApplications.map((app) => {
                  const condition = getNoResponseLabel(app.updated_at, app.status);
                  return (
                    <tr key={app.id} className="hover:bg-gray-50 transition-colors group">
                      <td className="px-6 py-4">
                        <Link to={`/applications/${app.id}`} className="block">
                          <p className="font-semibold text-gray-900 group-hover:text-blue-600">{app.company_name}</p>
                          <p className="text-sm text-gray-500">{app.position}</p>
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-medium", getStatusColor(app.status))}>
                          {app.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {format(new Date(app.application_date), 'MMM dd, yyyy')}
                      </td>
                      <td className="px-6 py-4">
                        {condition && (
                          <span className={cn("text-xs font-bold uppercase tracking-tight", condition.color)}>
                            {condition.label}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link to={`/applications/edit/${app.id}`} className="p-1 hover:bg-gray-200 rounded text-gray-500">
                            <Edit2 className="h-4 w-4" />
                          </Link>
                          <button onClick={() => handleDelete(app.id)} className="p-1 hover:bg-red-100 rounded text-gray-500 hover:text-red-600">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-500">{t('no_data')}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex gap-4 overflow-x-auto pb-4 flex-1 items-start min-h-[500px]">
            {STATUSES.map(status => {
              // Hide columns if filtering by a specific status, unless it's the filtered one
              if (statusFilter !== 'All' && status !== statusFilter) return null;
              
              const columnApps = filteredApplications.filter(app => app.status === status);
              
              return (
                <div key={status} className="w-80 shrink-0 flex flex-col bg-gray-100/80 rounded-2xl border border-gray-200 max-h-full relative z-10">
                  <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50/90 rounded-t-2xl">
                    <h3 className="font-semibold text-sm text-gray-800">{status}</h3>
                    <span className="bg-white text-gray-700 text-xs font-bold px-2 py-0.5 rounded-full ring-1 ring-inset ring-gray-300 shadow-sm">
                      {columnApps.length}
                    </span>
                  </div>
                  
                  <Droppable droppableId={status}>
                    {(provided, snapshot) => (
                      <div 
                        ref={provided.innerRef} 
                        {...provided.droppableProps} 
                        className={cn(
                          "flex-1 p-3 overflow-y-auto space-y-3 min-h-[150px] transition-colors rounded-b-2xl",
                          snapshot.isDraggingOver ? "bg-blue-50/50" : ""
                        )}
                      >
                        {columnApps.map((app, index) => {
                          const condition = getNoResponseLabel(app.updated_at, app.status);
                          return (
                            <Draggable key={app.id} draggableId={app.id.toString()} index={index}>
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className={cn(
                                    "bg-white p-4 rounded-xl border border-gray-300 shadow-sm cursor-grab active:cursor-grabbing hover:border-gray-400 hover:shadow-md transition-all duration-200 relative",
                                    snapshot.isDragging ? "shadow-xl ring-2 ring-black/10 rotate-2 scale-105 z-50" : ""
                                  )}
                                >
                                  <Link to={`/applications/${app.id}`} className="block">
                                    <div className="text-sm font-bold text-gray-900 truncate">{app.company_name}</div>
                                    <div className="text-xs text-gray-500 mb-3 truncate">{app.position}</div>
                                    <div className="flex items-center justify-between mt-auto">
                                      <div className="text-[10px] text-gray-400 font-medium">
                                        {format(new Date(app.application_date), 'MMM dd')}
                                      </div>
                                      {condition && (
                                        <span className={cn("text-[10px] font-bold uppercase tracking-tight", condition.color)}>
                                          {condition.label}
                                        </span>
                                      )}
                                    </div>
                                  </Link>
                                </div>
                              )}
                            </Draggable>
                          );
                        })}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </DragDropContext>
      )}
    </div>
  );
};

export default ApplicationList;
