// Dummy data for Logistics Automation Opportunity Form
const dummyFormData = {
  firstName: "Yatharth",
  lastName: "Auangpure",
  email: "yatharthaurangpure27@gmail.com",
  company: "Cosie",
  role: "CXO",
  industry: "LOGISTICS",
  
  processName: "International Freight Forwarding and Customs Clearance",
  processOwner: "Sarah Johnson - Operations Manager",
  trigger: "Customer shipment request received via email/portal",
  endOutcome: "Goods delivered to final destination with customs clearance complete",
  
  steps: [
    "Receive customer shipment request with documents",
    "Verify shipment details and compliance requirements",
    "Check cargo availability and booking status",
    "Generate shipping documents (Bill of Lading, Commercial Invoice)",
    "Submit customs declaration and documentation",
    "Coordinate with freight forwarders and carriers",
    "Track shipment transit and provide updates to customer",
    "Handle customs clearance at destination",
    "Arrange final mile delivery to recipient",
    "Generate final invoice and delivery confirmation"
  ],
  
  painPoints: [
    "Manual document verification takes 2-3 hours per shipment",
    "Customs declaration errors cause delays and penalties",
    "Lack of real-time shipment visibility frustrates customers",
    "Duplicate data entry across multiple systems increases errors",
    "Difficulty tracking shipments across multiple carriers",
    "Manual invoice generation leads to billing discrepancies",
    "Compliance checks are inconsistent across different countries"
  ],
  
  systemsUsed: [
    "SAP ERP for inventory and finance",
    "Excel spreadsheets for tracking",
    "Email for customer communications",
    "Customs portal applications",
    "Carrier websites for tracking",
    "QuickBooks for invoicing"
  ],
  
  constraints: [
    "Limited budget for new technology implementation",
    "Must comply with international trade regulations",
    "Need to maintain existing ERP system integration",
    "Staff resistance to new technology adoption",
    "Different countries have different customs requirements",
    "Limited IT resources for system maintenance"
  ],
  
  volumes: {
    frequency: "daily",
    volume: 150,
    unit: "shipments"
  },
  
  peopleInvolved: {
    avgTimePerCase: 45,
    timeUnit: "minutes",
    l1Agents: 8,
    l2Agents: 3,
    escalationRate: 15
  },
  
  budgetRange: {
    min: 50000,
    max: 200000,
    currency: "USD"
  },
  
  errorReworkPercentage: 12
};

console.log("Dummy Form Data:");
console.log(JSON.stringify(dummyFormData, null, 2));

// For copying to clipboard (formatted for form submission)
const submissionData = {
  formData: dummyFormData
};

console.log("\nSubmission Data:");
console.log(JSON.stringify(submissionData, null, 2));
