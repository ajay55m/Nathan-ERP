import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { ItemsProvider } from './context/ItemsContext';
import { PurchaseProvider } from './context/PurchaseContext';
import { EmiProvider } from './context/EmiContext';
import { CustomerProvider } from './context/CustomerContext';
import { SupplierProvider } from './context/SupplierContext';
import MainLayout from './layout/MainLayout';

import LoginPage from './pages/auth/LoginPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import ItemListPage from './pages/items/ItemListPage';
import ItemFormPage from './pages/items/ItemFormPage';
import {
  CategoriesPage,
  SubCategoriesPage,
  BrandsPage,
  UnitsPage,
} from './pages/items/ItemCatalogPages';
import PurchaseOrderFormPage from './pages/purchase/PurchaseOrderFormPage';
import {
  PurchaseOrderListPage,
  PurchaseBillsPage,
  PurchaseReturnsPage,
  SupplierPaymentsPage,
} from './pages/purchase/PurchasePages';
import {
  CurrentStockPage,
  StockAdjustmentPage,
  OpeningStockPage,
  LowStockAlertsPage,
} from './pages/stock/StockPages';
import SalesPosPage from './pages/sales/SalesPosPage';
import WebsiteCartsPage from './pages/sales/WebsiteCartsPage';
import {
  SalesListPage,
  SalesReturnsPage,
  DeliveryChallanPage,
  CustomerPaymentsPage,
} from './pages/sales/SalesPages';
import { InvoiceListPage, CreditDebitNotesPage } from './pages/invoice/InvoicePages';
import {
  EmiPlansPage,
  CreateEmiPage,
  EmiCustomersPage,
  EmiSchedulePage,
  CollectEmiPage,
  DueOverdueEmiPage,
  PenaltySettingsPage,
  EmiRemindersPage,
  GuarantorsPage,
  EmiClosurePage,
  EmiReportsPage,
} from './pages/emi/EmiPages';
import {
  PaymentReceiptsPage,
  PaymentModesPage,
  OutstandingPaymentsPage,
  AdvanceBookingsPage,
  BankFinanceTieupsPage,
  DailyCashBookPage,
} from './pages/billing/BillingPages';
import CustomerFormPage from './pages/customers/CustomerFormPage';
import SupplierFormPage from './pages/customers/SupplierFormPage';
import {
  CustomerListPage,
  KycDocumentsPage,
  SupplierListPage,
} from './pages/customers/CustomersSuppliersPages';
import CustomerView from './pages/CustomerView';
import {
  ExpensesPage,
  IncomePage,
  CashBankBookPage,
  DayBookPage,
  ProfitLossPage,
} from './pages/accounts/AccountsPages';
import ReportsPage from './pages/reports/ReportsPage';
import FurnitureOrdersPage from './pages/furniture/FurnitureOrdersPage';
import MastersSettingsPage from './pages/settings/MastersSettingsPage';
import SettingsMenusPage from './pages/settings/SettingsMenusPage';
import SettingsUsersPage, { ShopSettingsPage } from './pages/settings/SettingsUsersPage';
import SettingsPermissionsPage from './pages/settings/SettingsPermissionsPage';
import CustomMenuPage from './pages/settings/CustomMenuPage';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function PublicRoute({ children }) {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <SettingsProvider>
            <ItemsProvider>
            <PurchaseProvider>
              <EmiProvider>
                <CustomerProvider>
                  <SupplierProvider>
                    <Routes>
                      <Route
                        path="/login"
                        element={
                          <PublicRoute>
                            <LoginPage />
                          </PublicRoute>
                        }
                      />

                      <Route
                        path="/"
                        element={
                          <ProtectedRoute>
                            <MainLayout />
                          </ProtectedRoute>
                        }
                      >
                        <Route index element={<Navigate to="/dashboard" replace />} />
                        <Route path="dashboard" element={<DashboardPage />} />

                        {/* Legacy shortcut routes */}
                        <Route path="add-emi" element={<Navigate to="/emi/create" replace />} />
                        <Route path="due" element={<Navigate to="/emi/due" replace />} />
                        <Route path="customers" element={<Navigate to="/customers/list" replace />} />

                        {/* Items */}
                        <Route path="items/add" element={<ItemFormPage key="items-add" />} />
                        <Route path="items/edit/:id" element={<ItemFormPage key="items-edit" />} />
                        <Route path="items/list" element={<ItemListPage />} />
                        <Route path="items/categories" element={<CategoriesPage />} />
                        <Route path="items/sub-categories" element={<SubCategoriesPage />} />
                        <Route path="items/brands" element={<BrandsPage />} />
                        <Route path="items/units" element={<UnitsPage />} />

                        {/* Purchase */}
                        <Route path="purchase/new" element={<PurchaseOrderFormPage key="po-new" />} />
                        <Route path="purchase/edit/:id" element={<PurchaseOrderFormPage key="po-edit" />} />
                        <Route path="purchase/orders" element={<PurchaseOrderListPage />} />
                        <Route path="purchase/bills" element={<PurchaseBillsPage />} />
                        <Route path="purchase/returns" element={<PurchaseReturnsPage />} />
                        <Route path="purchase/payments" element={<SupplierPaymentsPage />} />
                        <Route path="purchase/reports" element={<ReportsPage key="rep-pur-sub" reportType="purchase" />} />

                        {/* Stock */}
                        <Route path="stock/current" element={<CurrentStockPage />} />
                        <Route path="stock/adjustment" element={<StockAdjustmentPage />} />
                        <Route path="stock/opening" element={<OpeningStockPage />} />
                        <Route path="stock/alerts" element={<LowStockAlertsPage />} />

                        {/* Sales */}
                        <Route path="sales/pos" element={<SalesPosPage />} />
                        <Route path="sales/list" element={<SalesListPage />} />
                        <Route path="sales/website-carts" element={<WebsiteCartsPage />} />
                        <Route path="sales/returns" element={<SalesReturnsPage />} />
                        <Route path="sales/delivery" element={<DeliveryChallanPage />} />
                        <Route path="sales/payments" element={<CustomerPaymentsPage />} />
                        <Route path="sales/reports" element={<ReportsPage key="rep-sal-sub" reportType="sales" />} />

                        {/* Invoice */}
                        <Route path="invoice/generate" element={<InvoiceListPage key="inv-gen" />} />
                        <Route path="invoice/notes" element={<CreditDebitNotesPage />} />

                        {/* EMI Management (Real PostgreSQL + WhatsApp) */}
                        <Route path="emi/plans" element={<EmiPlansPage />} />
                        <Route path="emi/create" element={<CreateEmiPage />} />
                        <Route path="emi/customers" element={<EmiCustomersPage />} />
                        <Route path="emi/schedule" element={<EmiSchedulePage />} />
                        <Route path="emi/collect" element={<CollectEmiPage />} />
                        <Route path="emi/due" element={<DueOverdueEmiPage />} />
                        <Route path="emi/penalty" element={<PenaltySettingsPage />} />
                        <Route path="emi/reminders" element={<EmiRemindersPage />} />
                        <Route path="emi/guarantors" element={<GuarantorsPage />} />
                        <Route path="emi/closure" element={<EmiClosurePage />} />
                        <Route path="emi/reports" element={<EmiReportsPage />} />

                        {/* Billing & Payments */}
                        <Route path="billing/receipts" element={<PaymentReceiptsPage />} />
                        <Route path="billing/modes" element={<PaymentModesPage />} />
                        <Route path="billing/outstanding" element={<OutstandingPaymentsPage />} />
                        <Route path="billing/advance" element={<AdvanceBookingsPage />} />
                        <Route path="billing/finance" element={<BankFinanceTieupsPage />} />
                        <Route path="billing/cash-book" element={<DailyCashBookPage />} />

                        {/* Customers & Suppliers */}
                        <Route path="customers/add" element={<CustomerFormPage key="cust-add" />} />
                        <Route path="customers/edit/:id" element={<CustomerFormPage key="cust-edit" />} />
                        <Route path="customers/list" element={<CustomerListPage />} />
                        <Route path="customers/kyc" element={<KycDocumentsPage />} />
                        <Route path="customers/:id" element={<CustomerView />} />
                        <Route path="suppliers/add" element={<SupplierFormPage key="sup-add" />} />
                        <Route path="suppliers/edit/:id" element={<SupplierFormPage key="sup-edit" />} />
                        <Route path="suppliers/list" element={<SupplierListPage />} />

                        {/* Accounts */}
                        <Route path="accounts/expenses" element={<ExpensesPage />} />
                        <Route path="accounts/income" element={<IncomePage />} />
                        <Route path="accounts/cash-bank" element={<CashBankBookPage />} />
                        <Route path="accounts/day-book" element={<DayBookPage />} />
                        <Route path="accounts/profit-loss" element={<ProfitLossPage />} />

                        {/* Reports */}
                        <Route path="reports/sales" element={<ReportsPage key="rep-sales" reportType="sales" />} />
                        <Route path="reports/purchase" element={<ReportsPage key="rep-purchase" reportType="purchase" />} />
                        <Route path="reports/stock" element={<ReportsPage key="rep-stock" reportType="stock" />} />
                        <Route path="reports/emi" element={<ReportsPage key="rep-emi" reportType="emi" />} />
                        <Route path="reports/profit" element={<ReportsPage key="rep-profit" reportType="profit" />} />
                        <Route path="reports/gst" element={<ReportsPage key="rep-gst" reportType="tax" />} />

                        {/* Furniture Orders */}
                        <Route path="furniture/custom" element={<FurnitureOrdersPage key="fur-custom" defaultTab="custom" />} />
                        <Route path="furniture/ready" element={<FurnitureOrdersPage key="fur-ready" defaultTab="ready" />} />

                        {/* Settings */}
                        <Route path="settings" element={<Navigate to="/settings/menus" replace />} />
                        <Route path="settings/masters" element={<MastersSettingsPage />} />
                        <Route path="settings/menus" element={<SettingsMenusPage />} />
                        <Route path="settings/users" element={<SettingsUsersPage />} />
                        <Route path="settings/permissions" element={<SettingsPermissionsPage />} />
                        <Route path="settings/shop" element={<ShopSettingsPage />} />
                        <Route path="custom/*" element={<CustomMenuPage />} />

                        <Route path="*" element={<Navigate to="/dashboard" replace />} />
                      </Route>
                    </Routes>
                  </SupplierProvider>
                </CustomerProvider>
              </EmiProvider>
            </PurchaseProvider>
          </ItemsProvider>
          </SettingsProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
