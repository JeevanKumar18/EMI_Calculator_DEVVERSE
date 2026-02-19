
// =====================
// Elements
// =====================
const loanAmountInput = document.getElementById('loanAmount');
const interestRateInput = document.getElementById('interestRate');
const tenureInput = document.getElementById('tenure');

const loanAmountDisplay = document.getElementById('loanAmountDisplay');     // number input
const interestRateDisplay = document.getElementById('interestRateDisplay'); // number input
const tenureDisplay = document.getElementById('tenureDisplay');             // number input

const monthlyEMIDisplay = document.getElementById('monthlyEMI');
const principalAmountDisplay = document.getElementById('principalAmount');
const totalInterestDisplay = document.getElementById('totalInterest');

const chartCanvas = document.getElementById('emiChart');
const chartCenter = document.getElementById('chartCenter');

const PRINCIPAL_COLOR = '#3498db';
const INTEREST_COLOR  = '#e74c3c';

// =====================
// Utils
// =====================
function formatCurrency(num) {
  return (Number.isFinite(num) ? num : 0).toLocaleString('en-IN');
}

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

// =====================
// Core: EMI Calculation
// =====================
function calculateEMI() {
  const principal = parseFloat(loanAmountInput.value) || 0;
  const annualRate = parseFloat(interestRateInput.value) || 0;
  const years = parseFloat(tenureInput.value) || 0;

  const rate = annualRate / 12 / 100;  // monthly rate
  const months = years * 12;

  let emi = 0;
  if (months > 0) {
    if (rate === 0) {
      emi = principal / months;
    } else {
      const pow = Math.pow(1 + rate, months);
      emi = (principal * rate * pow) / (pow - 1);
    }
  }

  const totalAmount = emi * months;
  const totalInterest = Math.max(0, totalAmount - principal);

  // Reflect current values in the number inputs
  loanAmountDisplay.value = principal;
  interestRateDisplay.value = annualRate;
  tenureDisplay.value = years;

  // Results
  monthlyEMIDisplay.textContent = formatCurrency(Math.round(emi));
  principalAmountDisplay.textContent = formatCurrency(principal);
  totalInterestDisplay.textContent = formatCurrency(Math.round(totalInterest));

  // Update donut + legend
  drawDonutChart(principal, totalInterest);
  document.getElementById("principalspan").textContent = principal.toLocaleString('en-IN');
  document.getElementById("interestspan").textContent = Math.round(totalInterest).toLocaleString('en-IN');
}

// =====================
// Donut Chart (Canvas)
// =====================




function drawDonutChart(principal, interest) {
  const total = Math.max(0.00001, principal + interest);
  const pct = (principal / total) * 100;
  const angle = (principal / total) * 360;

  const chart = document.getElementById("emiChart");
  const center = document.getElementById("chartCenter");

  chart.style.setProperty("--principal-angle", angle + "deg");
  chart.style.setProperty("--principal-color", PRINCIPAL_COLOR);
  chart.style.setProperty("--interest-color", INTEREST_COLOR);

  center.textContent = total > 0 ? `${pct.toFixed(0)}% Principal` : '';
}






// =====================
// Range <-> Number sync + dynamic slider colors
// =====================
function syncInputs(rangeId, numberId) {
  const range = document.getElementById(rangeId);
  const number = document.getElementById(numberId);

  // Initialize CSS vars for pretty slider
  updateSliderCSSVars(range);

  // Slider → Number
  range.addEventListener("input", () => {
    number.value = range.value;
    updateSliderCSSVars(range);
    calculateEMI();
  });

  // Number → Slider
  number.addEventListener("input", () => {
    const min = parseFloat(range.min || '0');
    const max = parseFloat(range.max || '100');
    let val = parseFloat(number.value);
    if (isNaN(val)) val = min;
    val = clamp(val, min, max);
    range.value = val;
    updateSliderCSSVars(range);
    calculateEMI();
  });

  // On blur, normalize number inside bounds (optional UX polish)
  number.addEventListener("blur", () => {
    const min = parseFloat(range.min || '0');
    const max = parseFloat(range.max || '100');
    let val = parseFloat(number.value);
    if (isNaN(val)) val = min;
    val = clamp(val, min, max);
    number.value = val;
    range.value = val;
    updateSliderCSSVars(range);
    calculateEMI();
  });
}

function updateSliderCSSVars(rangeEl) {
  rangeEl.style.setProperty('--min', rangeEl.min || '0');
  rangeEl.style.setProperty('--max', rangeEl.max || '100');
  rangeEl.style.setProperty('--val', rangeEl.value || '0');
}

// Hook up listeners
syncInputs("loanAmount", "loanAmountDisplay");
syncInputs("interestRate", "interestRateDisplay");
syncInputs("tenure", "tenureDisplay");

loanAmountInput.addEventListener('input', calculateEMI);
interestRateInput.addEventListener('input', calculateEMI);
tenureInput.addEventListener('input', calculateEMI);

// Responsive redraw on resize (keeps chart crisp)
window.addEventListener('resize', () => drawDonutChart(
  parseFloat(loanAmountInput.value) || 0,
  Math.max(0, ((parseFloat(monthlyEMIDisplay.textContent.replace(/,/g,'')) || 0) * (parseFloat(tenureInput.value) || 0) * 12) - (parseFloat(loanAmountInput.value) || 0))
));

// Initial compute
// calculateEMI();

// =====================
// History table
// =====================
const historyTab = document.getElementById('history');
historyTab.innerHTML += `
  <table id="historyTable" border="0" cellspacing="0" cellpadding="0" aria-label="Saved EMI History">
    <thead>
      <tr>
        <th>Loan Amount</th>
        <th>Rate of Interest (p.a)</th>
        <th>Loan Tenure</th>
        <th>Monthly EMI</th>
        <th>Principal Amount</th>
        <th>Total Interest</th>
      </tr>
    </thead>
    <tbody></tbody>
  </table>
`;

const saveBtn = document.getElementById("save");
const historyTableBody = document.querySelector("#historyTable tbody");

saveBtn.addEventListener("click", () => {
  const row = document.createElement("tr");
  row.innerHTML = `
    <td>${loanAmountDisplay.value}</td>
    <td>${interestRateDisplay.value}</td>
    <td>${tenureDisplay.value}</td>
    <td>${monthlyEMIDisplay.textContent}</td>
    <td>${principalAmountDisplay.textContent}</td>
    <td>${totalInterestDisplay.textContent}</td>
  `;
  historyTableBody.appendChild(row);
});



calculateEMI();