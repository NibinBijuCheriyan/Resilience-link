import { Router } from 'express';
import twilio from 'twilio';
import { supabase } from '../lib/supabase.js';

const router = Router();

// POST /api/sms/incoming — Twilio webhook for incoming SMS reports
router.post('/incoming', async (req, res) => {
  try {
    const { Body, From } = req.body;

    if (!Body) {
      return res.status(400).send('<Response><Message>Empty message received.</Message></Response>');
    }

    // Parse SMS format: TYPE | DESCRIPTION | LOCATION
    // Example: "flood | Water rising in downtown area | 12.9716,77.5946"
    const parts = Body.split('|').map(s => s.trim());
    const incidentType = (parts[0] || 'other').toLowerCase();
    const description = parts[1] || Body;
    const locationParts = (parts[2] || '').split(',');

    const latitude = locationParts[0] ? parseFloat(locationParts[0]) : null;
    const longitude = locationParts[1] ? parseFloat(locationParts[1]) : null;

    const validTypes = ['flood', 'fire', 'earthquake', 'medical', 'accident', 'storm', 'landslide', 'other'];
    const normalizedType = validTypes.includes(incidentType) ? incidentType : 'other';

    const { data, error } = await supabase
      .from('reports')
      .insert([{
        name: `SMS: ${From}`,
        latitude,
        longitude,
        address: parts[2] || '',
        incident_type: normalizedType,
        description,
        priority: 'high',
        status: 'pending',
        source: 'sms',
        synced_at: new Date().toISOString()
      }])
      .select();

    if (error) throw error;

    // Respond with TwiML
    const twiml = `<Response><Message>✅ Report received! ID: ${data[0].id}. Emergency services will be notified.</Message></Response>`;
    res.type('text/xml').send(twiml);
  } catch (err) {
    console.error('SMS webhook error:', err);
    const twiml = `<Response><Message>⚠️ Error processing your report. Please try again.</Message></Response>`;
    res.type('text/xml').send(twiml);
  }
});

// POST /api/sms/send — Send SMS alert (admin trigger)
router.post('/send', async (req, res) => {
  try {
    const { to, message } = req.body;

    const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

    const result = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to
    });

    res.json({ success: true, sid: result.sid });
  } catch (err) {
    console.error('SMS send error:', err);
    res.status(500).json({ error: 'Failed to send SMS' });
  }
});

export default router;
