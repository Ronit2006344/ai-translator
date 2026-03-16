document.addEventListener('DOMContentLoaded', () => {
    const sourceText = document.getElementById('source-text');
    const targetText = document.getElementById('target-text');
    const targetLangSelect = document.getElementById('target-lang');
    const translateBtn = document.getElementById('translate-btn');
    const clearBtn = document.getElementById('clear-btn');
    const copyBtn = document.getElementById('copy-btn');
    const charCount = document.getElementById('char-count');
    const loadingOverlay = document.getElementById('loading');

    // Fetch supported languages on load
    fetchSupportedLanguages();

    async function fetchSupportedLanguages() {
        try {
            const response = await fetch('/api/languages');
            if (response.ok) {
                const languages = await response.json();
                populateLanguageDropdown(languages);
            }
        } catch (error) {
            console.error('Failed to load languages:', error);
            // Fallback languages are already in HTML
        }
    }

    function populateLanguageDropdown(languages) {
        // Keep current selection
        const currentSelection = targetLangSelect.value;
        targetLangSelect.innerHTML = '';
        
        // Convert object to array and sort alphabetically by key
        const langArray = Object.entries(languages).sort((a, b) => a[0].localeCompare(b[0]));
        
        langArray.forEach(([name, code]) => {
            const option = document.createElement('option');
            option.value = code;
            // Capitalize first letter
            option.textContent = name.charAt(0).toUpperCase() + name.slice(1);
            targetLangSelect.appendChild(option);
        });
        
        // Restore common defaults or previous selection if it exists
        if (Object.values(languages).includes(currentSelection)) {
             targetLangSelect.value = currentSelection;
        } else if (Object.values(languages).includes('es')) {
             targetLangSelect.value = 'es'; // default Spanish
        }
    }

    // Update character count
    sourceText.addEventListener('input', () => {
        const count = sourceText.value.length;
        charCount.textContent = `${count} character${count !== 1 ? 's' : ''}`;
    });

    // Clear input
    clearBtn.addEventListener('click', () => {
        sourceText.value = '';
        targetText.value = '';
        charCount.textContent = '0 characters';
        sourceText.focus();
    });

    // Copy to clipboard
    copyBtn.addEventListener('click', () => {
        if (!targetText.value) return;
        
        navigator.clipboard.writeText(targetText.value).then(() => {
            const originalText = copyBtn.innerHTML;
            copyBtn.innerHTML = `
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="#10b981" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                Copied!
            `;
            setTimeout(() => {
                copyBtn.innerHTML = originalText;
            }, 2000);
        });
    });

    // Perform translation
    translateBtn.addEventListener('click', translateRequest);
    
    // Allow using Ctrl+Enter to translate
    sourceText.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'Enter') {
            translateRequest();
        }
    });

    async function translateRequest() {
        const text = sourceText.value.trim();
        if (!text) {
            // Slight shake animation to indicate empty text
            sourceText.style.animation = 'shake 0.5s ease';
            setTimeout(() => sourceText.style.animation = '', 500);
            return;
        }

        const targetLang = targetLangSelect.value;
        
        // Show loading state
        loadingOverlay.classList.remove('hidden');
        translateBtn.disabled = true;

        try {
            const response = await fetch('/api/translate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    text: text,
                    target_lang: targetLang
                })
            });

            const data = await response.json();
            
            if (data.error) {
                targetText.value = `Error: ${data.error}`;
            } else {
                targetText.value = data.translation || '';
            }
        } catch (error) {
            targetText.value = 'Failed to connect to the translation server. Please try again.';
            console.error('Translation error:', error);
        } finally {
            // Hide loading state
            loadingOverlay.classList.add('hidden');
            translateBtn.disabled = false;
        }
    }
});

// Add keyframes dynamically for the shake animation
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); }
        20%, 40%, 60%, 80% { transform: translateX(4px); }
    }
`;
document.head.appendChild(style);
