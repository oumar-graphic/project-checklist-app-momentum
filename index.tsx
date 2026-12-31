import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Camera,
  X,
  Trophy,
  Flame,
  CheckCircle2,
  Circle,
  GripVertical,
  ArrowUp,
  ArrowDown,
  FolderKanban,
  User,
} from 'lucide-react';

// Theme definition (Clean Light)
const t = {
  pageBg: 'bg-stone-50 text-stone-900',
  cardBg: 'bg-white border-stone-200',
  subCardBg: 'bg-stone-100 border-stone-200',
  inputBg: 'bg-white border-stone-300 text-stone-900 placeholder-stone-400',
  mutedText: 'text-stone-500',
  accentText: 'text-stone-900',
  accentBtn: 'bg-stone-900 hover:bg-stone-800 text-white font-semibold',
  tabActive: 'bg-stone-900 text-white border-stone-900',
  tabInactive: 'bg-white text-stone-600 border-stone-200 hover:bg-stone-100',
  badgeOngoing: 'bg-amber-100 text-amber-800 border border-amber-200',
  badgeFinished: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
  progressFill: 'bg-stone-900',
};

// Calculate player level from total XP (+100 XP per level)
function calculateLevel(xp) {
  return Math.floor(Math.max(0, xp) / 100) + 1;
}

export default function App() {
  // Navigation state
  const [activeTab, setActiveTab] = useState('projects'); // 'projects' | 'projectPage' | 'profile'

  // User profile & gamification state
  const [displayName, setDisplayName] = useState('Alex Builder');
  const [xp, setXp] = useState(120);

  // Active (non-deleted) projects
  const [projects, setProjects] = useState([
    {
      id: 'p-1',
      title: 'Build Momentum MVP',
      description: 'Ship core checklist, XP points, and personal workflow.',
      status: 'Ongoing',
      startPhoto: null,
      finishPhoto: null,
      tasks: [
        { id: 'tk-1', title: 'Set up project cards', completed: true },
        { id: 'tk-2', title: 'Add AI task suggestions', completed: false },
      ],
    },
  ]);

  // New project form (Start photo is asked only when creating a project)
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newStartPhoto, setNewStartPhoto] = useState(null);
  const [newTaskInputs, setNewTaskInputs] = useState({});

  // Finish project modal (Finish photo is asked only when finishing a project)
  const [finishingProjectId, setFinishingProjectId] = useState(null);
  const [finishPhotoDraft, setFinishPhotoDraft] = useState(null);

  // Deleted projects (hidden from profile, visible in My Projects)
  const [deletedProjects, setDeletedProjects] = useState([]);

  // Drag-and-drop state
  const [dragIndex, setDragIndex] = useState(null);

  // Toast feedback
  const [toast, setToast] = useState(null);
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  // Stats for current user (deleted projects are excluded)
  const completedTasksCount = projects.reduce(
    (sum, p) => sum + p.tasks.filter((tk) => tk.completed).length,
    0
  );
  const totalProjectsCount = projects.length;
  const ongoingProjects = projects.filter((p) => p.status !== 'Finished');
  const finishedProjects = projects.filter((p) => p.status === 'Finished');
  const ongoingProjectsCount = ongoingProjects.length;
  const finishedProjectsCount = finishedProjects.length;
  const level = calculateLevel(xp);

  // Actions
  const handleCreateProject = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const project = {
      id: `p-${Date.now()}`,
      title: newTitle.trim(),
      description: newDesc.trim() || 'New project checklist',
      status: 'Ongoing',
      startPhoto: newStartPhoto,
      finishPhoto: null,
      tasks: [],
    };
    setProjects([project, ...projects]);
    setNewTitle('');
    setNewDesc('');
    setNewStartPhoto(null);
    showToast('Project created!');
  };

  const handleDeleteProject = (id) => {
    const target = projects.find((p) => p.id === id);
    if (!target) return;
    setProjects(projects.filter((p) => p.id !== id));
    setDeletedProjects([
      { ...target, deletedAt: new Date().toLocaleDateString() },
      ...deletedProjects,
    ]);
    showToast('Project moved to Deleted section');
  };

  const handleRestoreProject = (id) => {
    const target = deletedProjects.find((p) => p.id === id);
    if (!target) return;
    setDeletedProjects(deletedProjects.filter((p) => p.id !== id));
    const { deletedAt, ...restored } = target;
    setProjects([restored, ...projects]);
    showToast('Project restored!');
  };

  const handleAddTask = (projectId) => {
    const text = (newTaskInputs[projectId] || '').trim();
    if (!text) return;
    setProjects(
      projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              tasks: [...p.tasks, { id: `tk-${Date.now()}`, title: text, completed: false }],
            }
          : p
      )
    );
    setNewTaskInputs({ ...newTaskInputs, [projectId]: '' });
  };

  const handleToggleTask = (projectId, taskId) => {
    let deltaXp = 0;
    setProjects(
      projects.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          tasks: p.tasks.map((tk) => {
            if (tk.id !== taskId) return tk;
            const next = !tk.completed;
            deltaXp += next ? 10 : -10;
            return { ...tk, completed: next };
          }),
        };
      })
    );
    if (deltaXp !== 0) {
      setXp((prev) => Math.max(0, prev + deltaXp));
      showToast(deltaXp > 0 ? '+10 XP!' : '-10 XP');
    }
  };

  const handleDeleteTask = (projectId, taskId) => {
    setProjects(
      projects.map((p) =>
        p.id === projectId
          ? { ...p, tasks: p.tasks.filter((tk) => tk.id !== taskId) }
          : p
      )
    );
  };

  const handleFinishProject = (projectId) => {
    const target = projects.find((p) => p.id === projectId);
    if (!target || target.status === 'Finished') return;
    const allTasksDone =
      target.tasks.length > 0 && target.tasks.every((tk) => tk.completed);
    if (!allTasksDone) {
      showToast('Complete all tasks before finishing this project!');
      return;
    }
    setFinishingProjectId(projectId);
    setFinishPhotoDraft(null);
  };

  const handleConfirmFinish = () => {
    if (!finishingProjectId) return;
    setProjects(
      projects.map((p) =>
        p.id === finishingProjectId
          ? {
              ...p,
              status: 'Finished',
              finishPhoto: finishPhotoDraft || p.finishPhoto,
              finishedAt: new Date().toLocaleDateString(),
            }
          : p
      )
    );
    setXp((prev) => prev + 50);
    setFinishingProjectId(null);
    setFinishPhotoDraft(null);
    showToast('Project Finished! Moved to Projects page (+50 XP)');
  };

  const handleReadFileAsDataUrl = (file, onDone) => {
    if (!file) return;
    try {
      const reader = new FileReader();
      reader.onload = (e) => onDone(e.target.result);
      reader.readAsDataURL(file);
    } catch {
      showToast('Could not read image');
    }
  };

  const moveProject = (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= projects.length || fromIdx === toIdx) return;
    const copy = [...projects];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    setProjects(copy);
  };

  return (
    <div className={`min-h-screen transition-colors ${t.pageBg}`}>
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white border border-slate-700 shadow-xl text-sm font-semibold">
          {toast}
        </div>
      )}

      {/* Top Navigation Bar */}
      <header className={`sticky top-0 z-30 border-b backdrop-blur ${t.cardBg}`}>
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${t.accentBtn}`}>
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-extrabold text-lg leading-tight">Momentum</h1>
              <p className={`text-xs ${t.mutedText}`}>
                Lv.{level} • {xp} XP
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-1.5">
            <button
              onClick={() => setActiveTab('projects')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 ${
                activeTab === 'projects' ? t.tabActive : t.tabInactive
              }`}
            >
              <FolderKanban className="w-3.5 h-3.5" /> My Projects
            </button>
            <button
              onClick={() => setActiveTab('projectPage')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 ${
                activeTab === 'projectPage' ? t.tabActive : t.tabInactive
              }`}
            >
              <Trophy className="w-3.5 h-3.5" /> Projects Page
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 ${
                activeTab === 'profile' ? t.tabActive : t.tabInactive
              }`}
            >
              <User className="w-3.5 h-3.5" /> Profile
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {/* MY PROJECTS TAB */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            {/* Create Project Form */}
            <form
              onSubmit={handleCreateProject}
              className={`p-5 rounded-2xl border space-y-3 ${t.cardBg}`}
            >
              <h2 className="font-extrabold text-base">Start a New Project</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Project title..."
                  className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${t.inputBg}`}
                />
                <input
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Short description..."
                  className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${t.inputBg}`}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label
                  className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer flex items-center gap-1.5 ${t.subCardBg}`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  {newStartPhoto ? 'Start Photo Added' : 'Add Start Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={(e) =>
                      handleReadFileAsDataUrl(e.target.files?.[0], setNewStartPhoto)
                    }
                  />
                </label>
                <button
                  type="submit"
                  className={`px-4 py-2 rounded-xl text-sm flex items-center gap-1.5 ${t.accentBtn}`}
                >
                  <Plus className="w-4 h-4" /> Create Project
                </button>
              </div>

              {newStartPhoto && (
                <div className="relative w-40 rounded-xl overflow-hidden border border-slate-700/50">
                  <img
                    src={newStartPhoto}
                    alt="Start preview"
                    className="w-full h-24 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setNewStartPhoto(null)}
                    className="absolute top-1 right-1 p-1 rounded-full bg-black/70 text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </form>
            {/* Ongoing Project List */}
            <div className="space-y-4">
              {ongoingProjects.length === 0 ? (
                <div className={`p-8 rounded-2xl border text-center ${t.cardBg}`}>
                  <p className={`text-sm ${t.mutedText}`}>
                    No ongoing projects right now. Create a new one above or check your completed work on the{' '}
                    <button
                      onClick={() => setActiveTab('projectPage')}
                      className={`underline font-semibold ${t.accentText}`}
                    >
                      Projects Page
                    </button>
                    .
                  </p>
                </div>
              ) : (
                ongoingProjects.map((project, idx) => {
                  const done = project.tasks.filter((tk) => tk.completed).length;
                  const total = project.tasks.length;
                  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
                  const allDone = total > 0 && done === total;

                  return (
                    <div
                      key={project.id}
                      draggable
                      onDragStart={() => setDragIndex(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (dragIndex !== null) {
                          moveProject(dragIndex, idx);
                          setDragIndex(null);
                        }
                      }}
                      className={`p-5 rounded-2xl border space-y-4 ${t.cardBg}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <GripVertical className={`w-4 h-4 mt-1 shrink-0 cursor-grab ${t.mutedText}`} />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-extrabold text-base truncate">{project.title}</h3>
                              <span
                                className={`px-2 py-0.5 rounded-full text-xs font-semibold ${t.badgeOngoing}`}
                              >
                                {project.status}
                              </span>
                            </div>
                            <p className={`text-sm ${t.mutedText}`}>{project.description}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => moveProject(idx, idx - 1)}
                            disabled={idx === 0}
                            className={`p-1.5 rounded-lg border disabled:opacity-40 ${t.subCardBg}`}
                            title="Move up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => moveProject(idx, idx + 1)}
                            disabled={idx === ongoingProjects.length - 1}
                            className={`p-1.5 rounded-lg border disabled:opacity-40 ${t.subCardBg}`}
                            title="Move down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteProject(project.id)}
                            className={`p-1.5 rounded-lg border text-red-400 ${t.subCardBg}`}
                            title="Delete project"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className={t.mutedText}>
                            {done} / {total} tasks completed
                          </span>
                          <span className={t.accentText}>{pct}%</span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-slate-800/60 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${t.progressFill}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      {/* Task List */}
                      <div className="space-y-2">
                        {project.tasks.map((tk) => (
                          <div
                            key={tk.id}
                            className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${t.subCardBg}`}
                          >
                            <button
                              onClick={() => handleToggleTask(project.id, tk.id)}
                              className="flex items-center gap-2.5 text-left text-sm flex-1 min-w-0"
                            >
                              {tk.completed ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                              ) : (
                                <Circle className={`w-4 h-4 shrink-0 ${t.mutedText}`} />
                              )}
                              <span className={tk.completed ? 'line-through opacity-60' : ''}>
                                {tk.title}
                              </span>
                            </button>
                            <button
                              onClick={() => handleDeleteTask(project.id, tk.id)}
                              className={`p-1 rounded hover:text-red-400 ${t.mutedText}`}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}

                        <div className="flex gap-2 pt-1">
                          <input
                            value={newTaskInputs[project.id] || ''}
                            onChange={(e) =>
                              setNewTaskInputs({
                                ...newTaskInputs,
                                [project.id]: e.target.value,
                              })
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddTask(project.id);
                              }
                            }}
                            placeholder="Add a task..."
                            className={`flex-1 px-3 py-2 rounded-xl border text-sm outline-none ${t.inputBg}`}
                          />
                          <button
                            onClick={() => handleAddTask(project.id)}
                            className={`px-3 py-2 rounded-xl text-xs font-semibold ${t.accentBtn}`}
                          >
                            Add
                          </button>
                        </div>
                      </div>

                      {/* Project Action Row */}
                      <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-700/30">
                        <button
                          onClick={() => handleFinishProject(project.id)}
                          disabled={!allDone}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                            allDone
                              ? t.accentBtn
                              : 'bg-slate-800/50 text-slate-500 border border-slate-700/50 cursor-not-allowed'
                          }`}
                          title={
                            allDone
                              ? 'Finish project and earn +50 XP'
                              : 'Complete all tasks to unlock Finish'
                          }
                        >
                          <Trophy className="w-3.5 h-3.5" /> Finish (+50 XP)
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* PROJECTS PAGE TAB (Finished + Deleted Projects) */}
        {activeTab === 'projectPage' && (
          <div className="space-y-6">
            <div className="space-y-3">
              <h2 className="font-extrabold text-lg flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" /> Finished Projects
              </h2>
              {finishedProjects.length === 0 ? (
                <div className={`p-6 rounded-2xl border text-center ${t.cardBg}`}>
                  <p className={`text-sm ${t.mutedText}`}>
                    No finished projects yet. Complete all tasks in a project and click{' '}
                    <span className="font-semibold">Finish (+50 XP)</span> to move it here!
                  </p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {finishedProjects.map((project) => (
                    <div
                      key={project.id}
                      className={`p-5 rounded-2xl border space-y-3 ${t.cardBg}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-extrabold text-base">{project.title}</h3>
                          <p className={`text-xs ${t.mutedText}`}>{project.description}</p>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold shrink-0 ${t.badgeFinished}`}
                        >
                          Finished
                        </span>
                      </div>

                      {(project.startPhoto || project.finishPhoto) && (
                        <div className="grid grid-cols-2 gap-2">
                          {project.startPhoto && (
                            <div className="space-y-1">
                              <span className={`text-[10px] font-semibold uppercase ${t.mutedText}`}>
                                Start
                              </span>
                              <img
                                src={project.startPhoto}
                                alt="Start"
                                className="w-full h-24 object-cover rounded-xl border border-slate-700/40"
                              />
                            </div>
                          )}
                          {project.finishPhoto && (
                            <div className="space-y-1">
                              <span className={`text-[10px] font-semibold uppercase ${t.mutedText}`}>
                                Finish
                              </span>
                              <img
                                src={project.finishPhoto}
                                alt="Finish"
                                className="w-full h-24 object-cover rounded-xl border border-slate-700/40"
                              />
                            </div>
                          )}
                        </div>
                      )}

                      <div className={`text-xs flex items-center justify-between pt-2 border-t border-slate-700/30 ${t.mutedText}`}>
                        <span>{project.tasks.length} tasks completed</span>
                        {project.finishedAt && <span>Completed {project.finishedAt}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {deletedProjects.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-extrabold text-base flex items-center gap-2 text-red-400">
                  <Trash2 className="w-4 h-4" /> Deleted Projects
                </h3>
                <div className="space-y-2">
                  {deletedProjects.map((dp) => (
                    <div
                      key={dp.id}
                      className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${t.cardBg}`}
                    >
                      <div>
                        <h4 className="font-bold text-sm">{dp.title}</h4>
                        <p className={`text-xs ${t.mutedText}`}>
                          Deleted on {dp.deletedAt || 'recently'}
                        </p>
                      </div>
                      <button
                        onClick={() => handleRestoreProject(dp.id)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold ${t.subCardBg}`}
                      >
                        Restore
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* PROFILE & STATS TAB (Facebook-style profile layout) */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            <div className={`rounded-2xl border overflow-hidden ${t.cardBg}`}>
              {/* Cover Banner */}
              <div className="h-32 sm:h-40 bg-gradient-to-r from-emerald-500/80 via-cyan-500/70 to-blue-600/80" />
              <div className="px-6 pb-6">
                <div className="flex flex-wrap items-end gap-4 -mt-12 mb-4">
                  <div
                    className={`w-24 h-24 rounded-full border-4 border-slate-950 flex items-center justify-center text-3xl font-extrabold shadow-xl ${t.subCardBg}`}
                  >
                    {displayName.charAt(0)}
                  </div>
                  <div className="pb-1">
                    <h2 className="text-2xl font-extrabold">{displayName}</h2>
                    <p className={`text-sm ${t.mutedText}`}>
                      Level {level} Builder • {xp} XP • {totalProjectsCount} projects
                    </p>
                  </div>
                </div>
                <div className="max-w-sm">
                  <label className={`block text-xs font-semibold mb-1 ${t.mutedText}`}>
                    Display Name
                  </label>
                  <input
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${t.inputBg}`}
                  />
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className={`p-4 rounded-2xl border ${t.cardBg}`}>
                <div className={`text-xs ${t.mutedText}`}>Total Projects</div>
                <div className="text-2xl font-extrabold mt-1">{totalProjectsCount}</div>
              </div>
              <div className={`p-4 rounded-2xl border ${t.cardBg}`}>
                <div className={`text-xs ${t.mutedText}`}>Ongoing</div>
                <div className="text-2xl font-extrabold mt-1">{ongoingProjectsCount}</div>
              </div>
              <div className={`p-4 rounded-2xl border ${t.cardBg}`}>
                <div className={`text-xs ${t.mutedText}`}>Finished</div>
                <div className="text-2xl font-extrabold mt-1 flex items-center gap-1.5">
                  <Trophy className="w-5 h-5 text-amber-400" /> {finishedProjectsCount}
                </div>
              </div>
              <div className={`p-4 rounded-2xl border ${t.cardBg}`}>
                <div className={`text-xs ${t.mutedText}`}>Tasks Done</div>
                <div className="text-2xl font-extrabold mt-1">{completedTasksCount}</div>
              </div>
            </div>

            {/* Projects Showcase */}
            <div className="space-y-3">
              <h3 className="font-extrabold text-base">My Projects Summary</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {projects.map((p) => (
                  <div key={p.id} className={`p-4 rounded-2xl border space-y-2 ${t.cardBg}`}>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold">{p.title}</h4>
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          p.status === 'Finished' ? t.badgeFinished : t.badgeOngoing
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>
                    <p className={`text-xs ${t.mutedText}`}>{p.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Finish Project Photo Modal */}
      {finishingProjectId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl border p-5 space-y-4 ${t.cardBg}`}>
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-lg">Finish Project (+50 XP)</h2>
              <button
                onClick={() => setFinishingProjectId(null)}
                className={`p-1.5 rounded-lg border ${t.subCardBg}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className={`text-sm ${t.mutedText}`}>
              Add an optional finish photo to keep a before/after record of your project!
            </p>
            <label
              className={`w-full py-3 rounded-xl border border-dashed text-sm font-semibold cursor-pointer flex items-center justify-center gap-2 ${t.subCardBg}`}
            >
              <Camera className="w-4 h-4" />
              {finishPhotoDraft ? 'Change Finish Photo' : 'Upload / Take Finish Photo'}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) =>
                  handleReadFileAsDataUrl(e.target.files?.[0], setFinishPhotoDraft)
                }
              />
            </label>
            {finishPhotoDraft && (
              <img
                src={finishPhotoDraft}
                alt="Finish preview"
                className="w-full h-44 object-cover rounded-xl border border-slate-700/50"
              />
            )}
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setFinishingProjectId(null)}
                className={`px-4 py-2 rounded-xl border text-sm font-semibold ${t.subCardBg}`}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmFinish}
                className={`px-4 py-2 rounded-xl text-sm ${t.accentBtn}`}
              >
                Complete Project
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}