import React from 'react';
import { Check, Clock, XCircle, Ban } from 'lucide-react';
import { TIMELINE_STEPS, formatDateTime } from '../utils/constants';

/**
 * Visual tracking timeline for waste collection requests:
 * Request Submitted -> Approved -> Collector Assigned -> Pickup Scheduled -> Waste Collected -> Completed
 */
const TrackingTimeline = ({ currentStatus, statusHistory = [] }) => {
  const isRejected = currentStatus === 'Rejected';
  const isCancelled = currentStatus === 'Cancelled';

  const historyMap = statusHistory.reduce((acc, entry) => {
    acc[entry.status] = entry;
    return acc;
  }, {});

  const currentIdx = TIMELINE_STEPS.findIndex((s) => s.status === currentStatus);

  // Determine how far the main pipeline reached before rejection/cancellation
  let maxCompletedIdx = currentIdx;
  if (isRejected || isCancelled) {
    maxCompletedIdx = -1;
    TIMELINE_STEPS.forEach((step, idx) => {
      if (historyMap[step.status]) {
        maxCompletedIdx = idx;
      }
    });
  }

  return (
    <div className="timeline-wrapper">
      {TIMELINE_STEPS.map((step, index) => {
        const historyEntry = historyMap[step.status];
        const isDone =
          (!isRejected && !isCancelled && index < currentIdx) ||
          ((isRejected || isCancelled) && index <= maxCompletedIdx) ||
          (currentStatus === 'Completed' && index === TIMELINE_STEPS.length - 1);
        const isCurrent = !isRejected && !isCancelled && index === currentIdx && currentStatus !== 'Completed';

        let stepClass = '';
        if (isDone) stepClass = 'done';
        else if (isCurrent) stepClass = 'current';

        return (
          <div key={step.status} className={`timeline-step ${stepClass}`}>
            <div className="timeline-marker-col">
              <div className="timeline-dot">
                {isDone ? (
                  <Check size={16} strokeWidth={2.5} />
                ) : isCurrent ? (
                  <Clock size={16} strokeWidth={2.5} />
                ) : (
                  <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>{index + 1}</span>
                )}
              </div>
              <div className="timeline-line" />
            </div>

            <div className="timeline-content">
              <div className="timeline-title">
                <span>{step.label}</span>
                {isCurrent && (
                  <span className="badge badge-green">Current Status</span>
                )}
                {currentStatus === 'Completed' &&
                  index === TIMELINE_STEPS.length - 1 && (
                    <span className="badge badge-green">Current Status</span>
                  )}
              </div>
              <p className="timeline-desc">{step.description}</p>
              {historyEntry && (
                <div className="timeline-meta">
                  <div>
                    <strong>{formatDateTime(historyEntry.timestamp)}</strong>
                    {historyEntry.changedBy?.name && (
                      <span> — by {historyEntry.changedBy.name}</span>
                    )}
                  </div>
                  {historyEntry.remarks && (
                    <div style={{ marginTop: 2 }}>{historyEntry.remarks}</div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}

      {(isRejected || isCancelled) && (
        <div className="timeline-step terminated">
          <div className="timeline-marker-col">
            <div className="timeline-dot">
              {isRejected ? <XCircle size={16} /> : <Ban size={16} />}
            </div>
          </div>
          <div className="timeline-content">
            <div className="timeline-title">
              <span>{currentStatus}</span>
              <span className="badge badge-red">Current Status</span>
            </div>
            <p className="timeline-desc">
              {isRejected
                ? 'This request was rejected during review.'
                : 'This request was cancelled by the citizen.'}
            </p>
            {historyMap[currentStatus] && (
              <div className="timeline-meta">
                <div>
                  <strong>{formatDateTime(historyMap[currentStatus].timestamp)}</strong>
                  {historyMap[currentStatus].changedBy?.name && (
                    <span> — by {historyMap[currentStatus].changedBy.name}</span>
                  )}
                </div>
                {historyMap[currentStatus].remarks && (
                  <div style={{ marginTop: 2 }}>{historyMap[currentStatus].remarks}</div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TrackingTimeline;
