import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBullhorn,
  faCalendar,
  faCheckCircle,
  faClock,
  faEye,
  faImage,
  faPaperPlane,
  faRotate,
  faTriangleExclamation,
  faUpload,
} from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { DataTable, FormInput, Modal } from './index';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../api/axios';

const AUDIENCE_OPTIONS = [
  { key: 'ALL_CUSTOMERS', label: 'All Saved Customers', desc: 'Every opted-in showroom customer' },
  { key: 'MOBILE', label: 'Mobile Customers', desc: 'Bought smartphones / tablets' },
  { key: 'HOME_APPLIANCE', label: 'Home Appliances Customers', desc: 'Bought TV, Fridge, AC, Washer' },
  { key: 'FURNITURE', label: 'Furniture Customers', desc: 'Bought GP Furnitures items' },
  { key: 'EMI_ACTIVE', label: 'EMI Active Customers', desc: 'Currently running EMI plans' },
  { key: 'LAST_6_MONTHS', label: 'Last 6 Months Buyers', desc: 'Purchased within 180 days' },
  { key: 'INACTIVE_90D', label: 'Inactive 90+ Days', desc: 'No showroom visit in 90 days' },
  { key: 'CUSTOM_MOBILES', label: 'Test / Custom Numbers', desc: 'Up to 5 Meta sandbox numbers' },
];

const STATUS_STYLE = {
  COMPLETED: { bg: '#DCFCE7', color: '#166534' },
  SENDING: { bg: '#DBEAFE', color: '#1D4ED8' },
  SCHEDULED: { bg: '#FEF3C7', color: '#92400E' },
  FAILED: { bg: '#FEE2E2', color: '#991B1B' },
  DRAFT: { bg: '#F1F5F9', color: '#475569' },
};

export default function OfferBroadcastPanel({ templates = [], onSyncMeta, isSyncing }) {
  const { user } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const canBroadcast = ['OWNER', 'MANAGER'].includes(String(user?.role || '').toUpperCase());

  const [selectedTplKey, setSelectedTplKey] = useState('');
  const [title, setTitle] = useState('Festival Offer Campaign');
  const [imageUrl, setImageUrl] = useState('');
  const [audienceType, setAudienceType] = useState('ALL_CUSTOMERS');
  const [customMobiles, setCustomMobiles] = useState('6382564062');
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [scheduledAt, setScheduledAt] = useState('');
  const [allowUnapproved, setAllowUnapproved] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [inspectedId, setInspectedId] = useState(null);

  const sortedTemplates = useMemo(() => {
    return [...templates].sort((a, b) => {
      const score = (t) =>
        (t.category === 'MARKETING' ? 4 : 0) +
        (t.headerFormat === 'IMAGE' ? 4 : 0) +
        (t.metaStatus === 'APPROVED' ? 2 : 0);
      return score(b) - score(a);
    });
  }, [templates]);

  useEffect(() => {
    if (!sortedTemplates.length) return;
    if (!selectedTplKey || !sortedTemplates.some((t) => `${t.name}:${t.language}` === selectedTplKey)) {
      const first = sortedTemplates[0];
      setSelectedTplKey(`${first.name}:${first.language}`);
    }
  }, [sortedTemplates, selectedTplKey]);

  const activeTemplate = useMemo(
    () => sortedTemplates.find((t) => `${t.name}:${t.language}` === selectedTplKey) || sortedTemplates[0] || null,
    [sortedTemplates, selectedTplKey]
  );

  const { data: audienceData = { counts: {}, optedOutCount: 0, estimatedCostPerMsg: 0.88 } } = useQuery({
    queryKey: ['whatsappAudienceCounts'],
    queryFn: async () => (await api.get('/whatsapp/audience-counts')).data,
  });

  const { data: campaigns = [] } = useQuery({
    queryKey: ['whatsappCampaigns'],
    queryFn: async () => (await api.get('/whatsapp/campaigns')).data,
    refetchInterval: (query) => {
      const rows = query.state.data || [];
      return rows.some((c) => c.status === 'SENDING') ? 4000 : false;
    },
  });

  const { data: inspectedCampaign } = useQuery({
    queryKey: ['whatsappCampaignDetail', inspectedId],
    enabled: Boolean(inspectedId),
    queryFn: async () => (await api.get(`/whatsapp/campaigns/${inspectedId}`)).data,
  });

  const uploadPosterMutation = useMutation({
    mutationFn: (payload) => api.post('/whatsapp/media/upload', payload),
    onSuccess: (res) => {
      setImageUrl(res.data.url);
      toast.success(`Poster uploaded (${Math.round((res.data.sizeBytes || 0) / 1024)} KB)`);
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Poster upload failed'),
  });

  const launchMutation = useMutation({
    mutationFn: (payload) => api.post('/whatsapp/campaigns', payload),
    onSuccess: (res) => {
      setConfirmOpen(false);
      queryClient.invalidateQueries({ queryKey: ['whatsappCampaigns'] });
      queryClient.invalidateQueries({ queryKey: ['whatsappMessages'] });
      toast.success(
        scheduleEnabled
          ? `Campaign scheduled for ${res.data?.total || 0} customers`
          : `Campaign queued for ${res.data?.total || 0} customers (${res.data?.dispatchMode})`
      );
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to start campaign'),
  });

  const retryFailedMutation = useMutation({
    mutationFn: (id) => api.post(`/whatsapp/campaigns/${id}/retry-failed`),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['whatsappCampaigns'] });
      toast.success(`Re-queued ${res.data?.retriedCount || 0} failed recipients`);
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Retry failed'),
  });

  const parsedCustomList = useMemo(
    () =>
      [...new Set(
        customMobiles
          .split(',')
          .map((s) => s.replace(/\D/g, '').slice(-10))
          .filter((m) => /^\d{10}$/.test(m))
      )],
    [customMobiles]
  );

  const selectedCount =
    audienceType === 'CUSTOM_MOBILES'
      ? parsedCustomList.length
      : Number(audienceData.counts?.[audienceType] || 0);

  const costPerMsg = Number(audienceData.estimatedCostPerMsg || 0.88);
  const estimatedCost = (selectedCount * costPerMsg).toFixed(2);
  const needsImage = activeTemplate?.headerFormat === 'IMAGE';
  const isApproved = activeTemplate?.metaStatus === 'APPROVED';

  const handlePosterFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Poster image must be 5 MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      uploadPosterMutation.mutate({
        filename: file.name,
        mimeType: file.type || 'image/jpeg',
        dataBase64: String(reader.result || ''),
      });
    };
    reader.readAsDataURL(file);
  };

  const handleOpenConfirm = () => {
    if (!canBroadcast) {
      toast.error('Only OWNER or MANAGER can send festival broadcast campaigns.');
      return;
    }
    if (!activeTemplate) {
      toast.error('Please select a WhatsApp template.');
      return;
    }
    if (!isApproved && !(audienceType === 'CUSTOM_MOBILES' && allowUnapproved)) {
      toast.error(`Template "${activeTemplate.name}" is ${activeTemplate.metaStatus}. Approve in Meta and click Sync from Meta first.`);
      return;
    }
    if (needsImage && !/^https?:\/\//i.test(imageUrl.trim())) {
      toast.error('Please upload an Offer Poster image or enter a valid public https:// URL.');
      return;
    }
    if (selectedCount === 0) {
      toast.error('Selected audience has 0 opted-in customers.');
      return;
    }
    if (scheduleEnabled && (!scheduledAt || new Date(scheduledAt).getTime() <= Date.now())) {
      toast.error('Pick a valid future date & time for Schedule Later.');
      return;
    }
    setConfirmOpen(true);
  };

  const previewBody = useMemo(() => {
    const raw = activeTemplate?.bodyText || 'Select a template to preview WhatsApp offer message.';
    const ex = Array.isArray(activeTemplate?.exampleValues) ? activeTemplate.exampleValues : [];
    return raw
      .replaceAll('{{1}}', 'Arun Kumar')
      .replaceAll('{{2}}', ex[1] || 'Nathan Agencies Offer')
      .replaceAll('{{3}}', ex[2] || 'Thuckalay');
  }, [activeTemplate]);

  const previewButtons = Array.isArray(activeTemplate?.buttons) ? activeTemplate.buttons : [];

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      {/* Info Banner */}
      <div
        className="card"
        style={{
          padding: '12px 16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          borderLeft: '4px solid #25D366',
        }}
      >
        <div style={{ fontSize: 13 }}>
          <strong>Send Offer to Customers / Offer Anupunga:</strong> Meta Marketing Image Template + Rate-Controlled Queue.
          {audienceData.optedOutCount > 0 && (
            <span style={{ marginLeft: 8, color: '#B45309', fontWeight: 600 }}>
              ({audienceData.optedOutCount} opted-out via STOP excluded automatically)
            </span>
          )}
        </div>
        <button type="button" className="btn btn-outline" onClick={onSyncMeta} disabled={isSyncing}>
          <FontAwesomeIcon icon={faRotate} spin={isSyncing} />
          <span>{isSyncing ? 'Syncing...' : 'Sync Approved Status'}</span>
        </button>
      </div>

      {/* Main 2-Column Builder + Live Preview */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: 20,
          alignItems: 'start',
        }}
      >
        {/* Left: 4-Step Campaign Builder */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <FontAwesomeIcon icon={faBullhorn} style={{ marginRight: 8, color: 'var(--primary)' }} />
              1-Click Offer Broadcast Builder
            </h3>
          </div>
          <div className="card-body" style={{ display: 'grid', gap: 18 }}>
            {/* Step 1: Template */}
            <div>
              <label className="form-label" style={{ fontWeight: 700 }}>
                Step 1: Select Meta Offer Template
              </label>
              <select
                className="form-control"
                value={selectedTplKey}
                onChange={(e) => setSelectedTplKey(e.target.value)}
              >
                {sortedTemplates.map((t) => (
                  <option key={`${t.name}:${t.language}`} value={`${t.name}:${t.language}`}>
                    {t.title} ({t.name} • {t.language}) [{t.headerFormat === 'IMAGE' ? 'IMAGE + ' : ''}
                    {t.category} • {t.metaStatus}]
                  </option>
                ))}
              </select>
              {activeTemplate && (
                <div style={{ marginTop: 8, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', fontSize: 12.5 }}>
                  <span
                    style={{
                      padding: '3px 10px',
                      borderRadius: 999,
                      fontWeight: 600,
                      background: isApproved ? '#DCFCE7' : '#FEF3C7',
                      color: isApproved ? '#166534' : '#92400E',
                    }}
                  >
                    <FontAwesomeIcon icon={isApproved ? faCheckCircle : faTriangleExclamation} style={{ marginRight: 5 }} />
                    {isApproved ? 'Meta Approved' : `Status: ${activeTemplate.metaStatus}`}
                  </span>
                  {activeTemplate.headerFormat === 'IMAGE' && (
                    <span style={{ padding: '3px 10px', borderRadius: 999, background: '#EDE9FE', color: '#5B21B6', fontWeight: 600 }}>
                      <FontAwesomeIcon icon={faImage} style={{ marginRight: 5 }} />
                      Image Poster Header Required
                    </span>
                  )}
                </div>
              )}
              {activeTemplate && !isApproved && (
                <div style={{ marginTop: 6, fontSize: 12, color: '#92400E' }}>
                  Create Marketing template <code>{activeTemplate.name}</code> with Image Header in Meta WhatsApp Manager, wait for approval, then click <strong>Sync Approved Status</strong>.
                </div>
              )}
            </div>

            {/* Step 2: Campaign Title + Offer Poster Image */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14, display: 'grid', gap: 12 }}>
              <FormInput
                label="Campaign Title (Internal Reference)"
                name="campaignTitle"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Diwali Mega Sale 2026"
              />
              <div>
                <label className="form-label" style={{ fontWeight: 700 }}>
                  Step 2: Upload / Change Offer Poster Image {needsImage ? '*' : '(Optional)'}
                </label>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                  <label className="btn btn-outline" style={{ cursor: 'pointer', marginBottom: 0 }}>
                    <FontAwesomeIcon icon={faUpload} />
                    <span>{uploadPosterMutation.isPending ? 'Uploading...' : 'Upload Poster (JPG/PNG)'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      style={{ display: 'none' }}
                      onChange={handlePosterFileChange}
                      disabled={uploadPosterMutation.isPending}
                    />
                  </label>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>or paste a public https:// poster URL below</span>
                </div>
                <input
                  type="url"
                  className="form-control"
                  style={{ marginTop: 8 }}
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://your-domain.com/api/whatsapp/media/..."
                />
              </div>
            </div>

            {/* Step 3: Target Audience */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
              <label className="form-label" style={{ fontWeight: 700, marginBottom: 10 }}>
                Step 3: Select Customers (Yaaruku Pogum?)
              </label>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
                  gap: 8,
                }}
              >
                {AUDIENCE_OPTIONS.map((opt) => {
                  const cnt =
                    opt.key === 'CUSTOM_MOBILES'
                      ? parsedCustomList.length
                      : Number(audienceData.counts?.[opt.key] || 0);
                  const active = audienceType === opt.key;
                  return (
                    <label
                      key={opt.key}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 8,
                        padding: '10px 12px',
                        borderRadius: 10,
                        cursor: 'pointer',
                        border: active ? '2px solid var(--primary)' : '1px solid var(--border)',
                        background: active ? 'rgba(99, 102, 241, 0.06)' : 'transparent',
                      }}
                    >
                      <input
                        type="radio"
                        name="audienceType"
                        checked={active}
                        onChange={() => setAudienceType(opt.key)}
                        style={{ marginTop: 3 }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>
                          {opt.label} <span style={{ color: 'var(--primary)' }}>({cnt})</span>
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{opt.desc}</div>
                      </div>
                    </label>
                  );
                })}
              </div>

              {audienceType === 'CUSTOM_MOBILES' && (
                <div style={{ marginTop: 12, display: 'grid', gap: 8 }}>
                  <FormInput
                    label="Verified 10-Digit Test Numbers (Comma-Separated)"
                    name="customMobiles"
                    value={customMobiles}
                    onChange={(e) => setCustomMobiles(e.target.value)}
                    placeholder="6382564062, 9876543210"
                  />
                  {!isApproved && (
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5 }}>
                      <input
                        type="checkbox"
                        checked={allowUnapproved}
                        onChange={(e) => setAllowUnapproved(e.target.checked)}
                      />
                      Allow unapproved template test send on verified numbers
                    </label>
                  )}
                </div>
              )}
            </div>

            {/* Step 4: Summary, Schedule & Launch */}
            <div
              style={{
                borderTop: '1px solid var(--border)',
                paddingTop: 14,
                display: 'grid',
                gap: 12,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: 'var(--bg-subtle, #F8FAFC)',
                  border: '1px solid var(--border)',
                }}
              >
                <div style={{ fontSize: 13.5 }}>
                  <strong>Total Customers:</strong> {selectedCount}
                </div>
                <div style={{ fontSize: 13.5 }}>
                  <strong>Estimated Meta Cost:</strong> ₹{estimatedCost}{' '}
                  <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>(₹{costPerMsg}/msg)</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={scheduleEnabled}
                    onChange={(e) => setScheduleEnabled(e.target.checked)}
                  />
                  <FontAwesomeIcon icon={faClock} />
                  <span>Schedule Later</span>
                </label>
                {scheduleEnabled && (
                  <input
                    type="datetime-local"
                    className="form-control"
                    style={{ maxWidth: 230 }}
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                  />
                )}
              </div>

              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!canBroadcast || launchMutation.isPending}
                  onClick={handleOpenConfirm}
                >
                  <FontAwesomeIcon icon={scheduleEnabled ? faCalendar : faPaperPlane} />
                  <span>
                    {launchMutation.isPending
                      ? 'Starting...'
                      : scheduleEnabled
                        ? 'Schedule Offer Campaign'
                        : 'Send Offer Now'}
                  </span>
                </button>
                {!canBroadcast && (
                  <span style={{ fontSize: 12, color: '#DC2626', fontWeight: 600 }}>
                    Only OWNER / MANAGER role can broadcast offer campaigns.
                  </span>
                )}
              </div>

              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Note: In Meta Sandbox/Test Number mode, messages deliver only to your 5 OTP-verified test numbers. Live verified business numbers deliver to all selected customers.
              </div>
            </div>
          </div>
        </div>

        {/* Right: WhatsApp Mobile Message Preview */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <FontAwesomeIcon icon={faWhatsapp} style={{ color: '#25D366', marginRight: 8 }} />
              Customer WhatsApp Preview
            </h3>
          </div>
          <div className="card-body">
            <div
              style={{
                background: '#EFEAE2',
                borderRadius: 14,
                padding: 16,
                border: '1px solid var(--border)',
              }}
            >
              <div
                style={{
                  background: '#FFFFFF',
                  borderRadius: 10,
                  overflow: 'hidden',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                  maxWidth: 360,
                  margin: '0 auto',
                }}
              >
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt="Festival Offer Poster"
                    style={{ width: '100%', maxHeight: 230, objectFit: 'cover', display: 'block' }}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  activeTemplate?.headerFormat === 'IMAGE' && (
                    <div
                      style={{
                        height: 150,
                        background: '#F1F5F9',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#64748B',
                        fontSize: 12.5,
                      }}
                    >
                      <FontAwesomeIcon icon={faImage} style={{ fontSize: 28, marginBottom: 6 }} />
                      <span>Upload Offer Poster to preview here</span>
                    </div>
                  )
                )}
                {activeTemplate?.headerFormat === 'TEXT' && activeTemplate?.headerText && (
                  <div style={{ padding: '10px 12px 0', fontWeight: 700, fontSize: 13.5, color: '#111827' }}>
                    {activeTemplate.headerText}
                  </div>
                )}
                <div style={{ padding: '10px 12px', fontSize: 13.5, lineHeight: 1.5, whiteSpace: 'pre-wrap', color: '#1F2937' }}>
                  {previewBody}
                </div>
                {activeTemplate?.footerText && (
                  <div style={{ padding: '0 12px 10px', fontSize: 11.5, color: '#6B7280' }}>
                    {activeTemplate.footerText}
                  </div>
                )}
                {previewButtons.length > 0 && (
                  <div style={{ borderTop: '1px solid #E5E7EB' }}>
                    {previewButtons.map((b, i) => (
                      <div
                        key={i}
                        style={{
                          textAlign: 'center',
                          padding: '9px 12px',
                          fontSize: 13,
                          fontWeight: 600,
                          color: '#0284C7',
                          borderTop: i > 0 ? '1px solid #E5E7EB' : 'none',
                        }}
                      >
                        {b.text}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Campaign History & Live Progress Tracker */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Live Broadcast Campaigns &amp; Progress History</h3>
        </div>
        <div className="card-body">
          {campaigns.length === 0 ? (
            <div style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
              No offer campaigns launched yet. Select a template, upload your poster, and launch your first festival broadcast above.
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 12 }}>
              {campaigns.map((c) => {
                const total = Math.max(1, Number(c.totalCount || 0));
                const processed = Number(c.sentCount || 0) + Number(c.failedCount || 0);
                const pct = Math.min(100, Math.round((processed / total) * 100));
                const st = STATUS_STYLE[c.status] || STATUS_STYLE.DRAFT;
                return (
                  <div
                    key={c.id}
                    style={{
                      padding: 14,
                      borderRadius: 10,
                      border: '1px solid var(--border)',
                      display: 'grid',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                      <div>
                        <strong style={{ fontSize: 14.5 }}>{c.title}</strong>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          Template: <code>{c.templateName}</code> ({c.language}) • Audience: {c.audienceType} •{' '}
                          {new Date(c.createdAt).toLocaleString('en-IN')}
                          {c.scheduledAt && c.status === 'SCHEDULED' && (
                            <span> • Scheduled: {new Date(c.scheduledAt).toLocaleString('en-IN')}</span>
                          )}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <span
                          style={{
                            padding: '3px 10px',
                            borderRadius: 999,
                            fontSize: 11.5,
                            fontWeight: 700,
                            background: st.bg,
                            color: st.color,
                          }}
                        >
                          {c.status} ({processed}/{c.totalCount})
                        </span>
                        {Number(c.failedCount || 0) > 0 && canBroadcast && (
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '4px 10px', fontSize: 12 }}
                            disabled={retryFailedMutation.isPending}
                            onClick={() => retryFailedMutation.mutate(c.id)}
                          >
                            <FontAwesomeIcon icon={faRotate} />
                            <span>Retry Failed</span>
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: '4px 10px', fontSize: 12 }}
                          onClick={() => setInspectedId(c.id)}
                        >
                          <FontAwesomeIcon icon={faEye} />
                          <span>Logs</span>
                        </button>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div style={{ height: 8, borderRadius: 999, background: '#E2E8F0', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${pct}%`,
                          height: '100%',
                          background: c.status === 'FAILED' ? '#EF4444' : '#25D366',
                          transition: 'width 0.3s ease',
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 12.5 }}>
                      <span>Total: <strong>{c.totalCount}</strong></span>
                      <span style={{ color: '#1D4ED8' }}>Sent: <strong>{c.sentCount}</strong></span>
                      <span style={{ color: '#059669' }}>Delivered: <strong>{c.deliveredCount}</strong></span>
                      <span style={{ color: '#7C3AED' }}>Read: <strong>{c.readCount}</strong></span>
                      <span style={{ color: '#DC2626' }}>Failed: <strong>{c.failedCount}</strong></span>
                      <span style={{ color: 'var(--text-muted)' }}>Est. Cost: ₹{Number(c.estimatedCost || 0).toFixed(2)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modal */}
      <Modal
        isOpen={confirmOpen}
        title={scheduleEnabled ? 'Confirm Scheduled Offer Campaign' : 'Confirm WhatsApp Broadcast'}
        size="md"
        onClose={() => setConfirmOpen(false)}
        onSave={() =>
          launchMutation.mutate({
            title,
            templateName: activeTemplate?.name,
            language: activeTemplate?.language,
            imageUrl: imageUrl.trim() || null,
            audienceType,
            customMobiles: parsedCustomList,
            scheduledAt: scheduleEnabled && scheduledAt ? new Date(scheduledAt).toISOString() : null,
            allowUnapproved: audienceType === 'CUSTOM_MOBILES' && allowUnapproved,
          })
        }
        saveLabel={launchMutation.isPending ? 'Sending...' : scheduleEnabled ? 'Confirm Schedule' : 'Confirm & Send Now'}
      >
        <div style={{ display: 'grid', gap: 12, fontSize: 13.5 }}>
          <div
            style={{
              padding: 12,
              borderRadius: 8,
              background: '#FEF3C7',
              color: '#92400E',
              fontWeight: 600,
            }}
          >
            {selectedCount} customers will receive this WhatsApp offer message. Confirm before launching.
          </div>
          <div><strong>Campaign:</strong> {title}</div>
          <div><strong>Template:</strong> {activeTemplate?.title} (<code>{activeTemplate?.name}</code>)</div>
          <div><strong>Audience:</strong> {AUDIENCE_OPTIONS.find((a) => a.key === audienceType)?.label} ({selectedCount} recipients)</div>
          <div><strong>Estimated Marketing Charge:</strong> ₹{estimatedCost}</div>
          {scheduleEnabled && scheduledAt && (
            <div><strong>Scheduled At:</strong> {new Date(scheduledAt).toLocaleString('en-IN')}</div>
          )}
          {imageUrl && (
            <img
              src={imageUrl}
              alt="Poster thumbnail"
              style={{ maxWidth: 180, borderRadius: 8, border: '1px solid var(--border)' }}
            />
          )}
        </div>
      </Modal>

      {/* Campaign Recipients Inspection Modal */}
      <Modal
        isOpen={Boolean(inspectedId)}
        title={`Campaign Delivery Logs — ${inspectedCampaign?.title || ''}`}
        size="lg"
        onClose={() => setInspectedId(null)}
      >
        {inspectedCampaign ? (
          <DataTable
            columns={[
              { key: 'customerName', label: 'Customer' },
              { key: 'mobile', label: 'Mobile' },
              { key: 'status', label: 'Status', type: 'status' },
              { key: 'sentAt', label: 'Sent Time', type: 'date' },
              { key: 'error', label: 'Error / Note' },
            ]}
            data={inspectedCampaign.recipients || []}
          />
        ) : (
          <div style={{ padding: 20, textAlign: 'center' }}>Loading recipient logs...</div>
        )}
      </Modal>
    </div>
  );
}
