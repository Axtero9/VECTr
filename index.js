// Initial Lucide Icons
document.addEventListener("DOMContentLoaded", () => {
  if (window.lucide) {
    window.lucide.createIcons();
  }
  
  // Initialize navigation scroll observer
  const header = document.getElementById("navHeader");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 20) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  });

  // Mobile menu setup
  const menuToggle = document.getElementById("menuToggle");
  const overlay = document.getElementById("mobileMenuOverlay");
  
  menuToggle.addEventListener("click", () => {
    overlay.classList.toggle("open");
    // Change menu icon to X when open
    const icon = menuToggle.querySelector("svg");
    if (overlay.classList.contains("open")) {
      icon.innerHTML = '<line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/>';
    } else {
      icon.innerHTML = '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>';
    }
  });

  // Init workspace and chart
  initWorkspace();
});

// Navigation Helpers
function scrollToWorkspace() {
  const ws = document.getElementById("workspace");
  if (ws) {
    ws.scrollIntoView({ behavior: "smooth" });
  }
}

function toggleMobileMenu() {
  const overlay = document.getElementById("mobileMenuOverlay");
  const menuToggle = document.getElementById("menuToggle");
  overlay.classList.remove("open");
  const icon = menuToggle.querySelector("svg");
  icon.innerHTML = '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>';
}

// Workspace Data and Controller
const workspaceData = {
  capital: {
    title: "Capital Flow",
    sub: "Real-time analytics and transaction management system.",
    primaryPoints: [220, 230, 205, 180, 140, 150, 110, 80, 50],
    secondaryPoints: [240, 250, 230, 220, 190, 185, 160, 150, 130],
    labels: ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP"],
    transactions: [
      { name: "JP Morgan Chase & Co.", type: "Buy Clearing", amount: "+$1,240,000.00", status: "Settled" },
      { name: "Microsoft Corp.", type: "Acquisition", amount: "+$3,400,000.00", status: "Settled" },
      { name: "Gold Spot Bullion", type: "Sell Clearing", amount: "-$750,000.00", status: "Settled" },
      { name: "USD Liquidity Deposit", type: "Wire Transfer", amount: "+$500,000.00", status: "Cleared" },
      { name: "Alphabet Inc.", type: "Buy Clearing", amount: "+$980,000.00", status: "Settled" }
    ]
  },
  yield: {
    title: "Yield Yields",
    sub: "Treasury maturities, coupon payouts, and yields curve tracking.",
    primaryPoints: [130, 125, 128, 120, 122, 118, 124, 115, 110],
    secondaryPoints: [150, 145, 142, 140, 143, 138, 141, 136, 134],
    labels: ["3M", "6M", "1Y", "2Y", "3Y", "5Y", "7Y", "10Y", "30Y"],
    transactions: [
      { name: "US 10-Year Treasury", type: "Coupon Payout", amount: "+$45,800.00", status: "Cleared" },
      { name: "US 3-Month T-Bill", type: "Maturity Payoff", amount: "+$1,000,000.00", status: "Cleared" },
      { name: "BNY Mellon Yield Fund", type: "Dividend Pay", amount: "+$12,450.00", status: "Settled" },
      { name: "UK Gilt 5-Year", type: "Interest Reinvest", amount: "+$34,900.00", status: "Settled" },
      { name: "US 30-Year Bond", type: "Tax Clearing", amount: "-$8,200.00", status: "Settled" }
    ]
  },
  assets: {
    title: "Asset Distribution",
    sub: "Dynamic strategic allocation across geographic and asset categories.",
    primaryPoints: [80, 100, 140, 180, 210, 190, 150, 120, 90],
    secondaryPoints: [130, 130, 130, 130, 130, 130, 130, 130, 130],
    labels: ["EQ", "FI", "ALT", "CASH", "COMM", "RE", "VC", "PE", "LIQ"],
    transactions: [
      { name: "Vanguard Total Stock", type: "Redistribution", amount: "-$1,500,000.00", status: "Settled" },
      { name: "Blackstone Real Estate", type: "Drawdown", amount: "+$850,000.00", status: "Settled" },
      { name: "EUR Settlement Acct", type: "Conversion", amount: "+$1,850,000.00", status: "Cleared" },
      { name: "Sequoia Fund IV", type: "Capital Call", amount: "-$400,000.00", status: "Settled" },
      { name: "Apollo Private Credit", type: "Distribution", amount: "+$320,000.00", status: "Settled" }
    ]
  }
};

let currentTab = "capital";
let animationFrameId = null;
let currentPrimaryPoints = [...workspaceData.capital.primaryPoints];
let currentSecondaryPoints = [...workspaceData.capital.secondaryPoints];

function initWorkspace() {
  const tabs = document.querySelectorAll("#workspaceTabs .workspace-tab");
  tabs.forEach(tab => {
    tab.addEventListener("click", (e) => {
      const targetTab = e.target.getAttribute("data-tab");
      if (targetTab && targetTab !== currentTab) {
        // Toggle tab classes
        tabs.forEach(t => t.classList.remove("active"));
        e.target.classList.add("active");
        
        // Transition data
        switchTab(targetTab);
      }
    });
  });

  // Render initial workspace state
  renderTransactions(workspaceData.capital.transactions);
  renderXLabels(workspaceData.capital.labels);
  updateChartPaths(true); // Draw initial paths instantly
}

function switchTab(tabName) {
  currentTab = tabName;
  const targetData = workspaceData[tabName];
  
  // Update header text
  const sectionHeader = document.querySelector(".workspace-header-title");
  if (sectionHeader) {
    sectionHeader.querySelector("h2").textContent = targetData.title;
    sectionHeader.querySelector("p").textContent = targetData.sub;
  }

  // Render transactions & X axis labels
  renderTransactions(targetData.transactions);
  renderXLabels(targetData.labels);
  
  // Trigger SVG path transition loop
  animateChart(targetData.primaryPoints, targetData.secondaryPoints);
}

function renderTransactions(transactions) {
  const tbody = document.getElementById("transactionList");
  tbody.innerHTML = "";
  
  transactions.forEach((tx, idx) => {
    const tr = document.createElement("tr");
    tr.style.opacity = "0";
    tr.style.transform = "translateY(8px)";
    tr.style.transition = `all 0.4s cubic-bezier(0.16, 1, 0.3, 1) ${idx * 0.05}s`;
    
    // Check if amount is negative
    const isNegative = tx.amount.startsWith("-");
    const amountClass = isNegative ? "amount trend-down" : "amount trend-up";
    
    tr.innerHTML = `
      <td style="font-weight: 500; color: #F4F5F4;">${tx.name}</td>
      <td>${tx.type}</td>
      <td class="${amountClass}">${tx.amount}</td>
    `;
    tbody.appendChild(tr);
    
    // Force reflow and apply transitions for editorial entrance fade-in
    setTimeout(() => {
      tr.style.opacity = "1";
      tr.style.transform = "translateY(0)";
    }, 20);
  });
}

function renderXLabels(labels) {
  const g = document.getElementById("xAxisLabels");
  g.innerHTML = "";
  
  // Calculate labels step
  const width = 800;
  const step = width / (labels.length - 1);
  
  labels.forEach((label, idx) => {
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", idx * step);
    // Align first and last text within boundaries
    if (idx === 0) {
      text.setAttribute("text-anchor", "start");
    } else if (idx === labels.length - 1) {
      text.setAttribute("text-anchor", "end");
    } else {
      text.setAttribute("text-anchor", "middle");
    }
    text.setAttribute("y", "310");
    text.setAttribute("class", "chart-axis-label");
    text.textContent = label;
    g.appendChild(text);
  });
}

// Bezier Curve generator (Cubic Splines)
function getBezierPath(points) {
  if (points.length === 0) return "";
  
  const width = 800;
  const step = width / (points.length - 1);
  
  let path = `M 0 ${points[0]}`;
  
  for (let i = 0; i < points.length - 1; i++) {
    const x0 = i * step;
    const y0 = points[i];
    const x1 = (i + 1) * step;
    const y1 = points[i + 1];
    
    // Cubic control points
    const cpX1 = x0 + step / 2;
    const cpY1 = y0;
    const cpX2 = x0 + step / 2;
    const cpY2 = y1;
    
    path += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${x1} ${y1}`;
  }
  return path;
}

function updateChartPaths(instant = false) {
  const primaryPath = document.getElementById("primaryPath");
  const secondaryPath = document.getElementById("secondaryPath");
  
  primaryPath.setAttribute("d", getBezierPath(currentPrimaryPoints));
  secondaryPath.setAttribute("d", getBezierPath(currentSecondaryPoints));
}

// Chart morphing math (Lerp interpolation loop)
function animateChart(targetPrimary, targetSecondary) {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
  }
  
  const speed = 0.085; // Lerp easing constant (smaller = slower and smoother)
  let difference = 0;
  
  function step() {
    difference = 0;
    
    for (let i = 0; i < currentPrimaryPoints.length; i++) {
      const diffP = targetPrimary[i] - currentPrimaryPoints[i];
      const diffS = targetSecondary[i] - currentSecondaryPoints[i];
      
      currentPrimaryPoints[i] += diffP * speed;
      currentSecondaryPoints[i] += diffS * speed;
      
      difference += Math.abs(diffP) + Math.abs(diffS);
    }
    
    updateChartPaths();
    
    // Keep animating until lines are extremely close to targets
    if (difference > 0.1) {
      animationFrameId = requestAnimationFrame(step);
    } else {
      // Snap to exact target coordinates to end
      currentPrimaryPoints = [...targetPrimary];
      currentSecondaryPoints = [...targetSecondary];
      updateChartPaths();
      animationFrameId = null;
    }
  }
  
  animationFrameId = requestAnimationFrame(step);
}
