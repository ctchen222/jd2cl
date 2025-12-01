function scrape104Page() {
    const data = {
        jobDescription: null,
        companyName: null,
    };

    try {
        // --- Final, Direct Strategy to find Company Name ---
        const companyLink = document.querySelector('a[data-gtm-head="公司名稱"]');
        if (companyLink && companyLink.innerText) {
            data.companyName = companyLink.innerText.trim();
        }

        // --- Multi-strategy approach to find Job Description ---
        let jobDescriptionText = null;

        // Strategy 1: Direct, specific class name
        const specificContentP = document.querySelector('p.job-description__content');
        if (specificContentP && specificContentP.innerText) {
            jobDescriptionText = specificContentP.innerText.trim();
        }

        // Strategy 2: Structural analysis (if strategy 1 fails)
        if (!jobDescriptionText) {
            const headings = Array.from(document.querySelectorAll('h2'));
            const jobContentHeading = headings.find(h => h.textContent.trim().includes('工作內容'));

            if (jobContentHeading) {
                let contentContainer = jobContentHeading.nextElementSibling;
                if (contentContainer) {
                    const descriptionP = contentContainer.querySelector('p');
                    if (descriptionP && descriptionP.innerText) {
                        jobDescriptionText = descriptionP.innerText.trim();
                    } else if (contentContainer.innerText) {
                        jobDescriptionText = contentContainer.innerText.trim();
                    }
                }
            }
        }
        
        // Strategy 3: A different common class name (if strategies 1 & 2 fail)
        if (!jobDescriptionText) {
            const jobContentDiv = document.querySelector('div.job-description');
            if (jobContentDiv && jobContentDiv.innerText) {
                jobDescriptionText = jobContentDiv.innerText.trim();
            }
        }
        
        data.jobDescription = jobDescriptionText;

        if (!jobDescriptionText) {
            data.jobDescription = "Final Attempt Failed: Could not find the job description. The page structure may have changed, or it is a non-standard job posting.";
        }

    } catch (e) {
        data.jobDescription = `An unexpected error occurred in the content script: ${e.message}`;
    }

    return data;
}

// The return value of the script injected by executeScript is the value of the last evaluated expression.
scrape104Page();