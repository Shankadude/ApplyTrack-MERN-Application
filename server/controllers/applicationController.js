import Application, { STATUS_OPTIONS } from '../models/Application.js';
//BUG REPORT: Special characters are causing crashes add in regex
//Escape special regex characters to prevent crashes on user search input 
//Solved
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Get all applications with optional search, filter, and sort
// @route   GET /api/applications
export const getApplications = async (req, res, next) => {
  try {
    const { status, search, sort = 'newest' } = req.query;
    const query = {};

    if (status && status !== 'All' && STATUS_OPTIONS.includes(status)) {
      query.status = status;
    }

    if (search && search.trim()) {
      const safeRegex = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [{ company: safeRegex }, { role: safeRegex }];
    }

    const sortOption = sort === 'oldest' ? { appliedDate: 1 } : { appliedDate: -1 };
    const applications = await Application.find(query).sort(sortOption);

    res.json({ success: true, count: applications.length, data: applications });
  } catch (error) {
    next(error);
  }
};

// @desc    Get aggregated counts per status
// @route   GET /api/applications/stats
export const getStats = async (req, res, next) => {
  try {
    const rawStats = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const byStatus = Object.fromEntries(STATUS_OPTIONS.map((s) => [s, 0]));
    let total = 0;

    for (const item of rawStats) {
      if (item._id in byStatus) {
        byStatus[item._id] = item.count;
      }
      total += item.count;
    }

    res.json({ success: true, data: { total, byStatus } });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new application
// @route   POST /api/applications
export const createApplication = async (req, res, next) => {
  try {
    const { company, role, jobType, status, appliedDate, jobUrl, notes } = req.body;

    const application = await Application.create({
      company,
      role,
      jobType,
      status,
      appliedDate: appliedDate || Date.now(),
      jobUrl,
      notes,
    });

    res.status(201).json({ success: true, data: application });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single application by ID
// @route   GET /api/applications/:id
export const getApplicationById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const application = await Application.findById(id);

    if (!application) {
      res.status(404).json({ success: false, error: 'Application not found' });
      return;
    }

    res.json({ success: true, data: application });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing application
// @route   PUT /api/applications/:id
export const updateApplication = async (req, res, next) => {
  try {
    const allowedFields = [
      'company',
      'role',
      'jobType',
      'status',
      'appliedDate',
      'jobUrl',
      'notes',
    ];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    const updated = await Application.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      res.status(404);
      throw new Error('Application not found');
    }

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an application
// @route   DELETE /api/applications/:id
export const deleteApplication = async (req, res, next) => {
  try {
    const deleted = await Application.findByIdAndDelete(req.params.id);

    if (!deleted) {
      res.status(404);
      throw new Error('Application not found');
    }

    res.json({ success: true, message: 'Application deleted' });
  } catch (error) {
    next(error);
  }
};
