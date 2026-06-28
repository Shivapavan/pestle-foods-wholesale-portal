import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { usePortalState } from '../../lib/PortalStateContext';
import { Invoice } from '../../types';
import { sendEmail, buildReminderHtml, buildReminderPlain } from '../../lib/emailService';
import {
  FileText, Landmark, Check, Mail, Send, X,
  AlertTriangle, ExternalLink, Zap, Loader,
} from 'lucide-react';

interface AdminInvoicesViewProps {
  onShowToast: (title: string, desc: string) => void;
}

// ── Payment reminder email modal ──────────────────────────────────────────────
type ReminderData = {
  invoices: Invoice[];
  businessName: string;
  buyerEmail: string;
};

function payLink(inv: Invoice) {
  return `https://pay.pestlefoods.com/invoice/${inv.invoiceNumber.toLowerCase()}`;
}

function ReminderModal({
  data,
  onSend,
  onClose,
}: {
  data: ReminderData;
  onSend: () => void;
  onClose: () => void;
}) {
  const [sending, setSending] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const isBulk    = data.invoices.length > 1;
  const totalOwed = data.invoices.reduce((s, i) => s + i.amount, 0);
  const hasOverdue = data.invoices.some(i => i.status === 'past_due');

  const handleSend = async () => {
    setSending(true);
    setError(null);
    try {
      const testEmail = import.meta.env.VITE_TEST_EMAIL || 'shivapavankumar@gmail.com';
      const reminderParams = {
        businessName: data.businessName,
        invoices:     data.invoices,
        totalOwed,
        hasOverdue,
      };
      await sendEmail({
        to_email:      testEmail,
        subject:       isBulk
          ? `Friendly Payment Reminder — ${data.invoices.length} outstanding invoices`
          : `Friendly Payment Reminder — ${data.invoices[0].invoiceNumber}`,
        message_html:  buildReminderHtml(reminderParams),
        message_plain: buildReminderPlain(reminderParams),
      });
      onSend();
    } catch (err: unknown) {
      setSending(false);
      setError(err instanceof Error ? err.message : 'Send failed. Check the console for details.');
    }
  };
  const subjectLine = isBulk
    ? `Friendly Payment Reminder — ${data.invoices.length} outstanding invoices`
    : `Friendly Payment Reminder — ${data.invoices[0].invoiceNumber}`;

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(5px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 320, damping: 26 } }}
        exit={{ opacity: 0, y: 14, scale: 0.97, transition: { duration: 0.15 } }}
        className="w-full max-w-lg rounded-2xl flex flex-col"
        style={{
          background: '#1A1D2E',
          border: '1px solid rgba(99,102,241,0.28)',
          boxShadow: '0 28px 72px rgba(0,0,0,0.65)',
          maxHeight: 'calc(100vh - 48px)',
        }}
      >
        {/* Header — fixed */}
        <div
          className="flex-shrink-0 px-5 py-4 flex items-center justify-between rounded-t-2xl"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(99,102,241,0.08)' }}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.2)' }}>
              <Mail size={13} style={{ color: '#818CF8' }} />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Payment Reminder Draft</p>
              <p className="text-[10px]" style={{ color: 'rgba(148,163,184,0.5)' }}>
                {isBulk ? `${data.invoices.length} invoices · $${totalOwed.toFixed(2)} total owed` : 'Review before sending'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg transition-colors hover:bg-white/10">
            <X size={14} style={{ color: 'rgba(148,163,184,0.6)' }} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {/* Metadata */}
          <div
            className="px-5 py-3 space-y-1.5 text-xs"
            style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.02)' }}
          >
            {[
              { label: 'From',    value: 'Pestle Foods Billing <billing@pestlefoods.com>' },
              { label: 'To',      value: `${data.businessName} <${data.buyerEmail}>` },
              { label: 'Subject', value: subjectLine },
            ].map(row => (
              <div key={row.label} className="flex gap-3">
                <span className="font-bold w-12 flex-shrink-0" style={{ color: 'rgba(148,163,184,0.45)' }}>{row.label}</span>
                <span style={{ color: 'rgba(226,232,240,0.8)' }}>{row.value}</span>
              </div>
            ))}
          </div>

          {/* Email body */}
          <div className="px-5 py-4 text-xs leading-relaxed space-y-3" style={{ color: 'rgba(203,213,225,0.85)' }}>
            <p>Dear <strong style={{ color: '#E2E8F0' }}>{data.businessName}</strong>,</p>

            <p>
              We hope business is going well! We're reaching out with a friendly reminder that{' '}
              {isBulk
                ? `you have ${data.invoices.length} outstanding invoices on your Pestle Foods wholesale account totalling `
                : `the following invoice on your Pestle Foods account totalling `}
              <strong style={{ color: '#E2E8F0' }}>${totalOwed.toFixed(2)}</strong>{' '}
              {hasOverdue ? 'is now past the payment due date.' : 'is coming up for payment.'}
            </p>

            {/* Invoice table */}
            <div
              className="rounded-xl overflow-hidden"
              style={{ border: '1px solid rgba(99,102,241,0.2)' }}
            >
              <div
                className="px-3.5 py-2 text-[10px] font-bold uppercase tracking-wider grid grid-cols-3 gap-2"
                style={{ background: 'rgba(99,102,241,0.1)', color: 'rgba(148,163,184,0.6)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}
              >
                <span>Invoice #</span>
                <span className="text-center">Due Date</span>
                <span className="text-right">Amount</span>
              </div>
              {data.invoices.map(inv => {
                const isOverdue = inv.status === 'past_due';
                return (
                  <div
                    key={inv.id}
                    className="px-3.5 py-2.5 grid grid-cols-3 gap-2 items-center text-[11px]"
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', background: isOverdue ? 'rgba(239,68,68,0.05)' : 'transparent' }}
                  >
                    <span className="font-mono font-bold" style={{ color: '#A5B4FC' }}>{inv.invoiceNumber}</span>
                    <span className="text-center" style={{ color: isOverdue ? '#F87171' : 'rgba(203,213,225,0.7)' }}>
                      {isOverdue && <AlertTriangle size={9} className="inline mr-1 mb-0.5" />}
                      {new Date(inv.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <span className="text-right font-bold" style={{ color: '#E2E8F0' }}>${inv.amount.toFixed(2)}</span>
                  </div>
                );
              })}
              <div
                className="px-3.5 py-2.5 flex justify-between text-[11px] font-bold"
                style={{ background: 'rgba(255,255,255,0.03)', borderTop: '1px solid rgba(255,255,255,0.06)' }}
              >
                <span style={{ color: 'rgba(148,163,184,0.6)' }}>Total Outstanding</span>
                <span style={{ color: '#34D399' }}>${totalOwed.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment links */}
            <div className="space-y-2">
              <p className="font-semibold" style={{ color: '#E2E8F0' }}>
                Pay securely online using the link{data.invoices.length > 1 ? 's' : ''} below:
              </p>
              {data.invoices.map(inv => (
                <div
                  key={inv.id}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl"
                  style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.18)' }}
                >
                  <div>
                    <p className="font-bold text-[11px]" style={{ color: '#A5B4FC' }}>{inv.invoiceNumber}</p>
                    <p className="text-[10px] font-mono mt-0.5" style={{ color: 'rgba(148,163,184,0.5)' }}>{payLink(inv)}</p>
                  </div>
                  <div
                    className="flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-lg"
                    style={{ background: 'rgba(99,102,241,0.2)', color: '#818CF8' }}
                  >
                    <ExternalLink size={9} /> Pay Now
                  </div>
                </div>
              ))}
            </div>

            <p>
              Payments can be made via the secure portal above, or by cheque made payable to <strong style={{ color: '#E2E8F0' }}>Pestle Foods LLC</strong>.
              If you have already sent payment, please disregard this notice — it may take 1–2 business days to reflect.
            </p>
            <p>
              If you have any questions about your account or would like to discuss payment arrangements, our wholesale team is always happy to help.
              Thank you for being a valued Pestle Foods partner — we truly appreciate your business!
            </p>
            <p style={{ color: 'rgba(148,163,184,0.55)' }}>
              Warm regards,<br />
              Pestle Foods Wholesale Billing Team<br />
              billing@pestlefoods.com · (512) 555-0100
            </p>
          </div>
        </div>

        {/* Actions — sticky footer */}
        <div
          className="flex-shrink-0 px-5 pb-4 pt-3 rounded-b-2xl space-y-2"
          style={{ borderTop: '1px solid rgba(255,255,255,0.05)', background: '#1A1D2E' }}
        >
          {error && (
            <p className="text-[10px] font-medium text-center px-2 py-1.5 rounded-lg"
               style={{ background: 'rgba(239,68,68,0.1)', color: '#F87171', border: '1px solid rgba(239,68,68,0.2)' }}>
              {error}
            </p>
          )}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={sending}
              className="flex-1 py-2.5 rounded-xl text-xs font-semibold transition-colors hover:bg-white/10 disabled:opacity-40"
              style={{ border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(148,163,184,0.7)' }}
            >
              Discard
            </button>
            <button
              onClick={handleSend}
              disabled={sending}
              className="flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
              style={{
                background: 'linear-gradient(135deg,#4F46E5,#6366F1)',
                color: '#fff',
                boxShadow: '0 4px 14px rgba(79,70,229,0.35)',
              }}
            >
              {sending
                ? <><Loader size={12} className="animate-spin" /> Sending…</>
                : <><Send size={12} /> Send Reminder{isBulk ? `s (${data.invoices.length})` : ''}</>
              }
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body
  );
}

// ── Main view ─────────────────────────────────────────────────────────────────
export const AdminInvoicesView: React.FC<AdminInvoicesViewProps> = ({ onShowToast }) => {
  const { invoices, orders, payInvoice } = usePortalState();
  const [filter, setFilter]           = useState<'all' | 'unpaid' | 'paid' | 'past_due'>('all');
  const [reminderModal, setReminderModal] = useState<ReminderData | null>(null);

  const getBusinessName = (orderNumber: string) =>
    orders.find(o => o.orderNumber === orderNumber)?.businessName ?? 'Wholesale Account';

  const statusColors: Record<string, string> = {
    paid:     'bg-emerald-100 text-emerald-900 border-emerald-200',
    unpaid:   'bg-amber-100 text-amber-900 border-amber-200',
    past_due: 'bg-rose-100 text-rose-900 border-rose-200 animate-pulse',
  };

  const filteredInvoices = invoices.filter(inv => {
    if (filter === 'all') return true;
    if (filter === 'unpaid') return inv.status === 'unpaid';
    return inv.status === filter;
  });

  const unpaidInvoices = invoices.filter(i => i.status === 'unpaid' || i.status === 'past_due');

  const handleRecordPayment = (id: string, num: string) => {
    payInvoice(id);
    onShowToast('Payment Recorded', `Offline settlement recorded for Invoice ${num}.`);
  };

  const openSingleReminder = (inv: Invoice) => {
    setReminderModal({
      invoices:     [inv],
      businessName: getBusinessName(inv.orderNumber),
      buyerEmail:   'buyer@pestlefoods.com',
    });
  };

  const openBulkReminder = () => {
    if (!unpaidInvoices.length) return;
    setReminderModal({
      invoices:     unpaidInvoices,
      businessName: getBusinessName(unpaidInvoices[0].orderNumber),
      buyerEmail:   'buyer@pestlefoods.com',
    });
  };

  const handleSendReminder = () => {
    const count  = reminderModal!.invoices.length;
    const emails = reminderModal!.buyerEmail;
    setReminderModal(null);
    onShowToast(
      `Reminder${count > 1 ? 's' : ''} Sent`,
      `Payment reminder${count > 1 ? `s (${count} invoices)` : ''} dispatched to ${emails}.`
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl text-brand-espresso tracking-tight">
            Wholesale Ledger Directory
          </h1>
          <p className="text-sm text-brand-sage mt-1 font-medium">
            Audit account statement balances, track cash arrivals, and reconcile terms
          </p>
        </div>

        {/* Bulk send reminders */}
        {unpaidInvoices.length > 0 && (
          <button
            onClick={openBulkReminder}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all hover:opacity-90 active:scale-[0.98] flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg,#4F46E5,#6366F1)',
              color: '#fff',
              boxShadow: '0 4px 12px rgba(79,70,229,0.3)',
            }}
          >
            <Zap size={12} />
            Send All Reminders
            <span
              className="px-1.5 py-0.5 rounded-full text-[9px] font-bold leading-none"
              style={{ background: 'rgba(255,255,255,0.25)' }}
            >
              {unpaidInvoices.length}
            </span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap border-b border-brand-cream-dark gap-1">
        {([
          { id: 'all',      label: 'All Invoices'    },
          { id: 'unpaid',   label: 'Outstanding'     },
          { id: 'paid',     label: 'Settled In Full' },
          { id: 'past_due', label: 'Past Due'        },
        ] as const).map(tab => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-2.5 text-xs font-bold font-heading uppercase tracking-wider border-b-2 -mb-px transition-all ${
              filter === tab.id
                ? 'border-brand-amber text-brand-amber'
                : 'border-transparent text-brand-sage hover:text-brand-espresso'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Invoice grid */}
      {filteredInvoices.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-brand-cream-dark/65 soft-shadow">
          <FileText size={48} className="mx-auto mb-4 text-brand-sage/30" />
          <h3 className="font-heading font-bold text-lg text-brand-espresso">No Invoices Listed</h3>
          <p className="text-sm text-brand-sage mt-1">No invoices match this ledger filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredInvoices.map(inv => {
            const isPending = inv.status === 'unpaid' || inv.status === 'past_due';
            return (
              <div
                key={inv.id}
                className="bg-white rounded-2xl border border-brand-cream-dark/60 p-5 soft-shadow flex flex-col justify-between space-y-4 hover:border-brand-sage/30 transition-all"
              >
                {/* Top row */}
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-brand-espresso text-sm">{inv.invoiceNumber}</span>
                      <span className="text-[10px] text-brand-sage font-medium font-mono">Ref: {inv.orderNumber}</span>
                    </div>
                    <p className="text-xs font-bold text-brand-forest mt-1">{getBusinessName(inv.orderNumber)}</p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border capitalize leading-none ${statusColors[inv.status] ?? 'bg-gray-100'}`}>
                    {inv.status === 'past_due' ? 'Overdue' : inv.status}
                  </span>
                </div>

                {/* Dates */}
                <div className="p-3 bg-brand-cream/40 rounded-xl border border-brand-cream-dark/40 text-[11px] text-brand-sage space-y-1.5 font-medium">
                  <div className="flex justify-between">
                    <span>Billing Date:</span>
                    <span className="text-brand-espresso">
                      {new Date(inv.createdDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className={inv.status === 'past_due' ? 'text-red-500 font-bold' : ''}>Net 14 Due Date:</span>
                    <span className={`text-brand-espresso ${inv.status === 'past_due' ? 'text-red-600 font-bold' : ''}`}>
                      {new Date(inv.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  {inv.paidDate && (
                    <div className="flex justify-between border-t border-brand-cream-dark/50 pt-1.5 text-emerald-700 font-semibold">
                      <span>Reconciliation Date:</span>
                      <span>{new Date(inv.paidDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                    </div>
                  )}
                </div>

                {/* Amount + actions */}
                <div className="space-y-2.5 pt-2 border-t border-brand-cream-dark/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-brand-sage font-mono uppercase font-semibold leading-none">Invoice Total</p>
                      <p className="font-bold text-brand-espresso text-lg font-heading mt-1">${inv.amount.toFixed(2)}</p>
                    </div>

                    {isPending ? (
                      <button
                        onClick={() => handleRecordPayment(inv.id, inv.invoiceNumber)}
                        className="px-3 py-1.5 bg-brand-forest hover:bg-brand-forest-light text-white font-heading font-semibold text-[11px] rounded-lg shadow-sm transition-colors flex items-center gap-1"
                      >
                        <Landmark size={12} />
                        Record Cash/Check
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-bold bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-lg">
                        <Check size={14} />
                        Settled Offline
                      </div>
                    )}
                  </div>

                  {/* Send reminder — only for unpaid/overdue */}
                  {isPending && (
                    <button
                      onClick={() => openSingleReminder(inv)}
                      className="w-full py-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all hover:opacity-90 active:scale-[0.98]"
                      style={{
                        background: inv.status === 'past_due'
                          ? 'linear-gradient(135deg,#DC2626,#EF4444)'
                          : 'linear-gradient(135deg,#4F46E5,#6366F1)',
                        color: '#fff',
                        boxShadow: inv.status === 'past_due'
                          ? '0 3px 10px rgba(220,38,38,0.3)'
                          : '0 3px 10px rgba(79,70,229,0.28)',
                      }}
                    >
                      <Mail size={11} />
                      {inv.status === 'past_due' ? 'Send Overdue Notice' : 'Send Payment Reminder'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reminder email modal */}
      <AnimatePresence>
        {reminderModal && (
          <ReminderModal
            data={reminderModal}
            onClose={() => setReminderModal(null)}
            onSend={handleSendReminder}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
