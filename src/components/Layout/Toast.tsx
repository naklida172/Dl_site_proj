import React from 'react';
import { Check } from 'lucide-react';
import { useRestaurant } from '../../store/RestaurantContext';

export const ToastStack: React.FC = () => {
  const { toasts } = useRestaurant();

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast-item" role="status">
          <Check size={15} />
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  );
};
