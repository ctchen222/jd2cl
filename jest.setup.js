// jest.setup.js

// Mock the global fetch function
global.fetch = jest.fn();

// Mock the Chrome Extension APIs
global.chrome = {
  // Mock chrome.storage.local
  storage: {
    local: (function() {
      let store = {};
      return {
        get: jest.fn((keys, callback) => {
          const result = {};
          const keyList = Array.isArray(keys) ? keys : [keys];
          keyList.forEach(key => {
            result[key] = store[key] || null;
          });
          callback(result);
        }),
        set: jest.fn((items, callback) => {
          Object.assign(store, items);
          if (callback) {
            callback();
          }
        }),
        clear: () => {
          store = {};
        }
      };
    })(),
  },
  // Mock chrome.tabs API
  tabs: {
    query: jest.fn().mockResolvedValue([{ id: 1, url: 'https://www.104.com.tw/job/some-job-id' }]),
  },
  // Mock chrome.scripting API
  scripting: {
    executeScript: jest.fn(),
  },
};

// Mock alert function
global.alert = jest.fn();
