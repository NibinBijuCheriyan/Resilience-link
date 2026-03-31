import { Router } from 'express';
import { supabase } from '../lib/supabase.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

// POST /api/reports — create a single report (public, citizen-facing)
router.post('/', async (req, res) => {
  try {
    const { name, latitude, longitude, address, incidentType, description } = req.body;

    if (!incidentType || !description) {
      return res.status(400).json({ error: 'Incident type and description are required' });
    }

    const { data, error } = await supabase
      .from('reports')
      .insert([{
        name: name || 'Anonymous',
        latitude: latitude || null,
        longitude: longitude || null,
        address: address || '',
        incident_type: incidentType,
        description,
        priority: 'medium',
        status: 'pending',
        source: 'app',
        synced_at: new Date().toISOString()
      }])
      .select();

    if (error) throw error;

    res.status(201).json({ success: true, report: data[0] });
  } catch (err) {
    console.error('Create report error:', err);
    res.status(500).json({ error: 'Failed to create report' });
  }
});

// POST /api/reports/bulk — sync multiple queued reports (public, sync engine)
router.post('/bulk', async (req, res) => {
  try {
    const { reports } = req.body;

    if (!Array.isArray(reports) || reports.length === 0) {
      return res.status(400).json({ error: 'Reports array is required' });
    }

    const formatted = reports.map(r => ({
      name: r.name || 'Anonymous',
      latitude: r.latitude || null,
      longitude: r.longitude || null,
      address: r.address || '',
      incident_type: r.incidentType,
      description: r.description,
      priority: 'medium',
      status: 'pending',
      source: 'app',
      created_at: r.createdAt || new Date().toISOString(),
      synced_at: new Date().toISOString()
    }));

    const { data, error } = await supabase
      .from('reports')
      .insert(formatted)
      .select();

    if (error) throw error;

    res.status(201).json({
      success: true,
      synced: data.length,
      reports: data
    });
  } catch (err) {
    console.error('Bulk sync error:', err);
    res.status(500).json({ error: 'Failed to sync reports' });
  }
});

// GET /api/reports — list all reports (admin, protected)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { incidentType, priority, status, limit = 100 } = req.query;

    let query = supabase
      .from('reports')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(parseInt(limit));

    if (incidentType) query = query.eq('incident_type', incidentType);
    if (priority) query = query.eq('priority', priority);
    if (status) query = query.eq('status', status);

    const { data, error } = await query;

    if (error) throw error;

    res.json({ reports: data });
  } catch (err) {
    console.error('List reports error:', err);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

// GET /api/reports/stats — report statistics (admin, protected)
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const { data: allReports, error } = await supabase
      .from('reports')
      .select('priority, status, incident_type');

    if (error) throw error;

    const stats = {
      total: allReports.length,
      byPriority: { low: 0, medium: 0, high: 0 },
      byStatus: { pending: 0, in_progress: 0, resolved: 0 },
      byType: {}
    };

    allReports.forEach(r => {
      if (stats.byPriority[r.priority] !== undefined) stats.byPriority[r.priority]++;
      if (stats.byStatus[r.status] !== undefined) stats.byStatus[r.status]++;
      stats.byType[r.incident_type] = (stats.byType[r.incident_type] || 0) + 1;
    });

    res.json(stats);
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// PATCH /api/reports/:id — update priority/status (admin, protected)
router.patch('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { priority, status } = req.body;

    const updates = {};
    if (priority) updates.priority = priority;
    if (status) updates.status = status;
    updates.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from('reports')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) {
      return res.status(404).json({ error: 'Report not found' });
    }

    res.json({ success: true, report: data[0] });
  } catch (err) {
    console.error('Update report error:', err);
    res.status(500).json({ error: 'Failed to update report' });
  }
});

export default router;
