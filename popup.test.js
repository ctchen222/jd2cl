// popup.test.js

// JSDOM doesn't have document.execCommand, so we mock it.
document.execCommand = jest.fn();

// The script is loaded once, and it sets up a listener for DOMContentLoaded
require('./popup.js');

const fs = require('fs');
const path = require('path');

describe('JD-to-CL Popup', () => {
    beforeEach(() => {
        // Load the popup's HTML into the JSDOM environment for each test
        const html = fs.readFileSync(path.resolve(__dirname, './popup.html'), 'utf8');
        document.body.innerHTML = html;

        // Manually trigger the DOMContentLoaded event.
        // This causes the script's main logic to run and attach event listeners to the new DOM.
        document.dispatchEvent(new Event('DOMContentLoaded'));
    });

    afterEach(() => {
        // Clean up mocks after each test
        jest.clearAllMocks();
        chrome.storage.local.clear();
    });

    test('should save and load template', () => {
        const templateTextarea = document.getElementById('template');
        const saveTemplateButton = document.getElementById('saveTemplate');
        
        templateTextarea.value = 'My test template';
        saveTemplateButton.click();

        expect(chrome.storage.local.set).toHaveBeenCalledWith({ coverLetterTemplate: 'My test template' }, expect.any(Function));
    });

    test('should save and load Claude API key', () => {
        const apiKeyInput = document.getElementById('apiKey');
        const saveApiKeyButton = document.getElementById('saveApiKey');

        apiKeyInput.value = 'my-secret-key';
        saveApiKeyButton.click();

        expect(chrome.storage.local.set).toHaveBeenCalledWith({ claudeApiKey: 'my-secret-key' }, expect.any(Function));
    });

    test('should show alert if generating without API key', async () => {
        document.getElementById('template').value = 'A template';
        await document.getElementById('generate').click();
        expect(alert).toHaveBeenCalledWith('Please provide a Claude API key first.');
    });

    test('should show alert if generating without template', async () => {
        document.getElementById('apiKey').value = 'a-key';
        await document.getElementById('generate').click();
        expect(alert).toHaveBeenCalledWith('Please provide a cover letter template first.');
    });

    describe('Custom System Prompt', () => {
        test('should save and load custom system prompt', () => {
            const customSystemPromptTextarea = document.getElementById('customSystemPrompt');
            const saveSystemPromptButton = document.getElementById('saveSystemPrompt');

            customSystemPromptTextarea.value = 'My custom prompt';
            saveSystemPromptButton.click();

            expect(chrome.storage.local.set).toHaveBeenCalledWith({ customSystemPrompt: 'My custom prompt' }, expect.any(Function));
        });

        test('should use custom system prompt when provided', async () => {
            // Set up mocks and data
            const customPrompt = 'This is a custom system prompt.';
            chrome.storage.local.get.mockImplementation((keys, callback) => {
                callback({
                    claudeApiKey: 'claude-key',
                    customSystemPrompt: customPrompt
                });
            });
             document.getElementById('template').value = 'template';
            chrome.scripting.executeScript.mockResolvedValue([{ result: { jobDescription: 'jd', companyName: 'cn' } }]);
            global.fetch.mockResolvedValue({ ok: true, json: jest.fn().mockResolvedValue({ content: [{ text: 'ok' }] }) });

            // Trigger generation
            await document.getElementById('generate').click();
            await new Promise(resolve => setTimeout(resolve, 0));

            // Verify fetch was called with the custom prompt
            const fetchBody = JSON.parse(global.fetch.mock.calls[0][1].body);
            expect(fetchBody.system).toBe(customPrompt);
        });

        test('should use default system prompt when custom prompt is empty', async () => {
            // Set up mocks and data with an EMPTY custom prompt
            chrome.storage.local.get.mockImplementation((keys, callback) => {
                callback({
                    claudeApiKey: 'claude-key',
                    customSystemPrompt: '' // Empty prompt
                });
            });
            document.getElementById('template').value = 'template';
            chrome.scripting.executeScript.mockResolvedValue([{ result: { jobDescription: 'jd', companyName: 'cn' } }]);
            global.fetch.mockResolvedValue({ ok: true, json: jest.fn().mockResolvedValue({ content: [{ text: 'ok' }] }) });

            // Trigger generation
            await document.getElementById('generate').click();
            await new Promise(resolve => setTimeout(resolve, 0));
            
            const fetchBody = JSON.parse(global.fetch.mock.calls[0][1].body);
            // Expect the default prompt to be used (we check for a substring)
            expect(fetchBody.system).toContain('你是一名已經工作多年');
        });
    });

    describe('Generation Logic', () => {
        beforeEach(() => {
            // Set up the basic state for all generation tests
            document.getElementById('template').value = 'My Template';
            document.getElementById('apiKey').value = 'claude-key';
        });

        test('should call content script and Claude API on generate', async () => {
            const generateButton = document.getElementById('generate');
            const resultTextarea = document.getElementById('result');

            // Mock a successful execution for this specific test
            chrome.scripting.executeScript.mockResolvedValue([{ 
                result: { jobDescription: 'JD', companyName: 'Test Co' } 
            }]);
            global.fetch.mockResolvedValue({
                ok: true,
                json: jest.fn().mockResolvedValue({ content: [{ text: 'Generated by Claude' }] }),
            });

            generateButton.click();
            await new Promise(resolve => setTimeout(resolve, 0));

            expect(chrome.scripting.executeScript).toHaveBeenCalled();
            expect(global.fetch).toHaveBeenCalled();
            expect(resultTextarea.value).toBe('Generated by Claude');
        });

        test('should handle content script failure', async () => {
            const generateButton = document.getElementById('generate');
            const resultTextarea = document.getElementById('result');

            // Mock a content script failure for this test
            chrome.scripting.executeScript.mockResolvedValue([{ 
                result: { jobDescription: 'Final Attempt Failed: ...', companyName: null } 
            }]);

            generateButton.click();
            await new Promise(resolve => setTimeout(resolve, 0));
            
            expect(resultTextarea.value).toContain('Failed to extract job description');
            expect(global.fetch).not.toHaveBeenCalled();
        });

        test('should handle Claude API failure', async () => {
            const generateButton = document.getElementById('generate');
            const resultTextarea = document.getElementById('result');

            // Mock a successful script execution but a failed API call for this test
            chrome.scripting.executeScript.mockResolvedValue([{ 
                result: { jobDescription: 'JD', companyName: 'Test Co' } 
            }]);
            global.fetch.mockResolvedValue({
                ok: false,
                json: jest.fn().mockResolvedValue({ error: { message: 'Invalid API key' } }),
            });

            generateButton.click();
            await new Promise(resolve => setTimeout(resolve, 0));

            expect(global.fetch).toHaveBeenCalled();
            expect(resultTextarea.value).toContain('API Error: Invalid API key');
        });
    });
});
