import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import {
  PageHeader,
  DataTable,
  Modal,
  ConfirmDialog,
  FormInput,
  FormSelect,
  FileUpload,
} from '../../components';
import { useCustomers } from '../../context/CustomerContext';
import { useSuppliers } from '../../context/SupplierContext';
import { useToast } from '../../context/ToastContext';
import { todayISO } from '../../utils/formatters';
import api from '../../api/axios';

export function CustomerListPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { customers, deleteCustomer } = useCustomers();
  const [deleteTarget, setDeleteTarget] = useState(null);

  return (
    <div>
      <PageHeader
        title="Customers Directory"
        breadcrumb={[{ label: 'Customers', path: '/customers/list' }, 'Customer List']}
        actions={
          <button type="button" className="btn btn-primary" onClick={() => navigate('/customers/add')}>
            <FontAwesomeIcon icon={faPlus} />
            <span>Add Customer</span>
          </button>
        }
      />

      <DataTable
        columns={[
          { key: 'code', label: 'Code' },
          { key: 'name', label: 'Customer Name' },
          { key: 'phone', label: 'Mobile' },
          { key: 'city', label: 'City' },
          { key: 'totalPurchases', label: 'Purchases', type: 'currency', align: 'right' },
          { key: 'outstanding', label: 'EMI Pending', type: 'currency', align: 'right' },
          { key: 'kycStatus', label: 'KYC', type: 'status' },
          {
            key: 'whatsappOptIn',
            label: 'Offers',
            render: (v) => (
              <span
                style={{
                  fontSize: 11.5,
                  fontWeight: 600,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: v === false ? '#FEE2E2' : '#DCFCE7',
                  color: v === false ? '#991B1B' : '#166534',
                }}
              >
                {v === false ? 'Opt-Out' : 'Opt-In'}
              </span>
            ),
          },
          { key: 'status', label: 'Status', type: 'status' },
        ]}
        data={customers}
        onRowClick={(r) => navigate(`/customers/${r.id}`)}
        onEdit={(r) => navigate(`/customers/edit/${r.id}`)}
        onDelete={(r) => setDeleteTarget(r)}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          try {
            await deleteCustomer(deleteTarget.id);
            toast.success(`Deleted ${deleteTarget.name}`);
          } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to delete customer');
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

export function KycDocumentsPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { customers } = useCustomers();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    customerId: '',
    customerName: '',
    aadhaarNo: '',
    panNo: '',
    docType: 'Aadhaar + PAN + Photo',
    submittedOn: todayISO(),
    status: 'Verified',
  });

  const { data: docs = [] } = useQuery({
    queryKey: ['kycDocs'],
    queryFn: async () => (await api.get('/erp/kyc')).data,
  });

  const saveMutation = useMutation({
    mutationFn: (payload) => api.post('/erp/kyc', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kycDocs'] });
      toast.success(`KYC uploaded for ${form.customerName}`);
      setModalOpen(false);
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to save KYC'),
  });

  const handleSave = () => {
    if (!form.aadhaarNo.trim() || !form.panNo.trim()) {
      toast.error('Aadhaar and PAN numbers are required');
      return;
    }
    const targetName = form.customerName || customers[0]?.name || 'Customer';
    saveMutation.mutate({ ...form, customerName: targetName });
  };

  return (
    <div>
      <PageHeader
        title="Customer KYC Documents"
        breadcrumb={[{ label: 'Customers', path: '/customers/list' }, 'KYC Documents']}
        actions={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setForm({
                customerId: customers[0]?.id || '',
                customerName: customers[0]?.name || '',
                aadhaarNo: '',
                panNo: '',
                docType: 'Aadhaar + PAN + Photo',
                submittedOn: todayISO(),
                status: 'Verified',
              });
              setModalOpen(true);
            }}
          >
            <FontAwesomeIcon icon={faPlus} />
            <span>Upload KYC</span>
          </button>
        }
      />

      <DataTable
        columns={[
          { key: 'customerName', label: 'Customer' },
          { key: 'aadhaarNo', label: 'Aadhaar #' },
          { key: 'panNo', label: 'PAN #' },
          { key: 'docType', label: 'Uploaded Docs' },
          { key: 'submittedOn', label: 'Submitted On', type: 'date' },
          { key: 'status', label: 'Verification', type: 'status' },
        ]}
        data={docs}
      />

      <Modal
        isOpen={modalOpen}
        title="Upload Customer KYC (Aadhaar, PAN, Photo)"
        size="md"
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      >
        <div className="grid-form-2">
          <FormSelect
            label="Customer"
            name="customerName"
            value={form.customerName}
            onChange={(e) => {
              const found = customers.find((c) => c.name === e.target.value);
              setForm((p) => ({ ...p, customerName: e.target.value, customerId: found?.id || '' }));
            }}
            options={customers.map((c) => c.name)}
          />
          <FormSelect
            label="Verification Status"
            name="status"
            value={form.status}
            onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
            options={['Verified', 'Pending']}
          />
          <FormInput
            label="Aadhaar Number"
            name="aadhaarNo"
            required
            value={form.aadhaarNo}
            onChange={(e) => setForm((p) => ({ ...p, aadhaarNo: e.target.value }))}
            placeholder="XXXX-XXXX-1234"
          />
          <FormInput
            label="PAN Number"
            name="panNo"
            required
            value={form.panNo}
            onChange={(e) => setForm((p) => ({ ...p, panNo: e.target.value.toUpperCase() }))}
            placeholder="ABCDE1234F"
          />
        </div>
        <FileUpload label="Document Scan" name="aadhaarFile" value="" onChange={() => {}} />
      </Modal>
    </div>
  );
}

export function SupplierListPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { suppliers, deleteSupplier } = useSuppliers();
  const [deleteTarget, setDeleteTarget] = useState(null);

  return (
    <div>
      <PageHeader
        title="Suppliers Directory"
        breadcrumb={[{ label: 'Suppliers', path: '/suppliers/list' }, 'Supplier List']}
        actions={
          <button type="button" className="btn btn-primary" onClick={() => navigate('/suppliers/add')}>
            <FontAwesomeIcon icon={faPlus} />
            <span>Add Supplier</span>
          </button>
        }
      />

      <DataTable
        columns={[
          { key: 'code', label: 'Code' },
          { key: 'name', label: 'Supplier Name' },
          { key: 'contactPerson', label: 'Contact' },
          { key: 'phone', label: 'Phone' },
          { key: 'city', label: 'City' },
          { key: 'category', label: 'Category' },
          { key: 'balancePayable', label: 'Payable', type: 'currency', align: 'right' },
          { key: 'status', label: 'Status', type: 'status' },
        ]}
        data={suppliers}
        onEdit={(r) => navigate(`/suppliers/edit/${r.id}`)}
        onDelete={(r) => setDeleteTarget(r)}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          await deleteSupplier(deleteTarget.id);
          toast.success(`Deleted ${deleteTarget.name}`);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
