export function generateBookingReference(sequence: number): string {
  const year = new Date().getFullYear();
  return `LUX-${year}-${String(sequence).padStart(5, '0')}`;
}

export function generateAppointmentReference(sequence: number): string {
  const year = new Date().getFullYear();
  return `APT-${year}-${String(sequence).padStart(5, '0')}`;
}

export function generateOrderReference(sequence: number): string {
  const year = new Date().getFullYear();
  return `ORD-${year}-${String(sequence).padStart(5, '0')}`;
}

export function generatePaymentReference(sequence: number): string {
  const year = new Date().getFullYear();
  return `PAY-${year}-${String(sequence).padStart(5, '0')}`;
}
