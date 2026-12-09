import { Calculator } from 'lucide-react';
import Badge from '../ui/Badge';

const TENURES = [3, 6, 9, 12, 18, 24];

export default function FinanceSection({
  emi,
  setEmi,
  filteredSchemes,
  handleSchemeChange,
  loanAmount,
  purchase,
  calc,
  totalCustomerPays,
  preview,
  inputClass,
  labelClass,
}) {
  const setField = (key, value) => setEmi((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className={labelClass}>Finance Company</label>
          <select
            className={inputClass}
            value={emi.financeType}
            onChange={(e) => setEmi((prev) => ({ ...prev, financeType: e.target.value, schemeName: '' }))}
          >
            <option value="BAJAJ">Bajaj Finserv</option>
            <option value="HDFC">HDFC</option>
            <option value="TVS_CREDIT">TVS Credit</option>
            <option value="HDB">HDB</option>
            <option value="IN_HOUSE">In-House EMI</option>
            <option value="BANK">Bank</option>
          </select>
        </div>
        <div>
          <label className={labelClass}>Scheme (Auto Rate)</label>
          <select
            className={inputClass}
            value={emi.schemeName}
            onChange={(e) => handleSchemeChange(e.target.value)}
          >
            <option value="">-- Select Scheme --</option>
            {filteredSchemes.map((s) => (
              <option key={s.id} value={s.schemeName}>
                {`${s.schemeName} (${Number(s.interestRate || 0)}% • ${s.interestType} • ₹${Number(
                  s.processingFee || 0
                ).toLocaleString('en-IN')})`}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Loan Account No</label>
          <input
            className={inputClass}
            value={emi.loanAccountNo}
            onChange={(e) => setField('loanAccountNo', e.target.value)}
            placeholder="Optional loan ref"
          />
        </div>

        <div>
          <label className={labelClass}>Loan Amount (Auto) ₹</label>
          <input
            className={`${inputClass} bg-slate-100 font-bold text-slate-900 tabular-nums`}
            value={`₹${loanAmount.toLocaleString('en-IN')}`}
            readOnly
          />
        </div>
        <div>
          <label className={labelClass}>Interest Rate % / Year</label>
          <input
            type="number"
            step="0.01"
            min={0}
            className={`${inputClass} tabular-nums`}
            value={emi.interestRate}
            onChange={(e) => setField('interestRate', e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass}>Interest Type</label>
          <select
            className={inputClass}
            value={emi.interestType}
            onChange={(e) => setField('interestType', e.target.value)}
          >
            <option value="NO_COST">No Cost EMI (0%)</option>
            <option value="REDUCING">Reducing Balance (Bajaj / HDFC)</option>
            <option value="FLAT">Flat Interest (In-House)</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>Processing Fee ₹</label>
          <input
            type="number"
            min={0}
            className={`${inputClass} tabular-nums`}
            value={emi.processingFee}
            onChange={(e) => setField('processingFee', e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass}>Other Charges ₹</label>
          <input
            type="number"
            min={0}
            className={`${inputClass} tabular-nums`}
            value={emi.otherCharges}
            onChange={(e) => setField('otherCharges', e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass}>Advance EMI Count</label>
          <select
            className={inputClass}
            value={emi.advanceEmiCount}
            onChange={(e) => setField('advanceEmiCount', e.target.value)}
          >
            <option value={0}>0 — No Advance</option>
            <option value={1}>1 Month Advance</option>
            <option value={2}>2 Months Advance</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>EMI Start Date</label>
          <input
            type="date"
            className={`${inputClass} tabular-nums`}
            value={emi.startDate}
            onChange={(e) => setField('startDate', e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass}>Due Day (Monthly)</label>
          <input
            type="number"
            min="1"
            max="28"
            className={`${inputClass} tabular-nums`}
            value={emi.dueDay}
            onChange={(e) => setField('dueDay', e.target.value)}
          />
        </div>
      </div>

      {/* Tenure Pills */}
      <div>
        <span className={`${labelClass} block mb-2`}>Total Months / Tenure</span>
        <div className="flex flex-wrap gap-2">
          {(TENURES.includes(Number(emi.tenureMonths)) || !emi.tenureMonths
            ? TENURES
            : [...TENURES, Number(emi.tenureMonths)].sort((a, b) => a - b)
          ).map((m) => {
            const active = Number(emi.tenureMonths) === m;
            return (
              <button
                type="button"
                key={m}
                onClick={() => setField('tenureMonths', m)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-colors tabular-nums ${
                  active
                    ? 'bg-crimson-600 text-white border-crimson-600 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                }`}
              >
                {m} Months
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Calculation Card */}
      <div className="rounded-xl bg-slate-900 text-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h4 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Calculator className="h-4 w-4 text-emerald-400" /> Live EMI Calculation
          </h4>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 tabular-nums">
            {emi.interestType} • {emi.interestRate}% p.a.
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-lg bg-slate-800/80 border border-slate-700/80 p-3.5">
            <p className="text-xs text-slate-400">Monthly EMI</p>
            <p className="text-2xl font-extrabold text-emerald-400 mt-1 tabular-nums">
              ₹{calc.monthlyEmi.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="rounded-lg bg-slate-800/80 border border-slate-700/80 p-3.5">
            <p className="text-xs text-slate-400">Total Interest</p>
            <p className="text-xl font-bold text-white mt-1 tabular-nums">
              ₹{calc.totalInterest.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="rounded-lg bg-slate-800/80 border border-slate-700/80 p-3.5">
            <p className="text-xs text-slate-400">Total EMI Payable</p>
            <p className="text-xl font-bold text-white mt-1 tabular-nums">
              ₹{calc.totalPayable.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="rounded-lg bg-slate-800/80 border border-slate-700/80 p-3.5">
            <p className="text-xs text-slate-400">Customer Total Pays</p>
            <p className="text-xl font-bold text-amber-300 mt-1 tabular-nums">
              ₹{totalCustomerPays.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-400 mt-3 tabular-nums">
          Down ₹{Number(purchase.downPayment || 0).toLocaleString('en-IN')} + Loan ₹
          {loanAmount.toLocaleString('en-IN')} + Interest ₹
          {calc.totalInterest.toLocaleString('en-IN')} + Fees ₹
          {(Number(emi.processingFee || 0) + Number(emi.otherCharges || 0)).toLocaleString('en-IN')}
        </p>
      </div>

      {/* Preview Table */}
      {preview.length > 0 && calc.monthlyEmi > 0 && (
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-2.5">EMI</th>
                  <th className="px-4 py-2.5">Due Date</th>
                  {emi.interestType === 'REDUCING' && (
                    <>
                      <th className="px-4 py-2.5">Principal</th>
                      <th className="px-4 py-2.5">Interest</th>
                    </>
                  )}
                  <th className="px-4 py-2.5">Amount</th>
                  <th className="px-4 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {preview.slice(0, 6).map((p) => (
                  <tr key={p.no} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 font-semibold text-slate-900 tabular-nums">#{p.no}</td>
                    <td className="px-4 py-2.5 text-slate-600 tabular-nums">
                      {p.date.toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    {emi.interestType === 'REDUCING' && (
                      <>
                        <td className="px-4 py-2.5 text-slate-600 tabular-nums">
                          ₹{p.principal?.toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-2.5 text-slate-600 tabular-nums">
                          ₹{p.interest?.toLocaleString('en-IN')}
                        </td>
                      </>
                    )}
                    <td className="px-4 py-2.5 font-bold text-slate-900 tabular-nums">
                      ₹{p.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      {p.isAdvance ? (
                        <Badge variant="advance">ADVANCE</Badge>
                      ) : (
                        <Badge variant="neutral">Pending</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {preview.length > 6 && (
            <p className="px-4 py-2.5 text-xs text-slate-500 bg-slate-50 border-t border-slate-100">
              + {preview.length - 6} more installments • Total {preview.length} months
            </p>
          )}
        </div>
      )}
    </div>
  );
}
