// Letter 112 Request App - Prototype JavaScript

// Config: set this to the hosted URL when deployed, e.g. 'https://yoursite.com/letter-112-prototype/index.html'
// Leave blank to auto-detect from the browser's current URL (works when opened via a web server or file share)
const BASE_URL = 'https://jhnguyen61.github.io/letter-112-prototype/';

// State management
let requests = JSON.parse(localStorage.getItem('letter112_requests') || '[]');
let selectedRequestId = null;

// Persist requests to localStorage
function saveRequests() {
  localStorage.setItem('letter112_requests', JSON.stringify(requests));
}

// DOM Elements
const requestForm = document.getElementById('requestForm');
const requestList = document.getElementById('requestList');
const requestCount = document.getElementById('requestCount');
const detailContent = document.getElementById('detailContent');
const emptyState = document.getElementById('emptyState');
const productName = document.getElementById('productName');
const otherProductWrapper = document.getElementById('otherProductWrapper');
const otherProductName = document.getElementById('otherProductName');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  updateRequestList();
});

// Event Listeners
function setupEventListeners() {
  // Form submission
  requestForm.addEventListener('submit', handleFormSubmit);
  
  // Clear form button
  document.getElementById('clearFormBtn').addEventListener('click', () => {
    requestForm.reset();
    if (otherProductWrapper) {
      otherProductWrapper.classList.add('hidden');
      otherProductName.removeAttribute('required');
    }
  });
  
  // New request button
  document.getElementById('newRequestBtn').addEventListener('click', () => {
    requestForm.reset();
    if (otherProductWrapper) {
      otherProductWrapper.classList.add('hidden');
      otherProductName.removeAttribute('required');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  
  // Seed demo data button
  document.getElementById('seedDemoBtn').addEventListener('click', seedDemoData);
  
  // Product selection - Show/hide "Other" field
  if (productName && otherProductWrapper) {
    productName.addEventListener('change', (e) => {
      if (e.target.value === 'Other IBM Software') {
        otherProductWrapper.classList.remove('hidden');
        otherProductName.setAttribute('required', 'required');
      } else {
        otherProductWrapper.classList.add('hidden');
        otherProductName.removeAttribute('required');
        otherProductName.value = '';
      }
    });
  }
  
  // Send for approval button
  document.getElementById('sendForApprovalBtn').addEventListener('click', handleSendForApproval);
  
  // Send email button
  document.getElementById('sendEmailBtn').addEventListener('click', handleSendEmail);
  
  // Copy email button
  document.getElementById('copyEmailBtn').addEventListener('click', handleCopyEmail);
  
  // Download PDF button
  document.getElementById('downloadPdfBtn').addEventListener('click', handleDownloadPdf);

  // Help modal
  const helpModal = document.getElementById('helpModal');
  document.getElementById('helpBtn').addEventListener('click', () => {
    helpModal.classList.remove('hidden');
  });
  document.getElementById('closeHelpBtn').addEventListener('click', () => {
    helpModal.classList.add('hidden');
  });
  helpModal.addEventListener('click', (e) => {
    if (e.target === helpModal) helpModal.classList.add('hidden');
  });

  // My Requests modal
  const myRequestsModal = document.getElementById('myRequestsModal');
  document.getElementById('myRequestsBtn').addEventListener('click', () => {
    renderMyRequestsTable();
    myRequestsModal.classList.remove('hidden');
  });
  document.getElementById('closeMyRequestsBtn').addEventListener('click', () => {
    myRequestsModal.classList.add('hidden');
  });
  myRequestsModal.addEventListener('click', (e) => {
    if (e.target === myRequestsModal) myRequestsModal.classList.add('hidden');
  });
  document.getElementById('myRequestsFilter').addEventListener('input', renderMyRequestsTable);
  document.getElementById('myRequestsClearBtn').addEventListener('click', () => {
    if (confirm('Clear all saved request history? This cannot be undone.')) {
      requests = [];
      saveRequests();
      updateRequestList();
      renderMyRequestsTable();
    }
  });
}

// Render My Requests table
function renderMyRequestsTable() {
  const container = document.getElementById('myRequestsTable');
  const filterEmail = document.getElementById('myRequestsFilter').value.trim().toLowerCase();

  const filtered = filterEmail
    ? requests.filter(r => r.requesterEmail.toLowerCase() === filterEmail)
    : requests;

  if (filtered.length === 0) {
    container.innerHTML = `<p style="text-align:center; color:#a0aec0; padding: 40px 0;">${filterEmail ? 'No requests found for this email.' : 'No requests yet. Submit a request to get started.'}</p>`;
    return;
  }

  // Sort newest first
  const sorted = [...filtered].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const statusBadge = (status) => {
    const map = {
      approved: { bg: '#d4edda', color: '#155724', label: '✅ Approved' },
      rejected: { bg: '#f8d7da', color: '#721c24', label: '❌ Rejected' },
      pending:  { bg: '#fff3cd', color: '#856404', label: '⏳ Pending' }
    };
    const s = map[status] || map.pending;
    return `<span style="background:${s.bg}; color:${s.color}; padding:3px 10px; border-radius:12px; font-size:0.8rem; font-weight:600;">${s.label}</span>`;
  };

  container.innerHTML = `
    <table class="my-requests-table">
      <thead>
        <tr>
          <th>Date Submitted</th>
          <th>Customer</th>
          <th>Product</th>
          <th>Status</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        ${sorted.map(r => `
          <tr>
            <td>${new Date(r.createdAt).toLocaleDateString('en-US', { year:'numeric', month:'short', day:'numeric' })}</td>
            <td>${r.customerName}</td>
            <td>${r.productName}</td>
            <td>${statusBadge(r.status)}</td>
            <td><button class="view-request-btn" onclick="viewRequestFromModal(${r.id})">View →</button></td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

// Jump to a request from My Requests modal
function viewRequestFromModal(id) {
  document.getElementById('myRequestsModal').classList.add('hidden');
  selectRequest(id);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
window.viewRequestFromModal = viewRequestFromModal;

// Handle form submission
function handleFormSubmit(e) {
  e.preventDefault();
  
  const formData = new FormData(requestForm);
  const request = {
    id: Date.now(),
    requesterName: document.getElementById('requesterName').value,
    requesterEmail: document.getElementById('requesterEmail').value,
    productName: document.getElementById('productName').value === 'Other IBM Software' 
      ? document.getElementById('otherProductName').value 
      : document.getElementById('productName').value,
    brandPricer: document.getElementById('brandPricer').value,
    brandPricerEmail: document.getElementById('brandPricerEmail').value,
    offeringManagement: document.getElementById('offeringManagement').value,
    offeringManagementEmail: document.getElementById('offeringManagementEmail').value,
    hasNewTechnology: null,
    ipCounsel: null,
    ipCounselEmail: null,
    customerName: document.getElementById('customerName').value,
    businessJustification: document.getElementById('businessJustification').value,
    approverNotes: document.getElementById('approverNotes').value || 'None',
    status: 'pending',
    approvals: [],
    createdAt: new Date().toISOString()
  };
  
  requests.push(request);
  saveRequests();
  updateRequestList();
  requestForm.reset();
  if (otherProductWrapper) {
    otherProductWrapper.classList.add('hidden');
    otherProductName.removeAttribute('required');
  }
  
  alert('Request submitted successfully!');
}

// Update request list
function updateRequestList() {
  requestCount.textContent = `${requests.length} Request${requests.length !== 1 ? 's' : ''}`;
  
  if (requests.length === 0) {
    requestList.innerHTML = '<p style="text-align: center; color: #a0aec0; padding: 40px;">No requests yet. Submit a request to get started.</p>';
    return;
  }
  
  requestList.innerHTML = requests.map(request => `
    <div class="request-item ${selectedRequestId === request.id ? 'active' : ''}" onclick="selectRequest(${request.id})">
      <h4>${request.productName}</h4>
      <p>Requester: ${request.requesterName}</p>
      <p style="font-size: 0.85rem; margin-top: 4px;">
        <span class="status-chip ${request.status === 'approved' ? '' : 'muted'}">${request.status.toUpperCase()}</span>
      </p>
    </div>
  `).join('');
}

// Select a request
function selectRequest(id) {
  selectedRequestId = id;
  const request = requests.find(r => r.id === id);
  
  if (!request) return;
  
  updateRequestList();
  displayRequestDetail(request);
}

// Display request details
function displayRequestDetail(request) {
  emptyState.classList.add('hidden');
  detailContent.classList.remove('hidden');
  
  document.getElementById('detailStatus').textContent = request.status.toUpperCase();
  document.getElementById('detailStatus').className = `status-chip ${request.status === 'approved' ? '' : 'muted'}`;
  
  document.getElementById('detailTitle').textContent = request.productName;
  document.getElementById('detailMeta').textContent = `Submitted by ${request.requesterName} (${request.requesterEmail}) | Customer: ${request.customerName}`;
  document.getElementById('detailJustification').textContent = request.businessJustification;
  
  // Display approvals
  displayApprovals(request);
  
  // Generate email preview
  generateEmailPreview(request);
}

// Display approvals
function displayApprovals(request) {
  const approvalList = document.getElementById('approvalList');
  
  if (request.approvals.length === 0) {
    approvalList.innerHTML = '<p style="color: #a0aec0; text-align: center; padding: 20px;">No approvals sent yet. Click "Send for Approval" to route this request.</p>';
    return;
  }
  
  approvalList.innerHTML = request.approvals.map((approval, index) => `
    <div class="approval-item-card">
      <div class="approval-header">
        <div>
          <div class="name">${approval.name}</div>
          <div style="font-size: 0.85rem; color: #718096;">${approval.role} - ${approval.email}</div>
        </div>
        <span class="status ${approval.status}">${approval.status.toUpperCase()}</span>
      </div>
      
      ${approval.status === 'pending' ? `
        <div class="approval-actions">
          ${approval.role === 'Offering Management' ? `
            <div style="margin-bottom: 12px;">
              <label style="display: block; font-weight: 600; margin-bottom: 6px; color: #4a5568;">
                Contains New Technology?
              </label>
              <select
                id="hasNewTech-${index}"
                onchange="handleTechChange(${request.id}, ${index})"
                style="width: 100%; padding: 8px; border: 2px solid #e2e8f0; border-radius: 6px; margin-bottom: 10px;"
              >
                <option value="">Select one</option>
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
              <div id="ipCounselFields-${index}" class="hidden" style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px;">
                <input
                  type="text"
                  id="ipCounselName-${index}"
                  placeholder="IP Counsel Name"
                  style="padding: 8px; border: 2px solid #e2e8f0; border-radius: 6px;"
                />
                <input
                  type="email"
                  id="ipCounselEmail-${index}"
                  placeholder="IP Counsel Email"
                  style="padding: 8px; border: 2px solid #e2e8f0; border-radius: 6px;"
                />
              </div>
            </div>
          ` : ''}
          <textarea
            id="comment-${index}"
            placeholder="Add comments (optional)..."
            rows="2"
            style="width: 100%; margin-bottom: 10px; padding: 8px; border: 2px solid #e2e8f0; border-radius: 6px; font-family: inherit;"
          ></textarea>
          <div style="display: flex; gap: 8px;">
            <button
              onclick="handleApprovalAction(${request.id}, ${index}, 'approved')"
              class="primary-btn"
              style="flex: 1; padding: 8px 16px;"
            >
              ✓ Approve
            </button>
            <button
              onclick="handleApprovalAction(${request.id}, ${index}, 'rejected')"
              class="secondary-btn"
              style="flex: 1; padding: 8px 16px; background: #fff; color: #dc3545; border-color: #dc3545;"
            >
              ✗ Reject
            </button>
          </div>
        </div>
      ` : `
        ${approval.comments ? `
          <div class="approval-comments">
            <strong>Comments:</strong> ${approval.comments}
          </div>
        ` : ''}
        ${approval.role === 'Offering Management' && request.hasNewTechnology !== null ? `
          <div style="margin-top: 8px; padding: 8px; background: #f8f9fa; border-radius: 4px; font-size: 0.9rem;">
            <strong>New Technology:</strong> ${request.hasNewTechnology ? 'Yes' : 'No'}
            ${request.hasNewTechnology && request.ipCounsel ? `<br><strong>IP Counsel:</strong> ${request.ipCounsel} (${request.ipCounselEmail})` : ''}
          </div>
        ` : ''}
      `}
    </div>
  `).join('');
}

// Handle technology change
function handleTechChange(requestId, approvalIndex) {
  const select = document.getElementById(`hasNewTech-${approvalIndex}`);
  const ipFields = document.getElementById(`ipCounselFields-${approvalIndex}`);
  
  if (select.value === 'yes') {
    ipFields.classList.remove('hidden');
  } else {
    ipFields.classList.add('hidden');
  }
}

// Make function available globally
window.handleTechChange = handleTechChange;

// Handle approval action
function handleApprovalAction(requestId, approvalIndex, action) {
  const request = requests.find(r => r.id === requestId);
  if (!request) return;
  
  const approval = request.approvals[approvalIndex];
  
  // If this is Offering Management, capture technology decision
  if (approval.role === 'Offering Management') {
    const techSelect = document.getElementById(`hasNewTech-${approvalIndex}`);
    const ipNameField = document.getElementById(`ipCounselName-${approvalIndex}`);
    const ipEmailField = document.getElementById(`ipCounselEmail-${approvalIndex}`);
    
    if (!techSelect || !techSelect.value) {
      alert('Please answer the "Contains New Technology?" question before approving.');
      return;
    }
    
    request.hasNewTechnology = techSelect.value === 'yes';
    
    if (request.hasNewTechnology) {
      if (!ipNameField.value || !ipEmailField.value) {
        alert('Please provide IP Counsel name and email for new technology.');
        return;
      }
      request.ipCounsel = ipNameField.value;
      request.ipCounselEmail = ipEmailField.value;
      
      // Add IP Counsel to approvals if not already there
      const hasIpCounsel = request.approvals.some(a => a.role === 'IP Counsel');
      if (!hasIpCounsel) {
        request.approvals.push({
          name: request.ipCounsel,
          email: request.ipCounselEmail,
          role: 'IP Counsel',
          status: 'pending',
          comments: '',
          sentAt: new Date().toISOString()
        });
      }
    }
  }
  
  const commentField = document.getElementById(`comment-${approvalIndex}`);
  const comments = commentField ? commentField.value.trim() : '';
  
  approval.status = action;
  approval.comments = comments || 'No comments provided';
  approval.decidedAt = new Date().toISOString();
  
  // Update overall request status
  const allApproved = request.approvals.every(a => a.status === 'approved');
  const anyRejected = request.approvals.some(a => a.status === 'rejected');
  
  if (anyRejected) {
    request.status = 'rejected';
  } else if (allApproved) {
    request.status = 'approved';
    // Automatically send Position Letter when all approvals are complete
    sendPositionLetter(request);
  } else {
    request.status = 'pending';
  }
  
  saveRequests();
  displayRequestDetail(request);
  updateRequestList();
  
  alert(`Request ${action} successfully!`);
}

// Send Position Letter to requester when fully approved
function sendPositionLetter(request) {
  const subject = `Letter 112 Request APPROVED - Position Letter - ${request.productName}`;
  
  const approvalSummary = request.approvals.map(a => {
    let summary = `  • ${a.role}: ${a.name} - ${a.status.toUpperCase()}`;
    if (a.comments && a.comments !== 'No comments provided') {
      summary += `\n    Comments: ${a.comments}`;
    }
    return summary;
  }).join('\n');
  
  // Determine IP Counsel status message
  let ipCounselNote = '';
  if (request.hasNewTechnology === false) {
    ipCounselNote = '\n** Product / Offering Mgmt confirmed that there is no new code or technology to product – IP Counsel approval is not required.';
  } else if (request.hasNewTechnology === true && request.ipCounsel) {
    ipCounselNote = `\n** Product / Offering Mgmt confirmed new technology - IP Counsel approval obtained from ${request.ipCounsel}.`;
  }
  
  const body = `Dear ${request.requesterName},

Your Letter 112 request for ${request.productName} has been APPROVED.

REQUEST DETAILS:
Product: ${request.productName}
Customer: ${request.customerName}
Requester: ${request.requesterName} (${request.requesterEmail})
Brand Pricer: ${request.brandPricer} (${request.brandPricerEmail})
Offering Management: ${request.offeringManagement} (${request.offeringManagementEmail})
${request.hasNewTechnology !== null ? `Contains New Technology: ${request.hasNewTechnology ? 'Yes' : 'No'}` : ''}
${request.hasNewTechnology && request.ipCounsel ? `IP Counsel: ${request.ipCounsel} (${request.ipCounselEmail})` : ''}

BUSINESS JUSTIFICATION:
${request.businessJustification}

APPROVAL SUMMARY:
${approvalSummary}
${ipCounselNote}

Please consider these approvals, including any conditions they may contain, to be the official approvals for your request; also, please ensure the appropriate confidential disclosure agreement (AECI) is in place prior to the disclosure of confidential information.

Thank you.

DISCLAIMERS:
The sales, marketing, product management and development teams of the subject product offering acknowledge and agree that the proposed communication of pricing information to third parties, whether or not under an obligation of confidentiality, may constitute an "offer for sale" under United States patent laws, and/or may trigger the application of a similar legal theory or concept under the patent laws of other jurisdictions, of any invention ultimately embodied in the product offering and, thus, may act as a potential bar to the patentability of any application for patent disclosing and/or claiming the subject matter of such invention.

IBM's statements regarding its plans, directions, and intent are subject to change or withdrawal without notice at IBM's sole discretion. Information regarding potential future products is intended to outline our general product direction and it should not be relied on in making a purchasing decision. The information mentioned regarding potential future products is not a commitment, promise, or legal obligation to deliver any material, code or functionality. Information about potential future products may not be incorporated into any contract. The development, release, and timing of any future features or functionality described for our products remains at our sole discretion.

Best regards,
Letter 112 Request System`;

  // Create mailto link to requester
  const mailto = `mailto:${request.requesterEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  
  // Open email client
  window.location.href = mailto;
  
  // Show confirmation
  setTimeout(() => {
    alert('Position Letter email opened! The approval notification has been prepared for the requester.');
  }, 500);
}

// Make function available globally
window.handleApprovalAction = handleApprovalAction;

// Handle send for approval
function handleSendForApproval() {
  if (!selectedRequestId) return;
  
  const request = requests.find(r => r.id === selectedRequestId);
  if (!request) return;
  
  // Don't resend if already sent
  if (request.approvals.length > 0) {
    alert('Approvals have already been sent for this request.');
    return;
  }
  
  // Create approval entries
  request.approvals = [
    {
      name: request.brandPricer,
      email: request.brandPricerEmail,
      role: 'Brand Pricer',
      status: 'pending',
      comments: '',
      sentAt: new Date().toISOString()
    },
    {
      name: request.offeringManagement,
      email: request.offeringManagementEmail,
      role: 'Offering Management',
      status: 'pending',
      comments: '',
      sentAt: new Date().toISOString()
    }
  ];
  
  request.status = 'pending';
  
  // Generate approval request email
  const subject = `ACTION REQUIRED: Letter 112 Approval Request - ${request.productName}`;
  
  const body = `Dear Approvers,

A Letter 112 request requires your approval. Please review the details below and provide your decision.

REQUEST DETAILS:
Product: ${request.productName}
Customer: ${request.customerName}
Requester: ${request.requesterName} (${request.requesterEmail})

BUSINESS JUSTIFICATION:
${request.businessJustification}

APPROVERS:
• Brand Pricer: ${request.brandPricer} (${request.brandPricerEmail})
• Offering Management: ${request.offeringManagement} (${request.offeringManagementEmail})

${request.approverNotes && request.approverNotes !== 'None' ? `NOTES FOR APPROVERS:\n${request.approverNotes}\n\n` : ''}ACTION REQUIRED:
Please open the Letter 112 Request App (index.html) on your machine and submit your approval decision:

1. Open index.html in your browser
2. Select the request for "${request.productName}" from the Request Queue
3. Review the details in the Approval Workspace
4. Click "Approve" or "Reject" and add any comments
5. For Offering Management: Indicate if this product contains new technology requiring IP Counsel review

Thank you for your prompt attention to this request.

Best regards,
Letter 112 Request System`;

  // Create mailto link with all approvers as recipients and requester CC'd
  const recipients = [request.brandPricerEmail, request.offeringManagementEmail].join(',');
  const mailto = `mailto:${recipients}?cc=${encodeURIComponent(request.requesterEmail)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  
  // Open email client
  window.location.href = mailto;
  
  displayRequestDetail(request);
  updateRequestList();
  
  // Update button feedback
  const btn = document.getElementById('sendForApprovalBtn');
  const originalText = btn.textContent;
  btn.textContent = '✓ Email Opened!';
  setTimeout(() => {
    btn.textContent = originalText;
  }, 2000);
}

// Generate email preview
function generateEmailPreview(request) {
  const emailPreview = document.getElementById('emailPreview');
  
  const approvalSummary = request.approvals.length > 0
    ? request.approvals.map(a => {
        let summary = `  • ${a.role}: ${a.name} - ${a.status.toUpperCase()}`;
        if (a.comments && a.comments !== 'No comments provided') {
          summary += `\n    Comments: ${a.comments}`;
        }
        return summary;
      }).join('\n')
    : '  No approvals yet';
  
  // Determine IP Counsel status message
  let ipCounselNote = '';
  if (request.hasNewTechnology === false) {
    ipCounselNote = '\n** Product / Offering Mgmt confirmed that there is no new code or technology to product – IP Counsel approval is not required.';
  } else if (request.hasNewTechnology === true && request.ipCounsel) {
    ipCounselNote = `\n** Product / Offering Mgmt confirmed new technology - IP Counsel approval obtained from ${request.ipCounsel}.`;
  }
  
  const email = `Subject: Letter 112 Request ${request.status === 'approved' ? 'APPROVED' : request.status.toUpperCase()} - ${request.productName}

Dear ${request.requesterName},

Your Letter 112 request for ${request.productName} has been ${request.status}.

REQUEST DETAILS:
Product: ${request.productName}
Customer: ${request.customerName}
Requester: ${request.requesterName} (${request.requesterEmail})
Brand Pricer: ${request.brandPricer} (${request.brandPricerEmail})
Offering Management: ${request.offeringManagement} (${request.offeringManagementEmail})
${request.hasNewTechnology !== null ? `Contains New Technology: ${request.hasNewTechnology ? 'Yes' : 'No'}` : ''}
${request.hasNewTechnology && request.ipCounsel ? `\nIP Counsel: ${request.ipCounsel} (${request.ipCounselEmail})` : ''}

BUSINESS JUSTIFICATION:
${request.businessJustification}

APPROVAL SUMMARY:
${approvalSummary}
${ipCounselNote}

${request.status === 'approved' ? `Please consider these approvals, including any conditions they may contain, to be the official approvals for your request; also, please ensure the appropriate confidential disclosure agreement (AECI) is in place prior to the disclosure of confidential information.

Thank you.

DISCLAIMERS:
The sales, marketing, product management and development teams of the subject product offering acknowledge and agree that the proposed communication of pricing information to third parties, whether or not under an obligation of confidentiality, may constitute an "offer for sale" under United States patent laws, and/or may trigger the application of a similar legal theory or concept under the patent laws of other jurisdictions, of any invention ultimately embodied in the product offering and, thus, may act as a potential bar to the patentability of any application for patent disclosing and/or claiming the subject matter of such invention.

IBM's statements regarding its plans, directions, and intent are subject to change or withdrawal without notice at IBM's sole discretion. Information regarding potential future products is intended to outline our general product direction and it should not be relied on in making a purchasing decision. The information mentioned regarding potential future products is not a commitment, promise, or legal obligation to deliver any material, code or functionality. Information about potential future products may not be incorporated into any contract. The development, release, and timing of any future features or functionality described for our products remains at our sole discretion.` : ''}

Best regards,
Letter 112 Request System`;
  
  emailPreview.value = email;
}

// Send email via mailto
function handleSendEmail() {
  if (!selectedRequestId) {
    alert('Please select a request first.');
    return;
  }
  
  const request = requests.find(r => r.id === selectedRequestId);
  if (!request) return;
  
  // Get the email content
  const emailPreview = document.getElementById('emailPreview');
  const emailContent = emailPreview.value;
  
  // Extract subject line (first line after "Subject: ")
  const subjectMatch = emailContent.match(/Subject: (.+)/);
  const subject = subjectMatch ? subjectMatch[1] : `Letter 112 Request - ${request.productName}`;
  
  // Get body (everything after the subject line)
  const bodyStart = emailContent.indexOf('\n\n') + 2;
  const body = emailContent.substring(bodyStart);
  
  // Create mailto link
  const mailto = `mailto:${request.requesterEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  
  // Open email client
  window.location.href = mailto;
  
  const btn = document.getElementById('sendEmailBtn');
  const originalText = btn.textContent;
  btn.textContent = '✓ Email Opened!';
  setTimeout(() => {
    btn.textContent = originalText;
  }, 2000);
}

// Copy email to clipboard
function handleCopyEmail() {
  const emailPreview = document.getElementById('emailPreview');
  emailPreview.select();
  document.execCommand('copy');
  
  const btn = document.getElementById('copyEmailBtn');
  const originalText = btn.textContent;
  btn.textContent = 'Copied!';
  setTimeout(() => {
    btn.textContent = originalText;
  }, 2000);
}

// Download PDF
function handleDownloadPdf() {
  if (!selectedRequestId) {
    alert('Please select a request first.');
    return;
  }
  
  const request = requests.find(r => r.id === selectedRequestId);
  if (!request) return;
  
  // Check if jsPDF is loaded
  if (typeof window.jspdf === 'undefined') {
    alert('PDF library is loading. Please try again in a moment.');
    return;
  }
  
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const maxWidth = pageWidth - (margin * 2);
  let yPos = 20;
  
  // Helper function to add text with word wrap
  const addText = (text, fontSize = 11, isBold = false) => {
    doc.setFontSize(fontSize);
    doc.setFont('helvetica', isBold ? 'bold' : 'normal');
    const lines = doc.splitTextToSize(text, maxWidth);
    
    lines.forEach(line => {
      if (yPos > 270) {
        doc.addPage();
        yPos = 20;
      }
      doc.text(line, margin, yPos);
      yPos += fontSize * 0.5;
    });
    yPos += 3;
  };
  
  const addSpace = (space = 5) => {
    yPos += space;
  };
  
  // Title
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('IBM Letter 112 Request', margin, yPos);
  yPos += 10;
  
  // Status badge
  doc.setFontSize(12);
  const statusText = `Status: ${request.status.toUpperCase()}`;
  const statusColor = request.status === 'approved' ? [34, 139, 34] :
                      request.status === 'rejected' ? [220, 53, 69] : [255, 193, 7];
  doc.setTextColor(...statusColor);
  doc.text(statusText, margin, yPos);
  doc.setTextColor(0, 0, 0);
  yPos += 10;
  
  // Date
  addText(`Date: ${new Date().toLocaleDateString()}`, 10);
  addSpace(5);
  
  // Divider
  doc.setDrawColor(200, 200, 200);
  doc.line(margin, yPos, pageWidth - margin, yPos);
  yPos += 8;
  
  // Request Details Section
  addText('REQUEST DETAILS', 12, true);
  addSpace(3);
  addText(`Product: ${request.productName}`);
  addText(`Customer: ${request.customerName}`);
  addText(`Requester: ${request.requesterName}`);
  addText(`Email: ${request.requesterEmail}`);
  addText(`Brand Pricer: ${request.brandPricer} (${request.brandPricerEmail})`);
  addText(`Offering Management: ${request.offeringManagement} (${request.offeringManagementEmail})`);
  
  if (request.hasNewTechnology !== null) {
    addText(`Contains New Technology: ${request.hasNewTechnology ? 'Yes' : 'No'}`);
    if (request.hasNewTechnology && request.ipCounsel) {
      addText(`IP Counsel: ${request.ipCounsel} (${request.ipCounselEmail})`);
    }
  }
  
  addSpace(5);
  
  // Business Justification
  addText('BUSINESS JUSTIFICATION', 12, true);
  addSpace(3);
  addText(request.businessJustification);
  addSpace(5);
  
  // Approval Summary
  addText('APPROVAL SUMMARY', 12, true);
  addSpace(3);
  
  if (request.approvals.length > 0) {
    request.approvals.forEach(approval => {
      addText(`• ${approval.role}: ${approval.name} - ${approval.status.toUpperCase()}`, 11, true);
      if (approval.comments && approval.comments !== 'No comments provided') {
        addText(`  Comments: ${approval.comments}`, 10);
      }
      addSpace(2);
    });
  } else {
    addText('No approvals yet');
  }
  
  addSpace(5);
  
  // IP Counsel Note and Disclaimers (only for approved requests)
  if (request.status === 'approved') {
    addSpace(5);
    
    // IP Counsel confirmation
    if (request.hasNewTechnology === false) {
      doc.setFont('helvetica', 'bold');
      addText('** Product / Offering Mgmt confirmed that there is no new code or technology to product – IP Counsel approval is not required.', 10);
      doc.setFont('helvetica', 'normal');
      addSpace(3);
    } else if (request.hasNewTechnology === true && request.ipCounsel) {
      doc.setFont('helvetica', 'bold');
      addText(`** Product / Offering Mgmt confirmed new technology - IP Counsel approval obtained from ${request.ipCounsel}.`, 10);
      doc.setFont('helvetica', 'normal');
      addSpace(3);
    }
    
    addText('Please consider these approvals, including any conditions they may contain, to be the official approvals for your request; also, please ensure the appropriate confidential disclosure agreement (AECI) is in place prior to the disclosure of confidential information.', 10);
    addSpace(3);
    addText('Thank you.', 10);
    addSpace(5);
    
    addText('Disclaimers:', 11, true);
    addSpace(3);
    addText('The sales, marketing, product management and development teams of the subject product offering acknowledge and agree that the proposed communication of pricing information to third parties, whether or not under an obligation of confidentiality, may constitute an "offer for sale" under United States patent laws, and/or may trigger the application of a similar legal theory or concept under the patent laws of other jurisdictions, of any invention ultimately embodied in the product offering and, thus, may act as a potential bar to the patentability of any application for patent disclosing and/or claiming the subject matter of such invention.', 9);
    addSpace(3);
    addText("IBM's statements regarding its plans, directions, and intent are subject to change or withdrawal without notice at IBM's sole discretion. Information regarding potential future products is intended to outline our general product direction and it should not be relied on in making a purchasing decision. The information mentioned regarding potential future products is not a commitment, promise, or legal obligation to deliver any material, code or functionality. Information about potential future products may not be incorporated into any contract. The development, release, and timing of any future features or functionality described for our products remains at our sole discretion.", 9);
  }
  
  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, 285, { align: 'center' });
    doc.text('IBM Letter 112 Request System', margin, 285);
  }
  
  // Save the PDF
  const filename = `Letter112_${request.productName.replace(/\s+/g, '_')}_${request.status}_${Date.now()}.pdf`;
  doc.save(filename);
  
  const btn = document.getElementById('downloadPdfBtn');
  const originalText = btn.textContent;
  btn.textContent = '✓ Downloaded!';
  setTimeout(() => {
    btn.textContent = originalText;
  }, 2000);
}

// Seed demo data
function seedDemoData() {
  requests = [
    {
      id: 1,
      requesterName: 'John Smith',
      requesterEmail: 'john.smith@example.com',
      productName: 'IBM Watson',
      brandPricer: 'Sarah Johnson',
      brandPricerEmail: 'sarah.j@example.com',
      offeringManagement: 'Mike Chen',
      offeringManagementEmail: 'mike.c@example.com',
      hasNewTechnology: null,
      ipCounsel: null,
      ipCounselEmail: null,
      customerName: 'Acme Corporation',
      businessJustification: 'Need Watson AI capabilities for customer service automation project.',
      approverNotes: 'Urgent request for Q4 deployment',
      status: 'pending',
      approvals: [],
      createdAt: new Date().toISOString()
    },
    {
      id: 2,
      requesterName: 'Emily Davis',
      requesterEmail: 'emily.d@example.com',
      productName: 'IBM Cloud',
      brandPricer: 'Tom Wilson',
      brandPricerEmail: 'tom.w@example.com',
      offeringManagement: 'Lisa Brown',
      offeringManagementEmail: 'lisa.b@example.com',
      hasNewTechnology: null,
      ipCounsel: null,
      ipCounselEmail: null,
      customerName: 'Global Tech Industries',
      businessJustification: 'Cloud infrastructure expansion for new data analytics platform.',
      approverNotes: 'Contains proprietary algorithms',
      status: 'pending',
      approvals: [],
      createdAt: new Date().toISOString()
    }
  ];
  
  updateRequestList();
  alert('Demo data loaded successfully!');
}

// Make selectRequest available globally
window.selectRequest = selectRequest;

// Made with Bob
