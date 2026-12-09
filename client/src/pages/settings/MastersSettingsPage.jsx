import { useState } from 'react';
import { PageHeader, Tabs } from '../../components';
import ItemListPage from '../items/ItemListPage';
import { CategoriesPage, SubCategoriesPage, BrandsPage } from '../items/ItemCatalogPages';

export default function MastersSettingsPage() {
  const [activeTab, setActiveTab] = useState('products');

  return (
    <div>
      <PageHeader
        title="Products & Catalog Masters"
        subtitle="Manage showroom products, categories, sub-categories, and brands in one place."
        breadcrumb={[{ label: 'Settings' }, 'Products & Masters']}
      />

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'products', label: 'Products & SKUs' },
          { id: 'categories', label: 'Categories' },
          { id: 'subcategories', label: 'Sub-Categories' },
          { id: 'brands', label: 'Brands' },
        ]}
      />

      {activeTab === 'products' && <ItemListPage />}
      {activeTab === 'categories' && <CategoriesPage />}
      {activeTab === 'subcategories' && <SubCategoriesPage />}
      {activeTab === 'brands' && <BrandsPage />}
    </div>
  );
}
