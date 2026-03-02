// API Base URL
const API_BASE_URL = 'https://restcountries.com/v3.1/name/';

// DOM Elements
const searchForm = document.getElementById('search-form');
const countryInput = document.getElementById('country-input');
const searchBtn = document.getElementById('search-btn');
const loadingSpinner = document.getElementById('loading-spinner');
const errorMessage = document.getElementById('error-message');
const countryInfo = document.getElementById('country-info');
const borderingCountries = document.getElementById('bordering-countries');

// Event Listeners
searchForm.addEventListener('submit', handleSearch);

// Main search function
async function handleSearch(event) {
    event.preventDefault(); // Prevent form from submitting normally
    
    const countryName = countryInput.value.trim();
    
    if (!countryName) {
        showError('Please enter a country name');
        return;
    }
    
    await fetchCountryData(countryName);
}

// Fetch country data from API
async function fetchCountryData(countryName) {
    // Show loading spinner, hide previous results
    showLoading(true);
    hideResults();
    
    try {
        // Make API request
        const response = await fetch(`${API_BASE_URL}${encodeURIComponent(countryName)}`);
        
        // Check if response is ok
        if (!response.ok) {
            throw new Error('Country not found');
        }
        
        // Parse JSON response
        const data = await response.json();
        
        // Get the first country (API returns array)
        const country = data[0];
        
        // Display country information
        displayCountryInfo(country);
        
        // Display bordering countries if any
        if (country.borders && country.borders.length > 0) {
            await displayBorderingCountries(country.borders);
        } else {
            showNoBorders();
        }
        
    } catch (error) {
        console.error('Error:', error);
        showError(error.message === 'Country not found' 
            ? `Country "${countryName}" not found. Please check the spelling.`
            : 'Failed to fetch country data. Please try again.');
    } finally {
        // Hide loading spinner
        showLoading(false);
    }
}

// Display country information 
function displayCountryInfo(country) {
    // Clear previous content
    countryInfo.innerHTML = '';
    countryInfo.classList.remove('hidden');
    
    // Create country card 
    const countryHeader = document.createElement('header');
    countryHeader.className = 'country-header';
    
    const flagImg = document.createElement('img');
    flagImg.src = country.flags.svg;
    flagImg.alt = `Flag of ${country.name.common}`;
    flagImg.className = 'country-flag';
    
    const countryNameHeading = document.createElement('h2');
    countryNameHeading.className = 'country-name';
    countryNameHeading.textContent = country.name.common;
    
    countryHeader.appendChild(flagImg);
    countryHeader.appendChild(countryNameHeading);
    
    // Country details section
    const detailsSection = document.createElement('section');
    detailsSection.className = 'country-details';
    
    // Create definition list for country details 
    const detailsList = document.createElement('dl');
    
    // Helper function to add detail items
    function addDetail(term, description) {
        const dt = document.createElement('dt');
        dt.className = 'detail-label';
        dt.textContent = term;
        
        const dd = document.createElement('dd');
        dd.className = 'detail-value';
        dd.textContent = description;
        
        detailsList.appendChild(dt);
        detailsList.appendChild(dd);
    }
    
    // Add all country details
    addDetail('Official Name', country.name.official);
    addDetail('Capital', country.capital ? country.capital[0] : 'N/A');
    addDetail('Region', country.region);
    addDetail('Subregion', country.subregion || 'N/A');
    addDetail('Population', country.population.toLocaleString());
    addDetail('Area', `${country.area.toLocaleString()} km²`);
    addDetail('Languages', Object.values(country.languages || {}).join(', ') || 'N/A');
    addDetail('Currencies', Object.values(country.currencies || {})
        .map(c => `${c.name} (${c.symbol})`).join(', ') || 'N/A');
    
    detailsSection.appendChild(detailsList);
    
    // Assemble the country info
    countryInfo.appendChild(countryHeader);
    countryInfo.appendChild(detailsSection);
}

// Display bordering countries 
async function displayBorderingCountries(borderCodes) {
    borderingCountries.classList.remove('hidden');
    
    // Clear previous content
    borderingCountries.innerHTML = '';
    
    // Create heading
    const heading = document.createElement('h3');
    heading.textContent = 'Bordering Countries';
    borderingCountries.appendChild(heading);
    
    // Create container for border countries (using section)
    const borderContainer = document.createElement('section');
    borderContainer.className = 'border-countries-container';
    
    // Show loading message
    const loadingParagraph = document.createElement('p');
    loadingParagraph.textContent = 'Loading bordering countries...';
    borderContainer.appendChild(loadingParagraph);
    borderingCountries.appendChild(borderContainer);
    
    try {
        // Fetch all bordering countries
        const borderPromises = borderCodes.map(async (code) => {
            const response = await fetch(`https://restcountries.com/v3.1/alpha/${code}`);
            const data = await response.json();
            return data[0];
        });
        
        const borderCountries = await Promise.all(borderPromises);
        
        // Clear loading message
        borderContainer.innerHTML = '';
        
        // Display each bordering country using ARTICLE 
        borderCountries.forEach(country => {
            const countryArticle = document.createElement('article');
            countryArticle.className = 'border-country-card';
            
            const flagFigure = document.createElement('figure');
            flagFigure.className = 'border-country-flag-container';
            
            const flagImg = document.createElement('img');
            flagImg.src = country.flags.svg;
            flagImg.alt = `Flag of ${country.name.common}`;
            flagImg.className = 'border-country-flag';
            
            flagFigure.appendChild(flagImg);
            
            const countryName = document.createElement('p');
            countryName.className = 'border-country-name';
            countryName.textContent = country.name.common;
            
            countryArticle.appendChild(flagFigure);
            countryArticle.appendChild(countryName);
            
            // Add click event to search for this country
            countryArticle.addEventListener('click', () => {
                countryInput.value = country.name.common;
                fetchCountryData(country.name.common);
            });
            
            // Make it keyboard accessible
            countryArticle.setAttribute('role', 'button');
            countryArticle.setAttribute('tabindex', '0');
            countryArticle.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    countryInput.value = country.name.common;
                    fetchCountryData(country.name.common);
                }
            });
            
            borderContainer.appendChild(countryArticle);
        });
        
    } catch (error) {
        console.error('Error fetching border countries:', error);
        borderContainer.innerHTML = '';
        const errorParagraph = document.createElement('p');
        errorParagraph.className = 'error';
        errorParagraph.textContent = 'Failed to load bordering countries';
        borderContainer.appendChild(errorParagraph);
    }
}

// Show no borders message 
function showNoBorders() {
    borderingCountries.classList.remove('hidden');
    
    // Clear previous content
    borderingCountries.innerHTML = '';
    
    // Create heading
    const heading = document.createElement('h3');
    heading.textContent = 'Bordering Countries';
    borderingCountries.appendChild(heading);
    
    // Create message
    const messageParagraph = document.createElement('p');
    messageParagraph.textContent = 'This country has no bordering countries.';
    borderingCountries.appendChild(messageParagraph);
}

// Show loading spinner
function showLoading(isLoading) {
    if (isLoading) {
        loadingSpinner.classList.remove('hidden');
        searchBtn.disabled = true;
    } else {
        loadingSpinner.classList.add('hidden');
        searchBtn.disabled = false;
    }
}

// Show error message
function showError(message) {
    errorMessage.classList.remove('hidden');
    errorMessage.innerHTML = ''; // Clear previous
    
    const errorParagraph = document.createElement('p');
    errorParagraph.textContent = `❌ ${message}`;
    errorMessage.appendChild(errorParagraph);
    
    // Auto-hide error 
    setTimeout(() => {
        errorMessage.classList.add('hidden');
    }, 5000);
}

// Hide all results
function hideResults() {
    countryInfo.classList.add('hidden');
    borderingCountries.classList.add('hidden');
    errorMessage.classList.add('hidden');
}

// Initialize the app
function init() {
    
}

// Call init when page loads
init();