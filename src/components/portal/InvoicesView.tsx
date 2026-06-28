import React, { useState } from 'react';
import { usePortalState } from '../../lib/PortalStateContext';
import { Invoice } from '../../types';
import { FileText, DollarSign, Calendar, Landmark, CreditCard, ChevronRight, CheckCircle2, ShieldCheck, Clock } from 'lucide-react';
import { motion } from 'motion/react';

interface InvoicesViewProps {
  onShowToast: (title: string, desc: string) => void;
}

export const InvoicesView: React.FC<InvoicesViewProps> = ({ onShowToast }) => {
  const { invoices, payInvoice, currentUser } = usePortalState();
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'ach' | 'card'>('ach');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentDone, setPaymentDone] = useState(false);

  const unpaidInvoices = invoices.filter((inv) => inv.status !== 'paid');
  const paidInvoices = invoices.filter((inv) => inv.status === 'paid');

  const statusColors = {
    paid: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    unpaid: 'bg-amber-50 text-amber-800 border-amber-200',
    past_due: 'bg-rose-50 text-rose-800 border-rose-200'
  };

  const handleOpenPay = (inv: Invoice) => {
    setSelectedInvoice(inv);
    setPaymentDone(false);
  };

  const handleSettlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;

    setIsProcessing(true);
    setTimeout(() => {
      payInvoice(selectedInvoice.id);
      setIsProcessing(false);
      setPaymentDone(true);
      onShowToast('Payment Confirmed', `Invoice ${selectedInvoice.invoiceNumber} paid on Net Terms.`);
    }, 1500);
  };

  return (
    <div className="space-y-7 animate-fade-in">
      <div>
        <h1 className="font-heading font-bold text-2xl sm:text-3xl text-brand-espresso tracking-tight">Invoices & Ledger</h1>
        <p className="text-sm text-brand-sage mt-1 font-medium">Settle outstanding balances and audit your payment history</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left — invoice lists */}
        <div className="lg:col-span-2 space-y-5">
          {/* Outstanding invoices */}
          <div className="bg-white rounded-xl border border-brand-cream-dark/60 soft-shadow overflow-hidden">
            <div className="flex items-center gap-2.5 px-6 py-4 border-b border-brand-cream-dark">
              <Clock size={16} className="text-brand-amber" />
              <h3 className="font-heading font-bold text-base text-brand-espresso">
                Outstanding Invoices
              </h3>
              {unpaidInvoices.length > 0 && (
                <span className="ml-auto px-2 py-0.5 rounded-full bg-brand-amber/10 text-brand-amber text-[11px] font-bold border border-brand-amber/20">
                  {unpaidInvoices.length}
                </span>
              )}
            </div>

            {unpaidInvoices.length === 0 ? (
              <div className="py-12 text-center">
                <CheckCircle2 size={32} className="mx-auto mb-3 text-emerald-400" />
                <p className="text-sm font-semibold text-brand-espresso">All Settled</p>
                <p className="text-xs text-brand-sage mt-1">No outstanding invoices. Thank you for your business!</p>
              </div>
            ) : (
              <div className="divide-y divide-brand-cream-dark/40">
                {unpaidInvoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-brand-cream/20 transition-colors"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs font-bold text-brand-espresso">{inv.invoiceNumber}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border capitalize leading-none ${(statusColors as any)[inv.status] || 'bg-gray-50 text-gray-700 border-gray-200'} ${inv.status === 'past_due' ? 'animate-pulse' : ''}`}>
                          {inv.status === 'past_due' ? 'Overdue' : inv.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-[11px] text-brand-sage font-medium">
                        <span className="flex items-center gap-1">
                          <Calendar size={10} />
                          Issued: {new Date(inv.createdDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                        <span className={`flex items-center gap-1 ${inv.status === 'past_due' ? 'text-rose-600 font-bold' : ''}`}>
                          <Calendar size={10} />
                          Due: {new Date(inv.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                        <span className="text-brand-sage/60 hidden sm:inline">Ref: {inv.orderNumber}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-0 pt-3 sm:pt-0 border-brand-cream-dark/40">
                      <p className="font-bold text-lg text-brand-espresso font-heading">${inv.amount.toFixed(2)}</p>
                      <button
                        onClick={() => handleOpenPay(inv)}
                        className="btn-spice flex items-center gap-1.5 px-4 py-2 text-xs rounded-lg"
                      >
                        Pay
                        <ChevronRight size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Paid history */}
          <div className="bg-white rounded-xl border border-brand-cream-dark/60 soft-shadow overflow-hidden">
            <div className="flex items-center gap-2.5 px-6 py-4 border-b border-brand-cream-dark">
              <CheckCircle2 size={16} className="text-brand-sage/60" />
              <h3 className="font-heading font-bold text-base text-brand-espresso">Payment History</h3>
            </div>

            {paidInvoices.length === 0 ? (
              <p className="py-8 text-center text-xs text-brand-sage/60">No settled invoices on this account yet.</p>
            ) : (
              <div className="divide-y divide-brand-cream-dark/30">
                {paidInvoices.map((inv) => (
                  <div key={inv.id} className="px-6 py-3.5 flex items-center justify-between">
                    <div>
                      <p className="font-mono text-xs font-bold text-brand-espresso">{inv.invoiceNumber}</p>
                      <p className="text-[10px] text-brand-sage mt-0.5 font-medium">
                        Paid {inv.paidDate ? new Date(inv.paidDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                      </p>
                    </div>
                    <div className="text-right flex items-center gap-3">
                      <p className="font-bold text-sm text-emerald-700 font-heading">+${inv.amount.toFixed(2)}</p>
                      <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 uppercase tracking-wide">
                        Paid
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right — payment panel */}
        <div className="bg-white rounded-xl border border-brand-cream-dark/60 soft-shadow overflow-hidden">
          {selectedInvoice ? (
            <div>
              <div className="flex items-center gap-2 px-6 py-4 border-b border-brand-cream-dark">
                <FileText size={16} className="text-brand-forest" />
                <h3 className="font-heading font-bold text-base text-brand-espresso">Settle Invoice</h3>
              </div>

              {!paymentDone ? (
                <form onSubmit={handleSettlePayment} className="px-6 py-5 space-y-5">
                  {/* Invoice summary */}
                  <div className="p-4 rounded-lg bg-brand-cream border border-brand-cream-dark/60 text-xs space-y-2.5">
                    <div className="flex justify-between text-brand-sage">
                      <span>Invoice #</span>
                      <span className="font-bold text-brand-espresso font-mono">{selectedInvoice.invoiceNumber}</span>
                    </div>
                    <div className="flex justify-between text-brand-sage">
                      <span>Order Ref</span>
                      <span className="font-bold text-brand-espresso font-mono">{selectedInvoice.orderNumber}</span>
                    </div>
                    <div className="flex justify-between text-brand-sage border-t border-brand-cream-dark/60 pt-2 text-sm font-bold">
                      <span className="text-brand-espresso">Amount Due</span>
                      <span className="text-brand-forest">${selectedInvoice.amount.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Payment method toggle */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-brand-sage font-heading uppercase tracking-widest">Payment Method</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('ach')}
                        className={`p-3.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-2 transition-all ${
                          paymentMethod === 'ach'
                            ? 'bg-brand-forest/5 border-brand-forest text-brand-forest shadow-inner'
                            : 'bg-white border-brand-cream-dark text-brand-sage hover:border-brand-sage/40 hover:text-brand-espresso'
                        }`}
                      >
                        <Landmark size={18} />
                        <span>ACH Transfer</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('card')}
                        className={`p-3.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-2 transition-all ${
                          paymentMethod === 'card'
                            ? 'bg-brand-forest/5 border-brand-forest text-brand-forest shadow-inner'
                            : 'bg-white border-brand-cream-dark text-brand-sage hover:border-brand-sage/40 hover:text-brand-espresso'
                        }`}
                      >
                        <CreditCard size={18} />
                        <span>Credit Card</span>
                      </button>
                    </div>
                  </div>

                  {/* Demo notice */}
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-[10px] font-medium" style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.18)', color: '#818CF8' }}>
                    <ShieldCheck size={11} style={{ flexShrink: 0 }} />
                    Demo values pre-filled — no real transaction occurs.
                  </div>

                  {/* Payment fields */}
                  {paymentMethod === 'ach' ? (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-brand-sage font-heading uppercase tracking-wide">Routing Number</label>
                        <input
                          type="text"
                          required
                          placeholder="DEMO-ROUTING"
                          defaultValue="DEMO-ROUTING"
                          className="w-full px-3 py-2.5 border border-brand-cream-dark rounded-lg text-xs outline-none focus:border-brand-sage transition-colors"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-brand-sage font-heading uppercase tracking-wide">Account Number</label>
                        <input
                          type="text"
                          required
                          placeholder="DEMO-ACCOUNT"
                          defaultValue="DEMO-ACCOUNT"
                          className="w-full px-3 py-2.5 border border-brand-cream-dark rounded-lg text-xs outline-none focus:border-brand-sage transition-colors"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-brand-sage font-heading uppercase tracking-wide">Card Number</label>
                        <input
                          type="text"
                          required
                          placeholder="DEMO-0000-0000-0000"
                          defaultValue="DEMO-0000-0000-0000"
                          className="w-full px-3 py-2.5 border border-brand-cream-dark rounded-lg text-xs outline-none focus:border-brand-sage transition-colors"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-brand-sage font-heading uppercase tracking-wide">Expiry</label>
                          <input
                            type="text"
                            required
                            placeholder="MM / YY"
                            defaultValue="MM / YY"
                            className="w-full px-3 py-2.5 border border-brand-cream-dark rounded-lg text-xs outline-none focus:border-brand-sage transition-colors"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-brand-sage font-heading uppercase tracking-wide">CVV</label>
                          <input
                            type="password"
                            required
                            placeholder="•••"
                            defaultValue="000"
                            className="w-full px-3 py-2.5 border border-brand-cream-dark rounded-lg text-xs outline-none focus:border-brand-sage transition-colors"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="btn-spice w-full h-11 text-xs rounded-xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    <ShieldCheck size={14} />
                    <span>
                      {isProcessing
                        ? 'Processing…'
                        : `Authorize $${selectedInvoice.amount.toFixed(2)}`
                      }
                    </span>
                  </button>
                </form>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="px-6 py-10 text-center space-y-4"
                >
                  <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 size={28} />
                  </div>
                  <div>
                    <h4 className="font-heading font-bold text-brand-espresso text-sm">Payment Authorized!</h4>
                    <p className="text-xs text-brand-sage mt-1.5 leading-relaxed">
                      Invoice {selectedInvoice.invoiceNumber} has been settled and your ledger has been updated.
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedInvoice(null)}
                    className="px-5 py-2.5 bg-brand-cream hover:bg-brand-cream-dark border border-brand-cream-dark text-xs font-heading font-bold text-brand-espresso rounded-lg transition-colors"
                  >
                    Back to Invoices
                  </button>
                </motion.div>
              )}
            </div>
          ) : (
            <div className="px-6 py-16 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-brand-cream border border-brand-cream-dark flex items-center justify-center mx-auto">
                <DollarSign size={22} className="text-brand-sage/50" />
              </div>
              <h4 className="font-heading font-bold text-sm text-brand-espresso">No Invoice Selected</h4>
              <p className="text-xs text-brand-sage/70 max-w-[200px] mx-auto leading-relaxed">
                Click "Pay" on an outstanding invoice to begin payment.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
