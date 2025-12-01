# JD-to-CL (Job Description to Cover Letter) Chrome Extension

This Chrome extension helps you generate a personalized cover letter by combining your template with a job description from a 104.com.tw job posting, powered by the Anthropic Claude LLM.

## Features

-   Saves a cover letter template locally.
-   Saves your Anthropic Claude API key securely in local browser storage.
-   Extracts job descriptions from 104.com.tw job pages.
-   Calls the Claude API to generate a refined cover letter based on your template and the job description.
-   Allows you to easily copy the generated text.

## Installation

1.  Clone or download this repository to your local machine.
2.  Open Chrome and navigate to `chrome://extensions`.
3.  Enable "Developer mode" using the toggle in the top-right corner.
4.  Click on the "Load unpacked" button.
5.  Select the directory where you cloned/downloaded this project.
6.  The extension should now be loaded and visible in your extensions list.

## Usage

1.  **Add your API Key**:
    -   Click the extension icon in your Chrome toolbar.
    -   Enter your [Anthropic Claude API key](https://console.anthropic.com/dashboard) and click "Save Key".
2.  **Set Your Template**:
    -   Enter your cover letter template in the "Cover Letter Template" text area.
    -   Click "Save Template".
3.  **Generate a Cover Letter**:
    -   Navigate to a job posting on `104.com.tw`.
    -   Click the extension icon.
    -   Click the "Generate Cover Letter" button.
    -   The extension will extract the job description and use Claude to generate a new cover letter. The result will appear in the "Generated Cover Letter" section.

## Development & Testing

This project uses [Jest](https://jestjs.io/) for unit testing.

### Setup

To set up the development environment, you need to install the dependencies:

```bash
npm install
```

### Running Tests

To run the tests, use the following command:

```bash
npm test
```

This will execute all tests located in `popup.test.js` and provide a report in your terminal.
# jd2cl
