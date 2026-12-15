import React from 'react';
import { useRestaurant } from '../../store/RestaurantContext';
import { CashflowTab } from './Inventory/CashflowTab';
import { StockDocsTab } from './Inventory/StockDocsTab';
import { SuppliersTab } from './Inventory/SuppliersTab';
import { TechCardsTab } from './Inventory/TechCardsTab';
import { WarehousesTab } from './Inventory/WarehousesTab';

export const InventoryModule: React.FC = () => {
  const { activeTab, searchQuery } = useRestaurant();
  const q = searchQuery.trim().toLowerCase();

  switch (activeTab) {
    case 'techcards':
      return <TechCardsTab q={q} />;
    case 'stocks':
      return <WarehousesTab q={q} />;
    case 'cashflow':
      return <CashflowTab q={q} />;
    case 'suppliers':
      return <SuppliersTab q={q} />;
    default:
      return <StockDocsTab q={q} />;
  }
};
