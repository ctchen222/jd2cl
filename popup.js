// popup.js (v4 with Custom System Prompt)
document.addEventListener("DOMContentLoaded", () => {
  // Get all UI elements
  const templateTextarea = document.getElementById("template");
  const saveTemplateButton = document.getElementById("saveTemplate");
  const apiKeyInput = document.getElementById("apiKey");
  const saveApiKeyButton = document.getElementById("saveApiKey");
  const customSystemPromptTextarea =
    document.getElementById("customSystemPrompt");
  const saveSystemPromptButton = document.getElementById("saveSystemPrompt");
  const generateButton = document.getElementById("generate");
  const resultTextarea = document.getElementById("result");
  const copyButton = document.getElementById("copy");

  // Load saved data when popup opens
  chrome.storage.local.get(
    ["coverLetterTemplate", "claudeApiKey", "customSystemPrompt"],
    (result) => {
      if (result.coverLetterTemplate) {
        templateTextarea.value = result.coverLetterTemplate;
      }
      if (result.claudeApiKey) {
        apiKeyInput.value = result.claudeApiKey;
      }
      if (result.customSystemPrompt) {
        customSystemPromptTextarea.value = result.customSystemPrompt;
      }
    },
  );

  // Save template
  saveTemplateButton.addEventListener("click", () => {
    const template = templateTextarea.value;
    chrome.storage.local.set({ coverLetterTemplate: template }, () => {
      alert("Template saved!");
    });
  });

  // Save API Key
  saveApiKeyButton.addEventListener("click", () => {
    const apiKey = apiKeyInput.value;
    if (!apiKey) {
      alert("Please enter an API key.");
      return;
    }
    chrome.storage.local.set({ claudeApiKey: apiKey }, () => {
      alert("API Key saved!");
    });
  });

  // Save Custom System Prompt
  saveSystemPromptButton.addEventListener("click", () => {
    const customPrompt = customSystemPromptTextarea.value;
    chrome.storage.local.set({ customSystemPrompt: customPrompt }, () => {
      alert("Custom System Prompt saved!");
    });
  });

      // Main Generate Logic
      generateButton.addEventListener("click", async () => {
          // Correctly get data from storage using a Promise wrapper for the callback-based API
          const storageData = await new Promise(resolve => {
              chrome.storage.local.get(["claudeApiKey", "customSystemPrompt"], result => {
                  resolve(result);
              });
          });
          const { claudeApiKey, customSystemPrompt } = storageData;
          const template = templateTextarea.value;
    if (!template) {
      alert("Please provide a cover letter template first.");
      return;
    }
    if (!claudeApiKey) {
      alert("Please provide a Claude API key first.");
      return;
    }

    let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab.url || !tab.url.includes("104.com.tw/job/")) {
      alert("Please navigate to a 104 job page to generate a cover letter.");
      return;
    }

    resultTextarea.value = "Extracting job description...";

    try {
      // 1. Get Job Description from the page
      const injectionResults = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["content.js"],
      });

            // The content script now returns an object
            const { jobDescription, companyName } = injectionResults[0].result;

            if (!jobDescription || jobDescription.startsWith('Final Attempt Failed')) {
                resultTextarea.value = `Failed to extract job description. Error: ${jobDescription || 'Unknown error.'}`;
                return;
            }

            resultTextarea.value = 'Job description & company name extracted. Generating with Claude...\n(This may take a moment)';

            // 2. Call Claude API, passing the optional custom system prompt and company name
            const generatedText = await callClaudeApi(
                template,
                jobDescription,
                companyName,
                claudeApiKey,
                customSystemPrompt,
            );
            resultTextarea.value = generatedText;

        } catch (error) {
            console.error('Generation process failed:', error);
            resultTextarea.value = `An error occurred: ${error.message}`;
        }
    });

    // Helper function to call Claude API
    async function callClaudeApi(template, jobDescription, companyName, apiKey, customSystemPrompt) {
        const url = 'https://api.anthropic.com/v1/messages';
        const model = "claude-3-haiku-20240307";

        const defaultSystemPrompt = `
	你是一名已經工作多年，並且非常具有專業的科技業人資，你工作過的地方涵蓋各樣的外商，並且富有強大的判斷力，時常審核各種職位的履歷並加以篩選。
	現在你想要撰寫一份能夠馬上吸引別人的cover letter，並且投遞到你想要的工作。
	請你結合下面提供的工作敘述，搭配提供的模板客製化符合該工作敘述的cover letter，而有幾個限制：
	1. 所有的語句請你通順。
	2. 你可以替換模板中{{}} 內的區塊。
	3. 必要時，你可以替換模板中的文字。
    4. **不要**自行添加開頭的稱謂 (例如「親愛的招聘經理」) 或結尾的祝賀詞，專注於潤飾核心內容即可。
	`;

        // Use the custom prompt if it exists, otherwise use the default.
        const finalSystemPrompt = customSystemPrompt && customSystemPrompt.trim() !== '' ? customSystemPrompt : defaultSystemPrompt;

        // First, do a simple replacement for any [COMPANY_NAME] placeholder the user might have.
        let processedTemplate = template.replace(/\b\[COMPANY_NAME\]\b/g, companyName || '');

        const user_prompt = `
            Here is my cover letter template. Note that I have already pre-filled the company name where applicable.
            --- TEMPLATE START ---
            ${processedTemplate}
            --- TEMPLATE END ---

            Here is the job description for the role at "${companyName || 'the company'}":
            --- JOB DESCRIPTION START ---
            ${jobDescription}
            --- JOB DESCRIPTION END ---

            Please generate the refined cover letter in traditional chinese, based on the instructions in the system prompt.
        `;

        const requestBody = {
            model: model,
            max_tokens: 2048,
            system: finalSystemPrompt,
            messages: [{
                role: "user",
                content: user_prompt
            }]
        };

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01',
                'content-type': 'application/json',
                'anthropic-dangerous-direct-browser-access': 'true'
            },
            body: JSON.stringify(requestBody),
        });
        
        const data = await response.json();

        if (!response.ok) {
            const error_message = data.error ? data.error.message : 'Unknown API error.';
            throw new Error(`API Error: ${error_message}`);
        }

        if (data.content && data.content.length > 0) {
            return data.content[0].text;
        } else {
            throw new Error('API returned an unexpected response structure.');
        }
    }

    // Copy to Clipboard
    copyButton.addEventListener('click', () => {
        if (!resultTextarea.value) return;
        resultTextarea.select();
        document.execCommand('copy');
        alert('Copied to clipboard!');
    });
});
