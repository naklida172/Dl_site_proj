import React from 'react';
import { useRestaurant } from '../../store/RestaurantContext';
import { isTabAllowed } from '../../utils/permissions';
import { CashflowTab } from './Inventory/CashflowTab';
import { StockDocsTab } from './Inventory/StockDocsTab';
import { SuppliersTab } from './Inventory/SuppliersTab';
import { SupplyDeliveryReportsTab } from './Inventory/SupplyDeliveryReportsTab';
import { TechCardsTab } from './Inventory/TechCardsTab';
import { WarehousesTab } from './Inventory/WarehousesTab';

export const InventoryModule: React.FC = () => {
  const { activeTab, currentStaff, searchQuery } = useRestaurant();
  const q = searchQuery.trim().toLowerCase();

  if (!isTabAllowed(currentStaff.roleKey, 'inventory', activeTab)) {
    return <SupplyDeliveryReportsTab q={q} />;
  }

  switch (activeTab) {
    case 'techcards':
      return <TechCardsTab q={q} />;
    case 'stocks':
      return <WarehousesTab q={q} />;
    case 'cashflow':
      return <CashflowTab q={q} />;
    case 'suppliers':
      return <SuppliersTab q={q} />;
    case 'supply_reports':
      return <SupplyDeliveryReportsTab q={q} />;
    default:
      return <StockDocsTab q={q} />;
  }
};
