# JD-to-CL Chrome Extension

I'm lazy writing cover letters for every job application, so I built this.

![JD-to-CL Screenshot](icons/jd2cl.png)

## How to Use

1.  **Setup & Load Extension**
    *   Load the unpacked extension in `chrome://extensions`.
    *   Click the extension icon, paste your **Claude API Key**, and save.
    *   Write your **Cover Letter Template**. Use `[JD]` and `[COMPANY_NAME]` for placeholders, then save.

2.  **Generate & Copy**
    *   Navigate to a job page on `104.com.tw`.
    *   Click the icon and hit **Generate Cover Letter**.
    *   Copy the AI-generated result from the text box.

## For Developers

This project uses Jest for unit testing.

```bash
# Install dependencies
npm install

# Run tests
npm test
```