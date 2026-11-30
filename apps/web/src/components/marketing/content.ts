export const features = [
  { icon: 'ticket', title: 'Digital tokens', text: 'Replace paper tickets with a simple digital queue.', stage: 'Available in demo' },
  { icon: 'calendar', title: 'Appointment scheduling', text: 'Plan visits with service-specific appointment slots.', stage: 'Planned · Phase 5' },
  { icon: 'activity', title: 'Live queue visibility', text: 'Follow each token from waiting to completed.', stage: 'Browser-local demo' },
  { icon: 'monitor', title: 'Counter operations', text: 'Call the next visitor, start service and complete a token.', stage: 'Single-counter demo' },
  { icon: 'chart', title: 'Operational insights', text: 'See queue totals and completion metrics derived from demo records.', stage: 'Available in demo' },
  { icon: 'bell', title: 'Visitor notifications', text: 'Keep customers informed as their turn approaches.', stage: 'Planned · Phase 7' },
  { icon: 'shield', title: 'Role-based access', text: 'Separate administrative, staff and customer responsibilities.', stage: 'Planned · Phase 3' },
  { icon: 'smartphone', title: 'Self-service experiences', text: 'Offer accessible mobile tracking and kiosk journeys.', stage: 'Planned · Phase 6–7' },
];
export const industries = [
  { icon: 'hospital', name: 'Healthcare', text: 'Organize consultations, registration and diagnostic visits without crowding reception.', services: ['Consultation', 'Registration', 'Diagnostics'] },
  { icon: 'bank', name: 'Banking', text: 'Coordinate teller queues and customer support from a single service desk.', services: ['Account services', 'Cash counter', 'Customer support'] },
  { icon: 'scissors', name: 'Salons & spas', text: 'Combine walk-in visitors with scheduled appointments.', services: ['Haircut', 'Styling', 'Consultation'] },
  { icon: 'building', name: 'Public offices', text: 'Make counter assignments and visitor turns easier to understand.', services: ['Applications', 'Enquiries', 'Payments'] },
  { icon: 'shopping', name: 'Retail', text: 'Manage support desks, returns and personal assistance.', services: ['Returns', 'Assistance', 'Billing'] },
  { icon: 'headphones', name: 'Service centers', text: 'Streamline reception, technical assistance and service collection.', services: ['Repair intake', 'Support', 'Collection'] },
];
export const plans = [
  { name: 'Starter', price: 499, text: 'For a small service location.', items: ['1 branch', '2 counters', 'Digital token workflows', 'Basic reporting'] },
  { name: 'Growth', price: 1499, text: 'For growing teams and locations.', items: ['3 branches', '10 counters', 'Appointment planning', 'Advanced reporting'] },
  { name: 'Enterprise', price: null, text: 'For complex service operations.', items: ['Custom branch allocation', 'Custom counter capacity', 'Integration planning', 'Dedicated support concept'] },
];
export const faqs = [
  { q: 'Can I try QueueNova without registering?', a: 'Yes. The current browser-local demo is free to explore, with no account or API key required.' },
  { q: 'Does the demo use real customer data?', a: 'No. The queue uses fictional sample records. Avoid entering real personal information into demonstration forms.' },
  { q: 'Are appointments and notifications live?', a: 'Not yet. Appointment scheduling, authenticated real-time synchronization and external notifications are planned for subsequent development phases.' },
  { q: 'Does the demo sync with other devices?', a: 'The current queue uses browser-local storage and can synchronize same-origin tabs in the same browser. It is not a multi-device production service.' },
  { q: 'Can I purchase a subscription?', a: 'No. Pricing is illustrative and no payment or subscription is created.' },
  { q: 'Is QueueNova mobile friendly?', a: 'The marketing pages and demo are responsive, with keyboard navigation and reduced-motion support.' },
];
