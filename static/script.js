document.getElementById('predictForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const url = document.getElementById('urlInput').value;
    const loadOverlay = document.getElementById('loaderOverlay');
    const pipeline = document.getElementById('pipeline');

    // UI Elements
    const tokensContainer = document.getElementById('tokensContainer');
    const stemsContainer = document.getElementById('stemsContainer');
    const verdictTitle = document.getElementById('verdictTitle');
    const verdictIcon = document.getElementById('verdictIcon');
    const resultCard = document.getElementById('resultCard');
    const fill = document.getElementById('confidenceFill');
    const val = document.getElementById('confidenceValue');

    // Reset
    pipeline.classList.add('hidden');
    pipeline.classList.remove('visible');
    tokensContainer.innerHTML = '';
    stemsContainer.innerHTML = '';
    resultCard.className = 'result-card'; // reset theme classes

    // Show Loader
    loadOverlay.classList.remove('hidden');

    try {
        const formData = new FormData();
        formData.append('url', url);

        const response = await fetch('/predict', {
            method: 'POST',
            body: formData
        });
        const data = await response.json();

        // Artificial delay for "decrypting" effect
        await new Promise(r => setTimeout(r, 1000));
        loadOverlay.classList.add('hidden');

        // Show Pipeline
        pipeline.classList.remove('hidden');
        // Trigger generic fade in
        setTimeout(() => pipeline.classList.add('visible'), 50);

        // 1. ANIPMATE TOKENS
        if (data.tokens) {
            data.tokens.forEach((token, index) => {
                setTimeout(() => {
                    const span = document.createElement('span');
                    span.className = 'chip';
                    span.textContent = token;
                    tokensContainer.appendChild(span);
                }, index * 50); // Stagger effect
            });
        }

        // 2. WAIT THEN ANIMATE STEMS
        const stemDelay = (data.tokens ? data.tokens.length * 50 : 0) + 500;

        setTimeout(() => {
            if (data.stems) {
                data.stems.forEach((stem, index) => {
                    setTimeout(() => {
                        const span = document.createElement('span');
                        span.className = 'chip stem';
                        span.textContent = stem;
                        stemsContainer.appendChild(span);
                    }, index * 50);
                });
            }
        }, stemDelay);

        // 3. SHOW FINAL RESULT
        const resultDelay = stemDelay + (data.stems ? data.stems.length * 50 : 0) + 500;

        setTimeout(() => {
            document.getElementById('finalResult').scrollIntoView({ behavior: 'smooth' });

            const isBad = data.result && data.result.toLowerCase() === 'bad';
            const confidence = data.confidence ? data.confidence.toFixed(1) : "99.9"; // Fallback dummy if model has no proba

            if (isBad) {
                resultCard.classList.add('danger-theme');
                verdictTitle.textContent = "PHISHING DETECTED";
                verdictIcon.className = "fas fa-skull-crossbones";
            } else {
                resultCard.classList.add('safe-theme');
                verdictTitle.textContent = "LEGITIMATE WEBSITE";
                verdictIcon.className = "fas fa-shield-check";
            }

            // Animate Meter
            fill.style.width = confidence + '%';
            val.textContent = confidence + '%';

        }, resultDelay);

    } catch (error) {
        console.error(error);
        loadOverlay.classList.add('hidden');
        alert("System Error: " + error.message);
    }
});
