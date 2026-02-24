/**
 * Google Apps Script for Handling Randstad Job Application Form
 *
 * Setup Instructions:
 * 1. Go to https://script.google.com/ and create a new project
 * 2. Copy and paste this entire code into the script editor
 * 3. Save the project (Ctrl+S or Cmd+S)
 * 4. Click "Deploy" > "New deployment"
 * 5. Select type: "Web app"
 * 6. Set Execute as: "Me"
 * 7. Set Who has access: "Anyone" (or "Anyone with Google account")
 * 8. Click "Deploy" and authorize the permissions
 * 9. Copy the Web App URL and paste it in your React app's GOOGLE_SCRIPT_URL constant
 *
 * The script will automatically:
 * - Write data to the bound Google Sheet (Randstad)
 * - Create a new tab for each date (DD-MM-YYYY format)
 * - Create a "Resumes" folder in your Google Drive to store uploaded files
 * - Store the file links in the spreadsheet
 */

/**
 * Main POST handler - receives data from the React form
 */
function doPost(e) {
  try {
    // Parse the JSON payload from the request
    const data = JSON.parse(e.postData.contents);

    // Log for debugging (view in Apps Script dashboard)
    console.log('=== NEW SUBMISSION ===');
    console.log('Received data:', JSON.stringify(data, null, 2));

    // Get the bound spreadsheet (the Randstad sheet this script is linked to)
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    console.log('Spreadsheet ID:', spreadsheet.getId());
    console.log('Spreadsheet URL:', spreadsheet.getUrl());

    // Get or create the sheet for today's date
    const dateSheet = getOrCreateDateSheet(spreadsheet);
    console.log('Using sheet:', dateSheet.getName());

    // Add headers if this is the first row
    addHeadersIfNeeded(dateSheet);

    // Handle file upload to Google Drive
    const resumeInfo = handleFileUpload(data.resume, data.email);
    console.log('Resume info:', JSON.stringify(resumeInfo));

    // Append the form data to the spreadsheet
    appendFormData(dateSheet, data, resumeInfo);

    // Return success response with debug info
    return ContentService
      .createTextOutput(JSON.stringify({
        status: 'success',
        message: 'Application submitted successfully',
        resumeLink: resumeInfo.link,
        debug: {
          spreadsheetId: spreadsheet.getId(),
          spreadsheetUrl: spreadsheet.getUrl(),
          sheetName: dateSheet.getName()
        }
      }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    console.error('=== ERROR ===');
    console.error('Error processing request:', error);
    console.error('Stack trace:', error.stack);

    return ContentService
      .createTextOutput(JSON.stringify({
        status: 'error',
        message: error.toString(),
        stack: error.stack
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * GET handler - for testing if the web app is working
 * Visit the Web App URL in browser to see this message
 * Use ?action=debug to see detailed debug info
 */
function doGet(e) {
  const action = e.parameter.action;

  if (action === 'debug') {
    try {
      const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
      const sheets = spreadsheet.getSheets();
      const sheetInfo = sheets.map(sheet => ({
        name: sheet.getName(),
        rowCount: sheet.getLastRow(),
        columnCount: sheet.getLastColumn()
      }));

      return ContentService
        .createTextOutput(JSON.stringify({
          status: 'active',
          message: 'Debug info',
          timestamp: new Date().toISOString(),
          spreadsheet: {
            id: spreadsheet.getId(),
            url: spreadsheet.getUrl(),
            name: spreadsheet.getName()
          },
          sheets: sheetInfo
        }, null, 2))
        .setMimeType(ContentService.MimeType.JSON);
    } catch (error) {
      return ContentService
        .createTextOutput(JSON.stringify({
          status: 'error',
          message: error.toString()
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  }

  return ContentService
    .createTextOutput(JSON.stringify({
      status: 'active',
      message: 'Job Application API is running. Add ?action=debug to URL for debug info.',
      timestamp: new Date().toISOString()
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Get or create a sheet for today's date
 * Sheet name format: "DD-MM-YYYY" (e.g., "22-04-2026")
 */
function getOrCreateDateSheet(spreadsheet) {
  const today = new Date();
  const sheetName = Utilities.formatDate(today, Session.getScriptTimeZone(), 'dd-MM-yyyy');

  // Try to get existing sheet by name
  let sheet = spreadsheet.getSheetByName(sheetName);

  if (!sheet) {
    // Create new sheet for this date
    sheet = spreadsheet.insertSheet(sheetName);
    console.log('Created new sheet for date:', sheetName);
  }

  return sheet;
}

/**
 * Add headers to the sheet if it's empty (first row)
 */
function addHeadersIfNeeded(sheet) {
  if (sheet.getLastRow() === 0) {
    const headers = [
      'Timestamp',
      'First Name',
      'Last Name',
      'Email',
      'Phone',
      'Job Type',
      'Industry',
      'Experience Level',
      'Scenario 1',
      'Scenario 2',
      'Scenario 3',
      'Scenario 4',
      'Resume File Name',
      'Resume Drive Link',
      'Consent Given'
    ];
    sheet.appendRow(headers);

    // Style the header row
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#4285f4');
    headerRange.setFontColor('#ffffff');

    // Auto-resize columns
    sheet.autoResizeColumns(1, headers.length);

    // Set column widths for better readability
    sheet.setColumnWidth(9, 300);   // Scenario 1
    sheet.setColumnWidth(10, 300);  // Scenario 2
    sheet.setColumnWidth(11, 300);  // Scenario 3
    sheet.setColumnWidth(12, 300);  // Scenario 4
    sheet.setColumnWidth(14, 250);  // Resume Drive Link
  }
}

/**
 * Append form data as a new row in the sheet
 * Maps all fields from the React form
 */
function appendFormData(sheet, data, resumeInfo) {
  const row = [
    data.submittedAt || new Date().toISOString(),
    data.firstName || '',
    data.lastName || '',
    data.email || '',
    data.phone || '',
    data.jobType || '',
    data.industry || '',
    data.experienceLevel || '',
    data.scenario1 || '',
    data.scenario2 || '',
    data.scenario3 || '',
    data.scenario4 || '',
    resumeInfo.name || '',
    resumeInfo.link || '',
    data.consent ? 'Yes' : 'No'
  ];

  console.log('Appending row:', JSON.stringify(row));
  sheet.appendRow(row);

  // Format the timestamp cell
  const lastRow = sheet.getLastRow();
  const timestampCell = sheet.getRange(lastRow, 1);
  timestampCell.setNumberFormat('yyyy-mm-dd hh:mm:ss');

  // Add hyperlink formula for resume link if it exists
  if (resumeInfo.link) {
    const linkCell = sheet.getRange(lastRow, 14);
    linkCell.setFormula(`=HYPERLINK("${resumeInfo.link}", "View Resume")`);
    linkCell.setFontColor('#4285f4');
    linkCell.setFontLine('underline');
  }

  console.log('Data appended to sheet "' + sheet.getName() + '" row:', lastRow);
}

/**
 * Handle file upload to Google Drive
 * Supports resume object with base64, type, name properties
 */
function handleFileUpload(resumeData, email) {
  if (!resumeData || !resumeData.base64) {
    console.log('No resume data provided');
    return { link: '', name: '' };
  }

  try {
    console.log('Processing file:', resumeData.name, 'Type:', resumeData.type);

    // Decode the base64 file data
    const fileBytes = Utilities.base64Decode(resumeData.base64);
    const blob = Utilities.newBlob(fileBytes, resumeData.type, resumeData.name);

    // Get or create the Resumes folder
    const folder = getOrCreateResumesFolder();

    // Create a unique filename using email and timestamp
    const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd_HH-mm-ss');
    const safeEmail = (email || 'unknown').replace(/[^a-zA-Z0-9]/g, '_');
    const fileName = safeEmail + '_' + timestamp + '_' + resumeData.name;
    blob.setName(fileName);

    // Save the file to Google Drive
    const file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    console.log('File uploaded successfully:', file.getUrl());

    return {
      link: file.getUrl(),
      name: resumeData.name
    };

  } catch (error) {
    console.error('Error uploading file:', error);
    return { link: '', name: resumeData.name || '' };
  }
}

/**
 * Get or create the Resumes folder in Google Drive
 */
function getOrCreateResumesFolder() {
  const folderName = 'Resumes';
  const folders = DriveApp.getFoldersByName(folderName);

  if (folders.hasNext()) {
    return folders.next();
  }

  // Create folder next to the bound spreadsheet
  const spreadsheetFile = DriveApp.getFileById(SpreadsheetApp.getActiveSpreadsheet().getId());
  const parentFolder = spreadsheetFile.getParents().next();
  return parentFolder.createFolder(folderName);
}

/**
 * Utility function to clear all data from today's sheet (use with caution!)
 * Run this manually from the Apps Script editor if needed
 */
function clearTodaysData() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const today = new Date();
  const sheetName = Utilities.formatDate(today, Session.getScriptTimeZone(), 'dd-MM-yyyy');
  const sheet = spreadsheet.getSheetByName(sheetName);

  if (sheet) {
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      sheet.deleteRows(2, lastRow - 1);
    }
    console.log('Data cleared for sheet:', sheetName);
  } else {
    console.log('No sheet found for today:', sheetName);
  }
}

/**
 * Utility function to clear all data from all sheets (use with extreme caution!)
 * Run this manually from the Apps Script editor if needed
 */
function clearAllData() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = spreadsheet.getSheets();

  sheets.forEach(function(sheet) {
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      sheet.deleteRows(2, lastRow - 1);
    }
  });

  console.log('All data cleared from all sheets (headers preserved)');
}

/**
 * Utility function to get application statistics
 * Run this manually from the Apps Script editor
 */
function getStatistics() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = spreadsheet.getSheets();

  let totalApplications = 0;
  const industryCount = {};
  const experienceCount = {};
  const sheetStats = {};

  sheets.forEach(function(sheet) {
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      const data = sheet.getDataRange().getValues();
      const applications = data.slice(1); // Exclude header
      const sheetName = sheet.getName();

      totalApplications += applications.length;
      sheetStats[sheetName] = applications.length;

      applications.forEach(row => {
        const industry = row[6] || 'Not specified';
        const experience = row[7] || 'Not specified';

        industryCount[industry] = (industryCount[industry] || 0) + 1;
        experienceCount[experience] = (experienceCount[experience] || 0) + 1;
      });
    }
  });

  if (totalApplications === 0) {
    console.log('No applications received yet');
    return;
  }

  console.log('=== Application Statistics ===');
  console.log('Total Applications:', totalApplications);
  console.log('By Date (Sheet):', sheetStats);
  console.log('By Industry:', industryCount);
  console.log('By Experience Level:', experienceCount);

  return {
    total: totalApplications,
    byDate: sheetStats,
    byIndustry: industryCount,
    byExperience: experienceCount
  };
}

/**
 * Test function - simulates a form submission
 * Run this from the Apps Script editor to test
 */
function testSubmission() {
  const testData = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    phone: '+1234567890',
    jobType: 'Software Engineer',
    industry: 'Information Technology',
    experienceLevel: 'Mid-Senior (3-7 years)',
    scenario1: 'Test answer for scenario 1 about conflicting priorities',
    scenario2: 'Test answer for scenario 2 about underperforming team member',
    scenario3: 'Test answer for scenario 3 about critical feedback',
    scenario4: 'Test answer for scenario 4 about unhappy client',
    consent: true,
    submittedAt: new Date().toISOString(),
    resume: {
      name: 'test_resume.pdf',
      type: 'application/pdf',
      base64: 'JVBERi0xLjQKJcOkw7zDtsO8CjIgMCBvYmoKPDwKL0xlbmd0aCAzIDAgUgovRmlsdGVyIC9GbGF0ZURlY29kZQo+PgpzdHJlYW0KeJzLSMxLLUmNzNFLzs8rzi9KycxLt4IDAIvJBw4KZW5kc3RyZWFtCmVuZG9iago='
    }
  };

  const mockEvent = {
    postData: {
      contents: JSON.stringify(testData)
    }
  };

  const result = doPost(mockEvent);
  console.log('Test result:', result.getContent());
}
