// Paisa ko Indian format mein dikhata hai: 1234567 -> ₹12,34,567 (negative ho to -₹...)
export const inr = (n) => {
  const v = Math.round(Number(n) || 0);
  return `${v < 0 ? '-' : ''}₹${Math.abs(v).toLocaleString('en-IN')}`;
};

// Dates UTC mein store hoti hain, isliye UTC mein hi dikhate hain (warna ek din aage-peeche ho sakta hai)
export const dateText = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';

export const toInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');
export const today = () => new Date().toISOString().slice(0, 10);

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const EVENT_STATUS = { upcoming: 'Upcoming', completed: 'Completed', cancelled: 'Cancelled' };
export const PAY_MODES = ['Cash', 'UPI', 'Bank transfer', 'Cheque', 'Other'];
