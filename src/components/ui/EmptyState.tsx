import React from 'react';
import { Card } from './Card';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className = '',
}) => {
  return (
    <Card padding="lg" className={`text-center space-y-3 ${className}`}>
      {icon && (
        <div className="w-12 h-12 rounded-full bg-paper border border-border flex items-center justify-center mx-auto text-ink-muted">
          {icon}
        </div>
      )}
      <h3 className="font-serif text-xl font-semibold text-ink">{title}</h3>
      <p className="text-sm text-ink-muted max-w-md mx-auto leading-relaxed">{description}</p>
      {action && <div className="pt-2">{action}</div>}
    </Card>
  );
};
