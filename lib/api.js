import axios from 'axios';
import { getAuthToken, getRefreshToken, setAuthToken, removeAuthToken } from './auth';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5006/api';
const AUTH_API_URL = process.env.NEXT_PUBLIC_AUTH_API_URL || 'http://localhost:3002/api';
const CORE_API_URL = process.env.NEXT_PUBLIC_CORE_API_URL || 'http://localhost:3003/api';
const CHAT_API_URL = process.env.NEXT_PUBLIC_CHAT_API_URL || 'http://localhost:5003/api';
const ADMIN_IC_API_URL = process.env.NEXT_PUBLIC_ADMIN_IC_API_URL || 'http://localhost:3005/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

const authApi = axios.create({
  baseURL: AUTH_API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

const coreApi = axios.create({
  baseURL: CORE_API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

const chatApi = axios.create({
  baseURL: CHAT_API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

const adminICApi = axios.create({
  baseURL: ADMIN_IC_API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor
api.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

authApi.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

coreApi.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

chatApi.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

adminICApi.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor
api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 403 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = getRefreshToken();

      if (refreshToken) {
        try {
          const response = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
          setAuthToken(response.data.accessToken);
          originalRequest.headers.Authorization = `Bearer ${response.data.accessToken}`;
          return api(originalRequest);
        } catch (refreshError) {
          removeAuthToken();
          if (window.location.pathname.startsWith('/association')) {
            window.location.href = '/association/login';
          } else if (window.location.pathname.startsWith('/admin')) {
            window.location.href = '/admin/login';
          } else {
            window.location.href = '/login';
          }
          return Promise.reject(refreshError);
        }
      }
    }

    return Promise.reject(error.response?.data || error.message);
  }
);

authApi.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 403 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = getRefreshToken();

      if (refreshToken) {
        try {
          const response = await axios.post(`${AUTH_API_URL}/auth/refresh`, { refreshToken });
          setAuthToken(response.data.accessToken);
          originalRequest.headers.Authorization = `Bearer ${response.data.accessToken}`;
          return authApi(originalRequest);
        } catch (refreshError) {
          removeAuthToken();
          if (window.location.pathname.startsWith('/association')) {
            window.location.href = '/association/login';
          } else if (window.location.pathname.startsWith('/admin')) {
            window.location.href = '/admin/login';
          } else {
            window.location.href = '/login';
          }
          return Promise.reject(refreshError);
        }
      }
    }

    return Promise.reject(error.response?.data || error.message);
  }
);

coreApi.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 403 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = getRefreshToken();

      if (refreshToken) {
        try {
          const response = await axios.post(`${AUTH_API_URL}/auth/refresh`, { refreshToken });
          setAuthToken(response.data.accessToken);
          originalRequest.headers.Authorization = `Bearer ${response.data.accessToken}`;
          return coreApi(originalRequest);
        } catch (refreshError) {
          removeAuthToken();
          if (window.location.pathname.startsWith('/association')) {
            window.location.href = '/association/login';
          } else if (window.location.pathname.startsWith('/admin')) {
            window.location.href = '/admin/login';
          } else {
            window.location.href = '/login';
          }
          return Promise.reject(refreshError);
        }
      }
    }

    return Promise.reject(error.response?.data || error.message);
  }
);

chatApi.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 403 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = getRefreshToken();

      if (refreshToken) {
        try {
          const response = await axios.post(`${AUTH_API_URL}/auth/refresh`, { refreshToken });
          setAuthToken(response.data.accessToken);
          originalRequest.headers.Authorization = `Bearer ${response.data.accessToken}`;
          return chatApi(originalRequest);
        } catch (refreshError) {
          removeAuthToken();
          if (window.location.pathname.startsWith('/association')) {
            window.location.href = '/association/login';
          } else if (window.location.pathname.startsWith('/admin')) {
            window.location.href = '/admin/login';
          } else {
            window.location.href = '/login';
          }
          return Promise.reject(refreshError);
        }
      }
    }

    return Promise.reject(error.response?.data || error.message);
  }
);

adminICApi.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 403 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = getRefreshToken();

      if (refreshToken) {
        try {
          const response = await axios.post(`${AUTH_API_URL}/auth/refresh`, { refreshToken });
          setAuthToken(response.data.accessToken);
          originalRequest.headers.Authorization = `Bearer ${response.data.accessToken}`;
          return adminICApi(originalRequest);
        } catch (refreshError) {
          removeAuthToken();
          window.location.href = '/admin/login';
          return Promise.reject(refreshError);
        }
      }
    }

    return Promise.reject(error.response?.data || error.message);
  }
);

// Auth Endpoints
export const auth = {
  signup: (data) => authApi.post('/auth/signup', data),
  login: (data) => authApi.post('/auth/login', data),
  logout: () => authApi.post('/auth/logout'),
  refreshToken: (refreshToken) => authApi.post('/auth/refresh', { refreshToken }),
  getProfile: () => authApi.get('/auth/profile'),
  checkCompletionStatus: () => authApi.get('/auth/completion-status'),
  updateProfile: (data) => {
    const hasFile = Object.values(data).some(val => typeof File !== 'undefined' && val instanceof File);
    if (hasFile) {
      const formData = new FormData();
      Object.keys(data).forEach(key => {
        if (data[key] !== undefined) {
          formData.append(key, data[key]);
        }
      });
      return authApi.put('/auth/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return authApi.put('/auth/profile', data);
  },
  forgotPassword: (data) => authApi.post('/auth/forgot-password', data),
  resetPassword: (data) => authApi.post('/auth/reset-password', data),
};

// Payment Endpoints
export const payment = {
  initiatePayment: (tier) => api.post('/payment/initiate', tier ? { tier } : {}),
  verifyPayment: (data) => api.post('/payment/verify', data),
  getPaymentStatus: () => api.get('/payment/status'),
};

// Personal Digital Portfolio (Titan Core / Titan+) — backend monolith
export const portfolio = {
  getMine: () => api.get('/portfolio/me'),
  getData: () => api.get('/portfolio/me/data'),
  updateMine: (data) => api.put('/portfolio/me', data),
  checkHandle: (handle) => api.get('/portfolio/handle-available', { params: { handle } }),
};

// Module Endpoints
export const modules = {
  getAll: () => coreApi.get('/modules'),
  getLeaderboard: (limit = 10) => api.get(`/modules/leaderboard?limit=${limit}`),
  getById: (id) => coreApi.get(`/modules/${id}`),
  getChapter: (moduleId, chapterId) => coreApi.get(`/modules/${moduleId}/chapters/${chapterId}`),
  trackTime: (moduleId, seconds) => coreApi.post(`/modules/${moduleId}/track-time`, { seconds }),
  create: (data) => coreApi.post('/modules', data),
  update: (id, data) => coreApi.put(`/modules/${id}`, data),
  delete: (id) => coreApi.delete(`/modules/${id}`),
  publish: (id) => coreApi.post(`/modules/${id}/publish`),
  createChapter: (moduleId, data) => coreApi.post(`/modules/${moduleId}/chapters`, data),
  updateChapter: (moduleId, chapterId, data) => coreApi.put(`/modules/${moduleId}/chapters/${chapterId}`, data),
  deleteChapter: (moduleId, chapterId) => coreApi.delete(`/modules/${moduleId}/chapters/${chapterId}`),
  reorderChapters: (moduleId, data) => coreApi.post(`/modules/${moduleId}/reorder-chapters`, data),
};

// AI Chat Endpoints
export const aiChat = {
  sendMessage: (moduleId, chapterId, message) =>
    chatApi.post(`/chat/${moduleId}/chapters/${chapterId}/message`, { message }),
  getChatHistory: (moduleId, chapterId) => chatApi.get(`/chat/${moduleId}/chapters/${chapterId}/history`),
  finishChapterChat: (moduleId, chapterId) => chatApi.post(`/chat/${moduleId}/chapters/${chapterId}/finish`),
  completeChapter: (moduleId, chapterId) => chatApi.post(`/chat/${moduleId}/chapters/${chapterId}/complete`),
  getSSI: () => chatApi.get('/chat/ssi'),
  getReport: () => chatApi.get('/chat/report'),
  getStudentChats: (studentId) => chatApi.get(`/chat/admin/student/${studentId}/chats`),
  overrideSSI: (chatId, data) => chatApi.put(`/chat/admin/chat/${chatId}/override-ssi`, data),
  // Global SURGE chat (module-agnostic)
  sendGlobalMessage: (message) => chatApi.post('/chat/global/message', { message }),
  getGlobalHistory: () => chatApi.get('/chat/global/history'),
  // Per-hackathon coaching chat (Innovation Club)
  sendHackathonMessage: (hackathonId, message) => chatApi.post(`/chat/hackathon/${hackathonId}/message`, { message }),
  getHackathonHistory: (hackathonId) => chatApi.get(`/chat/hackathon/${hackathonId}/history`),
  // Rate limit status
  getRateLimitStatus: () => chatApi.get('/chat/rate-limit-status'),
  // Word balance & topup (routed through backend which has Razorpay configured)
  getWordBalance: () => api.get('/chat/word-balance'),
  getTopupPackages: () => api.get('/chat/topup/packages'),
  initiateTopup: (packageId) => api.post('/chat/topup/initiate', { packageId }),
  verifyTopup: (data) => api.post('/chat/topup/verify', data),
};

// Submission Endpoints
export const submission = {
  saveDraft: (data) => api.post('/submission/draft', data),
  submit: (data) => api.post('/submission/submit', data),
  get: () => api.get('/submission'),
  update: (id, data) => api.put(`/submission/${id}`, data),
  getAll: (filters) => api.get('/submission/admin/all', { params: filters }),
  getDetails: (id) => api.get(`/submission/admin/${id}`),
  score: (id, data) => api.put(`/submission/admin/${id}/score`, data),
  downloadFile: (id, fileType) => api.get(`/submission/admin/${id}/download/${fileType}`),
  reject: (id) => api.delete(`/submission/admin/${id}`),
};

// Admin Endpoints
export const admin = {
  getDashboard: () => coreApi.get('/admin/dashboard'),
  getStudents: (filters) => coreApi.get('/admin/students', { params: filters }),
  getStudentDetail: (studentId) => coreApi.get(`/admin/students/${studentId}`),
  updateStudentStatus: (studentId, data) => coreApi.put(`/admin/students/${studentId}`, data),
  tagStudent: (studentId, data) => coreApi.post(`/admin/students/${studentId}/tag`, data),
  deleteStudent: (studentId) => coreApi.delete(`/admin/students/${studentId}`),
  getAnalytics: () => coreApi.get('/admin/analytics'),
  exportStudents: () => coreApi.get('/admin/export/students'),
  // Distinct student schools (for filter dropdown)
  getStudentSchools: () => coreApi.get('/admin/student-schools'),
  // School slug management
  getSchoolSlugs: () => coreApi.get('/admin/slugs'),
  createSchoolSlug: (data) => coreApi.post('/admin/slugs', data),
  updateSchoolSlug: (slugId, data) => coreApi.put(`/admin/slugs/${slugId}`, data),
  deleteSchoolSlug: (slugId) => coreApi.delete(`/admin/slugs/${slugId}`),
  getStudentsBySlug: (slug) => coreApi.get(`/admin/slugs/${slug}/students`),
  reviewSchoolProof: (slugId, data) => coreApi.put(`/admin/slugs/${slugId}/proof`, data),
  // SMTP Configuration
  getSMTPConfig: () => coreApi.get('/admin/smtp-config'),
  updateSMTPConfig: (data) => coreApi.put('/admin/smtp-config', data),
  testSMTPConfig: (data) => coreApi.post('/admin/smtp-config/test', data),
  // Chat Settings (message limit & reset hours)
  getChatSettings: () => coreApi.get('/admin/chat-settings'),
  updateChatSettings: (data) => coreApi.put('/admin/chat-settings', data),
};

// Achievement Endpoints
export const achievements = {
  getAll: () => coreApi.get('/achievements'),
};

// School POC Endpoints
export const schoolPoc = {
  login: (data) => coreApi.post('/school-poc/login', data),
  getDashboard: () => coreApi.get('/school-poc/dashboard'),
};

// Innovation Club - Student Endpoints
export const innovationClub = {
  // Expert Exposure
  getSessions: (filters) => api.get('/innovation-club/experts/sessions', { params: filters }),
  reserveSessionSeat: (id) => api.post(`/innovation-club/experts/sessions/${id}/reserve`),
  requestExpert: (data) => api.post('/innovation-club/experts/request', data),
  // Hackathons
  getHackathons: () => api.get('/innovation-club/hackathons'),
  getHackathonStats: () => api.get('/innovation-club/hackathons/stats'),
  getHackathon: (id) => api.get(`/innovation-club/hackathons/${id}`),
  registerTeam: (id, data) => api.post(`/innovation-club/hackathons/${id}/register-team`, data),
  getLeaderboard: (id) => api.get(`/innovation-club/hackathons/${id}/leaderboard`),
  // Zunnova++
  getZunnovaProgress: () => api.get('/innovation-club/zunnova/progress'),
  updateZunnovaProgress: (data) => api.post('/innovation-club/zunnova/progress', data),
  // Resource Library
  getResources: (filters) => api.get('/innovation-club/resources', { params: filters }),
  getResourceStats: () => api.get('/innovation-club/resources/stats'),
  openResource: (id) => api.post(`/innovation-club/resources/${id}/open`),
  toggleBookmark: (id) => api.post(`/innovation-club/resources/${id}/bookmark`),
};

// Innovation Club - Admin Endpoints
export const adminIC = {
  getDashboard: () => api.get('/admin/innovation-club/dashboard'),
  // Experts
  getExperts: () => api.get('/admin/innovation-club/experts'),
  createExpert: (data) => api.post('/admin/innovation-club/experts', data),
  updateExpert: (id, data) => api.put(`/admin/innovation-club/experts/${id}`, data),
  deleteExpert: (id) => api.delete(`/admin/innovation-club/experts/${id}`),
  // Sessions
  createSession: (data) => api.post('/admin/innovation-club/sessions', data),
  updateSession: (id, data) => api.put(`/admin/innovation-club/sessions/${id}`, data),
  deleteSession: (id) => api.delete(`/admin/innovation-club/sessions/${id}`),
  // Hackathons
  getHackathons: () => api.get('/admin/innovation-club/hackathons'),
  createHackathon: (data) => api.post('/admin/innovation-club/hackathons', data),
  updateHackathon: (id, data) => api.put(`/admin/innovation-club/hackathons/${id}`, data),
  deleteHackathon: (id) => api.delete(`/admin/innovation-club/hackathons/${id}`),
  updateTeamScore: (teamId, data) => api.put(`/admin/innovation-club/hackathons/teams/${teamId}/score`, data),
  setTeamBadge: (teamId, data) => api.put(`/admin/innovation-club/hackathons/teams/${teamId}/badge`, data),
  // Zunnova++
  getZunnovaSettings: () => api.get('/admin/innovation-club/zunnova/settings'),
  updateZunnovaSettings: (data) => api.put('/admin/innovation-club/zunnova/settings', data),
  // Teachers' Training
  getCohorts: () => api.get('/admin/innovation-club/training'),
  createCohort: (data) => api.post('/admin/innovation-club/training', data),
  updateCohort: (id, data) => api.put(`/admin/innovation-club/training/${id}`, data),
  deleteCohort: (id) => api.delete(`/admin/innovation-club/training/${id}`),
  getTrainingContent: () => api.get('/admin/innovation-club/training/content'),
  createTrainingContent: (data) => api.post('/admin/innovation-club/training/content', data),
  updateTrainingContent: (id, data) => api.put(`/admin/innovation-club/training/content/${id}`, data),
  deleteTrainingContent: (id) => api.delete(`/admin/innovation-club/training/content/${id}`),
  // Resource Library
  getResources: () => api.get('/admin/innovation-club/resources'),
  createResource: (data) => api.post('/admin/innovation-club/resources', data),
  updateResource: (id, data) => api.put(`/admin/innovation-club/resources/${id}`, data),
  deleteResource: (id) => api.delete(`/admin/innovation-club/resources/${id}`),
  // Global Settings
  getSettings: () => api.get('/admin/innovation-club/settings'),
  updateSettings: (data) => api.put('/admin/innovation-club/settings', data),
};

// V7 Innovation Club admin panel — routed to the adminpanelinnovationclub microservice
// (port 3005). Separate from `adminIC` above, which still hits the monolith for the
// legacy Expert/Hackathon/TeacherTraining/Resource surfaces.
export const adminICPanel = {
  getDashboard: () => adminICApi.get('/admin/ic/dashboard'),
  getMeta: () => adminICApi.get('/admin/ic/meta'),

  // Rooms
  listRooms: () => adminICApi.get('/admin/ic/rooms'),
  createRoom: (data) => adminICApi.post('/admin/ic/rooms', data),
  updateRoom: (id, data) => adminICApi.put(`/admin/ic/rooms/${id}`, data),
  deleteRoom: (id) => adminICApi.delete(`/admin/ic/rooms/${id}`),

  // Events / Sessions
  listEvents: (params) => adminICApi.get('/admin/ic/events', { params }),
  getEvent: (id) => adminICApi.get(`/admin/ic/events/${id}`),
  createEvent: (data) => adminICApi.post('/admin/ic/events', data),
  updateEvent: (id, data) => adminICApi.put(`/admin/ic/events/${id}`, data),
  setEventStatus: (id, status) => adminICApi.post(`/admin/ic/events/${id}/status`, { status }),
  unpublishEvent: (id) => adminICApi.post(`/admin/ic/events/${id}/unpublish`),
  deleteEvent: (id) => adminICApi.delete(`/admin/ic/events/${id}`),

  // Missions
  listMissions: (params) => adminICApi.get('/admin/ic/missions', { params }),
  createMission: (data) => adminICApi.post('/admin/ic/missions', data),
  updateMission: (id, data) => adminICApi.put(`/admin/ic/missions/${id}`, data),
  deleteMission: (id) => adminICApi.delete(`/admin/ic/missions/${id}`),

  // Replays
  listReplays: (params) => adminICApi.get('/admin/ic/replays', { params }),
  createReplay: (data) => adminICApi.post('/admin/ic/replays', data),
  updateReplay: (id, data) => adminICApi.put(`/admin/ic/replays/${id}`, data),
  deleteReplay: (id) => adminICApi.delete(`/admin/ic/replays/${id}`),

  // Moderation
  listModeration: (params) => adminICApi.get('/admin/ic/moderation', { params }),
  approveModeration: (id) => adminICApi.post(`/admin/ic/moderation/${id}/approve`),
  removeModeration: (id) => adminICApi.post(`/admin/ic/moderation/${id}/remove`),
  selectForLive: (id) => adminICApi.post(`/admin/ic/moderation/${id}/select-for-live`),

  // --- Innovation Club 5.0 admin ---
  ic5ListPosts: (status) => adminICApi.get('/admin/ic/v5/posts', { params: { status } }),
  ic5ModeratePost: (id, action) => adminICApi.post(`/admin/ic/v5/posts/${id}/moderate`, { action }),
  ic5ListReviews: (status, clubKey) => adminICApi.get('/admin/ic/v5/reviews', { params: { status, clubKey } }),
  ic5ActReview: (id, data) => adminICApi.post(`/admin/ic/v5/reviews/${id}`, data),
  ic5ListMissions: (clubKey) => adminICApi.get('/admin/ic/v5/missions5', { params: { clubKey } }),
  ic5UpdateMission: (id, patch) => adminICApi.patch(`/admin/ic/v5/missions5/${id}`, patch),
};

// V7 Innovation Club student-facing API (same microservice as adminICPanel, port 3005)
export const studentIC = {
  getDashboard: () => adminICApi.get('/ic/dashboard'),
  getCalendar: (params) => adminICApi.get('/ic/calendar', { params }),

  getJourney: () => adminICApi.get('/ic/journey/me'),
  saveOnboarding: (data) => adminICApi.post('/ic/journey/onboarding', data),

  listRooms: () => adminICApi.get('/ic/rooms'),
  getRoom: (slug) => adminICApi.get(`/ic/rooms/${slug}`),
  joinRoom: (slug) => adminICApi.post(`/ic/rooms/${slug}/join`),
  leaveRoom: (slug) => adminICApi.post(`/ic/rooms/${slug}/leave`),

  listEvents: (params) => adminICApi.get('/ic/events', { params }),
  getEvent: (id) => adminICApi.get(`/ic/events/${id}`),
  rsvpEvent: (id) => adminICApi.post(`/ic/events/${id}/rsvp`),
  cancelRsvp: (id) => adminICApi.delete(`/ic/events/${id}/rsvp`),
  attendEvent: (id) => adminICApi.post(`/ic/events/${id}/attend`),
  submitQuestion: (id, content) => adminICApi.post(`/ic/events/${id}/questions`, { content }),

  listMissions: (params) => adminICApi.get('/ic/missions', { params }),
  getMission: (id) => adminICApi.get(`/ic/missions/${id}`),
  submitMission: (id, data) => adminICApi.post(`/ic/missions/${id}/submit`, data),

  listReplays: (params) => adminICApi.get('/ic/replays', { params }),
  viewReplay: (id) => adminICApi.post(`/ic/replays/${id}/view`),

  // --- Innovation Club 5.0 (three clubs + weekly release clock) ---
  listClubs: () => adminICApi.get('/ic/clubs'),
  activateClub: (clubKey) => adminICApi.post(`/ic/clubs/${clubKey}/activate`),
  listClubMissions: (clubKey) => adminICApi.get(`/ic/clubs/${clubKey}/missions`),
  getMission5: (id) => adminICApi.get(`/ic/missions5/${id}`),
  saveDraft5: (id, data) => adminICApi.post(`/ic/missions5/${id}/draft`, data),
  submitMission5: (id, data) => adminICApi.post(`/ic/missions5/${id}/submit`, data),
  playMission5: (id, answer) => adminICApi.post(`/ic/missions5/${id}/play`, { answer }),
  getCalendar5: (params) => adminICApi.get('/ic/calendar5', { params }),

  // Profile / Roadmap / Badges
  getProfile5: () => adminICApi.get('/ic/profile'),
  getRoadmap5: () => adminICApi.get('/ic/roadmap'),
  getBadges5: () => adminICApi.get('/ic/badges'),

  // Community — The Collective
  listFeed: (params) => adminICApi.get('/ic/community', { params }),
  createPost: (data) => adminICApi.post('/ic/community/posts', data),
  shareMissionToCommunity: (data) => adminICApi.post('/ic/community/share', data),
  votePost: (id, dir) => adminICApi.post(`/ic/community/posts/${id}/vote`, { dir }),
  listComments: (id) => adminICApi.get(`/ic/community/posts/${id}/comments`),
  addComment: (id, body, parentId) => adminICApi.post(`/ic/community/posts/${id}/comments`, { body, parentId }),
  toggleSavePost: (id) => adminICApi.post(`/ic/community/posts/${id}/save`),
  repostPost: (id) => adminICApi.post(`/ic/community/posts/${id}/repost`),
  reportPost: (id, reason) => adminICApi.post(`/ic/community/posts/${id}/report`, { reason }),
  deletePost: (id) => adminICApi.delete(`/ic/community/posts/${id}`),
};

export const adminLeads = {
  getAll: (filters) => api.get('/admin/leads', { params: filters }),
  getDashboard: () => api.get('/admin/leads/dashboard'),
  getById: (id) => api.get(`/admin/leads/${id}`),
  create: (data) => api.post('/admin/leads', data),
  update: (id, data) => api.put(`/admin/leads/${id}`, data),
  delete: (id) => api.delete(`/admin/leads/${id}`),
  bulkImport: (leads, importDescription, category) => api.post('/admin/leads/bulk-import', { leads, importDescription, category }),
  bulkUpdate: (data) => api.put('/admin/leads/bulk-update', data),
  addNote: (id, note) => api.post(`/admin/leads/${id}/notes`, note),
  export: (filters) => api.get('/admin/leads/export', { params: filters }),
};

export const adminMailSender = {
  verify: (smtp) => api.post('/admin/mail-sender/verify', { smtp }, { timeout: 30000 }),
  test: (payload) => api.post('/admin/mail-sender/test', payload, { timeout: 60000 }),
  send: (payload) => api.post('/admin/mail-sender/send', payload, { timeout: 120000 }),
};

export default api;
