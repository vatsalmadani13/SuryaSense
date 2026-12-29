import { rupees } from '../utils/calc';
import './PrintBreakdown.css';

// What each part of the price is for. The names match costParts in calc.js.
const USES = {
  Panels: 'Make the electricity',
  Inverter: 'Changes it into the type your home uses',
  'Mounting structure': 'Metal frame that holds the panels against wind',
  'Wiring and safety': 'Cables, switches, earthing and lightning protection',
  'Labour, transport and meter': 'Fitting work, delivery and the net meter',
  'Design, tax and profit': 'Paperwork, remaining tax and the installer’s margin',
};

// Where the full price goes. Shown only on the printed sheet.
export default function PrintBreakdown({ total, parts }) {
  // Round each part to 100 rupees. The last part takes what is left, so the rows add up to the total.
  const rows = parts.map((part) => ({ ...part, value: Math.round(part.value / 100) * 100 }));
  const others = rows.slice(0, -1).reduce((sum, row) => sum + row.value, 0);
  rows[rows.length - 1].value = total - others;

  return (
    <div className="wrap print-breakdown">
      <h2>Where the {rupees(total)} goes</h2>
      <table>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <th scope="row">{row.name}</th>
              <td>{USES[row.name]}</td>
              <td className="right">{rupees(row.value)}</td>
            </tr>
          ))}
          <tr>
            <th scope="row">Full price, before subsidy</th>
            <td />
            <td className="right">
              <b>{rupees(total)}</b>
            </td>
          </tr>
        </tbody>
      </table>
      <p className="small">
        The total comes from public price lists. The split is our estimate, so ask the installer for
        a price for each part.
      </p>
    </div>
  );
}
