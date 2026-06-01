/** MySQL returns TINYINT(1) as 0/1 — normalize for UI checks */
export const isTruthyFlag = (value) => value === 1 || value === true || value === '1';

export const dispatchNotificationsUpdated = () => {
  window.dispatchEvent(new CustomEvent('notifications-updated'));
};
