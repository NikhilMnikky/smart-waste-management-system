import React from 'react';
import { Inbox } from 'lucide-react';

const EmptyState = ({
  title = 'No records found',
  description = 'Try adjusting your filters or create a new entry.',
  icon: Icon = Inbox,
  action,
}) => {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Icon size={26} />
      </div>
      <h4>{title}</h4>
      <p style={{ fontSize: '0.86rem', marginBottom: action ? 14 : 0 }}>{description}</p>
      {action}
    </div>
  );
};

export default EmptyState;
