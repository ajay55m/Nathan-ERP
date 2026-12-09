import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBell,
  faPaperPlane,
  faPlus,
  faRotate,
  faRobot,
  faBullhorn,
  faCommentSms,
  faPlay,
  faPause,
  faMagnifyingGlass,
} from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import {
  PageHeader,
  DataTable,
  Modal,
  Tabs,
  FormInput,
  FormSelect,
  StatCard,
} from '../../components';
import { useToast } from '../../context/ToastContext';
import api from '../../api/axios';

const EMPTY_TEMPLATE = {
  name: '',
  title: '',
  module: 'Custom Automation',
  language: 'en',
  category: 'UTILITY',
  headerText: 'Nathan & Co Update',
  bodyText: 'Hello {{1}}, your order {{2}} at Nathan & Co has been updated. Thank you for choosing us.',
  footerText: 'Nathan Agencies • Mobiles, Appliances & Furniture',
  examplesCsv: 'Arun Kumar, ORD-101',
  submitNow: false,
};

export default function WhatsAppHubPage() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [searchParams, setSearchParams] = useSearchParams();
  const validTabs = ['chats', 'templates', 'automations', 'broadcast', 'messages'];
  const paramTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(
    paramTab && validTabs.includes(paramTab) ? paramTab : 'templates'
  );

  useEffect(() => {
    if (paramTab && validTabs.includes(paramTab) && paramTab !== activeTab) {
      setActiveTab(paramTab);
    }
  }, [paramTab]);

  const handleTabChange = (nextTab) => {
    setActiveTab(nextTab);
    setSearchParams({ tab: nextTab }, { replace: true });
  };
  const [testMobile, setTestMobile] = useState('6382564062');
  const [createOpen, setCreateOpen] = useState(false);
  const [tplForm, setTplForm] = useState(EMPTY_TEMPLATE);
  const [chatSearch, setChatSearch] = useState('');
  const [selectedMobile, setSelectedMobile] = useState('');
  const [chatDraft, setChatDraft] = useState('');

  // Inbound Automation Simulator state
  const [simMobile, setSimMobile] = useState('9876501122');
  const [simText, setSimText] = useState('EMI balance');
  const [simSendMeta, setSimSendMeta] = useState(false);
  const [simResult, setSimResult] = useState(null);

  // Broadcast state
  const [broadcastTpl, setBroadcastTpl] = useState('emi_reminder_before_due');
  const [broadcastAudience, setBroadcastAudience] = useState('ACTIVE_EMI');
  const [broadcastMobiles, setBroadcastMobiles] = useState('6382564062');
  const [broadcastSummary, setBroadcastSummary] = useState(null);

  const { data: logs = [] } = useQuery({
    queryKey: ['whatsappLogs'],
    queryFn: async () => (await api.get('/whatsapp/logs')).data,
  });

  const { data: templateData = { templates: [], metaError: null } } = useQuery({
    queryKey: ['whatsappTemplates'],
    queryFn: async () => (await api.get('/whatsapp/templates')).data,
  });

  const { data: automations = [] } = useQuery({
    queryKey: ['whatsappAutomations'],
    queryFn: async () => (await api.get('/whatsapp/automations')).data,
  });

  const { data: messages = [] } = useQuery({
    queryKey: ['whatsappMessages'],
    queryFn: async () => (await api.get('/whatsapp/messages')).data,
  });

  const { data: customers = [] } = useQuery({
    queryKey: ['customersChatList'],
    queryFn: async () => (await api.get('/customers')).data,
  });

  const sendChatMutation = useMutation({
    mutationFn: ({ mobile, customerName, message }) =>
      api.post('/whatsapp/send-text', { mobile, customerName, message }),
    onSuccess: () => {
      setChatDraft('');
      queryClient.invalidateQueries({ queryKey: ['whatsappMessages'] });
      toast.success('WhatsApp reply sent');
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Could not send message'),
  });

  const templates = templateData.templates || [];

  const syncMutation = useMutation({
    mutationFn: () => api.post('/whatsapp/templates/sync'),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['whatsappTemplates'] });
      toast.success(`Synced ${res.data?.count || 0} templates from Meta`);
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Meta sync failed'),
  });

  const submitAllMutation = useMutation({
    mutationFn: () => api.post('/whatsapp/templates/submit-all'),
    onSuccess: (res) => {
      const s = res.data?.summary || {};
      queryClient.invalidateQueries({ queryKey: ['whatsappTemplates'] });
      toast.success(
        `Meta Review Sync: ${s.submitted || 0} submitted, ${s.alreadyExists || 0} already on Meta, ${s.failed || 0} failed.`
      );
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to submit templates to Meta'),
  });

  const submitSingleMutation = useMutation({
    mutationFn: (id) => api.post(`/whatsapp/templates/${id}/submit`),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['whatsappTemplates'] });
      toast.success(`Submitted "${res.data?.template?.name}" to Meta (${res.data?.template?.metaStatus})`);
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Submit failed'),
  });

  const createTplMutation = useMutation({
    mutationFn: (payload) => api.post('/whatsapp/templates', payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['whatsappTemplates'] });
      toast.success(`Saved template "${res.data?.template?.name}"`);
      setCreateOpen(false);
      setTplForm(EMPTY_TEMPLATE);
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Invalid template configuration'),
  });

  const runMutation = useMutation({
    mutationFn: () => api.post('/whatsapp/run-reminders'),
    onSuccess: (res) => {
      const e = res.data?.enqueued || {};
      queryClient.invalidateQueries({ queryKey: ['whatsappLogs'] });
      queryClient.invalidateQueries({ queryKey: ['whatsappAutomations'] });
      toast.success(
        `Automation queued: ${e.beforeDue || 0} upcoming, ${e.dueToday || 0} due today, ${e.overdue || 0} overdue.`
      );
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to queue reminders'),
  });

  const testMutation = useMutation({
    mutationFn: () => api.post('/whatsapp/test', { mobile: testMobile }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['whatsappMessages'] });
      toast.success(`WhatsApp test message sent to +91 ${testMobile}`);
    },
    onError: (err) => toast.error(err.response?.data?.error || 'WhatsApp test failed'),
  });

  const testActiveMutation = useMutation({
    mutationFn: () => api.post('/whatsapp/test-active', { mobile: testMobile }),
    onSuccess: (res) => {
      const d = res.data || {};
      queryClient.invalidateQueries({ queryKey: ['whatsappMessages'] });
      toast.success(`Sent ${d.sentCount || 0}/${d.activeCount || 0} active Meta templates to +91 ${testMobile}`);
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Active template test failed'),
  });

  const sendErpTestMutation = useMutation({
    mutationFn: (tpl) =>
      api.post('/whatsapp/send-template', {
        mobile: tpl.targetMobile || testMobile,
        templateName: tpl.name,
        params: Array.isArray(tpl.exampleValues) ? tpl.exampleValues : [],
        languageCode: tpl.language,
      }),
    onSuccess: (_res, tpl) => {
      queryClient.invalidateQueries({ queryKey: ['whatsappMessages'] });
      toast.success(`Sent "${tpl.title}" to +91 ${tpl.targetMobile || testMobile}`);
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to send template'),
  });

  const toggleRuleMutation = useMutation({
    mutationFn: (rule) => api.patch(`/whatsapp/automations/${rule.id}`, { isActive: !rule.isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['whatsappAutomations'] });
      toast.success('Automation rule updated');
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to update rule'),
  });

  const simulateMutation = useMutation({
    mutationFn: () =>
      api.post('/whatsapp/automations/simulate-inbound', {
        mobile: simMobile,
        text: simText,
        sendViaMeta: simSendMeta,
      }),
    onSuccess: (res) => {
      setSimResult(res.data);
      queryClient.invalidateQueries({ queryKey: ['whatsappAutomations'] });
      queryClient.invalidateQueries({ queryKey: ['whatsappMessages'] });
      toast.success(
        res.data?.matched
          ? `Matched rule: ${res.data.ruleName}`
          : 'Inbound message logged (no active rule matched)'
      );
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Simulation failed'),
  });

  const broadcastMutation = useMutation({
    mutationFn: () =>
      api.post('/whatsapp/broadcast', {
        templateName: broadcastTpl,
        audience: broadcastAudience,
        customMobiles: broadcastMobiles
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    onSuccess: (res) => {
      setBroadcastSummary(res.data);
      queryClient.invalidateQueries({ queryKey: ['whatsappMessages'] });
      toast.success(
        `Broadcast finished: ${res.data?.sentCount || 0}/${res.data?.totalTargets || 0} sent`
      );
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Broadcast failed'),
  });

  const handleSaveCustomTemplate = () => {
    const exampleValues = tplForm.examplesCsv
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    createTplMutation.mutate({
      name: tplForm.name.trim(),
      title: tplForm.title.trim(),
      module: tplForm.module,
      language: tplForm.language,
      category: tplForm.category,
      headerText: tplForm.headerText,
      bodyText: tplForm.bodyText,
      footerText: tplForm.footerText,
      exampleValues,
      submitNow: tplForm.submitNow,
    });
  };

  const approvedCount = templates.filter((t) => t.metaStatus === 'APPROVED').length;
  const activeRuleCount = automations.filter((a) => a.isActive).length;
  const totalAutoRuns = automations.reduce((s, a) => s + Number(a.runCount || 0), 0);

  const chatThreads = useMemo(() => {
    const byMobile = new Map();
    messages.forEach((m) => {
      const mobile = String(m.mobile || '').slice(-10);
      if (!mobile) return;
      const existing = byMobile.get(mobile) || {
        mobile,
        name: m.customerName || `Customer ${mobile}`,
        lastText: m.messageBody || m.templateName || '-',
        lastAt: m.createdAt,
        items: [],
      };
      existing.items.push(m);
      if (!existing.name && m.customerName) existing.name = m.customerName;
      byMobile.set(mobile, existing);
    });
    customers.slice(0, 20).forEach((c) => {
      const mobile = String(c.mobile || '').slice(-10);
      if (!mobile || byMobile.has(mobile)) return;
      byMobile.set(mobile, {
        mobile,
        name: c.name,
        lastText: 'Tap to start WhatsApp conversation',
        lastAt: c.createdAt,
        items: [],
      });
    });
    const list = Array.from(byMobile.values()).map((t) => ({
      ...t,
      items: [...t.items].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)),
    }));
    const q = chatSearch.trim().toLowerCase();
    return q
      ? list.filter((t) => t.name.toLowerCase().includes(q) || t.mobile.includes(q))
      : list;
  }, [messages, customers, chatSearch]);

  const activeThread =
    chatThreads.find((t) => t.mobile === selectedMobile) || chatThreads[0] || null;

  const templateRows = templates.map((t) => ({
    id: t.id || t.name,
    name: t.name,
    module: t.module,
    title: t.title,
    language: t.language === 'ta' ? 'Tamil (ta)' : `English (${t.language})`,
    category: t.category,
    status: t.metaStatus || 'NOT_SUBMITTED',
    raw: t,
  }));

  const reminderRows = logs.map((l) => ({
    id: l.id,
    customer: l.installment?.emiPlan?.purchase?.customer?.name || '-',
    mobile: l.installment?.emiPlan?.purchase?.customer?.mobile || '-',
    product: l.installment?.emiPlan?.purchase?.modelName || l.installment?.emiPlan?.purchase?.category || '-',
    reminderType: l.reminderType,
    amount: Number(l.installment?.amount || 0),
    updatedAt: l.updatedAt,
    status: l.status,
  }));

  return (
    <div>
      <PageHeader
        title="WhatsApp Chats & Automation Hub"
        subtitle="Two-way customer WhatsApp inbox, Meta template status, and automated EMI payment follow-ups."
        breadcrumb={[{ label: 'WhatsApp Chats' }]}
        actions={
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-outline"
              disabled={syncMutation.isPending}
              onClick={() => syncMutation.mutate()}
            >
              <FontAwesomeIcon icon={faRotate} />
              <span>{syncMutation.isPending ? 'Syncing...' : 'Sync from Meta'}</span>
            </button>
            <button
              type="button"
              className="btn btn-outline"
              disabled={submitAllMutation.isPending}
              onClick={() => submitAllMutation.mutate()}
            >
              <FontAwesomeIcon icon={faCommentSms} />
              <span>{submitAllMutation.isPending ? 'Submitting...' : 'Submit All to Meta'}</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={runMutation.isPending}
              onClick={() => runMutation.mutate()}
            >
              <FontAwesomeIcon icon={faBell} />
              <span>{runMutation.isPending ? 'Running...' : 'Run Daily Reminder Check'}</span>
            </button>
          </div>
        }
      />

      {templateData.metaError && (
        <div
          role="alert"
          style={{
            padding: '12px 16px',
            borderRadius: 10,
            background: '#FEF2F2',
            border: '1px solid #FECACA',
            color: '#991B1B',
            marginBottom: 16,
            fontSize: 13.5,
          }}
        >
          <strong>Meta WhatsApp API Notice:</strong> {templateData.metaError}
        </div>
      )}

      <div className="kpi-grid" style={{ marginBottom: 20 }}>
        <StatCard
          label="Self-Hosted Templates"
          value={`${approvedCount} / ${templates.length}`}
          sub="Approved on Meta / Total"
          icon={faCommentSms}
        />
        <StatCard
          label="Active Automations"
          value={`${activeRuleCount} / ${automations.length}`}
          sub="Enabled trigger workflows"
          icon={faRobot}
        />
        <StatCard
          label="Automation Runs"
          value={totalAutoRuns}
          sub="Self-hosted rule executions"
          icon={faBullhorn}
        />
        <StatCard
          label="Logged Messages"
          value={messages.length + logs.length}
          sub="Inbound + Outbound audit"
          icon={faBell}
        />
      </div>

      <Tabs
        activeTab={activeTab}
        onChange={handleTabChange}
        tabs={[
          { id: 'chats', label: `Customer Chats (${chatThreads.length})` },
          { id: 'templates', label: `Templates (${templates.length})` },
          { id: 'automations', label: `Automation Rules (${automations.length})` },
          { id: 'broadcast', label: 'Broadcast Campaign' },
          { id: 'messages', label: `Message Logs (${messages.length + reminderRows.length})` },
        ]}
      />

      {activeTab === 'chats' && (
        <div className="chat-split">
          <div className="chat-sidebar">
            <div style={{ padding: 14, borderBottom: '1px solid var(--border)' }}>
              <div className="datatable-search" style={{ maxWidth: '100%' }}>
                <FontAwesomeIcon icon={faMagnifyingGlass} className="search-ico" />
                <input
                  type="text"
                  value={chatSearch}
                  onChange={(e) => setChatSearch(e.target.value)}
                  placeholder="Search customer or mobile..."
                />
              </div>
            </div>
            <div style={{ overflowY: 'auto', flex: 1 }}>
              {chatThreads.length === 0 ? (
                <div style={{ padding: 20, color: 'var(--text-muted)', fontSize: 13 }}>
                  No customer chats yet.
                </div>
              ) : (
                chatThreads.map((t) => {
                  const isActive = activeThread?.mobile === t.mobile;
                  const initials = (t.name || 'C')
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <div
                      key={t.mobile}
                      className={`chat-thread-item ${isActive ? 'active' : ''}`}
                      onClick={() => setSelectedMobile(t.mobile)}
                    >
                      <div className="user-avatar" style={{ width: 38, height: 38 }}>
                        {initials}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                          <strong style={{ fontSize: 13.5 }}>{t.name}</strong>
                          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>+91 {t.mobile}</span>
                        </div>
                        <div
                          style={{
                            fontSize: 12,
                            color: 'var(--text-muted)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            marginTop: 2,
                          }}
                        >
                          {t.lastText}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="chat-pane">
            {activeThread ? (
              <>
                <div
                  style={{
                    padding: '14px 18px',
                    background: 'var(--card-bg)',
                    borderBottom: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className="user-avatar">{(activeThread.name || 'C').slice(0, 2).toUpperCase()}</div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14.5 }}>{activeThread.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        WhatsApp +91 {activeThread.mobile}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    disabled={sendErpTestMutation.isPending}
                    onClick={() =>
                      sendErpTestMutation.mutate({
                        title: 'Hello World',
                        language: 'en_US',
                        exampleValues: [],
                        ...(templates.find((x) => x.name === 'hello_world') || {}),
                        name: 'hello_world',
                        targetMobile: activeThread.mobile,
                      })
                    }
                  >
                    <FontAwesomeIcon icon={faPaperPlane} />
                    <span>Send Hello Template</span>
                  </button>
                </div>

                <div
                  style={{
                    flex: 1,
                    padding: 18,
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    maxHeight: 390,
                  }}
                >
                  {activeThread.items.length === 0 ? (
                    <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                      No messages exchanged with {activeThread.name} yet. Send a message or approved template below.
                    </div>
                  ) : (
                    activeThread.items.map((m) => (
                      <div
                        key={m.id}
                        className={`chat-bubble ${m.direction === 'INBOUND' ? 'inbound' : 'outbound'}`}
                      >
                        {m.templateName && (
                          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>
                            Template: {m.templateName}
                          </div>
                        )}
                        <div>{m.messageBody || '-'}</div>
                        <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 5, textAlign: 'right' }}>
                          {new Date(m.createdAt).toLocaleString('en-IN')} • {m.status}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!chatDraft.trim()) return;
                    sendChatMutation.mutate({
                      mobile: activeThread.mobile,
                      customerName: activeThread.name,
                      message: chatDraft.trim(),
                    });
                  }}
                  style={{
                    padding: 12,
                    background: 'var(--card-bg)',
                    borderTop: '1px solid var(--border)',
                    display: 'flex',
                    gap: 10,
                  }}
                >
                  <input
                    type="text"
                    className="form-control"
                    placeholder={`Type a WhatsApp reply to ${activeThread.name}...`}
                    value={chatDraft}
                    onChange={(e) => setChatDraft(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={sendChatMutation.isPending || !chatDraft.trim()}
                  >
                    <FontAwesomeIcon icon={faPaperPlane} />
                    <span>{sendChatMutation.isPending ? 'Sending...' : 'Send'}</span>
                  </button>
                </form>
              </>
            ) : (
              <div style={{ margin: 'auto', color: 'var(--text-muted)' }}>Select a conversation</div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'templates' && (
        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 className="card-title">
                <FontAwesomeIcon icon={faWhatsapp} style={{ color: '#25D366', marginRight: 8 }} />
                Quick WhatsApp API Connectivity &amp; Active Template Test
              </h3>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setCreateOpen(true)}
              >
                <FontAwesomeIcon icon={faPlus} />
                <span>Create Custom Template</span>
              </button>
            </div>
            <div className="card-body" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                type="tel"
                maxLength={10}
                className="form-control"
                style={{ maxWidth: 240 }}
                value={testMobile}
                onChange={(e) => setTestMobile(e.target.value)}
                placeholder="10-digit WhatsApp number"
              />
              <button
                type="button"
                className="btn btn-outline"
                disabled={testMutation.isPending}
                onClick={() => testMutation.mutate()}
              >
                <FontAwesomeIcon icon={faPaperPlane} />
                <span>{testMutation.isPending ? 'Sending...' : 'Send Hello World Test'}</span>
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={testActiveMutation.isPending}
                onClick={() => testActiveMutation.mutate()}
              >
                <FontAwesomeIcon icon={faPaperPlane} />
                <span>
                  {testActiveMutation.isPending
                    ? 'Sending Active Templates...'
                    : 'Send All Active Templates'}
                </span>
              </button>
            </div>
          </div>

          <DataTable
            columns={[
              { key: 'module', label: 'Module' },
              { key: 'title', label: 'Template Title' },
              { key: 'name', label: 'Meta Key' },
              { key: 'language', label: 'Language' },
              { key: 'category', label: 'Category' },
              { key: 'status', label: 'Meta Status', type: 'status' },
              {
                key: 'actions',
                label: 'Actions',
                render: (_v, row) => (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: '4px 10px', fontSize: 12 }}
                      disabled={sendErpTestMutation.isPending}
                      onClick={() => sendErpTestMutation.mutate(row.raw)}
                    >
                      <FontAwesomeIcon icon={faPaperPlane} />
                      <span>Test</span>
                    </button>
                    {(row.status === 'NOT_SUBMITTED' || row.status === 'REJECTED') && (
                      <button
                        type="button"
                        className="btn btn-primary"
                        style={{ padding: '4px 10px', fontSize: 12 }}
                        disabled={submitSingleMutation.isPending}
                        onClick={() => submitSingleMutation.mutate(row.raw.id)}
                      >
                        <span>Submit</span>
                      </button>
                    )}
                  </div>
                ),
              },
            ]}
            data={templateRows}
          />
        </div>
      )}

      {activeTab === 'automations' && (
        <div style={{ display: 'grid', gap: 20 }}>
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Test Self-Hosted Inbound Keyword &amp; Auto-Reply Engine</h3>
            </div>
            <div className="card-body">
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  type="tel"
                  maxLength={10}
                  className="form-control"
                  style={{ maxWidth: 200 }}
                  value={simMobile}
                  onChange={(e) => setSimMobile(e.target.value)}
                  placeholder="Customer mobile"
                />
                <input
                  type="text"
                  className="form-control"
                  style={{ flex: 1, minWidth: 220 }}
                  value={simText}
                  onChange={(e) => setSimText(e.target.value)}
                  placeholder="Customer message (e.g., EMI balance, price, hello)"
                />
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                  <input
                    type="checkbox"
                    checked={simSendMeta}
                    onChange={(e) => setSimSendMeta(e.target.checked)}
                  />
                  Send live reply via Meta
                </label>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={simulateMutation.isPending}
                  onClick={() => simulateMutation.mutate()}
                >
                  <FontAwesomeIcon icon={faPlay} />
                  <span>{simulateMutation.isPending ? 'Running...' : 'Simulate Inbound'}</span>
                </button>
              </div>
              {simResult && (
                <div
                  style={{
                    marginTop: 12,
                    padding: 12,
                    borderRadius: 8,
                    background: 'var(--bg-subtle, #F8FAFC)',
                    border: '1px solid var(--border-color, #E2E8F0)',
                    fontSize: 13,
                  }}
                >
                  <div>
                    <strong>Matched Rule:</strong> {simResult.ruleName || 'None'} ({simResult.ruleSlug || '-'})
                  </div>
                  <pre style={{ margin: '8px 0 0', whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>
                    {simResult.replyText || '(No auto-reply generated)'}
                  </pre>
                </div>
              )}
            </div>
          </div>

          <DataTable
            columns={[
              { key: 'name', label: 'Automation Rule' },
              { key: 'triggerType', label: 'Trigger' },
              { key: 'keywords', label: 'Keywords / Schedule' },
              { key: 'templateName', label: 'Template' },
              { key: 'runCount', label: 'Runs', align: 'right' },
              { key: 'status', label: 'State', type: 'status' },
              {
                key: 'actions',
                label: 'Toggle',
                render: (_v, row) => (
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ padding: '4px 10px', fontSize: 12 }}
                    disabled={toggleRuleMutation.isPending}
                    onClick={() => toggleRuleMutation.mutate(row.raw)}
                  >
                    <FontAwesomeIcon icon={row.raw.isActive ? faPause : faPlay} />
                    <span>{row.raw.isActive ? 'Pause' : 'Enable'}</span>
                  </button>
                ),
              },
            ]}
            data={automations.map((a) => ({
              id: a.id,
              name: a.name,
              triggerType: a.triggerType,
              keywords: a.keywords || a.timeWindow || 'Event-driven',
              templateName: a.templateName || 'Freeform Reply',
              runCount: a.runCount || 0,
              status: a.isActive ? 'Active' : 'Paused',
              raw: a,
            }))}
          />
        </div>
      )}

      {activeTab === 'broadcast' && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Self-Hosted WhatsApp Broadcast Campaign</h3>
          </div>
          <div className="card-body">
            <div className="grid-form-2">
              <FormSelect
                label="Template"
                name="broadcastTpl"
                value={broadcastTpl}
                onChange={(e) => setBroadcastTpl(e.target.value)}
                options={templates.map((t) => ({
                  value: t.name,
                  label: `${t.title} (${t.name} • ${t.metaStatus})`,
                }))}
              />
              <FormSelect
                label="Target Audience"
                name="broadcastAudience"
                value={broadcastAudience}
                onChange={(e) => setBroadcastAudience(e.target.value)}
                options={[
                  { value: 'ACTIVE_EMI', label: 'Active EMI Customers (Pending Installments)' },
                  { value: 'OVERDUE_EMI', label: 'Overdue EMI Customers' },
                  { value: 'DUE_TODAY', label: 'EMI Due Today' },
                  { value: 'ALL_CUSTOMERS', label: 'All Registered Customers' },
                  { value: 'CUSTOM_MOBILES', label: 'Custom 10-Digit Numbers' },
                ]}
              />
            </div>
            {broadcastAudience === 'CUSTOM_MOBILES' && (
              <FormInput
                label="Comma-Separated 10-Digit Mobile Numbers"
                name="broadcastMobiles"
                value={broadcastMobiles}
                onChange={(e) => setBroadcastMobiles(e.target.value)}
                placeholder="6382564062, 9876543210"
              />
            )}
            <div style={{ marginTop: 14 }}>
              <button
                type="button"
                className="btn btn-primary"
                disabled={broadcastMutation.isPending}
                onClick={() => broadcastMutation.mutate()}
              >
                <FontAwesomeIcon icon={faBullhorn} />
                <span>{broadcastMutation.isPending ? 'Broadcasting...' : 'Send Broadcast Campaign'}</span>
              </button>
            </div>
            {broadcastSummary && (
              <div style={{ marginTop: 16, fontSize: 13.5 }}>
                <strong>Result:</strong> Sent {broadcastSummary.sentCount} of {broadcastSummary.totalTargets}{' '}
                targets (Failed: {broadcastSummary.failedCount}).
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'messages' && (
        <div style={{ display: 'grid', gap: 20 }}>
          <DataTable
            columns={[
              { key: 'direction', label: 'Dir' },
              { key: 'mobile', label: 'Mobile' },
              { key: 'customerName', label: 'Customer' },
              { key: 'automationSlug', label: 'Source / Rule' },
              { key: 'templateName', label: 'Template' },
              { key: 'messageBody', label: 'Message Preview' },
              { key: 'createdAt', label: 'Time', type: 'date' },
              { key: 'status', label: 'Status', type: 'status' },
            ]}
            data={messages}
          />
          <DataTable
            columns={[
              { key: 'customer', label: 'Customer' },
              { key: 'mobile', label: 'WhatsApp' },
              { key: 'product', label: 'Product' },
              { key: 'reminderType', label: 'Reminder Type' },
              { key: 'amount', label: 'EMI Amt', type: 'currency', align: 'right' },
              { key: 'updatedAt', label: 'Sent At', type: 'date' },
              { key: 'status', label: 'Delivery Status', type: 'status' },
            ]}
            data={reminderRows}
          />
        </div>
      )}

      <Modal
        isOpen={createOpen}
        title="Create Self-Hosted WhatsApp Template"
        size="lg"
        onClose={() => setCreateOpen(false)}
        onSave={handleSaveCustomTemplate}
        saveLabel={createTplMutation.isPending ? 'Saving...' : 'Save Template'}
      >
        <div className="grid-form-2">
          <FormInput
            label="Meta Template Key (lowercase_underscore)"
            name="name"
            required
            value={tplForm.name}
            onChange={(e) => setTplForm((p) => ({ ...p, name: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_') }))}
            placeholder="e.g., nathan_service_reminder"
          />
          <FormInput
            label="Display Title"
            name="title"
            required
            value={tplForm.title}
            onChange={(e) => setTplForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="e.g., Warranty & Service Reminder"
          />
          <FormSelect
            label="Category"
            name="category"
            value={tplForm.category}
            onChange={(e) => setTplForm((p) => ({ ...p, category: e.target.value }))}
            options={['UTILITY', 'MARKETING', 'AUTHENTICATION']}
          />
          <FormSelect
            label="Language"
            name="language"
            value={tplForm.language}
            onChange={(e) => setTplForm((p) => ({ ...p, language: e.target.value }))}
            options={[
              { value: 'en', label: 'English (en)' },
              { value: 'ta', label: 'Tamil (ta)' },
            ]}
          />
          <FormInput
            label="Header Text (Optional, max 60 chars)"
            name="headerText"
            value={tplForm.headerText}
            onChange={(e) => setTplForm((p) => ({ ...p, headerText: e.target.value }))}
          />
          <FormInput
            label="Footer Text (Optional, max 60 chars)"
            name="footerText"
            value={tplForm.footerText}
            onChange={(e) => setTplForm((p) => ({ ...p, footerText: e.target.value }))}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Body Text (Use sequential {'{{1}}'}, {'{{2}}'} — do not start or end with a variable) *</label>
          <textarea
            className="form-control"
            rows={4}
            name="bodyText"
            value={tplForm.bodyText}
            onChange={(e) => setTplForm((p) => ({ ...p, bodyText: e.target.value }))}
          />
        </div>
        <FormInput
          label="Sample Example Values (comma-separated, matching {{1}}, {{2}}...)"
          name="examplesCsv"
          value={tplForm.examplesCsv}
          onChange={(e) => setTplForm((p) => ({ ...p, examplesCsv: e.target.value }))}
          placeholder="Arun Kumar, ORD-101"
        />
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, fontSize: 13.5 }}>
          <input
            type="checkbox"
            checked={tplForm.submitNow}
            onChange={(e) => setTplForm((p) => ({ ...p, submitNow: e.target.checked }))}
          />
          Immediately submit to Meta for review after saving
        </label>
      </Modal>
    </div>
  );
}
